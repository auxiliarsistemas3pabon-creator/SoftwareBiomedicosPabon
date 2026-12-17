from django.db import models
from django.utils.translation import gettext_lazy as _


class EvidenceType(models.TextChoices):
    PHOTO = "PHOTO",_("Fotografía")
    VIDEO = "VIDEO",_("Video")
    DOCUMENT = "DOCUMENT",_("Documento")
    AUDIO = "AUDIO",_("Audio")
