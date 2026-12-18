import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select, type SelectOption } from "@/components/ui/Select";
import { assignmentPayload } from "@/lib/users";
import type { MaintenanceInput, MaintenanceRecord } from "@/types/maintenance";
import type { Usuario } from "@/types/auth";
import { KIND_OPTS } from "../constants";

interface Props {
  editing: MaintenanceRecord | "new" | null;
  form: MaintenanceInput;
  setForm: (f: MaintenanceInput) => void;
  formError: string | null;
  saving: boolean;
  eqOpts: SelectOption<number>[];
  tecOpts: SelectOption<number>[];
  tecnicos: Usuario[];
  responsableId: number | null;
  onClose: () => void;
  onSubmit: () => void;
}

export function MantenimientoFormModal({
  editing,
  form,
  setForm,
  formError,
  saving,
  eqOpts,
  tecOpts,
  tecnicos,
  responsableId,
  onClose,
  onSubmit,
}: Props) {
  return (
    <Modal
      visible={!!editing}
      onClose={onClose}
      title={editing === "new" ? "Registrar mantenimiento" : "Editar mantenimiento"}
      footer={
        <>
          <Button variant="secondary" onPress={onClose}>
            Cancelar
          </Button>
          <Button onPress={onSubmit} loading={saving}>
            Guardar
          </Button>
        </>
      }
    >
      <View className="gap-3">
        {formError && (
          <Text className="text-sm text-red-600">{formError}</Text>
        )}
        <Select
          label="Equipo *"
          value={form.equipment || null}
          options={eqOpts}
          onChange={(v) => setForm({ ...form, equipment: v })}
        />
        <Select
          label="Tipo *"
          value={form.kind}
          options={KIND_OPTS}
          onChange={(v) => setForm({ ...form, kind: v })}
        />
        <Input
          label="Fecha * (YYYY-MM-DD)"
          value={form.date}
          onChangeText={(v) => setForm({ ...form, date: v })}
        />
        <Input
          label="Descripción *"
          value={form.description}
          onChangeText={(v) => setForm({ ...form, description: v })}
          multiline
          numberOfLines={3}
          className="h-24 py-2"
        />
        <Input
          label="Observaciones del técnico (opcional)"
          value={form.observations ?? ""}
          onChangeText={(v) => setForm({ ...form, observations: v })}
          placeholder="Hallazgos, trabajo realizado, recomendaciones..."
          multiline
          numberOfLines={3}
          className="h-24 py-2"
        />
        <Select
          label="Responsable (opcional)"
          value={responsableId}
          options={[{ label: "Sin asignar", value: 0 }, ...tecOpts]}
          onChange={(v) => {
            const user = tecnicos.find((u) => u.id === v);
            setForm({ ...form, ...assignmentPayload(v ? user : null) });
          }}
        />
        {tecOpts.length === 0 && (
          <Text className="-mt-1 text-xs text-app-text-muted dark:text-app-dark-text-muted">
            Tu rol no puede listar usuarios; la asignación se hace desde el
            panel web o por un administrador.
          </Text>
        )}
        <Input
          label="Costo (opcional)"
          value={form.cost ?? ""}
          onChangeText={(v) => setForm({ ...form, cost: v })}
          keyboardType="numeric"
        />
      </View>
    </Modal>
  );
}
