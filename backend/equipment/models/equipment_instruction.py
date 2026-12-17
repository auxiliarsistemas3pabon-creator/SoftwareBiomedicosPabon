from django.db import models

from .equipment import Equipment
from .instruction_type import InstructionType


class EquipmentInstruction(models.Model):

    equipment = models.ForeignKey(
        Equipment,
        on_delete=models.CASCADE,
        related_name="instructions",
    )

    instruction_type = models.CharField(
        max_length=20,
        choices=InstructionType.choices,
        default=InstructionType.PREVENTIVE,
    )

    sequence = models.PositiveIntegerField()

    activity = models.TextField()

    class Meta:

        ordering = ["instruction_type","sequence"]

    def __str__(self):

        return f"{self.equipment.name} - {self.sequence}"
