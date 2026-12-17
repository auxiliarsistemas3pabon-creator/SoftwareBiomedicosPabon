from django.db import models
from django.utils.translation import gettext_lazy as _


class ProviderType(models.TextChoices):
    IMPORMESAN = "IMPORMESAN",_("Impormesan")
    INVERMEDICA = "INVERMEDICA",_("Invermedica")
    SIEMENS = "SIEMENS",_("SIEMENS")
    GENERAL_ELECTRIC_HEALTHRARE = "GENERAL_ELECTRIC_HEALTHRARE",_("General electric healthare")
    TOP_MEDICAL_SYSTEMS = "TOP_MEDICAL_SYSTEMS",_("Top Medical Systems")
    STRYKER = "STRYKER",_("Stryker")
    BIOTRONITECH = "BIOTRONITECH",_("Biotronitech")
    C_MEDICAL = "C_MEDICAL",_("C Medical")
    MEDICAH = "MEDICAH",_("Medicah")
    RX_SAS = "RX_SAS",_("Rx S.A.S")
    DRAGER_COLOMBIA = "DRAGER_COLOMBIA",_("Drager Colombia")
