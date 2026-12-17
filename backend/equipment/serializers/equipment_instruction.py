from typing import Any

from rest_framework import serializers

from common.typing_meta import ModelSerializerMeta

from ..models import EquipmentInstruction


class EquipmentInstructionSerializer(serializers.ModelSerializer[EquipmentInstruction]):

    class Meta(ModelSerializerMeta):

        model: Any = EquipmentInstruction
        fields = '__all__'

        read_only_fields = [
            "id",
        ]
