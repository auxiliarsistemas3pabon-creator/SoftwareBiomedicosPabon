from django.db import models

from equipment.models import EquipmentWorkOrder


class WorkOrderCost(models.Model):

    work_order = models.OneToOneField(
        EquipmentWorkOrder,
        on_delete=models.CASCADE,
        related_name='cost',
    )

    labor_cost = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0,
    )

    spare_parts_cost = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0,
    )

    transport_cost = models.DecimalField(
        max_digits=12,
        decimal_places=12,
        default=0,
    )

    other_cost = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0,
    )

    def __str__(self):
        return f"Costos de {self.work_order.number}"
