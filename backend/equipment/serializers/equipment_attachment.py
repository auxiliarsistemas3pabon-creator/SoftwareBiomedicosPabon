from typing import Any

from rest_framework import serializers

from common.file_validation import ATTACHMENT_EXTENSIONS, validate_uploaded_file
from common.typing_meta import ModelSerializerMeta

from ..models import EquipmentAttachment


class EquipmentAttachmentSerializer(serializers.ModelSerializer[EquipmentAttachment]):

    uploaded_by_name = serializers.SerializerMethodField()

    class Meta(ModelSerializerMeta):

        model: Any = EquipmentAttachment

        fields = (
            "id",
            "equipment",
            "attachment_type",
            "title",
            "file",
            "uploaded_at",
            "uploaded_by",
            "uploaded_by_name",
        )

        read_only_fields = [
            "id",
            "uploaded_at",
            # Se fuerza server-side en EquipmentAttachmentViewSet.perform_create:
            # si fuera editable, cualquiera podría atribuir el archivo a otro
            # usuario arbitrario.
            "uploaded_by",
            "uploaded_by_name",
        ]

    def get_uploaded_by_name(self,obj):

        if not obj.uploaded_by:

            return None

        return obj.uploaded_by.get_full_name() or obj.uploaded_by.username

    def validate_file(self, value):
        return validate_uploaded_file(value, allowed_extensions=ATTACHMENT_EXTENSIONS)
