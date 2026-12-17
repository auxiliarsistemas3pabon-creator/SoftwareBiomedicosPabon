from celery import shared_task

from ..models import Equipment
from ..serializers import EquipmentSerializer
from .alerts import _send_alert


@shared_task(name="equipment.tasks.check_equipment_expiry")
def check_equipment_expiry(equipment_id:int):
    eq = Equipment.objects.get(pk=equipment_id)
    _send_alert(EquipmentSerializer(eq).data)
