"""Estado del equipo según sus solicitudes abiertas."""
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from ..models import MaintenanceSchedule, ScheduledMaintenanceKind


_BUSY_EQUIPMENT_STATUSES = ("IN_MAINTENANCE", "IN_REPAIR")


def _sync_equipment_status_from_schedules(equipment) -> None:
    """Al solicitar preventivo o reparación, el equipo pasa a En mantenimiento
    o En reparación. Si no queda ninguna abierta, vuelve a Operativo.

    No pisa un equipo Fuera de servicio. Si hay preventivo y reparación
    abiertos a la vez, gana En reparación.
    """
    from equipment.models import Equipment, EquipmentStatus

    equipment_id = getattr(equipment, "pk", None) or getattr(
        equipment, "id", equipment
    )
    if not equipment_id:
        return

    current = (
        Equipment.objects.filter(pk=equipment_id)
        .values_list("status", flat=True)
        .first()
    )
    if current is None or current == EquipmentStatus.INACTIVE:
        return

    open_requests = MaintenanceSchedule.objects.filter(
        equipment_id=equipment_id,
        is_completed=False,
    )
    if open_requests.filter(kind=ScheduledMaintenanceKind.REPAIR).exists():
        target = EquipmentStatus.IN_REPAIR
    elif open_requests.filter(kind=ScheduledMaintenanceKind.PREVENTIVE).exists():
        target = EquipmentStatus.IN_MAINTENANCE
    elif current in _BUSY_EQUIPMENT_STATUSES:
        target = EquipmentStatus.ACTIVE
    else:
        return

    if current != target:
        Equipment.objects.filter(pk=equipment_id).update(status=target)


@receiver(post_save, sender=MaintenanceSchedule)
def sync_equipment_status_from_schedule(
    sender, instance: MaintenanceSchedule, **kwargs
):
    """Crear, programar o cumplir la solicitud actualiza el estado del
    equipo para los filtros de Equipos."""
    _sync_equipment_status_from_schedules(instance.equipment)


@receiver(post_delete, sender=MaintenanceSchedule)
def sync_equipment_status_on_schedule_delete(
    sender, instance: MaintenanceSchedule, **kwargs
):
    _sync_equipment_status_from_schedules(instance.equipment)
