from typing import Any

from rest_framework import serializers

from common.typing_meta import ModelSerializerMeta
from scheduling.models import MaintenanceSchedule


class _ScheduledMaintenanceMiniSerializer(serializers.ModelSerializer[MaintenanceSchedule]):
    """Representación mínima del agendamiento (read-only, anidada en MaintenanceRecord)."""

    class Meta(ModelSerializerMeta):
        model: Any = MaintenanceSchedule
        fields = ("id", "kind", "scheduled_date", "notes", "is_completed")
