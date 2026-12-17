from django.contrib import admin

from ..models import WorkOrderMeasurement


class WorkOrderMeasurementInline(admin.TabularInline):

    model = WorkOrderMeasurement
    extra = 0
    fields = ("parameter","expected_value","measured_value","unit","passed",)
