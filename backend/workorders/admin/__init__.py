from .work_order_spare_part_inline import WorkOrderSparePartInline
from .work_order_measurement_inline import WorkOrderMeasurementInline
from .work_order_evidence_inline import WorkOrderEvidenceInline
from .work_order_signature_inline import WorkOrderSignatureInline
from .work_order_cost_inline import WorkOrderCostInline
from .work_order_measurement import WorkOrderMeasurementAdmin
from .work_order_evidence import WorkOrderEvidenceAdmin
from .work_order_signature import WorkOrderSignatureAdmin
from .work_order_cost import WorkOrderCostAdmin

__all__ = [
    "WorkOrderSparePartInline",
    "WorkOrderMeasurementInline",
    "WorkOrderEvidenceInline",
    "WorkOrderSignatureInline",
    "WorkOrderCostInline",
    "WorkOrderMeasurementAdmin",
    "WorkOrderEvidenceAdmin",
    "WorkOrderSignatureAdmin",
    "WorkOrderCostAdmin",
]
