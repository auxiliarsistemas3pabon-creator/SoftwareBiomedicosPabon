from celery import shared_task

from ..models import Equipment
from ..serializers import EquipmentSerializer
from .alerts import _send_alert


@shared_task(name="equipment.tasks.verify_equipment_expiry")
def verify_equipment_expiry():
    """
    Valida si un equipo
    expiro.
    """
    print('Task running')
    equipments = Equipment.objects.all()
    print(equipments)
    serializer = EquipmentSerializer(equipments,many=True)
    for equipment in serializer.data:
        _send_alert(equipment)
