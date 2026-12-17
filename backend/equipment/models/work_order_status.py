from django.db import models
from django.utils.translation import gettext_lazy as _


class WorkOrderStatus(models.TextChoices):
    PENDING = "PENDING",_("Pendiente")
    IN_PROGRESS = "IN_PROGRESS",_("En proceso")
    FINISHED = "FINISHED", _("Terminada")
    CANCELLED = "CANCELLED",_("Cancelada")
