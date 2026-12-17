from django.contrib import admin

from ..models import WorkOrderCost


@admin.register(WorkOrderCost)
class WorkOrderCostAdmin(admin.ModelAdmin):

    list_display = (
        "work_order",
        "labor_cost",
        "spare_parts_cost",
        "transport_cost",
        "other_cost"
    )
