"""Crea o reasigna la orden de trabajo de una solicitud."""
from datetime import datetime, time

from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone

from equipment.models import EquipmentWorkOrder

from ..models import MaintenanceSchedule, ScheduledMaintenanceKind


# Solicitud (kind) -> Orden de trabajo (service_type) / Registro (kind)
_WO_SERVICE_TYPE = {
    ScheduledMaintenanceKind.PREVENTIVE: "PREVENTIVE",
    ScheduledMaintenanceKind.REPAIR: "CORRECTIVE",
}

_OPEN_STATUSES = ("PENDING", "IN_PROGRESS")


def _unique_wo_number(schedule: MaintenanceSchedule) -> str:
    base = f"OT-{timezone.localdate():%Y%m%d}-{schedule.pk}"
    number = base
    i = 2
    while EquipmentWorkOrder.objects.filter(number=number).exists():
        number = f"{base}-{i}"
        i += 1
    return number


@receiver(post_save, sender=MaintenanceSchedule)
def sync_work_order_from_schedule(sender, instance: MaintenanceSchedule, **kwargs):
    """Al asignar responsable a una solicitud, crea (o reasigna) su orden de
    trabajo para que el técnico/ingeniero la ejecute desde "Órdenes de trabajo".
    """
    if instance.is_completed:
        return

    assignee = instance.assigned_technician or instance.assigned_engineer
    if assignee is None:
        return

    existing = EquipmentWorkOrder.objects.filter(schedule=instance).first()
    if existing is not None:
        if (
            existing.technician_id != assignee.id
            and existing.status in _OPEN_STATUSES
        ):
            existing.technician = assignee
            existing.save(update_fields=["technician"])
        return

    start = instance.scheduled_date or timezone.localdate()
    EquipmentWorkOrder.objects.create(
        equipment=instance.equipment,
        number=_unique_wo_number(instance),
        service_type=_WO_SERVICE_TYPE.get(instance.kind, "CORRECTIVE"),
        start_date=timezone.make_aware(datetime.combine(start, time(8, 0))),
        description=(instance.notes or instance.get_kind_display()),
        technician=assignee,
        status="PENDING",
        schedule=instance,
    )
