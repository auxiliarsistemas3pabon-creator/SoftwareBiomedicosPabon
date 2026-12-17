import { useMemo, useState } from "react";
import type { DashboardSummary } from "@/types/dashboard/dashboard";
import type { DateGrain } from "@/types/dashboard/charts";
import { inDateRange } from "@/utils/dashboard/dashboard.utils";
import { DashboardDateFilters } from "@/pages/admin/dashboard/DashboardDateFilters";
import { CoordinatorSolicitudesChart } from "@/pages/admin/dashboard/CoordinatorSolicitudesChart";
import { FailuresSeverityChart, KpiRow, MaintenanceTimeSeriesChart } from "@/pages/admin/dashboard/OverviewWidgets";

export function AdminOverview({
  data,
  role,
  canViewEquipment,
  canViewFailures,
  canViewScheduling,
  canViewMaintenance,
}: {
  data: DashboardSummary;
  role: string | undefined;
  canViewEquipment: boolean;
  canViewFailures: boolean;
  canViewScheduling: boolean;
  canViewMaintenance: boolean;
}) {
  const showDateFilter =
    canViewMaintenance && (role === "coordinador" || role === "superadmin");
  const [fromDraft, setFromDraft] = useState("");
  const [toDraft, setToDraft] = useState("");
  const [grainDraft, setGrainDraft] = useState<DateGrain>("month");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [grain, setGrain] = useState<DateGrain>("month");
  const [chartKey, setChartKey] = useState(0);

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
    setGrain(grainDraft);
    setChartKey((k) => k + 1);
  };

  const maintenanceFiltered = useMemo(() => {
    if (!showDateFilter || (!fromDate && !toDate)) return null;
    const costs = data.time_series.maintenance_costs ?? [];
    const rows = costs.filter((c) => inDateRange(c.date, fromDate, toDate));
    const total = rows.reduce((sum, c) => {
      const n = Number(c.cost);
      return Number.isFinite(n) ? sum + n : sum;
    }, 0);
    return { count: rows.length, cost: String(total) };
  }, [showDateFilter, data.time_series.maintenance_costs, fromDate, toDate]);

  return (
    <>
      <KpiRow
        data={data}
        canViewEquipment={canViewEquipment}
        canViewFailures={canViewFailures}
        canViewScheduling={canViewScheduling}
        canViewMaintenance={canViewMaintenance}
        maintenanceCount={maintenanceFiltered?.count}
        maintenanceCost={maintenanceFiltered?.cost}
      />

      {showDateFilter && (
        <DashboardDateFilters
          fromDraft={fromDraft}
          setFromDraft={setFromDraft}
          toDraft={toDraft}
          setToDraft={setToDraft}
          grainDraft={grainDraft}
          setGrainDraft={setGrainDraft}
          onApply={applyFilters}
        />
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {canViewFailures && (
          <FailuresSeverityChart
            data={data.distributions.failures_by_severity}
          />
        )}
      </div>

      {canViewMaintenance &&
        (role === "coordinador" || role === "superadmin") && (
          <CoordinatorSolicitudesChart
            series={data.time_series.schedules ?? []}
            costs={data.time_series.maintenance_costs ?? []}
            fromDate={fromDate}
            toDate={toDate}
            grain={grain}
            chartKey={chartKey}
          />
        )}
      {canViewMaintenance &&
        role !== "coordinador" &&
        role !== "superadmin" && (
          <MaintenanceTimeSeriesChart
            data={data.time_series.maintenance_by_month}
          />
        )}
    </>
  );
}
