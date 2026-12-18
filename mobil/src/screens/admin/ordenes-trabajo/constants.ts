import type { SelectOption } from "@/components/ui/Select";
import type { FailureSeverity } from "@/types/failure";
import type {
  WorkOrderInput,
  WorkOrderServiceType,
  WorkOrderStatus,
} from "@/types/workorder";

export const TYPE_OPTS: SelectOption<WorkOrderServiceType>[] = [
  { label: "Preventivo", value: "PREVENTIVE" },
  { label: "Correctivo", value: "CORRECTIVE" },
  { label: "Calibración", value: "CALIBRATION" },
  { label: "Instalación", value: "INSTALLATION" },
  { label: "Inspección", value: "INSPECTION" },
];

export const STATUS_OPTS: SelectOption<WorkOrderStatus>[] = [
  { label: "Pendiente", value: "PENDING" },
  { label: "En proceso", value: "IN_PROGRESS" },
  { label: "Terminada", value: "FINISHED" },
  { label: "Cancelada", value: "CANCELLED" },
];

export const SEVERITY_OPTS: SelectOption<FailureSeverity>[] = [
  { label: "Baja", value: "LOW" },
  { label: "Media", value: "MEDIUM" },
  { label: "Alta", value: "HIGH" },
  { label: "Crítica", value: "CRITICAL" },
];

export function statusTone(
  s: WorkOrderStatus,
): "neutral" | "info" | "success" | "danger" {
  const map = {
    PENDING: "neutral",
    IN_PROGRESS: "info",
    FINISHED: "success",
    CANCELLED: "danger",
  } as const;
  return map[s];
}

export const today = () => new Date().toISOString().slice(0, 16);

export function emptyForm(): WorkOrderInput {
  return {
    equipment: 0,
    number: "",
    service_type: "PREVENTIVE",
    start_date: today(),
    description: "",
    status: "PENDING",
    technician: null,
  };
}
