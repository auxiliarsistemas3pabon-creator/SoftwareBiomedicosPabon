import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import type { Branch, BranchInput } from "@/types/equipment/branch";

interface Props {
  open: boolean;
  editing: Branch | null;
  form: BranchInput;
  setForm: (form: BranchInput) => void;
  update: (patch: Partial<BranchInput>) => void;
  fieldErrors: Record<string, string>;
  saving: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function BranchFormModal({
  open,
  editing,
  form,
  setForm,
  update,
  fieldErrors,
  saving,
  onClose,
  onSubmit,
}: Props) {
  return (
    <Modal open={open} onClose={onClose} title={editing ? "Editar sede" : "Nueva sede"}>
      <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        {fieldErrors[""] && (
          <div
            role="alert"
            className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 sm:col-span-2 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {fieldErrors[""]}
          </div>
        )}
        <Input
          label="Nombre"
          value={form.name}
          onChange={(e) => update({ name: e.target.value })}
          error={fieldErrors.name}
          required
          className="sm:col-span-2"
        />
        <Input
          label="Dirección"
          value={form.address}
          onChange={(e) => update({ address: e.target.value })}
          error={fieldErrors.address}
          required
          className="sm:col-span-2"
        />
        <Input
          label="Ciudad"
          value={form.city}
          onChange={(e) => update({ city: e.target.value })}
          error={fieldErrors.city}
          required
        />
        <Input
          label="Teléfono"
          value={form.phone ?? ""}
          onChange={(e) => update({ phone: e.target.value })}
          error={fieldErrors.phone}
          hint="Obligatorio. Ej.: +57 300 123 4567"
          inputMode="tel"
          required
        />
        <Input
          label="Correo (opcional)"
          type="email"
          value={form.email ?? ""}
          onChange={(e) => update({ email: e.target.value })}
          error={fieldErrors.email}
          className="sm:col-span-2"
        />
        <label className="flex items-center gap-2 text-sm text-app sm:col-span-2">
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
          />
          Sede activa
        </label>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <Button variant="secondary" onClick={onClose} type="button">
            Cancelar
          </Button>
          <Button type="submit" loading={saving}>
            {editing ? "Guardar" : "Crear"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
