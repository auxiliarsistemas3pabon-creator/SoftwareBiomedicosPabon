from django.db import models
from django.utils.translation import gettext_lazy as _


class ScheduledMaintenanceKind(models.TextChoices):
    PREVENTIVE = "PREVENTIVE", _("Mantenimiento preventivo")
    REPAIR = "REPAIR", _("Reparación")
