from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.utils.translation import gettext_lazy as _
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from common.mixins import AuditLogMixin
from common.permissions import HasRolePermission
from failures.models import FailureRecord, FailureSeverity
from users.models import UserRole

from ..models import EquipmentWorkOrder, WorkOrderStatus
from ..serializers import (
    EquipmentWorkOrderDetailSerializer,
    EquipmentWorkOrderSerializer,
)


_FIELD_ROLES = (UserRole.TECNICO,UserRole.INGENIERO)


def _only_own_work_orders(user) -> bool:
    return bool(
        user and user.is_authenticated and getattr(user,"role",None) in _FIELD_ROLES
)


def _maintenance_record_for(work_order: EquipmentWorkOrder):
    """El registro de mantenimiento que esta orden dejó (o cerró) en el
    historial del equipo, sin importar su origen: enlace directo
    (`maintenance_record`) o vía la solicitud de origen (`schedule`)."""
    if work_order.maintenance_record_id:
        return work_order.maintenance_record
    if work_order.schedule_id:
        # Import local: apps.maintenance.models ya importa apps.equipment.models.
        from maintenance.models import MaintenanceRecord

        return MaintenanceRecord.objects.filter(
            scheduled_maintenance_id=work_order.schedule_id
        ).first()
    return None


class EquipmentWorkOrderViewSet(AuditLogMixin, viewsets.ModelViewSet):

    "CRUD de órdenes de trabajo de equipos"

    queryset = EquipmentWorkOrder.objects.select_related(
        "equipment",
        "technician",
        "schedule",
    )

    serializer_class = EquipmentWorkOrderSerializer

    def get_serializer_class(self):
        if self.action == "details":
            return EquipmentWorkOrderDetailSerializer
        return EquipmentWorkOrderSerializer
    permission_classes = (IsAuthenticated, HasRolePermission)
    permission_resource = "work_orders"

    def get_queryset(self):
        qs = super().get_queryset()
        if _only_own_work_orders(self.request.user):
            qs = qs.filter(technician=self.request.user)
        equipment_name = (self.request.query_params.get("equipment_name") or "").strip()
        if equipment_name:
            qs = qs.filter(equipment__name__istartswith=equipment_name)
        return qs

    def perform_create(self, serializer):
        # Un técnico/ingeniero que crea una orden sin indicar responsable queda
        # asignado a sí mismo (si no, no la vería: su lista está filtrada a las
        # suyas).
        user = self.request.user
        if _only_own_work_orders(user) and not serializer.validated_data.get(
            "technician"
        ):
            serializer.save(technician=user)
        else:
            serializer.save()

    filterset_fields = ("equipment", "status", "service_type", "technician")
    search_fields = ("number",)

    ordering_fields = ("number", "start_date", "end_date", "status", "created_at")
    ordering = ("-start_date",)

    @action(detail=True, methods=["get"], url_path="details")
    def details(self, request, pk: int | None = None):
        """Devuelve una orden de trabajo junto a sus elementos relacionados."""
        work_order = get_object_or_404(
            self.get_queryset()
            .prefetch_related(
                "spare_parts", "measurements", "evidences", "signatures"
            )
            .select_related("cost"),
            pk=self.kwargs["pk"],
        )
        self.check_object_permissions(request, work_order)
        return Response(self.get_serializer(work_order).data)

    @action(detail=True, methods=["post"], url_path="complete")
    def complete(self, request, pk: int | None = None):
        """El responsable marca su orden como realizada.

        Pasa a ``FINISHED`` con fecha de fin, y las señales de
        ``apps.maintenance`` / ``apps.scheduling`` dejan el mantenimiento en el
        historial del equipo (y cierran la solicitud de origen, si la hubo).
        ``get_queryset`` ya restringe a los roles de campo sus propias órdenes,
        así que un técnico solo puede realizar las que tiene asignadas.

        Body opcional: ``observations`` — hallazgos / trabajo hecho /
        recomendaciones; queda en el registro de mantenimiento.

        Si vienen ``failure_description`` y ``failure_severity``, se crea de
        una vez el reporte de falla (resuelto) del mismo equipo.
        """
        work_order = self.get_object()
        if work_order.status == WorkOrderStatus.CANCELLED:
            raise ValidationError(
                {"detail": _("La orden está cancelada; no se puede realizar.")}
            )

        observations = str(request.data.get("observations") or "").strip()
        if not observations:
            raise ValidationError(
                {
                    "observations": _(
                        "La nota de resolución es obligatoria."
                    )
                }
            )

        target_status = str(
            request.data.get("status") or WorkOrderStatus.FINISHED
        ).strip()
        if target_status in (WorkOrderStatus.PENDING, WorkOrderStatus.IN_PROGRESS):
            work_order.status = target_status
            work_order.save(update_fields=["status"])
            return Response(self.get_serializer(work_order).data)

        role = getattr(request.user, "role", None)
        if (
            role == UserRole.INGENIERO
            and work_order.status == WorkOrderStatus.PENDING
        ):
            raise ValidationError(
                {
                    "detail": _(
                        "Primero pasa la orden a En proceso; no se puede finalizar de una."
                    )
                }
            )

        failure_description = str(
            request.data.get("failure_description") or ""
        ).strip()
        failure_severity = str(
            request.data.get("failure_severity") or ""
        ).strip()
        failure_resolution_notes = str(
            request.data.get("failure_resolution_notes") or observations
        ).strip()

        if failure_description and failure_severity not in FailureSeverity.values:
            raise ValidationError(
                {
                    "failure_severity": _(
                        "Indica la severidad de la falla (Baja, Media, Alta o Crítica)."
                    )
                }
            )

        transitioning = work_order.status != WorkOrderStatus.FINISHED

        if transitioning:
            work_order.status = WorkOrderStatus.FINISHED
            if work_order.end_date is None:
                work_order.end_date = timezone.now()
            work_order.save(update_fields=["status", "end_date"])
            work_order.refresh_from_db()

        if observations:
            record = _maintenance_record_for(work_order)
            if record is not None:
                record.observations = observations
                record.save(update_fields=["observations", "updated_at"])

        if transitioning and failure_description:
            now = timezone.now()
            FailureRecord.objects.create(
                equipment=work_order.equipment,
                reported_by=request.user
                if getattr(request.user, "is_authenticated", False)
                else None,
                reported_at=now,
                description=failure_description,
                severity=failure_severity,
                resolved=True,
                resolved_at=now,
                resolution_notes=failure_resolution_notes,
            )

        return Response(self.get_serializer(work_order).data)
