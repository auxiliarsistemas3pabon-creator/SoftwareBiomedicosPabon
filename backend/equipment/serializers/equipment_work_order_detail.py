from rest_framework import serializers

from workorders.serializers import (
    WorkOrderCostSerializer,
    WorkOrderEvidenceSerializer,
    WorkOrderMeasurementSerializer,
    WorkOrderSignatureSerializer,
    WorkOrderSparePartSerializer,
)

from .equipment_work_order import _WORK_ORDER_FIELDS, EquipmentWorkOrderSerializer


class EquipmentWorkOrderDetailSerializer(EquipmentWorkOrderSerializer):
    """Orden de trabajo + sus elementos relacionados (para la acción `details`)."""

    spare_parts = WorkOrderSparePartSerializer(many=True, read_only=True)
    measurements = WorkOrderMeasurementSerializer(many=True, read_only=True)
    evidences = WorkOrderEvidenceSerializer(many=True, read_only=True)
    signatures = WorkOrderSignatureSerializer(many=True, read_only=True)
    cost = serializers.SerializerMethodField()

    class Meta(EquipmentWorkOrderSerializer.Meta):
        fields = _WORK_ORDER_FIELDS + (
            "spare_parts",
            "measurements",
            "evidences",
            "signatures",
            "cost",
        )

    def get_cost(self, obj):
        cost = getattr(obj, "cost", None)
        return WorkOrderCostSerializer(cost).data if cost is not None else None
