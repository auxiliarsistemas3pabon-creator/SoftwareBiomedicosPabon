from django.db.models.deletion import ProtectedError
from django.utils.translation import gettext_lazy as _
from rest_framework import status, viewsets
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from common.permissions import HasRolePermission

from ..filters import BrandFilter
from ..models import Brand
from ..serializers import BrandSerializer


class BrandViewSet(viewsets.ModelViewSet):
    """CRUD de marcas. DELETE protegido si la marca tiene modelos asociados."""

    queryset = Brand.objects.all()
    serializer_class = BrandSerializer
    permission_classes = (IsAuthenticated, HasRolePermission)
    permission_resource = "equipment"
    filterset_class = BrandFilter
    search_fields = ("name",)
    ordering_fields = ("name", "created_at")
    ordering = ("name",)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        try:
            instance.delete()
        except ProtectedError:
            return Response(
                {"detail": _("No se puede eliminar la marca porque tiene modelos asociados.")},
                status=status.HTTP_409_CONFLICT,
            )
        return Response(status=status.HTTP_204_NO_CONTENT)
