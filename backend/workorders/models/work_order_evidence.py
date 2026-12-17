from typing import TYPE_CHECKING

from django.db import models

from equipment.models import EquipmentWorkOrder

from .evidence_type import EvidenceType


class WorkOrderEvidence(models.Model):
    if TYPE_CHECKING:
        def get_evidence_type_display(self) -> str: ...

    work_order = models.ForeignKey(
        EquipmentWorkOrder,
        on_delete=models.CASCADE,
        related_name="evidences",
    )

    evidence_type = models.CharField(
        max_length=20,
        choices=EvidenceType.choices
    )

    description = models.CharField(max_length=250)

    file = models.FileField(
        upload_to="equipment/evidence/",
        blank=True,
    )

    def __str__(self):
        return f"{self.get_evidence_type_display()} - {self.work_order.number}"
