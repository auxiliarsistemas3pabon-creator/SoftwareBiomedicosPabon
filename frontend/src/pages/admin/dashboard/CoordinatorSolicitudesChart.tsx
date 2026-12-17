import { useMemo } from "react";
import {
  Bar,
  CartesianGrid,
  Legend,
  Line,
  ComposedChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardHeader } from "@/components/ui/Card";
import type { DateGrain } from "@/types/dashboard/charts";
import { KIND_COLOR, buildCoordinatorChartData, formatCost, grainLabel } from "@/utils/dashboard/dashboard.utils";

export function CoordinatorSolicitudesChart({
  series,
  costs,
  fromDate,
  toDate,
  grain,
  chartKey,
}: {
  series: { date: string; kind?: string; resolved: boolean }[];
  costs: { date: string; cost: string }[];
  fromDate: string;
  toDate: string;
  grain: DateGrain;
  chartKey: number;
}) {
  const chartData = useMemo(
    () => buildCoordinatorChartData(series, costs, fromDate, toDate, grain),
    [series, costs, fromDate, toDate, grain],
  );

  const hasData = chartData.some(
    (row) => row.Preventivo > 0 || row.Reparación > 0 || row.costo > 0,
  );
  const grainText =
    grain === "year" ? "por año" : grain === "month" ? "por mes" : "por día";

  return (
    <>
      <Card>
        <CardHeader
          title="Solicitudes"
          subtitle={`Cantidad por tipo vs costo de mantenimiento, ${grainText}`}
        />
        <div className="h-72">
          {!hasData ? (
            <p className="py-8 text-center text-sm text-app-muted">
              No hay solicitudes en el rango de fechas.
            </p>
          ) : (
            <ResponsiveContainer
              key={`${fromDate}|${toDate}|${grain}|${chartKey}`}
              width="100%"
              height={256}
              minWidth={0}
            >
              <ComposedChart
                data={chartData}
                barCategoryGap="28%"
                margin={{ top: 8, right: 8, left: 0, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="key"
                  tickFormatter={(value: string) => grainLabel(value, grain)}
                  interval={chartData.length > 14 ? "preserveStartEnd" : 0}
                  minTickGap={8}
                />
                <YAxis
                  yAxisId="count"
                  allowDecimals={false}
                  label={{
                    value: "Cantidad",
                    angle: -90,
                    position: "insideLeft",
                    fontSize: 12,
                  }}
                />
                <YAxis
                  yAxisId="cost"
                  orientation="right"
                  tickFormatter={(v: number) =>
                    v >= 1_000_000
                      ? `${(v / 1_000_000).toFixed(1)}M`
                      : v >= 1000
                        ? `${(v / 1000).toFixed(0)}K`
                        : String(v)
                  }
                />
                <Tooltip
                  labelFormatter={(value) => grainLabel(String(value), grain)}
                  formatter={(value, name) => {
                    if (name === "costo")
                      return [formatCost(Number(value ?? 0)), "Costo"];
                    return [String(value ?? 0), String(name ?? "")];
                  }}
                />
                <Legend />
                <Bar
                  yAxisId="count"
                  dataKey="Preventivo"
                  stackId="kind"
                  fill={KIND_COLOR.PREVENTIVE}
                  maxBarSize={56}
                />
                <Bar
                  yAxisId="count"
                  dataKey="Reparación"
                  stackId="kind"
                  fill={KIND_COLOR.REPAIR}
                  maxBarSize={56}
                />
                <Line
                  yAxisId="cost"
                  type="monotone"
                  dataKey="costo"
                  stroke="#7c3aed"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>
    </>
  );
}
