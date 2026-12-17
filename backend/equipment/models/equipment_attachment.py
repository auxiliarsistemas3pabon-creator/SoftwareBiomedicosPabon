from django.db import models

from .attachment_type import AttachmentType
from .equipment import Equipment


class EquipmentAttachment(models.Model):

    equipment = models.ForeignKey(
        Equipment,
        on_delete=models.CASCADE,
        related_name="attachments",
    )

    attachment_type = models.CharField(
        max_length=30,
        choices=AttachmentType.choices,
    )

    title = models.CharField(
        max_length=150,
    )

    file = models.FileField(
        upload_to="equipment/files/",
    )

    uploaded_at = models.DateTimeField(
        auto_now_add=True,
    )

    uploaded_by = models.ForeignKey(
        "users.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="equipment_attachments"
    )

    def __str__(self):

        return self.title
