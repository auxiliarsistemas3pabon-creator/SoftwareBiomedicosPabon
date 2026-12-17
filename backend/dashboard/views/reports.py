from __future__ import annotations

from datetime import date, timedelta

from django.db.models import Count, Q

from equipment.models import Equipment
from failures.models import FailureRecord
from maintenance.models import MaintenanceRecord
from scheduling.models import MaintenanceSchedule


def _overdue_schedules(today: date, scope: Q | None = None) -> list[dict]:
    base = MaintenanceSchedule.objects.filter(
        is_completed=False,
        scheduled_date__isnull=False,
        scheduled_date__lte=today,
    )
    if scope is not None:
        base = base.filter(scope)
    qs = base.select_related("equipment").order_by("scheduled_date")[:10]
    return [
        {
            "id": s.id,
            "equipment_id": s.equipment_id,
            "equipment_name": s.equipment.name,
            "equipment_asset_tag": s.equipment.asset_tag,
            "scheduled_date": s.scheduled_date.isoformat(),
            "days_overdue": (today - s.scheduled_date).days,
            "kind": s.kind,
        }
        for s in qs
    ]


def _worst_mtbf() -> list[dict]:
    qs = (
        Equipment.objects.annotate(failures_count=Count("failures"))
        .filter(failures_count__gte=2, mtbf_hours__isnull=False)
        .select_related("branch")
        .order_by("mtbf_hours")[:5]
    )
    return [
        {
            "id": e.id,
            "name": e.name,
            "asset_tag": e.asset_tag,
            "branch_name": e.branch.name,
            "mtbf_hours": str(e.mtbf_hours),
            "failures_count": e.failures_count,
        }
        for e in qs
    ]


def _my_schedules(user, today: date) -> list[dict]:
    qs = (
        MaintenanceSchedule.objects.filter(
            is_completed=False,
            scheduled_date__gte=today,
            scheduled_date__lte=today + timedelta(days=7),
        )
        .filter(Q(assigned_technician=user) | Q(assigned_engineer=user))
        .select_related("equipment")
        .order_by("scheduled_date")[:10]
    )
    return [
        {
            "id": s.id,
            "equipment_id": s.equipment_id,
            "equipment_name": s.equipment.name,
            "equipment_asset_tag": s.equipment.asset_tag,
            "scheduled_date": s.scheduled_date.isoformat(),
            "kind": s.kind,
        }
        for s in qs
    ]


def _weekly_reports(user, today: date) -> dict:
    """Mantenimientos del operativo en la semana calendario, agrupados por área."""
    week_start = today - timedelta(days=today.weekday())
    qs = (
        MaintenanceRecord.objects.filter(
            date__gte=week_start,
            date__lte=today,
        )
        .filter(Q(assigned_technician=user) | Q(assigned_engineer=user))
        .select_related("equipment")
        .order_by("-date")
    )
    by_area: dict[str, int] = {}
    records = []
    for rec in qs:
        area = (getattr(rec.equipment, "area", None) or "").strip() or "Sin área"
        by_area[area] = by_area.get(area, 0) + 1
        records.append(
            {
                "id": rec.id,
                "date": rec.date.isoformat(),
                "kind": rec.kind,
                "equipment_name": rec.equipment.name,
                "equipment_asset_tag": rec.equipment.asset_tag,
                "area": area,
            }
        )
    return {
        "week_start": week_start.isoformat(),
        "week_end": today.isoformat(),
        "by_area": [{"area": k, "count": v} for k, v in sorted(by_area.items())],
        "records": records,
    }


def _opportunity_hours(rec: FailureRecord) -> float | None:
    if not rec.resolved or not rec.resolved_at or not rec.reported_at:
        return None
    seconds = (rec.resolved_at - rec.reported_at).total_seconds()
    if seconds < 0:
        return None
    return round(seconds / 3600, 1)
