from django.db import models
from django.utils.translation import gettext_lazy as _


class RiskClass(models.TextChoices):
    I = "I", _("Clase I — riesgo bajo")  # noqa: E741
    IIA = "IIA", _("Clase IIA — riesgo moderado")
    IIB = "IIB", _("Clase IIB — riesgo moderado-alto")
    III = "III", _("Clase III — riesgo alto")
