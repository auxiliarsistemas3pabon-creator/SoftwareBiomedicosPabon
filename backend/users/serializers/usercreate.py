from typing import Any

from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils.translation import gettext_lazy as _
from rest_framework import serializers

from common.typing_meta import ModelSerializerMeta

from ..models.role import UserRole
from ..models.user import User
from ..normalizers import normalize_email, normalize_text, normalize_username
from ..rules import assignable_roles


class UserCreateSerializer(serializers.ModelSerializer[User]):
    role_display = serializers.CharField(source="get_role_display", read_only=True)
    password = serializers.CharField(write_only=True, required=True, min_length=8)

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
            "password",
            "date_joined",
            "last_login",
        )
        read_only_fields = ("id", "role_display", "date_joined", "last_login")

    def validate_username(self, value: str) -> str:
        normalized = normalize_username(value)
        if not normalized:
            raise serializers.ValidationError(_("El nombre de usuario no puede estar vacío."))
        if User.objects.filter(username__iexact=normalized).exists():
            raise serializers.ValidationError(
                _("Ya existe un usuario con este nombre de usuario.")
            )
        return normalized

    def validate_email(self, value: str) -> str:
        normalized = normalize_email(value)
        if User.objects.filter(email__iexact=normalized).exists():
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
        if value not in assignable_roles(caller):
            if value == UserRole.SUPERADMIN:
                raise serializers.ValidationError(
                    _("Solo un superadministrador puede asignar este rol.")
                )
            raise serializers.ValidationError(_("No tienes permisos para asignar este rol."))
        return value

    def validate_password(self, value: str) -> str:
        try:
            validate_password(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(list(exc.messages)) from exc
        return value

    def create(self, validated_data):
        password = validated_data.pop("password")
        is_active = validated_data.pop("is_active", True)
        user = User.objects.create_user(password=password, **validated_data)
        if not is_active:
            user.is_active = False
            user.save(update_fields=["is_active"])
        return user
