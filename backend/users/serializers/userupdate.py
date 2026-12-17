from typing import Any

from django.utils.translation import gettext_lazy as _
from rest_framework import serializers

from common.typing_meta import ModelSerializerMeta

from ..models.user import User
from ..normalizers import normalize_email, normalize_text, normalize_username
from ..rules import can_change_role


class UserUpdateSerializer(serializers.ModelSerializer[User]):
    role_display = serializers.CharField(source="get_role_display", read_only=True)

    class Meta(ModelSerializerMeta):
        model: Any = User
        fields = (
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "role",
            "role_display",
            "phone",
            "area",
            "is_active",
            "date_joined",
            "last_login",
        )
        read_only_fields = ("id", "role_display", "date_joined", "last_login")

    def validate_username(self, value: str) -> str:
        normalized = normalize_username(value)
        if not normalized:
            raise serializers.ValidationError(_("El nombre de usuario no puede estar vacío."))
        qs = User.objects.filter(username__iexact=normalized)
        if self.instance is not None:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError(
                _("Ya existe un usuario con este nombre de usuario.")
            )
        return normalized

    def validate_email(self, value: str) -> str:
        normalized = normalize_email(value)
        qs = User.objects.filter(email__iexact=normalized)
        if self.instance is not None:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError(
                _("Ya existe un usuario con este correo electrónico.")
            )
        return normalized

    def validate_first_name(self, value: str) -> str:
        normalized = normalize_text(value)
        if not normalized:
            raise serializers.ValidationError(_("Los nombres no pueden estar vacíos."))
        return normalized

    def validate_last_name(self, value: str) -> str:
        normalized = normalize_text(value)
        if not normalized:
            raise serializers.ValidationError(_("Los apellidos no pueden estar vacíos."))
        return normalized

    def validate_role(self, value: str) -> str:
        caller = getattr(self.context.get("request"), "user", None)
        target = self.instance
        if target is not None and value != target.role and not can_change_role(caller, target):
            raise serializers.ValidationError(_("Solo un superadministrador puede cambiar roles."))
        return value
