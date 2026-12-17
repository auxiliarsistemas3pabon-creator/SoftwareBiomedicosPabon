from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from common.permissions import HasRolePermission
from workorders.serializers import WorkOrderSparePartSerializer

from ..models import WorkOrderSparePart
from .mixins import _WorkOrderChildScopedMixin


class WorkOrderSparePartViewSet(_WorkOrderChildScopedMixin,viewsets.ModelViewSet):

    queryset = WorkOrderSparePart.objects.select_related(
        "work_order",
        "work_order__equipment",
    )

    serializer_class = WorkOrderSparePartSerializer
    permission_classes = (IsAuthenticated,HasRolePermission)
    permission_resource = "work_orders"

    filterset_fields = ("work_order",)
    search_fields = ("name","reference","work_order__number",)

    ordering_fields = ("name","quantity","unit_cost","total_cost")

    ordering = ("name",)
