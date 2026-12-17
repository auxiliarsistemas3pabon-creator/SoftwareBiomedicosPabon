from typing import Any

from rest_framework import serializers

from common.file_validation import EVIDENCE_EXTENSIONS, validate_uploaded_file
from common.typing_meta import ModelSerializerMeta
from workorders.models import WorkOrderEvidence


class WorkOrderEvidenceSerializer(serializers.ModelSerializer[WorkOrderEvidence]):

    class Meta(ModelSerializerMeta):

        model: Any = WorkOrderEvidence

        fields = '__all__'

        read_only_fields = [
            "id",
        ]

    def validate_file(self,value):
        return validate_uploaded_file(value,allowed_extensions=EVIDENCE_EXTENSIONS)
