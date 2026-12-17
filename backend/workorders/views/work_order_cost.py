from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from common.permissions import HasRolePermission
from workorders.serializers import WorkOrderCostSerializer

from ..models import WorkOrderCost
from .mixins import _WorkOrderChildScopedMixin


class WorkOrderCostViewSet(_WorkOrderChildScopedMixin,viewsets.ModelViewSet):
    queryset = WorkOrderCost.objects.select_related(
        "work_order",
        "work_order__equipment",
    )

    serializer_class = WorkOrderCostSerializer
    permission_classes = (IsAuthenticated,HasRolePermission)
    search_fields = (
        "work_order__number",
        "work_order__equipment__name",
    )

    ordering_fields = (
        "labor_cost",
        "spare_parts_cost",
        "transport_cost",
        "other_cost",
    )

    ordering = ("work_order",)
