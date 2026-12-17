"""Crea o reasigna la orden de trabajo de un mantenimiento."""
from datetime import datetime, time

from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone

from equipment.models import EquipmentWorkOrder

from ..models import MaintenanceKind, MaintenanceRecord


# MaintenanceRecord.kind -> EquipmentWorkOrder.service_type
_WO_SERVICE_TYPE = {
    MaintenanceKind.PREVENTIVE: "PREVENTIVE",
    MaintenanceKind.CORRECTIVE: "CORRECTIVE",
    MaintenanceKind.REPAIR: "CORRECTIVE",
    MaintenanceKind.CALIBRATION: "CALIBRATION",
    MaintenanceKind.INSPECTION: "INSPECTION",
}

_OPEN_STATUSES = ("PENDING", "IN_PROGRESS")


def _unique_wo_number(record: MaintenanceRecord) -> str:
    base = f"OT-{timezone.localdate():%Y%m%d}-M{record.pk}"
    number, i = base, 2
    while EquipmentWorkOrder.objects.filter(number=number).exists():
        number = f"{base}-{i}"
        i += 1
    return number


@receiver(post_save, sender=MaintenanceRecord)
def sync_work_order_from_record(sender, instance: MaintenanceRecord, **kwargs):
    """Si la gestión registra un mantenimiento con responsable (y no viene de
    una solicitud), se crea sola su orden de trabajo para que el técnico/
    ingeniero la ejecute desde "Órdenes de trabajo".
    """
    if instance.scheduled_maintenance_id:
        return  # ese caso lo cubre la señal de la solicitud
    if getattr(instance, "_from_standalone_work_order", False):
        # El registro nació de create_record_for_standalone_work_order (abajo):
        # esa orden ya existe y se está enlazando a este mismo registro justo
        # después de este create() — sin este freno, esta señal (disparada por
        # el propio create()) alcanza a crear una segunda orden para el mismo
        # registro antes de que la primera termine de enlazarse, y el enlace
        # posterior choca contra la restricción UNIQUE de maintenance_record.
        return

    assignee = instance.assigned_technician or instance.assigned_engineer
    if assignee is None:
        return

    existing = EquipmentWorkOrder.objects.filter(maintenance_record=instance).first()
    if existing is not None:
        if (
            existing.technician_id != assignee.id
            and existing.status in _OPEN_STATUSES
        ):
            existing.technician = assignee
            existing.save(update_fields=["technician"])
        return

    start = instance.date or timezone.localdate()
    EquipmentWorkOrder.objects.create(
        equipment=instance.equipment,
        number=_unique_wo_number(instance),
        service_type=_WO_SERVICE_TYPE.get(instance.kind, "CORRECTIVE"),
        start_date=timezone.make_aware(datetime.combine(start, time(8, 0))),
        description=instance.description,
        technician=assignee,
        status="PENDING",
        maintenance_record=instance,
    )
