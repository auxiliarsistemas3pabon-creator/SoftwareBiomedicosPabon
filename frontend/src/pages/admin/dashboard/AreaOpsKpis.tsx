import { Card } from "@/components/ui/Card";
import type { DashboardSummary } from "@/types/dashboard/dashboard";

type Ops = NonNullable<DashboardSummary["area_ops"]>;

interface Props {
  ops: Ops;
  isRequests: boolean;
  filtered: { resolved: boolean }[];
}

export function AreaOpsKpis({ ops, isRequests, filtered }: Props) {
  return (
    <div
      className={
        isRequests
          ? "grid gap-4 sm:grid-cols-3"
          : "grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      }
    >
      <Card>
        <p className="text-xs text-app-muted">
          {isRequests
            ? "Solicitudes"
            : "Cantidad de fallas reportadas"}
        </p>
        <p className="mt-1 text-2xl font-bold text-app">
          {isRequests ? filtered.length : ops.kpis.total}
        </p>
      </Card>
      <Card>
        <p className="text-xs text-app-muted">
          {isRequests
            ? "Estado de tus solicitudes"
            : "Estado de fallas reportadas"}
        </p>
        <p className="mt-1 text-2xl font-bold text-app">
          {isRequests
            ? `${filtered.filter((p) => !p.resolved).length} pendientes`
            : `${ops.kpis.open} abiertas`}
        </p>
        <p className="text-xs text-app-muted">
          {isRequests
            ? `${filtered.filter((p) => p.resolved).length} cumplidas`
            : `${ops.kpis.resolved} resueltas`}
        </p>
      </Card>
      <Card>
        <p className="text-xs text-app-muted">
          {isRequests ? "Monitoreo" : "Área"}
        </p>
        <p className="mt-1 text-2xl font-bold text-app">
          {isRequests
            ? "Solicitudes"
            : ops.area || "Sin área asignada"}
        </p>
      </Card>
      {!isRequests && (
        <Card>
          <p className="text-xs text-app-muted">Reportes esta semana</p>
          <p className="mt-1 text-2xl font-bold text-app">
            {ops.kpis.this_week}
          </p>
        </Card>
      )}
    </div>
  );
}
