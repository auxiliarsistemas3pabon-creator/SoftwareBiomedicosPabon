import type { SelectOption } from "@/components/ui/Select";
import type { ScheduleKind } from "@/types/scheduling";

export const KIND_OPTS: SelectOption<ScheduleKind>[] = [
  { label: "Preventivo", value: "PREVENTIVE" },
  { label: "Reparación", value: "REPAIR" },
];

export const FILTER_OPTS: SelectOption<"pending" | "completed" | "all">[] = [
  { label: "Pendientes", value: "pending" },
  { label: "Completadas", value: "completed" },
  { label: "Todas", value: "all" },
];

export const today = () => new Date().toISOString().slice(0, 10);

export interface FormState {
  equipment: number;
  kind: ScheduleKind;
  requested_date: string;
  scheduled_date: string;
  notes: string;
  assigned_technician: number | null;
  assigned_engineer: number | null;
}

export function emptyForm(): FormState {
  return {
    equipment: 0,
    kind: "PREVENTIVE",
    requested_date: today(),
    scheduled_date: "",
    notes: "",
    assigned_technician: null,
    assigned_engineer: null,
  };
}
