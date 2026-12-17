from typing import Any

from rest_framework import serializers

from common.typing_meta import ModelSerializerMeta
from maintenance.models import MaintenanceRecord


class _MaintenanceRecordMiniSerializer(serializers.ModelSerializer[MaintenanceRecord]):
    """Representación mínima del mantenimiento que cumplió un agendamiento."""

    class Meta(ModelSerializerMeta):
        model: Any = MaintenanceRecord
        fields = ("id", "kind", "date", "description", "cost")
