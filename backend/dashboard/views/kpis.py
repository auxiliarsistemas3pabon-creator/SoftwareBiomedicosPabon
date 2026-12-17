from __future__ import annotations

from datetime import date, timedelta
from decimal import Decimal

from django.db.models import Count, Q, Sum
from django.db.models.functions import Coalesce

from equipment.models import Equipment, EquipmentStatus
from failures.models import FailureRecord, FailureSeverity
from maintenance.models import MaintenanceKind, MaintenanceRecord
from scheduling.models import MaintenanceSchedule


_MAINTENANCE_KINDS = [
    MaintenanceKind.PREVENTIVE,
    MaintenanceKind.CORRECTIVE,
    MaintenanceKind.REPAIR,
    MaintenanceKind.CALIBRATION,
    MaintenanceKind.INSPECTION,
]


def _equipment_kpis() -> dict:
    by_status = dict(
        Equipment.objects.values_list("status").annotate(count=Count("id"))
    )
    return {
        "active": by_status.get(EquipmentStatus.ACTIVE, 0),
        "in_maintenance": by_status.get(EquipmentStatus.IN_MAINTENANCE, 0),
        "in_repair": by_status.get(EquipmentStatus.IN_REPAIR, 0),
        "inactive": by_status.get(EquipmentStatus.INACTIVE, 0),
        "total": sum(by_status.values()),
    }


def _failures_kpis() -> dict:
    agg = FailureRecord.objects.filter(resolved=False).aggregate(
        total_open=Count("id"),
        critical_open=Count("id", filter=Q(severity=FailureSeverity.CRITICAL)),
    )
    return {
        "critical_open": agg["critical_open"],
        "total_open": agg["total_open"],
    }


def _scheduling_kpis(today: date, scope: Q | None = None) -> dict:
    pending = MaintenanceSchedule.objects.filter(is_completed=False)
    if scope is not None:
        pending = pending.filter(scope)
    agg = pending.aggregate(
        next_7_days=Count(
            "id",
            filter=Q(
                scheduled_date__gte=today,
                scheduled_date__lte=today + timedelta(days=7),
            ),
        ),
        overdue=Count(
            "id",
            filter=Q(scheduled_date__isnull=False, scheduled_date__lte=today),
        ),
    )
    return {"next_7_days": agg["next_7_days"], "overdue": agg["overdue"]}


def _maintenance_kpis(today: date, scope: Q | None = None) -> dict:
    month_qs = MaintenanceRecord.objects.filter(
        date__year=today.year, date__month=today.month
    )
    if scope is not None:
        month_qs = month_qs.filter(scope)
    aggregate = month_qs.aggregate(
        count=Count("id"),
        cost=Coalesce(Sum("cost"), Decimal(0)),
    )
    return {
        "this_month_count": aggregate["count"],
        "this_month_cost": str(aggregate["cost"]),
    }
