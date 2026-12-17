from typing import Any

from rest_framework import serializers

from common.typing_meta import ModelSerializerMeta
from workorders.models import WorkOrderSignature


class WorkOrderSignatureSerializer(serializers.ModelSerializer[WorkOrderSignature]):

    class Meta(ModelSerializerMeta):

        model: Any = WorkOrderSignature

        fields = '__all__'

        read_only_fields = [
            "id",
            "signed_at",
        ]
