from .equipment import EquipmentSerializer
from .equipment_attachment import EquipmentAttachmentSerializer
from .equipment_certificate import EquipmentCertificateSerializer
from .equipment_instruction import EquipmentInstructionSerializer
from .equipment_work_order import EquipmentWorkOrderSerializer
from .equipment_work_order_detail import EquipmentWorkOrderDetailSerializer

__all__ = [
    "EquipmentSerializer",
    "EquipmentAttachmentSerializer",
    "EquipmentCertificateSerializer",
    "EquipmentInstructionSerializer",
    "EquipmentWorkOrderSerializer",
    "EquipmentWorkOrderDetailSerializer",
]
