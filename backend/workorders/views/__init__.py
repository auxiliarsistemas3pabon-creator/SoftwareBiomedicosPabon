from .work_order_spare_part import WorkOrderSparePartViewSet
from .work_order_measurement import WorkOrderMeasurementViewSet
from .work_order_evidence import WorkOrderEvidenceViewSet
from .work_order_signature import WorkOrderSignatureViewSet
from .work_order_cost import WorkOrderCostViewSet

__all__ = [
    "WorkOrderSparePartViewSet",
    "WorkOrderMeasurementViewSet",
    "WorkOrderEvidenceViewSet",
    "WorkOrderSignatureViewSet",
    "WorkOrderCostViewSet",
]
