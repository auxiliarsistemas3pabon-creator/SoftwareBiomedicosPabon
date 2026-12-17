"""Notifica al crear o asignar una solicitud."""
from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver

from ..models import MaintenanceSchedule
from ..tasks import send_schedule_notification


@receiver(pre_save, sender=MaintenanceSchedule)
def remember_previous_assignees(sender, instance: MaintenanceSchedule, **kwargs):
    """Guarda el asignado anterior para saber si Guardar acaba de asignar."""
    if not instance.pk:
        instance._previous_engineer_id = None
        instance._previous_technician_id = None
        return
    previous = (
        MaintenanceSchedule.objects.filter(pk=instance.pk)
        .values("assigned_engineer_id", "assigned_technician_id")
        .first()
    )
    if previous is None:
        instance._previous_engineer_id = None
        instance._previous_technician_id = None
        return
    instance._previous_engineer_id = previous["assigned_engineer_id"]
    instance._previous_technician_id = previous["assigned_technician_id"]


@receiver(post_save, sender=MaintenanceSchedule)
def trigger_schedule_notification(sender, instance: MaintenanceSchedule, created: bool, **kwargs):
    if created:
        send_schedule_notification.delay(instance.pk)
        return
    previous_engineer = getattr(instance, "_previous_engineer_id", None)
    previous_technician = getattr(instance, "_previous_technician_id", None)
    assigned_now = instance.assigned_engineer_id or instance.assigned_technician_id
    assignment_changed = (
        instance.assigned_engineer_id != previous_engineer
        or instance.assigned_technician_id != previous_technician
    )
    if assigned_now and assignment_changed:
        send_schedule_notification.delay(instance.pk)
