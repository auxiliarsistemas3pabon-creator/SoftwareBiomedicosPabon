from __future__ import annotations

from datetime import date, timedelta

from django.utils import timezone

from equipment.models import EquipmentWorkOrder, WorkOrderStatus
from failures.models import FailureRecord
from maintenance.models import MaintenanceRecord
from scheduling.models import MaintenanceSchedule
from users.models import UserRole

from .reports import _opportunity_hours


def _area_ops_dashboard(user, today: date) -> dict | None:
    """Dashboard personal: fallas del operativo o solicitudes del usuario."""
    from common.scope import operativo_area

    role = getattr(user, "role", None)
    if role == UserRole.USUARIO:
        return _usuario_requests_dashboard(user, today)
    if role != UserRole.TECNICO:
        return None
    area = operativo_area(user) or ""
    qs = FailureRecord.objects.select_related("equipment").filter(reported_by=user)
    if area:
        qs = qs.filter(equipment__area__iexact=area)
    else:
        qs = qs.none()
    week_start = today - timedelta(days=today.weekday())
    week_qs = qs.filter(reported_at__date__gte=week_start, reported_at__date__lte=today)
    by_status = [
        {"status": "open", "count": qs.filter(resolved=False).count()},
        {"status": "resolved", "count": qs.filter(resolved=True).count()},
    ]
    this_week_by_day = []
    cursor = week_start
    while cursor <= today:
        this_week_by_day.append(
            {
                "date": cursor.isoformat(),
                "count": week_qs.filter(reported_at__date=cursor).count(),
            }
        )
        cursor += timedelta(days=1)
    recent = [
        {
            "id": rec.id,
            "equipment_name": rec.equipment.name,
            "equipment_asset_tag": rec.equipment.asset_tag,
            "area": (rec.equipment.area or "").strip() or "Sin área",
            "severity": rec.severity,
            "resolved": rec.resolved,
            "reported_at": rec.reported_at.isoformat(),
            "resolution_notes": rec.resolution_notes or "",
            "opportunity_hours": _opportunity_hours(rec),
        }
        for rec in qs.order_by("-reported_at")[:25]
    ]
    return {
        "source": "failures",
        "area": area,
        "kpis": {
            "total": qs.count(),
            "open": qs.filter(resolved=False).count(),
            "resolved": qs.filter(resolved=True).count(),
            "this_week": week_qs.count(),
            "this_week_open": week_qs.filter(resolved=False).count(),
            "this_week_resolved": week_qs.filter(resolved=True).count(),
        },
        "by_status": by_status,
        "this_week_by_day": this_week_by_day,
        "recent": recent,
    }


_OPEN_WO = (WorkOrderStatus.PENDING, WorkOrderStatus.IN_PROGRESS)


def _engineer_tasks_dashboard(user) -> dict | None:
    """KPIs y cola de órdenes de trabajo asignadas al ingeniero biomédico."""
    if getattr(user, "role", None) != UserRole.INGENIERO:
        return None
    qs = EquipmentWorkOrder.objects.filter(technician=user).select_related(
        "equipment"
    )
    pending_qs = qs.filter(status__in=_OPEN_WO)
    pending_only = qs.filter(status=WorkOrderStatus.PENDING)
    in_progress_qs = qs.filter(status=WorkOrderStatus.IN_PROGRESS)
    recent = [
        {
            "id": wo.id,
            "number": wo.number,
            "equipment_name": wo.equipment.name,
            "equipment_asset_tag": wo.equipment.asset_tag,
            "service_type": wo.service_type,
            "status": wo.status,
            "start_date": wo.start_date.isoformat(),
            "description": wo.description,
        }
        for wo in pending_qs.order_by("start_date", "id")[:25]
    ]
    series = [
        {
            "status": wo.status,
            "start_date": timezone.localtime(wo.start_date).date().isoformat()
            if timezone.is_aware(wo.start_date)
            else wo.start_date.date().isoformat(),
            "end_date": (
                (
                    timezone.localtime(wo.end_date).date().isoformat()
                    if timezone.is_aware(wo.end_date)
                    else wo.end_date.date().isoformat()
                )
                if wo.end_date
                else None
            ),
        }
        for wo in qs.exclude(status=WorkOrderStatus.CANCELLED)
    ]
    return {
        "kpis": {
            "assigned": qs.exclude(status=WorkOrderStatus.CANCELLED).count(),
            "pending": pending_only.count(),
            "in_progress": in_progress_qs.count(),
            "resolved": qs.filter(status=WorkOrderStatus.FINISHED).count(),
        },
        "series": series,
        "recent": recent,
    }


def _usuario_requests_dashboard(user, today: date) -> dict:
    """Solicitudes que el usuario creó, para monitorear en el dashboard."""
    qs = MaintenanceSchedule.objects.select_related("equipment").filter(
        requested_by=user
    )
    week_start = today - timedelta(days=today.weekday())
    week_qs = qs.filter(
        requested_date__gte=week_start, requested_date__lte=today
    )
    by_status = [
        {"status": "open", "count": qs.filter(is_completed=False).count()},
        {"status": "resolved", "count": qs.filter(is_completed=True).count()},
    ]
    recent = [
        {
            "id": rec.id,
            "equipment_name": rec.equipment.name,
            "equipment_asset_tag": rec.equipment.asset_tag,
            "area": (getattr(rec.equipment, "area", None) or "").strip()
            or "Sin área",
            "severity": "MEDIUM",
            "resolved": rec.is_completed,
            "reported_at": rec.requested_date.isoformat(),
            "resolution_notes": rec.notes or "",
            "opportunity_hours": None,
        }
        for rec in qs.order_by("-requested_date", "-id")[:200]
    ]
    series = [
        {"date": d.isoformat(), "resolved": done}
        for d, done in qs.values_list("requested_date", "is_completed")
    ]
    return {
        "source": "schedules",
        "area": "",
        "kpis": {
            "total": qs.count(),
            "open": qs.filter(is_completed=False).count(),
            "resolved": qs.filter(is_completed=True).count(),
            "this_week": week_qs.count(),
            "this_week_open": week_qs.filter(is_completed=False).count(),
            "this_week_resolved": week_qs.filter(is_completed=True).count(),
        },
        "by_status": by_status,
        "this_week_by_day": [],
        "series": series,
        "recent": recent,
    }


def _schedule_series(today: date) -> list[dict]:
    """Puntos de solicitudes para el dashboard del coordinador."""
    window_start = today - timedelta(days=730)
    return [
        {
            "date": d.isoformat(),
            "kind": kind,
            "resolved": done,
        }
        for d, kind, done in MaintenanceSchedule.objects.filter(
            requested_date__gte=window_start
        ).values_list("requested_date", "kind", "is_completed")
    ]


def _maintenance_cost_series(today: date) -> list[dict]:
    """Costos de mantenimiento para el gráfico del coordinador."""
    window_start = today - timedelta(days=730)
    return [
        {"date": d.isoformat(), "cost": str(c or 0)}
        for d, c in MaintenanceRecord.objects.filter(
            date__gte=window_start
        ).values_list("date", "cost")
    ]
