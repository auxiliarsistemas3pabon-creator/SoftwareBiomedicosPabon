from django.db import models
from django.utils.translation import gettext_lazy as _


class AuditAction(models.TextChoices):
    CREATE = "create",_("Creación")
    UPDATE = "update",_("Actualización")
    DELETE = "delete",_("Eliminación")
