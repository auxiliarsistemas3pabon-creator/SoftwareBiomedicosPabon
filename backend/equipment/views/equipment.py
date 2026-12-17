from django.shortcuts import get_object_or_404
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from common.mixins import AuditLogMixin
from common.permissions import HasRolePermission

from ..filters import EquipmentFilter
from ..models import Equipment
from ..serializers import EquipmentSerializer
from ..services import generate_qr_for_equipment


class EquipmentViewSet(AuditLogMixin, viewsets.ModelViewSet):
    """
    CRUD de equipos biomédicos.

    Incluye:

    - CRUD
    - búsqueda por asset_tag
    - filtros
    - ordenamiento
    - regeneración de QR
    - historial de mantenimientos

    """

    queryset = Equipment.objects.select_related(
        "equipment_model", "equipment_model__brand", "branch"
    )
    serializer_class = EquipmentSerializer
    permission_classes = (IsAuthenticated, HasRolePermission)
    permission_resource = "equipment"
    filterset_class = EquipmentFilter
    search_fields = (
        "name",
        "asset_tag",
        "equipment_model__name",
        "equipment_model__brand__name",
    )
    ordering_fields = ("name", "purchase_date", "created_at")
    ordering = ("name",)

    def get_queryset(self):
        qs = super().get_queryset()
        from common.scope import operativo_area

        area = operativo_area(self.request.user)
        if area is not None:
            if not area:
                return qs.none()
            return qs.filter(area__iexact=area)
        return qs

    @action(
        detail=False,
        methods=["get"],
        url_path=r"by-asset-tag/(?P<tag>[^/.]+)",
        url_name="by-asset-tag",
    )
    def by_asset_tag(self, request, tag: str = ""):
        """ Consulta un equipo utilizando su código de inventario."""
        equipment = get_object_or_404(self.get_queryset(), asset_tag__iexact=tag.strip())
        serializer = self.get_serializer(equipment)
        return Response(serializer.data)

    @action(detail=False,methods=["get"],url_path="names",url_name="names")
    def names(self,request):
        qs = self.filter_queryset(self.get_queryset())
        names = qs.order_by("name").values_list("name",flat=True).distinct()
        return Response(list(names))

    @action(detail=True, methods=["post"], url_path="regenerate-qr")
    def regenerate_qr(self, request, pk: int | None = None):
        """Regenera el código QR del equipo."""
        equipment = self.get_object()
        if equipment.qr_code:
            equipment.qr_code.delete(save=False)
        generate_qr_for_equipment(equipment)
        equipment.refresh_from_db()
        serializer = self.get_serializer(equipment)
        return Response(serializer.data, status=status.HTTP_200_OK)

    @action(detail=False, methods=["post"], url_path="regenerate-qr-all")
    def regenerate_qr_all(self, request):
        """Regenera el código QR de todos los equipos.

        Útil tras cambiar FRONTEND_BASE_URL o al preparar una tanda de
        etiquetas para imprimir. Con ``?missing=1`` solo cubre los equipos
        que aún no tienen QR.
        """
        queryset = self.filter_queryset(self.get_queryset())
        missing = request.query_params.get("missing") in ("1", "true", "True")
        if missing:
            queryset = queryset.filter(qr_code="")

        count = 0
        for equipment in queryset.iterator():
            if equipment.qr_code:
                equipment.qr_code.delete(save=False)
            generate_qr_for_equipment(equipment)
            count += 1

        return Response({"regenerated": count}, status=status.HTTP_200_OK)

    @action(detail=True, methods=["get"], url_path="history")
    def history(self, request, pk: int | None = None):
        """Historial paginado de mantenimientos del equipo."""
        # Imports locales para evitar cualquier riesgo de import circular:
        # apps.maintenance ya importa apps.equipment.models en su FK.
        from maintenance.models import MaintenanceRecord
        from maintenance.serializers import MaintenanceRecordSerializer

        equipment = self.get_object()
        queryset = (
            MaintenanceRecord.objects.filter(equipment=equipment)
            # Igual que la lista: solo mantenimientos ya realizados, no tareas
            # con orden de trabajo abierta.
            .exclude(work_order__status__in=("PENDING", "IN_PROGRESS", "CANCELLED"))
            .order_by("-date", "-created_at")
        )
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = MaintenanceRecordSerializer(page, many=True, context={"request": request})
            return self.get_paginated_response(serializer.data)
        serializer = MaintenanceRecordSerializer(queryset, many=True, context={"request": request})
        return Response(serializer.data)
