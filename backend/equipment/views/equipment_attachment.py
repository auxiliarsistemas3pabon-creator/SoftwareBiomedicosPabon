from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from common.permissions import HasRolePermission

from ..models import EquipmentAttachment
from ..serializers import EquipmentAttachmentSerializer


class EquipmentAttachmentViewSet(viewsets.ModelViewSet):

    """CRUD de archivos adjuntos de equipos."""

    queryset = EquipmentAttachment.objects.select_related(
        "equipment",
        "uploaded_by",
    )

    serializer_class = EquipmentAttachmentSerializer
    permission_classes = (IsAuthenticated, HasRolePermission)
    permission_resource = "equipment"

    search_fields = ("title","equipment__name","equipment__asset_tag")

    ordering_fields = ("title","uploaded_at",)

    ordering = ("-uploaded_at",)

    def perform_create(self, serializer):
        # `uploaded_by` es read-only en el serializer justamente para que no
        # se pueda setear desde el request; se fija acá al usuario real.
        serializer.save(uploaded_by=self.request.user)
