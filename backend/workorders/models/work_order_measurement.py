from django.db import models

from equipment.models import EquipmentWorkOrder


class WorkOrderMeasurement(models.Model):

    work_order = models.ForeignKey(
        EquipmentWorkOrder,
        on_delete=models.CASCADE,
        related_name="measurements",
    )

    parameter = models.CharField(max_length=120)

    expected_value = models.CharField(max_length=100)

    measured_value = models.CharField(max_length=100)

    unit = models.CharField(max_length=20)

    passed = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.parameter} - {self.work_order.number}"
