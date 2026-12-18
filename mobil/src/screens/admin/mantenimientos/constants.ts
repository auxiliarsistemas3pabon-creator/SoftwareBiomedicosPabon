import type { SelectOption } from "@/components/ui/Select";
import type { MaintenanceInput, MaintenanceKind } from "@/types/maintenance";

export const KIND_OPTS: SelectOption<MaintenanceKind>[] = [
  { label: "Preventivo", value: "PREVENTIVE" },
  { label: "Correctivo", value: "CORRECTIVE" },
  { label: "Reparación", value: "REPAIR" },
  { label: "Calibración", value: "CALIBRATION" },
  { label: "Inspección", value: "INSPECTION" },
];

export function emptyForm(): MaintenanceInput {
  return {
    equipment: 0,
    kind: "PREVENTIVE",
    date: new Date().toISOString().slice(0, 10),
    description: "",
    observations: "",
    assigned_technician: null,
    assigned_engineer: null,
  };
}

export function kindLabel(k: MaintenanceKind) {
  return {
    PREVENTIVE: "Preventivo",
    CORRECTIVE: "Correctivo",
    REPAIR: "Reparación",
    CALIBRATION: "Calibración",
    INSPECTION: "Inspección",
  }[k];
}

export function kindTone(k: MaintenanceKind) {
  return {
    PREVENTIVE: "success",
    CORRECTIVE: "warning",
    REPAIR: "danger",
    CALIBRATION: "info",
    INSPECTION: "neutral",
  }[k] as "success" | "warning" | "danger" | "info" | "neutral";
}
