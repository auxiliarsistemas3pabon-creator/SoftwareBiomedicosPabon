from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from common.permissions import HasRolePermission
from workorders.serializers import WorkOrderMeasurementSerializer

from ..models import WorkOrderMeasurement
from .mixins import _WorkOrderChildScopedMixin


class WorkOrderMeasurementViewSet(_WorkOrderChildScopedMixin,viewsets.ModelViewSet):

    queryset = WorkOrderMeasurement.objects.select_related(
        "work_order",
        "work_order__equipment",
    )

    serializer_class = WorkOrderMeasurementSerializer
    permission_classes = (IsAuthenticated,HasRolePermission)
    permission_resource = "work_orders"

    filterset_fields = ("work_order","passed")
    search_fields = (
        "parameter",
        "measured_value",
        "expected_value",
        "unit",
        "work_order__number",
    )

    ordering_fields = (
        "parameter",
        "passed",
    )

    ordering = ("parameter",)
