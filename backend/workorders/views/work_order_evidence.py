from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from common.permissions import HasRolePermission
from workorders.serializers import WorkOrderEvidenceSerializer

from ..models import WorkOrderEvidence
from .mixins import _WorkOrderChildScopedMixin


class WorkOrderEvidenceViewSet(_WorkOrderChildScopedMixin,viewsets.ModelViewSet):

    queryset = WorkOrderEvidence.objects.select_related(
        "work_order",
        "work_order__equipment",
    )

    serializer_class = WorkOrderEvidenceSerializer
    permission_classes = (IsAuthenticated, HasRolePermission)
    permission_resource = "work_orders"
    search_fields = (
        "description",
        "work_order__number",
    )

    ordering_fields = ("evidence_type","id")
    ordering = ("id",)
