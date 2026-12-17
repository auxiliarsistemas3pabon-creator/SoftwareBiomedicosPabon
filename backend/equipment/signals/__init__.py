# El orden de los imports define el orden en que se ejecutan las señales: no reordenar.
from .qr import auto_generate_qr, remove_qr_file
from .warranty import remember_warranty_change, alert_when_warranty_is_near
from .spare_parts_cost import update_cost_on_spare_part_save, update_cost_on_spare_part_delete

__all__ = [
    "auto_generate_qr",
    "remove_qr_file",
    "remember_warranty_change",
    "alert_when_warranty_is_near",
    "update_cost_on_spare_part_save",
    "update_cost_on_spare_part_delete",
]
