from typing import Any

from django.utils.translation import gettext_lazy as _
from rest_framework import serializers

from common.typing_meta import ModelSerializerMeta

from ..models import Brand


class BrandSerializer(serializers.ModelSerializer[Brand]):
    class Meta(ModelSerializerMeta):
        model: Any = Brand
        fields = (
            "id",
            "name",
            "is_active",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")
        extra_kwargs = {
            # El mensaje de unicidad y de "vacío" lo controla validate_name (en español).
            "name": {"validators": [], "trim_whitespace": False},
        }

    def validate_name(self, value: str) -> str:
        normalized = " ".join(value.split()).strip()
        if not normalized:
            raise serializers.ValidationError(_("El nombre no puede estar vacío."))

        queryset = Brand.objects.filter(name__iexact=normalized)
        if self.instance is not None:
            queryset = queryset.exclude(pk=self.instance.pk)
        if queryset.exists():
            raise serializers.ValidationError(_("Ya existe una marca con este nombre."))
        return normalized
