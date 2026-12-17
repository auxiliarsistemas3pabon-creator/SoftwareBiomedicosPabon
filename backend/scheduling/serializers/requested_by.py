from typing import Any

from rest_framework import serializers

from common.typing_meta import ModelSerializerMeta
from users.models import User


class _RequestedBySerializer(serializers.ModelSerializer[User]):
    """Quién creó la solicitud (read-only, anidado)."""

    full_name = serializers.SerializerMethodField()

    class Meta(ModelSerializerMeta):
        model: Any = User
        fields = ("id", "username", "full_name", "area")

    def get_full_name(self, obj: User) -> str:
        return f"{obj.first_name} {obj.last_name}".strip()
