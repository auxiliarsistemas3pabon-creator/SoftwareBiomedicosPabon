from django.db import models
from django.utils.translation import gettext_lazy as _


class UserRole(models.TextChoices):
    SUPERADMIN = "superadmin",_("Superadministrador")
    ADMIN = "admin",_("Administrador")
    COORDINADOR = "coordinador",_("Coordinador")
    INGENIERO = "ingeniero",_("Ingeniero biomédico")
    TECNICO = "tecnico",_("Tecnico")
    USUARIO = "usuario",_("Usuario")
