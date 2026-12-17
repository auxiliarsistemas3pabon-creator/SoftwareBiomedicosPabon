from typing import Any

from rest_framework import serializers

from common.typing_meta import ModelSerializerMeta
from users.models import User


class _AssignedUserSerializer(serializers.ModelSerializer[User]):
    """Representación mínima del usuario asignado (read-only, anidada)."""

    full_name = serializers.SerializerMethodField()
    role_display = serializers.CharField(source="get_role_display", read_only=True)

    class Meta(ModelSerializerMeta):
        model: Any = User
        fields = ("id", "username", "full_name", "role", "role_display")

    def get_full_name(self, obj: User) -> str:
        return f"{obj.first_name} {obj.last_name}".strip()
