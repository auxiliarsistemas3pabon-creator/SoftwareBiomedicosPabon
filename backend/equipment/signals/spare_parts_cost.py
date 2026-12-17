"""Sincroniza el costo de repuestos de la OT."""
from decimal import Decimal

from django.db.models import Sum
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from workorders.models import WorkOrderCost, WorkOrderSparePart


def _sync_spare_parts_cost(work_order_id: int) -> None:
    """El costo de repuestos de la OT es la suma de las líneas, no un dato suelto."""
    total = WorkOrderSparePart.objects.filter(
        work_order_id=work_order_id
    ).aggregate(s=Sum("total_cost"))["s"] or Decimal("0.00")
    cost, _created = WorkOrderCost.objects.get_or_create(
        work_order_id=work_order_id
    )
    if cost.spare_parts_cost != total:
        cost.spare_parts_cost = total
        cost.save(update_fields=["spare_parts_cost"])


@receiver(post_save, sender=WorkOrderSparePart)
def update_cost_on_spare_part_save(sender, instance: WorkOrderSparePart, **kwargs) -> None:
    _sync_spare_parts_cost(instance.work_order_id)


@receiver(post_delete, sender=WorkOrderSparePart)
def update_cost_on_spare_part_delete(sender, instance: WorkOrderSparePart, **kwargs) -> None:
    _sync_spare_parts_cost(instance.work_order_id)
