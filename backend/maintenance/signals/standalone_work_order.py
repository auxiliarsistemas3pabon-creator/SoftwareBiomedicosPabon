"""Registro para órdenes creadas directamente."""
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone

from equipment.models import EquipmentWorkOrder
from users.models import UserRole

from ..models import MaintenanceKind, MaintenanceRecord


# EquipmentWorkOrder.service_type -> MaintenanceRecord.kind (dirección inversa,
# para la orden que se creó sin venir de un mantenimiento).
_RECORD_KIND_FROM_WO = {
    "PREVENTIVE": MaintenanceKind.PREVENTIVE,
    "CORRECTIVE": MaintenanceKind.CORRECTIVE,
    "CALIBRATION": MaintenanceKind.CALIBRATION,
    "INSTALLATION": MaintenanceKind.CORRECTIVE,
    "INSPECTION": MaintenanceKind.INSPECTION,
}


@receiver(post_save, sender=EquipmentWorkOrder)
def create_record_for_standalone_work_order(
    sender, instance: EquipmentWorkOrder, **kwargs
):
    """Cubre el tercer origen posible de una orden de trabajo: creada
    directamente desde "Órdenes de trabajo" (sin venir de una solicitud ni de
    un "Nuevo mantenimiento" con responsable) — el caso normal de un
    técnico/ingeniero que arranca su propio trabajo desde ahí. Sin esto,
    terminar la orden no dejaba ningún rastro en el historial de
    mantenimientos del equipo: las otras dos señales de este archivo y de
    scheduling/signals.py solo cubren los casos donde la orden SÍ tiene
    `schedule` o `maintenance_record` — "solo uno de los dos está poblado"
    según el comentario del modelo, dejando sin cubrir cuando ninguno lo está.
    """
    if instance.schedule_id or instance.maintenance_record_id:
        return  # esos casos ya los cubren las otras dos señales
    if instance.status != "FINISHED":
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

    record = MaintenanceRecord(
        equipment=instance.equipment,
        kind=_RECORD_KIND_FROM_WO.get(instance.service_type, MaintenanceKind.CORRECTIVE),
        date=timezone.localdate(),
        description=instance.description,
        assigned_engineer=tech if is_eng else None,
        assigned_technician=tech if (tech and not is_eng) else None,
        cost=cost,
    )
    # Marcador transitorio (no es un campo del modelo, no se persiste): evita
    # que sync_work_order_from_record cree una SEGUNDA orden para este mismo
    # registro al reaccionar a este mismo save() — ver el comentario ahí.
    record._from_standalone_work_order = True
    record.save()

    # Enlaza la orden al registro recién creado; el guard de arriba
    # (maintenance_record_id) evita que este mismo save() vuelva a disparar
    # esta función — sí dispara close_record_when_work_order_finished, que
    # de paso sincroniza fecha/costo, igual que para los otros dos orígenes.
    instance.maintenance_record = record
    instance.save(update_fields=["maintenance_record"])
