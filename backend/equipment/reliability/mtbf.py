from __future__ import annotations

from decimal import Decimal
from typing import TYPE_CHECKING

from .units import average_hours

if TYPE_CHECKING:
    from equipment.models import Equipment


def compute_mtbf(equipment: Equipment) -> Decimal | None:
    """MTBF: promedio de los intervalos entre fallas consecutivas.

    Las fallas se ordenan por ``reported_at``. ``None`` si hay menos de dos.
    """
    reported_dates = list(
        equipment.failures.order_by("reported_at").values_list("reported_at", flat=True)
    )
    return average_hours(
        [
            Decimal((current - previous).total_seconds())
            for previous, current in zip(reported_dates, reported_dates[1:], strict=False)
        ]
    )
