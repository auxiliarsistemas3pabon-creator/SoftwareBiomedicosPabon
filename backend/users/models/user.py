# models/user.py

from typing import TYPE_CHECKING

from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils.translation import gettext_lazy as _

from .role import UserRole
from ..validators.phone import phone_validator
from ..managers.user import UserManager

class User(AbstractUser):
    if TYPE_CHECKING:
        def get_role_display(self) -> str: ... 

    email = models.CharField(_("Correo electrónico"),unique=True)
    first_name = models.CharField(_("Nombres"),max_length=150)
    last_name = models.CharField(_("Apellidos"),max_length=150)
    role = models.CharField(
        _("Rol"),
        choices=UserRole.choices,
        default=UserRole.TECNICO,
    ) 
    phone = models.CharField(
        _("Teléfono"),
        max_length=30,
        blank=True,
        validators=[phone_validator],
    )
    area = models.CharField(
        _("Área"),
        max_length=120,
        blank=True,
        help_text=_("Área de servicio del usuario (ej. Radiología). Vacío para el resto de roles."),
    )
    totp_secret = models.CharField(_("Secreto TOTP"),max_length=64,blank=True,editable=False)
    mfa_enabled = models.BooleanField(_("MFA activo"),default=False)

    REQUIRED_FIELDS = ["email","first_name","last_name","role"]

    objects = UserManager()

    class Meta:
        verbose_name = _("Usuario")
        verbose_name_plural = _("Usuarios")
        ordering = ["username"]
        indexes = [
            models.Index(fields=["role"],name="user_role_idx"),
            models.Index(fields=["is_active"],name="user_is_active_idx"),
            models.Index(fields=["email"],name="user_email_idx"),
        ]

    def __str__(self) -> str:
        return f"{self.username} ({self.get_role_display()})"

    @property
    def is_admin_role(self) -> bool:
        return self.role in {UserRole.SUPERADMIN, UserRole.ADMIN}