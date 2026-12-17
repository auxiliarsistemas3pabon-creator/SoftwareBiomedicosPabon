from django.contrib import admin

from ..models import WorkOrderMeasurement


@admin.register(WorkOrderMeasurement)
class WorkOrderMeasurementAdmin(admin.ModelAdmin):

    list_display = (
        "parameter",
        "work_order",
        "expected_value",
        "measured_value",
        "unit",
        "passed"
    )

    list_filter = (
        "passed",
    )

    search_fields = (
        "parameter",
        "expected_value",
        "measured_value",
        "unit",
        "work_order__number",
    )

    autocomplete_fields = (
        "work_order",
    )
