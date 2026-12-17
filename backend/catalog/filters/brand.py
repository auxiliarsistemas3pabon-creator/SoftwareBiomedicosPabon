from django_filters import rest_framework as filters

from ..models import Brand


class BrandFilter(filters.FilterSet):
    is_active = filters.BooleanFilter(field_name="is_active")

    class Meta:
        model = Brand
        fields = ("is_active",)
