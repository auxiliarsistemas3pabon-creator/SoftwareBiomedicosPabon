from django.db import models
from django.utils.translation import gettext_lazy as _


class InstructionType(models.TextChoices):
    PREVENTIVE = "PREVENTIVE",_("Preventivo")
    CORRECTIVE = "CORRECTIVE",_("Correctivo")
    CALIBRATION = "CALIBRATION",_("Calibración")
