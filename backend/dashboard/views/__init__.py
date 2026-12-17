"""Endpoint agregado para el dashboard de la SPA.

Una sola request, una sola response. Las queries se aíslan en funciones helper para
testearlas independientemente del view.
"""

from .summary import DashboardSummaryView, queue_overdue_alerts

__all__ = [
    "DashboardSummaryView",
    "queue_overdue_alerts",
]
