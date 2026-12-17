from django.db import models

from .equipment import Equipment


class EquipmentCertificate(models.Model):

    equipment = models.ForeignKey(
        Equipment,
        on_delete=models.CASCADE,
        related_name="certificates",
    )

    certificate_number = models.CharField(
        max_length=80,
        db_index=True,
    )

    certificate_date = models.DateField()

    responsible = models.CharField(
        max_length=150,
    )

    observations = models.TextField(
        blank=True,
    )

    file = models.FileField(
        upload_to="equipment/certificates/",
        blank=True,
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:

        ordering = ["-certificate_date"]

    def __str__(self):
        return self.certificate_number
