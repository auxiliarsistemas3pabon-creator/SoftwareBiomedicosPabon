from __future__ import annotations

from typing import TYPE_CHECKING

from .metrics import compute_metrics

if TYPE_CHECKING:
    from equipment.models import Equipment


def recompute_for(equipment: Equipment) -> None:
    """Calcula y persiste las métricas para ``equipment``.

    No guarda si los valores no cambiaron.
    """
    mtbf, mttr = compute_metrics(equipment)
    if equipment.mtbf_hours == mtbf and equipment.mttr_hours == mttr:
        return
    equipment.mtbf_hours = mtbf
    equipment.mttr_hours = mttr
    equipment.save(update_fields=["mtbf_hours", "mttr_hours", "updated_at"])
