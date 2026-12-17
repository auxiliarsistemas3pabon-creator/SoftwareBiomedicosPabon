from django.db import models
from django.utils.translation import gettext_lazy as _


class TechnologyType(models.TextChoices):
    ELECTRONIC = "ELECTRONIC",_("Electrónico")
    ELECTROMEDICAL = "ELECTROMEDICAL",("Electromédico")
    MECHANICAL = "MECHANICAL",_("Mecánico")
    MIXED = "MIXED",_("Mixto")
    OTHER = "OTHER",_("Otro")
