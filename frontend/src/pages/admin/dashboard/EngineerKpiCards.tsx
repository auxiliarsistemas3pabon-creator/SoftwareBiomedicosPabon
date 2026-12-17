import { CheckCircle2, ClipboardList, Wrench } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { DashboardSummary } from "@/types/dashboard/dashboard";

type Tasks = NonNullable<DashboardSummary["engineer_tasks"]>;

interface Props {
  kpis: Tasks["kpis"];
}

export function EngineerKpiCards({ kpis }: Props) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-app-muted">Tareas asignadas</p>
            <p className="mt-1 text-2xl font-bold text-app">
              {kpis.assigned}
            </p>
            <p className="mt-1 text-xs text-app-muted">
              Órdenes de trabajo a tu cargo
            </p>
          </div>
          <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-950/40">
            <ClipboardList size={20} />
          </div>
        </div>
      </Card>
      <Card>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-app-muted">Tareas pendientes</p>
            <p className="mt-1 text-2xl font-bold text-app">
              {kpis.pending}
            </p>
            <p className="mt-1 text-xs text-app-muted">
              Estado pendiente
            </p>
          </div>
          <div className="rounded-lg bg-amber-50 p-2.5 text-amber-600 dark:bg-amber-950/40">
            <Wrench size={20} />
          </div>
        </div>
      </Card>
      <Card>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-app-muted">En proceso</p>
            <p className="mt-1 text-2xl font-bold text-app">
              {kpis.in_progress}
            </p>
            <p className="mt-1 text-xs text-app-muted">
              Mantenimiento en curso
            </p>
          </div>
          <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-950/40">
            <Wrench size={20} />
          </div>
        </div>
      </Card>
      <Card>
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-app-muted">Tareas resueltas</p>
            <p className="mt-1 text-2xl font-bold text-app">
              {kpis.resolved}
            </p>
            <p className="mt-1 text-xs text-app-muted">
              Mantenimientos ya realizados
            </p>
          </div>
          <div className="rounded-lg bg-emerald-50 p-2.5 text-emerald-600 dark:bg-emerald-950/40">
            <CheckCircle2 size={20} />
          </div>
        </div>
      </Card>
    </div>
  );
}
