from typing import Any

from django.utils import timezone
from django.utils.translation import gettext_lazy as _
from rest_framework import serializers

from branches.models import Branch
from catalog.models import EquipmentModel
from common.file_validation import (
    DOCUMENT_EXTENSIONS,
    MAX_IMAGE_BYTES,
    validate_uploaded_file,
)
from common.typing_meta import ModelSerializerMeta

from ..models import Equipment


class EquipmentSerializer(serializers.ModelSerializer[Equipment]):
    branch_name = serializers.CharField(source="branch.name", read_only=True)
    equipment_model_name = serializers.CharField(source="equipment_model.name", read_only=True)
    brand_name = serializers.CharField(source="equipment_model.brand.name", read_only=True)
    brand = serializers.IntegerField(source="equipment_model.brand_id", read_only=True)
    qr_code_url = serializers.SerializerMethodField()
    days_to_expiration = serializers.SerializerMethodField()
    status_display = serializers.CharField(source="get_status_display",read_only=True)
    risk_class_display = serializers.CharField(source="get_risk_class_display",read_only=True)

    class Meta(ModelSerializerMeta):
        model: Any = Equipment
        fields = (
            # Identificación
            "id",
            "name",
            "asset_tag",
            "internal_code",
            "serial",
            "software_identifier",

            # clasificación
            "equipment_model",
            "equipment_model_name",
            "brand",
            "brand_name",
            "branch",
            "branch_name",
            "location",
            "technology_type",
            "biomedical_classification",
            "risk_class",
            "risk_class_display",

            # Información del equipo
            "manufacturer",
            "owner",
            "client_name",
            "branch_text",
            "department",
            "city",
            "area",

            # Adquisición
            "purchase_date",
            "supplier_acquisition",
            "equipment_cost",
            "manufacture_date",
            "start_use_date",

            # Garantía
            "warranty_start_date",
            "warranty_end_date",
            "days_to_expiration",

            # Mantenimiento
            "maintenance_provider",
            "maintenance_frequency_months",
            "last_preventive",
            "next_preventive",

            # Calibración
            "calibration_date",
            "calibration_frequency_months",
            "last_calibration",
            "next_calibration",
            "corrective_count",

            # Seguridad eléctrica
            "electrical_safety_class",
            "electrical_safety_type",

            # Regulatorio
            "invima_registration",
            "ecri",

            # Vida útil
            "life_use_years",

            # Observaciones
            "observations",

            # Archivos
            "equipment_image",
            "life_sheet_pdf",

            # Estado
            "status",
            "status_display",

            # Confiabilidad
            "mtbf_hours",
            "mttr_hours",

            # QR
            "qr_code",
            "qr_code_url",

            # Auditoría
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "equipment_model_name",
            "brand",
            "brand_name",
            "qr_code",
            "qr_code_url",
            "mtbf_hours",
            "mttr_hours",
            "created_at",
            "updated_at",
        )
        extra_kwargs = {
            # El mensaje de unicidad lo controla validate_asset_tag (en español).
            "asset_tag": {"validators": []},
            "risk_class": {"required": False, "allow_null": True},
        }

    def get_qr_code_url(self, obj: Equipment) -> str | None:
        if not obj.qr_code:
            return None
        request = self.context.get("request")
        url = obj.qr_code.url
        # MEDIA_URL debe ser `/media/...`. Si queda relativo, build_absolute_uri
        # lo pega al path del listado y el <img> da 404.
        if not url.startswith(("http://", "https://", "/")):
            url = f"/{url}"
        return request.build_absolute_uri(url) if request else url

    def get_days_to_expiration(self,obj:Equipment) -> int | None:
        if obj.warranty_end_date is None:
            return None
        end_date = timezone.localtime(obj.warranty_end_date).date()
        return (end_date - timezone.localdate()).days

    def validate_asset_tag(self, value: str) -> str:
        normalized = value.strip().upper()
        if not normalized:
            raise serializers.ValidationError(_("El código de inventario no puede estar vacío."))
        qs = Equipment.objects.filter(asset_tag__iexact=normalized)
        if self.instance is not None:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError(
                _("Ya existe un equipo con este código de inventario.")
            )
        return normalized

    def validate_name(self, value: str) -> str:
        normalized = " ".join(value.split()).strip()
        if not normalized:
            raise serializers.ValidationError(_("El nombre no puede estar vacío."))
        return normalized

    def validate_location(self, value: str) -> str:
        return value.strip()

    def validate_branch(self, value: Branch) -> Branch:
        if not value.is_active:
            raise serializers.ValidationError(_("La sede seleccionada no está activa."))
        return value

    def validate_equipment_model(self, value: EquipmentModel) -> EquipmentModel:
        if not value.is_active:
            raise serializers.ValidationError(_("El modelo seleccionado no está activo."))
        if not value.brand.is_active:
            raise serializers.ValidationError(_("La marca del modelo seleccionado no está activa."))
        return value

    def validate_purchase_date(self, value):
        if value and value > timezone.localdate():
            raise serializers.ValidationError(_("La fecha de compra no puede ser futura."))
        return value

    def validate_life_sheet_pdf(self, value):
        return validate_uploaded_file(value, allowed_extensions=DOCUMENT_EXTENSIONS)

    def validate_equipment_image(self, value):
        # ImageField ya valida (vía Pillow) que el contenido sea una imagen
        # real; acá solo falta el límite de tamaño que sí tienen los demás
        # campos de archivo del sistema.
        if value and value.size > MAX_IMAGE_BYTES:
            raise serializers.ValidationError(
                _("La imagen no puede superar los %(mb)s MB.")
                % {"mb": MAX_IMAGE_BYTES // (1024 * 1024)}
            )
        return value
