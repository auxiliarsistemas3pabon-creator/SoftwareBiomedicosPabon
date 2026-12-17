"""Cálculo de métricas de confiabilidad por equipo (MTBF y MTTR).

Las definiciones operacionales y los casos borde están documentados en
``docs/plans/11-equipment-reliability-metrics.md``.
"""

from .metrics import compute_metrics
from .mtbf import compute_mtbf
from .mttr import compute_mttr
from .recompute import recompute_for

__all__ = [
    "compute_metrics",
    "compute_mtbf",
    "compute_mttr",
    "recompute_for",
]
