import type { Equipment } from "@/types/equipment";

export type Grain = "day" | "month" | "year";

export const GRAIN_OPTS: { label: string; value: Grain }[] = [
  { label: "Día", value: "day" },
  { label: "Mes", value: "month" },
  { label: "Año", value: "year" },
];

export interface BarRow {
  date: string;
  count: number;
  label?: string;
}

export function grainKey(iso: string, grain: Grain): string {
  const d = iso.slice(0, 10);
  if (grain === "year") return d.slice(0, 4);
  if (grain === "month") return d.slice(0, 7);
  return d;
}

export function grainLabel(key: string, grain: Grain): string {
  if (grain === "year") return key;
  if (grain === "month") {
    const [y, m] = key.split("-").map(Number);
    if (!y || !m) return key;
    return new Date(y, m - 1, 1).toLocaleDateString("es-CO", {
      month: "short",
      year: "2-digit",
    });
  }
  return weekdayLabel(key);
}

export function weekdayLabel(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return new Date(y, m - 1, d).toLocaleDateString("es-CO", {
    weekday: "short",
    day: "numeric",
  });
}

export function sixMonthsAgoIso(): string {
  const d = new Date();
  d.setMonth(d.getMonth() - 6);
  return d.toISOString().slice(0, 10);
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function labelStatus(s: Equipment["status"]) {
  switch (s) {
    case "ACTIVE":
      return "Operativo";
    case "INACTIVE":
      return "Inactivo";
    case "IN_MAINTENANCE":
      return "Mantenimiento";
    case "IN_REPAIR":
      return "Reparación";
  }
}
