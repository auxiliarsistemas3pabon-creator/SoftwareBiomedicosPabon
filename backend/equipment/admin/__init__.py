from .equipment import EquipmentAdmin
from .equipment_attachment import EquipmentAttachmentAdmin
from .equipment_attachment_inline import EquipmentAttachmentInline
from .equipment_certificate import EquipmentCertificateAdmin
from .equipment_certificate_inline import EquipmentCertificateInline
from .equipment_instruction import EquipmentInstructionAdmin
from .equipment_instruction_inline import EquipmentInstructionInline
from .equipment_work_order import EquipmentWorkOrderAdmin
from .equipment_work_order_inline import EquipmentWorkOrderInline

__all__ = [
    "EquipmentInstructionInline",
    "EquipmentCertificateInline",
    "EquipmentAttachmentInline",
    "EquipmentWorkOrderInline",
    "EquipmentAdmin",
    "EquipmentWorkOrderAdmin",
    "EquipmentInstructionAdmin",
    "EquipmentCertificateAdmin",
    "EquipmentAttachmentAdmin",
]
