"""Alerta cuando cambia la fecha de garantía."""
from django.db import transaction
from django.db.models.signals import post_save, pre_save
from django.dispatch import receiver

from ..models import Equipment


@receiver(pre_save,sender=Equipment)
def remember_warranty_change(sender,instance:Equipment,**kwargs) -> None:
    old = None
    if instance.pk:
        old = (
            Equipment.objects.filter(pk=instance.pk)
            .values_list("warranty_end_date",flat=True)
            .first()
        )
    instance._warranty_changed = old != instance.warranty_end_date


@receiver(post_save,sender=Equipment)
def alert_when_warranty_is_near(sender,instance:Equipment,created:bool,**kwargs) -> None:
    if instance.warranty_end_date is None:
        return
    if not (created or getattr(instance, "_warranty_changed", False)):
        return
    from ..tasks import check_equipment_expiry
    transaction.on_commit(
        lambda: check_equipment_expiry.delay(instance.pk)
    )
