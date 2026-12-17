"""Cierra el registro al terminar la orden."""
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone

from equipment.models import EquipmentWorkOrder


@receiver(post_save, sender=EquipmentWorkOrder)
def close_record_when_work_order_finished(
    sender, instance: EquipmentWorkOrder, **kwargs
):
    """Al terminar la orden, su registro entra al historial con la fecha real
    de ejecución y el costo del trabajo.
    """
    if not instance.maintenance_record_id or instance.status != "FINISHED":
        return

    record = instance.maintenance_record
    fields = ["date", "updated_at"]
    record.date = timezone.localdate()

    cost = getattr(instance, "cost", None)
    if cost is not None:
        record.cost = (
            cost.labor_cost
            + cost.spare_parts_cost
            + cost.transport_cost
            + cost.other_cost
        )
        fields.append("cost")

    record.save(update_fields=fields)
