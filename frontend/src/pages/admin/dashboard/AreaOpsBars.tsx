import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardHeader } from "@/components/ui/Card";
import type { DateGrain } from "@/types/dashboard/charts";

interface Props {
  isRequests: boolean;
  grain: DateGrain;
  barData: { key: string; label: string; count: number }[];
}

export function AreaOpsBars({ isRequests, grain, barData }: Props) {
  return (
    <Card>
      <CardHeader
        title={isRequests ? "Fecha de solicitud" : "Fecha de reporte"}
        subtitle={
          isRequests
            ? grain === "year"
              ? "Barras por año"
              : grain === "month"
                ? "Barras por mes"
                : "Barras por día"
            : "Barras: reportes que realizaste cada día de esta semana"
        }
      />
      <div className="h-64">
        {barData.length === 0 ? (
          <p className="py-8 text-center text-sm text-app-muted">
            {isRequests
              ? "No hay solicitudes para graficar en este rango."
              : "Esta semana no has generado reportes."}
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={256} minWidth={0}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar
                dataKey="count"
                name={isRequests ? "Solicitudes" : "Reportes"}
                fill="#0ea5e9"
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
