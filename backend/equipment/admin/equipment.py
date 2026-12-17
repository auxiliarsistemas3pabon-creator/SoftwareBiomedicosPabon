from django.contrib import admin
from django.utils.translation import gettext_lazy as _

from ..models import Equipment
from .equipment_attachment_inline import EquipmentAttachmentInline
from .equipment_certificate_inline import EquipmentCertificateInline
from .equipment_instruction_inline import EquipmentInstructionInline
from .equipment_work_order_inline import EquipmentWorkOrderInline


# ==========================================
# EQUIPMENT
# ==========================================
@admin.register(Equipment)
class EquipmentAdmin(admin.ModelAdmin):
    list_display = ("name","asset_tag","serial","equipment_model","technology_type","risk_class","status","purchase_date","mtbf_hours","mttr_hours","created_at",)
    list_filter = ("status","technology_type","risk_class","biomedical_classification","electrical_safety_class","electrical_safety_type",)
    search_fields = ("name","asset_tag","serial","software_identifier","manufacturer","owner","client_name","equipment_model__name","equipment_model__brand__name",)
    ordering = ("name",)
    readonly_fields = ("qr_code","mtbf_hours","mttr_hours", "created_at", "updated_at")
    autocomplete_fields = ("equipment_model",)
    fieldsets = (
        (_("Identificación"), {"fields": ("name", "asset_tag","serial","internal_code","software_identifier")}),
        (_("Clasificación"),{"fields":("equipment_model","branch","branch_text","technology_type","biomedical_classification","risk_class",)}),
        (_("Información del equipo"),{"fields":("manufacturer","owner","client_name","department","city","area","location","observations")}),
        (_("Adquisición"),{"fields":("purchase_date","equipment_cost","manufacture_date","start_use_date")}),
        (_("Garantía"),{"fields":("warranty_start_date","warranty_end_date")}),
        (_("Mantenimiento"),{"fields":("maintenance_provider","maintenance_frequency_months","last_preventive","next_preventive","corrective_count")},),
        (_("Calibración"),{"fields":("calibration_date","calibration_frequency_months","last_calibration","next_calibration")},),
        (_("Seguridad eléctrica"),{"fields":("invima_registration","ecri")}),
        (_("Vida útil"),{"fields":("life_use_years",)}),
        (_("Estado"),{"fields":("status",)}),
        (_("Archivos"),{"fields":("equipment_image","life_sheet_pdf","qr_code")}),
        (_("Confiabilidad"),{"fields":("mtbf_hours","mttr_hours")}),
        (_("Auditoría"), {"fields": ("created_at", "updated_at")}),
    )

    inlines = (
        EquipmentInstructionInline,
        EquipmentCertificateInline,
        EquipmentAttachmentInline,
        EquipmentWorkOrderInline
    )
