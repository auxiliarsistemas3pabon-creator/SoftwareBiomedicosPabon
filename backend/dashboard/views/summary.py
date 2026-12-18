from __future__ import annotations

from django.utils import timezone
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from scheduling.tasks import queue_overdue_alerts
from users.models import UserRole

from .distributions import _equipment_distribution, _failures_distribution, _maintenance_time_series
from .kpis import _equipment_kpis, _failures_kpis, _maintenance_kpis, _scheduling_kpis
from .reports import _my_schedules, _overdue_schedules, _weekly_reports, _worst_mtbf
from .role_dashboards import (
    _area_ops_dashboard,
    _engineer_tasks_dashboard,
    _maintenance_cost_series,
    _schedule_series,
)
from .scope import _assignment_scope


class DashboardSummaryView(APIView):
    """Snapshot agregado para el dashboard. Sin cache en v1."""

    permission_classes = (IsAuthenticated,)

    def get(self, request):
        today = timezone.localdate()
        # Para el técnico, las métricas de trabajo se acotan a lo suyo.
        scope = _assignment_scope(request.user)
        payload = {
            "kpis": {
                "equipment": _equipment_kpis(),
                "failures": _failures_kpis(),
                "scheduling": _scheduling_kpis(today, scope),
                "maintenance": _maintenance_kpis(today, scope),
            },
            "distributions": {
                "equipment_by_status": _equipment_distribution(),
                "failures_by_severity": _failures_distribution(),
            },
            "time_series": {
                "maintenance_by_month": _maintenance_time_series(today, scope),
                "schedules": (
                    _schedule_series(today)
                    if getattr(request.user, "role", None)
                    in (UserRole.COORDINADOR, UserRole.SUPERADMIN)
                    else []
                ),
                "maintenance_costs": (
                    _maintenance_cost_series(today)
                    if getattr(request.user, "role", None)
                    in (UserRole.COORDINADOR, UserRole.SUPERADMIN)
                    else []
                ),
            },
            "lists": {
                "overdue_schedules": _overdue_schedules(today, scope),
                "worst_mtbf": _worst_mtbf(),
            },
            "my_tasks": {
                "schedules": _my_schedules(request.user, today),
                # FailureRecord no tiene "assigned_to" en v1; se reserva la key
                # para futuro sin obligar al frontend a defenderse contra ausencia.
                "failures": [],
            },
            "my_week": (
                _weekly_reports(request.user, today)
                if getattr(request.user, "role", None) == UserRole.TECNICO
                else None
            ),
            "area_ops": _area_ops_dashboard(request.user, today),
            "engineer_tasks": _engineer_tasks_dashboard(request.user),
        }
        if payload["kpis"]["scheduling"]["overdue"] > 0:
            try:
                queue_overdue_alerts.delay()
            except Exception:
                pass
        return Response(payload)
