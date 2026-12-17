from typing import Any

from django.utils import timezone
from django.utils.translation import gettext_lazy as _
from rest_framework import serializers

from common.file_validation import DOCUMENT_EXTENSIONS, validate_uploaded_file
from common.typing_meta import ModelSerializerMeta

from ..models import EquipmentWorkOrder


_WORK_ORDER_FIELDS = (
    "id",
    "equipment",
    "equipment_asset_tag",
    "equipment_name",
    "number",
    "service_type",
    "service_type_display",
    "start_date",
    "end_date",
    "description",
    "technician",
    "technician_name",
    "status",
    "status_display",
    "report",
    "schedule",
    "schedule_info",
    "created_at",
)


class EquipmentWorkOrderSerializer(serializers.ModelSerializer[EquipmentWorkOrder]):

    technician_name = serializers.SerializerMethodField()
    equipment_asset_tag = serializers.CharField(
        source="equipment.asset_tag", read_only=True
    )
    equipment_name = serializers.CharField(source="equipment.name", read_only=True)
    service_type_display = serializers.CharField(
        source="get_service_type_display", read_only=True
    )
    status_display = serializers.CharField(
        source="get_status_display", read_only=True
    )
    schedule_info = serializers.SerializerMethodField()

    class Meta(ModelSerializerMeta):

        model: Any = EquipmentWorkOrder

        fields = _WORK_ORDER_FIELDS

        read_only_fields = [
            "id",
            "equipment_asset_tag",
            "equipment_name",
            "service_type_display",
            "status_display",
            "technician_name",
            "schedule",
            "schedule_info",
            "created_at",
        ]
        extra_kwargs = {
            # El mensaje de "ya existe" lo emite validate_number (en español);
            # se desactiva el UniqueValidator auto-generado por unique=True.
            "number": {"validators": []},
        }

    def get_technician_name(self, obj):
        if not obj.technician:
            return None
        return obj.technician.get_full_name() or obj.technician.username

    def get_schedule_info(self, obj):
        s = obj.schedule
        if s is None:
            return None
        return {
            "id": s.id,
            "kind": s.kind,
            "scheduled_date": s.scheduled_date,
            "requested_date": s.requested_date,
            "is_completed": s.is_completed,
        }

    def validate_number(self, value):
        value = (value or "").strip()
        if not value:
            raise serializers.ValidationError(_("El número de la orden es obligatorio."))
        qs = EquipmentWorkOrder.objects.filter(number__iexact=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError(_("Ya existe una orden con este número."))
        return value

    def validate(self, attrs):
        status = attrs.get("status", getattr(self.instance, "status", None))
        request = self.context.get("request")
        user = getattr(request, "user", None)
        if (
            self.instance is not None
            and status == "FINISHED"
            and self.instance.status == "PENDING"
            and getattr(user, "role", None) == "ingeniero"
        ):
            raise serializers.ValidationError(
                {
                    "status": _(
                        "Primero pasa la orden a En proceso; no se puede finalizar de una."
                    )
                }
            )
        start = attrs.get("start_date", getattr(self.instance, "start_date", None))
        end = attrs.get("end_date", getattr(self.instance, "end_date", None))
        if status == "FINISHED" and not end:
            attrs["end_date"] = timezone.now()
            end = attrs["end_date"]
        # Al terminar, la fecha fin es el momento real del trabajo; puede ser
        # anterior a un inicio programado a futuro.
        if start and end and end < start and status != "FINISHED":
            raise serializers.ValidationError(
                {"end_date": _("La fecha de fin no puede ser anterior al inicio.")}
            )
        return attrs

    def validate_report(self, value):
        return validate_uploaded_file(value, allowed_extensions=DOCUMENT_EXTENSIONS)
