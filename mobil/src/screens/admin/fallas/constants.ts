import type { SelectOption } from "@/components/ui/Select";
import type { FailureInput, FailureSeverity } from "@/types/failure";

export const SEVERITY_OPTS: SelectOption<FailureSeverity>[] = [
  { label: "Baja", value: "LOW" },
  { label: "Media", value: "MEDIUM" },
  { label: "Alta", value: "HIGH" },
  { label: "Crítica", value: "CRITICAL" },
];

export const FILTER_OPTS: SelectOption<"open" | "resolved" | "all">[] = [
  { label: "Abiertas", value: "open" },
  { label: "Resueltas", value: "resolved" },
  { label: "Todas", value: "all" },
];

export function emptyForm(): FailureInput {
  return {
    equipment: 0,
    description: "",
    severity: "MEDIUM",
  };
}

export function severityLabel(s: FailureSeverity) {
  return { LOW: "Baja", MEDIUM: "Media", HIGH: "Alta", CRITICAL: "Crítica" }[s];
}

export function severityTone(s: FailureSeverity) {
  return ({ LOW: "info", MEDIUM: "warning", HIGH: "warning", CRITICAL: "danger" } as const)[s];
}
