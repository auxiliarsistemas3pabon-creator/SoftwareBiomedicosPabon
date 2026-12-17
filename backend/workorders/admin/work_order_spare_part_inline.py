from django.contrib import admin

from ..models import WorkOrderSparePart


class WorkOrderSparePartInline(admin.TabularInline):

    model = WorkOrderSparePart
    extra = 0
    fields = ("name","reference","quantity","unit_cost","total_cost",)
