from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from common.permissions import HasRolePermission
from workorders.serializers import WorkOrderSignatureSerializer

from ..models import WorkOrderSignature
from .mixins import _WorkOrderChildScopedMixin


class WorkOrderSignatureViewSet(_WorkOrderChildScopedMixin,viewsets.ModelViewSet):
    queryset = WorkOrderSignature.objects.select_related(
        "work_order",
        "work_order__equipment",
    )

    serializer_class = WorkOrderSignatureSerializer
    permission_classes = (IsAuthenticated,HasRolePermission)
    permission_resource = "work_orders"

    filterset = ("work_order","role")
    search_fields = ("signed_by","role","work_order__number")
    ordering_fields = (
        "role",
        "signed_at",
    )

    ordering = ("-signed_at",)
