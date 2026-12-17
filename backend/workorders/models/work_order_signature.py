from typing import TYPE_CHECKING

from django.db import models

from equipment.models import EquipmentWorkOrder

from .signature_role import SignatureRole


class WorkOrderSignature(models.Model):
    if TYPE_CHECKING:
        def get_role_display(self) -> str: ...

    work_order = models.ForeignKey(
        EquipmentWorkOrder,
        on_delete=models.CASCADE,
        related_name="signatures",
    )

    role = models.CharField(
        max_length=20,
        choices=SignatureRole.choices,
    )

    signed_by = models.CharField(
        max_length=150,
    )

    signed_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.get_role_display()}: {self.signed_by}"
