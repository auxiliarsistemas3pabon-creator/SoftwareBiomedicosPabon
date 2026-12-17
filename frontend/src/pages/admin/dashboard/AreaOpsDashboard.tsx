import { useMemo, useState } from "react";
import type { DashboardSummary } from "@/types/dashboard/dashboard";
import type { DateGrain } from "@/types/dashboard/charts";
import { formatWeekday, grainKey, grainLabel, inDateRange } from "@/utils/dashboard/dashboard.utils";
import { AreaOpsKpis } from "@/pages/admin/dashboard/AreaOpsKpis";
import { AreaOpsDateFilters } from "@/pages/admin/dashboard/AreaOpsDateFilters";
import { AreaOpsStatusPie } from "@/pages/admin/dashboard/AreaOpsStatusPie";
import { AreaOpsBars } from "@/pages/admin/dashboard/AreaOpsBars";
import { AreaOpsRecentTable } from "@/pages/admin/dashboard/AreaOpsRecentTable";

export function AreaOpsDashboard({
  ops,
}: {
  ops: NonNullable<DashboardSummary["area_ops"]>;
}) {
  const isRequests = ops.source === "schedules";
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [grain, setGrain] = useState<DateGrain>("month");

  const series = useMemo(() => {
    if (ops.series && ops.series.length > 0) return ops.series;
    return ops.recent.map((r) => ({
      date: r.reported_at,
      resolved: r.resolved,
    }));
  }, [ops.series, ops.recent]);

  const filtered = useMemo(
    () =>
      isRequests
        ? series.filter((p) => inDateRange(p.date, fromDate, toDate))
        : series,
    [series, isRequests, fromDate, toDate],
  );

  const recentFiltered = useMemo(
    () =>
      isRequests
        ? ops.recent.filter((r) => inDateRange(r.reported_at, fromDate, toDate))
        : ops.recent,
    [ops.recent, isRequests, fromDate, toDate],
  );

  const statusChart = isRequests
    ? [
        {
          name: "Pendientes",
          count: filtered.filter((p) => !p.resolved).length,
          fill: "#f59e0b",
        },
        {
          name: "Cumplidas",
          count: filtered.filter((p) => p.resolved).length,
          fill: "#10b981",
        },
      ]
    : [
        {
          name: "Abiertas",
          count: ops.kpis.this_week_open ?? 0,
          fill: "#ef4444",
        },
        {
          name: "Resueltas",
          count: ops.kpis.this_week_resolved ?? 0,
          fill: "#f97316",
        },
      ];
  const statusTotal = statusChart.reduce((s, r) => s + r.count, 0);

  const requestBars = useMemo(() => {
    const buckets = new Map<string, number>();
    for (const p of filtered) {
      const key = grainKey(p.date, grain);
      buckets.set(key, (buckets.get(key) ?? 0) + 1);
    }
    return Array.from(buckets.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, count]) => ({
        key,
        label: grainLabel(key, grain),
        count,
      }));
  }, [filtered, grain]);

  const weekBars = ops.this_week_by_day.map((row) => ({
    key: row.date,
    label: formatWeekday(row.date),
    count: row.count,
  }));
  const barData = isRequests ? requestBars : weekBars;

  const hasDateRange = !!(fromDate || toDate);

  return (
    <>
      <AreaOpsKpis ops={ops} isRequests={isRequests} filtered={filtered} />

      {!isRequests && !ops.area && (
        <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          Un administrador debe asignarte un área (ej. Radiología) para ver
          equipos y reportar fallas.
        </p>
      )}

      {isRequests && (
        <AreaOpsDateFilters
          fromDate={fromDate}
          setFromDate={setFromDate}
          toDate={toDate}
          setToDate={setToDate}
          grain={grain}
          setGrain={setGrain}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <AreaOpsStatusPie
          isRequests={isRequests}
          hasDateRange={hasDateRange}
          statusChart={statusChart}
          statusTotal={statusTotal}
        />
        <AreaOpsBars isRequests={isRequests} grain={grain} barData={barData} />
      </div>

      <AreaOpsRecentTable
        isRequests={isRequests}
        hasDateRange={hasDateRange}
        recent={recentFiltered}
      />
    </>
  );
}
