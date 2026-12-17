from django.contrib import admin

from ..models import EquipmentWorkOrder


class EquipmentWorkOrderInline(admin.TabularInline):

    model = EquipmentWorkOrder
    extra = 0
    fields = ("number","service_type","start_date","end_date","technician","status",)
    show_change_link = True
    ordering = ("-start_date",)
