import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardHeader } from "@/components/ui/Card";

interface Props {
  isRequests: boolean;
  hasDateRange: boolean;
  statusChart: { name: string; count: number; fill: string }[];
  statusTotal: number;
}

export function AreaOpsStatusPie({ isRequests, hasDateRange, statusChart, statusTotal }: Props) {
  return (
    <Card>
      <CardHeader
        title={isRequests ? "Estado de solicitudes" : "Reportes de la semana"}
        subtitle={
          isRequests
            ? "Pendientes vs cumplidas"
            : "Gráfico de pastel: abiertas vs resueltas en tus reportes"
        }
      />
      <div className="h-64">
        {statusTotal === 0 ? (
          <p className="py-8 text-center text-sm text-app-muted">
            {isRequests
              ? hasDateRange
                ? "No hay solicitudes en el rango de fechas."
                : "No has creado solicitudes todavía."
              : "Esta semana no has generado reportes."}
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={256} minWidth={0}>
            <PieChart>
              <Pie
                data={statusChart}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
                label
              >
                {statusChart.map((row) => (
                  <Cell key={row.name} fill={row.fill} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>
    </Card>
  );
}
