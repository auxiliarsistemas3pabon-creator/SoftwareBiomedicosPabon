from typing import Any

from rest_framework import serializers

from common.typing_meta import ModelSerializerMeta

from ..models.user import User


class UserSerializer(serializers.ModelSerializer[User]):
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
