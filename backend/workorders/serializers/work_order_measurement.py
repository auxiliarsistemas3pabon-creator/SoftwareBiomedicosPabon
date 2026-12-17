from typing import Any

from rest_framework import serializers

from common.typing_meta import ModelSerializerMeta
from workorders.models import WorkOrderMeasurement


class WorkOrderMeasurementSerializer(serializers.ModelSerializer[WorkOrderMeasurement]):

    class Meta(ModelSerializerMeta):

        model: Any = WorkOrderMeasurement

        fields = '__all__'

        read_only_fields = [
            "id",
        ]
