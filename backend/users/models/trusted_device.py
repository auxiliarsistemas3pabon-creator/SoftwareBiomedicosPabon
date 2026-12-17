from typing import TYPE_CHECKING

from django.db import models
from django.utils.translation import gettext_lazy as _

from .user import User

class TrustedDevice(models.Model):
    """Navegador/dispositivo registrado tras superar el MFA. Solo se guarda el
    hash del token; el token en claro vive en una cookie httpOnly del navegador."""

    if TYPE_CHECKING:
        user_id: int

    user = models.ForeignKey(User,on_delete=models.CASCADE,related_name="trusted_devices")
    token_hash = models.CharField(max_length=64,unique=True)
    user_agent = models.CharField(max_length=300,blank=True)
    ip_address = models.GenericIPAddressField(null=True,blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    last_used_at = models.DateTimeField(auto_now_add=True)
    revoked = models.BooleanField(default=False)

    class Meta:
        verbose_name = _("Dispositivo registrado")
        verbose_name_plural = _("Dispositivos registrados")
        ordering = ["-last_used_at"]

    
    def __str__(self):
        return f"{self.user_id} - {self.user_agent[:40]}"