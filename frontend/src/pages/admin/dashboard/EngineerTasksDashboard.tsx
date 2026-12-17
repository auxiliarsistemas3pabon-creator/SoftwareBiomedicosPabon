import { useMemo, useState } from "react";
import type { DashboardSummary } from "@/types/dashboard/dashboard";
import { dateKey, inDateRange } from "@/utils/dashboard/dashboard.utils";
import { EngineerKpiCards } from "@/pages/admin/dashboard/EngineerKpiCards";
import { EngineerDateFilters } from "@/pages/admin/dashboard/EngineerDateFilters";
import { EngineerScatterChart } from "@/pages/admin/dashboard/EngineerScatterChart";
import { EngineerStatusPie } from "@/pages/admin/dashboard/EngineerStatusPie";
import { EngineerWorkQueue } from "@/pages/admin/dashboard/EngineerWorkQueue";

export function EngineerTasksDashboard({
  tasks,
}: {
  tasks: NonNullable<DashboardSummary["engineer_tasks"]>;
}) {
  const [fromDraft, setFromDraft] = useState("");
  const [toDraft, setToDraft] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const applyFilters = () => {
    let from = fromDraft;
    let to = toDraft;
    if (from && to && from > to) {
      const swap = from;
      from = to;
      to = swap;
      setFromDraft(from);
      setToDraft(to);
    }
    setFromDate(from);
    setToDate(to);
  };

  const filteredSeries = useMemo(() => {
    const series = tasks.series ?? [];
    if (!fromDate && !toDate) return series;
    return series.filter((row) => {
      const d =
        row.status === "FINISHED" && row.end_date
          ? row.end_date
          : row.start_date;
      return inDateRange(d, fromDate, toDate);
    });
  }, [tasks.series, fromDate, toDate]);

  const kpis = useMemo(() => {
    if (!tasks.series || (!fromDate && !toDate)) return tasks.kpis;
    return {
      assigned: filteredSeries.length,
      pending: filteredSeries.filter((row) => row.status === "PENDING").length,
      in_progress: filteredSeries.filter((row) => row.status === "IN_PROGRESS")
        .length,
      resolved: filteredSeries.filter((row) => row.status === "FINISHED")
        .length,
    };
  }, [tasks.kpis, tasks.series, filteredSeries, fromDate, toDate]);

  const scatterGroups = useMemo(() => {
    const yOf: Record<string, number> = {
      PENDING: 1,
      IN_PROGRESS: 2,
      FINISHED: 3,
    };
    const toPoint = (row: { status: string; start_date: string; end_date: string | null }) => {
      const d =
        row.status === "FINISHED" && row.end_date
          ? row.end_date
          : row.start_date;
      const key = dateKey(d);
      return {
        x: Date.parse(`${key}T12:00:00`),
        y: yOf[row.status] ?? 0,
        date: key,
        status:
          row.status === "PENDING"
            ? "Pendiente"
            : row.status === "IN_PROGRESS"
              ? "En proceso"
              : row.status === "FINISHED"
                ? "Resuelta"
                : row.status,
      };
    };
    return {
      pending: filteredSeries.filter((row) => row.status === "PENDING").map(toPoint),
      inProgress: filteredSeries
        .filter((row) => row.status === "IN_PROGRESS")
        .map(toPoint),
      resolved: filteredSeries
        .filter((row) => row.status === "FINISHED")
        .map(toPoint),
    };
  }, [filteredSeries]);

  const xDomain = useMemo((): [number, number] => {
    const fromTs = fromDate ? Date.parse(`${fromDate}T00:00:00`) : Number.NaN;
    const toTs = toDate ? Date.parse(`${toDate}T23:59:59`) : Number.NaN;
    if (Number.isFinite(fromTs) && Number.isFinite(toTs)) {
      return fromTs === toTs
        ? [fromTs - 12 * 3600000, toTs + 12 * 3600000]
        : [fromTs, toTs];
    }
    const xs = filteredSeries.map((row) => {
      const d =
        row.status === "FINISHED" && row.end_date
          ? row.end_date
          : row.start_date;
      return Date.parse(`${dateKey(d)}T12:00:00`);
    }).filter((n) => Number.isFinite(n));
    let min = Number.isFinite(fromTs) ? fromTs : (xs.length ? Math.min(...xs) : Date.now());
    let max = Number.isFinite(toTs) ? toTs : (xs.length ? Math.max(...xs) : Date.now());
    if (min === max) {
      min -= 12 * 3600000;
      max += 12 * 3600000;
    }
    return [min, max];
  }, [filteredSeries, fromDate, toDate]);

  const pie = [
    { name: "Pendientes", count: kpis.pending, fill: "#f59e0b" },
    { name: "En proceso", count: kpis.in_progress, fill: "#3b82f6" },
    { name: "Resueltas", count: kpis.resolved, fill: "#10b981" },
  ];
  const pieTotal = kpis.pending + kpis.in_progress + kpis.resolved;

  return (
    <>
      <EngineerKpiCards kpis={kpis} />

      <EngineerDateFilters
        fromDraft={fromDraft}
        toDraft={toDraft}
        onFromChange={(value) => {
          setFromDraft(value);
          setFromDate(value);
        }}
        onToChange={(value) => {
          setToDraft(value);
          setToDate(value);
        }}
        onApply={applyFilters}
      />

      <EngineerScatterChart
        fromDate={fromDate}
        toDate={toDate}
        isEmpty={filteredSeries.length === 0}
        xDomain={xDomain}
        scatterGroups={scatterGroups}
      />

      <div className="grid gap-3 lg:grid-cols-2">
        <EngineerStatusPie pie={pie} pieTotal={pieTotal} />
        <EngineerWorkQueue recent={tasks.recent} />
      </div>
    </>
  );
}
