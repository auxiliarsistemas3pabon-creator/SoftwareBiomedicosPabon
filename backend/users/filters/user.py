from django_filters import rest_framework as filters

from ..models import User, UserRole, UserRole


class UserFilter(filters.FilterSet):
    role = filters.ChoiceFilter(choices=UserRole.choices)
    is_active = filters.BooleanFilter()

    class Meta:
        model = User
        fields = ("role", "is_active")
