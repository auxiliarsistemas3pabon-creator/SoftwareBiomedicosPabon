from django.contrib import admin

from ..models import WorkOrderCost


class WorkOrderCostInline(admin.TabularInline):

    model = WorkOrderCost
    extra = 0
    max_num = 1
    fields = ("labor_cost","spare_parts_cost","transport_cost","other_cost")
