import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { DashboardSummary } from "@/types/dashboard/dashboard";

type Tasks = NonNullable<DashboardSummary["engineer_tasks"]>;

const typeLabel: Record<string, string> = {
  PREVENTIVE: "Preventivo",
  CORRECTIVE: "Correctivo",
  CALIBRATION: "Calibración",
  INSTALLATION: "Instalación",
  INSPECTION: "Inspección",
};
const statusLabel: Record<string, string> = {
  PENDING: "Pendiente",
  IN_PROGRESS: "En proceso",
  FINISHED: "Terminada",
  CANCELLED: "Cancelada",
};

interface Props {
  recent: Tasks["recent"];
}

export function EngineerWorkQueue({ recent }: Props) {
  return (
    <Card>
      <CardHeader
        title="Cola de trabajo"
        subtitle="Tareas pendientes por resolver"
        action={
          <Link
            to="/admin/ordenes-trabajo"
            className="text-sm text-primary hover:underline"
          >
            Ver todas →
          </Link>
        }
      />
      {recent.length === 0 ? (
        <div className="py-8 text-center text-sm text-app-muted">
          <CheckCircle2
            size={24}
            className="mx-auto mb-2 text-emerald-500"
          />
          No hay tareas pendientes.
        </div>
      ) : (
        <ul className="divide-y divide-(--border)">
          {recent.map((t) => (
            <li
              key={t.id}
              className="flex items-center justify-between gap-3 py-3 text-sm"
            >
              <div>
                <p className="font-medium text-app">{t.equipment_name}</p>
                <p className="text-xs text-app-muted">
                  <span className="font-mono">{t.number}</span>
                  {" · "}
                  <span className="font-mono">{t.equipment_asset_tag}</span>
                  {" · "}
                  {typeLabel[t.service_type] ?? t.service_type}
                </p>
              </div>
              <Badge tone={t.status === "IN_PROGRESS" ? "info" : "warning"}>
                {statusLabel[t.status] ?? t.status}
              </Badge>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
