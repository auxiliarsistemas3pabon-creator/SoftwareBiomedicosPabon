from django.db import models
from django.utils.translation import gettext_lazy as _

from ..managers import BrandManager


class Brand(models.Model):
    name = models.CharField(
        _("Nombre"),
        max_length=120,
        unique=True,
        db_index=True,
        help_text=_("Nombre comercial único de la marca."),
    )
    is_active = models.BooleanField(_("Activa"), default=True, db_index=True)
    created_at = models.DateTimeField(_("Creada"), auto_now_add=True)
    updated_at = models.DateTimeField(_("Actualizada"), auto_now=True)

    objects = BrandManager()

    class Meta:
        verbose_name = _("Marca")
        verbose_name_plural = _("Marcas")
        ordering = ["name"]
        indexes = [
            models.Index(fields=["name"], name="brand_name_idx"),
            models.Index(fields=["is_active"], name="brand_is_active_idx"),
        ]

    def __str__(self) -> str:
        return self.name
