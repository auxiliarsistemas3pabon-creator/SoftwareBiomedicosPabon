# El orden de los imports define el orden en que se ejecutan las señales: no reordenar.
from .close_record import close_record_when_work_order_finished
from .record_delete import remove_pdf_file, reopen_linked_schedule
from .standalone_work_order import create_record_for_standalone_work_order
from .work_order_sync import sync_work_order_from_record

__all__ = [
    "sync_work_order_from_record",
    "create_record_for_standalone_work_order",
    "close_record_when_work_order_finished",
    "remove_pdf_file",
    "reopen_linked_schedule",
]
