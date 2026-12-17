import { Link } from "react-router-dom";
import { Card, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { DashboardSummary } from "@/types/dashboard/dashboard";
import { formatHours } from "@/utils/dashboard/dashboard.utils";

type Ops = NonNullable<DashboardSummary["area_ops"]>;

interface Props {
  isRequests: boolean;
  hasDateRange: boolean;
  recent: Ops["recent"];
}

export function AreaOpsRecentTable({ isRequests, hasDateRange, recent }: Props) {
  return (
    <Card>
      <CardHeader
        title={isRequests ? "Mis solicitudes" : "Mis reportes"}
        subtitle={
          isRequests
            ? "Estado y nota de las solicitudes que tú creaste"
            : "Estado, fecha, oportunidad y solución de lo que tú reportaste"
        }
      />
      {recent.length === 0 ? (
        <p className="py-6 text-center text-sm text-app-muted">
          {isRequests
            ? hasDateRange
              ? "No hay solicitudes en el rango de fechas."
              : "No has creado solicitudes todavía."
            : "No has generado reportes todavía."}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-app text-left text-xs uppercase tracking-wider text-app-muted">
                <th className="pb-2 font-medium">Equipo</th>
                <th className="pb-2 font-medium">
                  {isRequests ? "Fecha de solicitud" : "Fecha de reporte"}
                </th>
                <th className="pb-2 font-medium">Estado</th>
                {!isRequests && (
                  <th className="pb-2 font-medium">Oportunidad</th>
                )}
                <th className="pb-2 font-medium">
                  {isRequests ? "Nota" : "Solución del reporte"}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--border)">
              {recent.map((r) => (
                <tr key={r.id}>
                  <td className="py-2">
                    <p className="font-medium text-app">{r.equipment_name}</p>
                    <p className="text-xs text-app-muted">
                      <span className="font-mono">{r.equipment_asset_tag}</span>
                    </p>
                  </td>
                  <td className="py-2 text-app-muted">
                    {r.reported_at.slice(0, 10)}
                  </td>
                  <td className="py-2">
                    <Badge tone={r.resolved ? "success" : "warning"}>
                      {r.resolved
                        ? isRequests
                          ? "Cumplida"
                          : "Resuelta"
                        : isRequests
                          ? "Pendiente"
                          : "Abierta"}
                    </Badge>
                  </td>
                  {!isRequests && (
                    <td className="py-2 text-app-muted">
                      {r.resolved
                        ? formatHours(r.opportunity_hours)
                        : "En espera"}
                    </td>
                  )}
                  <td className="py-2 text-app-muted">
                    {r.resolution_notes?.trim()
                      ? r.resolution_notes
                      : r.resolved
                        ? "Sin notas"
                        : "Pendiente"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-4">
        {!isRequests && (
          <Link
            to="/admin/fallas"
            className="text-sm text-primary hover:underline"
          >
            Reportar o ver mis fallas →
          </Link>
        )}
        <Link
          to="/admin/agendamientos"
          className="text-sm text-primary hover:underline"
        >
          Ver solicitudes →
        </Link>
      </div>
    </Card>
  );
}
