"""Cumple la solicitud al terminar su orden."""
from django.db import transaction
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone

from equipment.models import EquipmentWorkOrder
from maintenance.models import MaintenanceKind, MaintenanceRecord
from users.models import UserRole

from ..models import ScheduledMaintenanceKind


_RECORD_KIND = {
    ScheduledMaintenanceKind.PREVENTIVE: MaintenanceKind.PREVENTIVE,
    ScheduledMaintenanceKind.REPAIR: MaintenanceKind.REPAIR,
}


@receiver(post_save, sender=EquipmentWorkOrder)
def close_schedule_when_work_order_finished(
    sender, instance: EquipmentWorkOrder, **kwargs
):
    """Al marcar la orden como Terminada, la solicitud de origen queda cumplida
    y se deja el registro en el historial de mantenimientos.
    """
    if not instance.schedule_id or instance.status != "FINISHED":
        return

    schedule = instance.schedule
    if schedule.is_completed:
        return

    with transaction.atomic():
        schedule.is_completed = True
        schedule.save(update_fields=["is_completed", "updated_at"])

        if MaintenanceRecord.objects.filter(scheduled_maintenance=schedule).exists():
            return

        tech = instance.technician
        is_eng = tech is not None and tech.role == UserRole.INGENIERO
        wo_cost = getattr(instance, "cost", None)
        cost = None
        if wo_cost is not None:
            cost = (
                wo_cost.labor_cost
                + wo_cost.spare_parts_cost
                + wo_cost.transport_cost
                + wo_cost.other_cost
            )
        MaintenanceRecord.objects.create(
            equipment=instance.equipment,
            kind=_RECORD_KIND.get(schedule.kind, MaintenanceKind.CORRECTIVE),
            date=timezone.localdate(),
            description=instance.description,
            assigned_engineer=tech if is_eng else None,
            assigned_technician=tech if (tech and not is_eng) else None,
            cost=cost,
            scheduled_maintenance=schedule,
        )
