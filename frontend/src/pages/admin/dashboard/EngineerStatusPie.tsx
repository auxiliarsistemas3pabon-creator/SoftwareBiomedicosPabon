import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardHeader } from "@/components/ui/Card";

interface Props {
  pie: { name: string; count: number; fill: string }[];
  pieTotal: number;
}

export function EngineerStatusPie({ pie, pieTotal }: Props) {
  return (
    <Card padding="sm">
      <CardHeader
        compact
        title="Pendientes / en proceso / resueltas"
        subtitle="Estado de las tareas que tienes asignadas"
      />
      <div className="h-40">
        {pieTotal === 0 ? (
          <p className="py-6 text-center text-sm text-app-muted">
            Aún no tienes tareas asignadas.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={160} minWidth={0}>
            <PieChart>
              <Pie
                data={pie}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={38}
                outerRadius={62}
                paddingAngle={2}
                label
              >
                {pie.map((row) => (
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
