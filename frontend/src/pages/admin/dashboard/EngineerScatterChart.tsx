import {
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardHeader } from "@/components/ui/Card";

export interface TaskPoint {
  x: number;
  y: number;
  date: string;
  status: string;
}

export interface TaskScatterGroups {
  pending: TaskPoint[];
  inProgress: TaskPoint[];
  resolved: TaskPoint[];
}

interface Props {
  fromDate: string;
  toDate: string;
  isEmpty: boolean;
  xDomain: [number, number];
  scatterGroups: TaskScatterGroups;
}

export function EngineerScatterChart({ fromDate, toDate, isEmpty, xDomain, scatterGroups }: Props) {
  return (
    <Card>
      <CardHeader
        title="Tareas por fecha"
        subtitle={
          fromDate || toDate
            ? `Dispersión de tareas${fromDate ? ` desde ${fromDate}` : ""}${
                toDate ? ` hasta ${toDate}` : ""
              }`
            : "Dispersión de tareas asignadas, pendientes, en proceso y resueltas"
        }
      />
      <div className="h-72">
        {isEmpty && !fromDate && !toDate ? (
          <p className="py-8 text-center text-sm text-app-muted">
            No hay tareas para graficar.
          </p>
        ) : (
          <ResponsiveContainer
            key={`${fromDate}|${toDate}`}
            width="100%"
            height={256}
            minWidth={0}
          >
            <ScatterChart margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                type="number"
                dataKey="x"
                domain={xDomain}
                allowDataOverflow
                tickCount={6}
                tickFormatter={(value: number) =>
                  new Date(value).toLocaleDateString("es-CO", {
                    day: "numeric",
                    month: "short",
                  })
                }
                allowDecimals={false}
              />
              <YAxis
                type="number"
                dataKey="y"
                domain={[0.5, 3.5]}
                ticks={[1, 2, 3]}
                tickFormatter={(value: number) =>
                  value === 1
                    ? "Pendiente"
                    : value === 2
                      ? "En proceso"
                      : value === 3
                        ? "Resuelta"
                        : ""
                }
                width={90}
                allowDecimals={false}
              />
              <Tooltip
                cursor={{ strokeDasharray: "3 3" }}
                formatter={(_value, _name, item) => {
                  const payload = item?.payload as
                    | { date?: string; status?: string }
                    | undefined;
                  return [payload?.status ?? "", payload?.date ?? ""];
                }}
                labelFormatter={() => ""}
              />
              <Legend />
              <Scatter
                name="Pendientes"
                data={scatterGroups.pending}
                fill="#f59e0b"
              />
              <Scatter
                name="En proceso"
                data={scatterGroups.inProgress}
                fill="#3b82f6"
              />
              <Scatter
                name="Resueltas"
                data={scatterGroups.resolved}
                fill="#10b981"
              />
            </ScatterChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
