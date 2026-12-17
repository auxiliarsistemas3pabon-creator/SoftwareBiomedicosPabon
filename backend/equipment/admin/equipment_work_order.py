from django.contrib import admin

from workorders.admin import (
    WorkOrderCostInline,
    WorkOrderEvidenceInline,
    WorkOrderMeasurementInline,
    WorkOrderSparePartInline,
)

from ..models import EquipmentWorkOrder


@admin.register(EquipmentWorkOrder)
class EquipmentWorkOrderAdmin(admin.ModelAdmin):

    list_display = (
        "number",
        "equipment",
        "service_type",
        "start_date",
        "end_date",
        "technician",
        "status",
    )

    list_filter = (
        "service_type",
        "status",
    )

    search_fields = (
        "number",
        "description",
        "equipment__name",
        "equipment__asset_tag",
        "technician__username",
        "technician__first_name",
        "technician__last_name",
    )

    ordering = (
        "-start_date",
    )

    autocomplete_fields = (
        "equipment",
        "technician",
    )

    readonly_fields = (
        "created_at",
    )

    fieldsets = (
        (
            "Identificación",
            {
                "fields":(
                    "number",
                    "equipment",
                )
            }
        ),
        (
            "Servicio",
            {
                "fields":(
                    "service_type",
                    "status",
                    "description",
                    "technician",
                )
            }
        ),
        (
            "Fechas",
            {
                "fields":(
                    "start_date",
                    "end_date",
                )
            },
        ),
        (
            "Informe",
            {
                "fields":(
                    "report",
                )
            },
        ),
        (
            "Auditoría",
            {
                "fields":(
                    "created_at",
                )
            }
        )
    )

    inlines = (
                WorkOrderSparePartInline,
                WorkOrderMeasurementInline,
                WorkOrderEvidenceInline,
                WorkOrderCostInline,
    )
