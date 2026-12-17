from __future__ import annotations

from decimal import Decimal
from typing import TYPE_CHECKING

from .units import average_hours

if TYPE_CHECKING:
    from equipment.models import Equipment


def compute_mttr(equipment: Equipment) -> Decimal | None:
    """MTTR: promedio de ``resolved_at - reported_at`` sobre fallas resueltas.

    ``None`` si no hay ninguna resuelta. Los intervalos negativos (datos
    inconsistentes) se descartan del promedio.
    """
    resolved_pairs = equipment.failures.filter(
        resolved=True, resolved_at__isnull=False
    ).values_list("reported_at", "resolved_at")

    return average_hours(
        [
            Decimal((resolved_at - reported_at).total_seconds())
            for reported_at, resolved_at in resolved_pairs
            if resolved_at >= reported_at
        ]
    )
