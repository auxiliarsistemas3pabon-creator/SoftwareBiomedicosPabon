from typing import TYPE_CHECKING

from django.db import models

from equipment.models import EquipmentWorkOrder


class WorkOrderSparePart(models.Model):
    if TYPE_CHECKING:
        work_order_id: int

    work_order = models.ForeignKey(
        EquipmentWorkOrder,
        on_delete=models.CASCADE,
        related_name="spare_parts",
    )

    name = models.CharField(max_length=150)

    reference = models.CharField(max_length=80)

    quantity = models.PositiveIntegerField()

    unit_cost = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )

    total_cost = models.DecimalField(
        max_digits=12,
        decimal_places=2,
    )

    def __str__(self):
        return f"{self.name} x{self.quantity} - {self.work_order}"
