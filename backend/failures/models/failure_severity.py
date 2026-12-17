from django.db import models
from django.utils.translation import gettext_lazy as _


class FailureSeverity(models.TextChoices):
    LOW = "LOW", _("Baja")
    MEDIUM = "MEDIUM", _("Media")
    HIGH = "HIGH", _("Alta")
    CRITICAL = "CRITICAL", _("Crítica")
