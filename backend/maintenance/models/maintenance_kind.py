from django.db import models
from django.utils.translation import gettext_lazy as _


class MaintenanceKind(models.TextChoices):
    PREVENTIVE = "PREVENTIVE", _("Mantenimiento preventivo")
    CORRECTIVE = "CORRECTIVE", _("Mantenimiento correctivo")
    REPAIR = "REPAIR", _("Reparación mayor")
    CALIBRATION = "CALIBRATION", _("Calibración")
    INSPECTION = "INSPECTION", _("Inspección")
