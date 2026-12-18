import type { SelectOption } from "@/components/ui/Select";
import type { Equipment, EquipmentInput } from "@/types/equipment";

export const STATUS_OPTS: SelectOption<string>[] = [
  { label: "Operativo", value: "ACTIVE" },
  { label: "Inactivo", value: "INACTIVE" },
  { label: "Mantenimiento", value: "IN_MAINTENANCE" },
  { label: "Reparación", value: "IN_REPAIR" },
];

export const RISK_OPTS: SelectOption<string>[] = [
  { label: "Clase I — riesgo bajo", value: "I" },
  { label: "Clase IIA", value: "IIA" },
  { label: "Clase IIB", value: "IIB" },
  { label: "Clase III — riesgo alto", value: "III" },
];

export function emptyForm(): EquipmentInput {
  return {
    name: "",
    asset_tag: "",
    equipment_model: 0,
    branch: 0,
    location: "",
    purchase_date: "",
    status: "ACTIVE",
    risk_class: "I",
  };
}

export function statusLabel(s: Equipment["status"]) {
  return {
    ACTIVE: "Operativo",
    INACTIVE: "Inactivo",
    IN_MAINTENANCE: "Mantenimiento",
    IN_REPAIR: "Reparación",
  }[s];
}

export function statusTone(s: Equipment["status"]) {
  return {
    ACTIVE: "success",
    INACTIVE: "neutral",
    IN_MAINTENANCE: "warning",
    IN_REPAIR: "danger",
  }[s] as any;
}
