from typing import Any

from rest_framework import serializers

from common.typing_meta import ModelSerializerMeta
from workorders.models import WorkOrderCost


class WorkOrderCostSerializer(serializers.ModelSerializer[WorkOrderCost]):
    total = serializers.SerializerMethodField()

    class Meta(ModelSerializerMeta):
        model: Any = WorkOrderCost
        fields = '__all__'
        read_only_fields = ["id","spare_parts_cost","total"]


    def get_total(self,obj):
        value = (
            (obj.labor_cost or 0)
            + (obj.spare_parts_cost or 0)
            + (obj.transport_cost or 0)
            + (obj.other_cost or 0)
        )
        return f"{value:.2f}"
