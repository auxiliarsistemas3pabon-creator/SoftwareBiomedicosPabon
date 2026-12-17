from __future__ import annotations

from datetime import date
from decimal import Decimal

from django.db.models import Count, Q, Sum
from django.db.models.functions import Coalesce, TruncMonth

from equipment.models import Equipment, EquipmentStatus
from failures.models import FailureRecord, FailureSeverity
from maintenance.models import MaintenanceRecord

from .kpis import _MAINTENANCE_KINDS


def _equipment_distribution() -> list[dict]:
    # Una sola consulta agrupada en vez de una por estado.
    counts = dict(Equipment.objects.values_list("status").annotate(count=Count("id")))
    return [
        {"status": s, "count": counts.get(s, 0)}
        for s in (
            EquipmentStatus.ACTIVE,
            EquipmentStatus.IN_MAINTENANCE,
            EquipmentStatus.IN_REPAIR,
            EquipmentStatus.INACTIVE,
        )
    ]


def _failures_distribution() -> list[dict]:
    # Una sola consulta agrupada (severidad x resuelta) en vez de 8 conteos.
    grouped = {
        (sev, resolved): n
        for sev, resolved, n in FailureRecord.objects.values_list(
            "severity", "resolved"
        ).annotate(n=Count("id"))
    }
    return [
        {
            "severity": severity,
            "open": grouped.get((severity, False), 0),
            "resolved": grouped.get((severity, True), 0),
        }
        for severity in (
            FailureSeverity.LOW,
            FailureSeverity.MEDIUM,
            FailureSeverity.HIGH,
            FailureSeverity.CRITICAL,
        )
    ]


def _maintenance_time_series(today: date, scope: Q | None = None) -> list[dict]:
    # Construye una lista ordenada de los últimos 6 meses incluyendo el actual.
    months: list[date] = []
    cursor = today.replace(day=1)
    for _ in range(6):
        months.append(cursor)
        # Restar un mes manteniendo el día 1.
        if cursor.month == 1:
            cursor = cursor.replace(year=cursor.year - 1, month=12)
        else:
            cursor = cursor.replace(month=cursor.month - 1)
    months.reverse()

    start = months[0]
    records = MaintenanceRecord.objects.filter(date__gte=start)
    if scope is not None:
        records = records.filter(scope)
    rows = (
        records.annotate(bucket=TruncMonth("date"))
        .values("bucket", "kind")
        .annotate(count=Count("id"), cost=Coalesce(Sum("cost"), Decimal(0)))
    )

    by_month: dict[str, dict] = {
        m.isoformat()[:7]: {
            "month": m.isoformat()[:7],
            **{k: 0 for k in _MAINTENANCE_KINDS},
            "cost": Decimal(0),
        }
        for m in months
    }
    for row in rows:
        # TruncMonth sobre un DateField devuelve date; sobre DateTimeField devuelve datetime.
        bucket = row["bucket"]
        bucket_key = (bucket.date() if hasattr(bucket, "date") else bucket).isoformat()[:7]
        if bucket_key not in by_month:
            continue
        if row["kind"] in by_month[bucket_key]:
            by_month[bucket_key][row["kind"]] = row["count"]
        by_month[bucket_key]["cost"] += row["cost"]

    result = []
    for m in months:
        item = by_month[m.isoformat()[:7]]
        item["cost"] = str(item["cost"])
        result.append(item)
    return result
