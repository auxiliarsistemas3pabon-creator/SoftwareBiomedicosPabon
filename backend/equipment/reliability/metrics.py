from __future__ import annotations

from decimal import Decimal
from typing import TYPE_CHECKING

from .mtbf import compute_mtbf
from .mttr import compute_mttr

if TYPE_CHECKING:
    from equipment.models import Equipment


def compute_metrics(equipment: Equipment) -> tuple[Decimal | None, Decimal | None]:
    """Devuelve (mtbf_hours, mttr_hours) sin persistir."""
    return compute_mtbf(equipment), compute_mttr(equipment)
