from django.db import models
from django.utils.translation import gettext_lazy as _


class AttachmentType(models.TextChoices):
    LIFE_SHEET = "LIFE_SHEET",_("Hoja de Vida")
    MANUAL = "MANUAL",_("Manual")
    PHOTO = "PHOTO", _("Fotografía")
    CERTIFICATE = "CERTIFICATE", _("Certificado")
    WARRANTY = "WARRANTY", _("Garantía")
    PURCHASE = "PURCHASE", _("Compra")
    OTHER = "OTHER",_("Otro")
