from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils.translation import gettext_lazy as _
from rest_framework import serializers


class PasswordChangeSerializer(serializers.Serializer):
    current_password = serializers.CharField(required=False, write_only=True)
    new_password = serializers.CharField(required=True, write_only=True, min_length=8)

    def validate_new_password(self, value: str) -> str:
        target = self.context.get("target_user")
        try:
            validate_password(value, user=target)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(list(exc.messages)) from exc
        return value

    def validate(self, attrs):
        request = self.context.get("request")
        target = self.context.get("target_user")
        caller = getattr(request, "user", None)

        is_self = caller is not None and target is not None and caller.pk == target.pk

        if is_self and target is not None:
            current = attrs.get("current_password")
            if not current:
                raise serializers.ValidationError(
                    {"current_password": _("Este campo es requerido para cambiar tu propia contraseña.")}
                )
            if not target.check_password(current):
                raise serializers.ValidationError(
                    {"current_password": _("La contraseña actual es incorrecta.")}
                )
        return attrs
