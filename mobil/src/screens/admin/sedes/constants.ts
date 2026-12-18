import type { BranchInput } from "@/types/branch";

// Mismo formato que valida el backend (apps/branches/models.py): opcional
// "+", luego 7-20 dígitos / espacios / guiones / paréntesis. El teléfono es
// obligatorio ahí (solo el email es opcional) — si se manda vacío, el
// backend responde 400 "Este campo es requerido." sin decir cuál era.
export const PHONE_RE = /^\+?[0-9\s\-()]{7,20}$/;

export function emptyForm(): BranchInput {
  return {
    name: "",
    address: "",
    city: "",
    phone: "",
    email: "",
    is_active: true,
  };
}
