from typing import Any

from rest_framework import serializers

from common.file_validation import CERTIFICATE_EXTENSIONS, validate_uploaded_file
from common.typing_meta import ModelSerializerMeta

from ..models import EquipmentCertificate


class EquipmentCertificateSerializer(serializers.ModelSerializer[EquipmentCertificate]):

    class Meta(ModelSerializerMeta):

        model: Any = EquipmentCertificate

        fields = "__all__"

        read_only_fields = [
            "id",
            "created_at",
        ]

    def validate_file(self, value):
        return validate_uploaded_file(value, allowed_extensions=CERTIFICATE_EXTENSIONS)
