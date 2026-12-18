import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select, type SelectOption } from "@/components/ui/Select";
import { assignmentPayload } from "@/lib/users";
import type { ScheduledMaintenance } from "@/types/scheduling";
import type { Usuario } from "@/types/auth";
import { KIND_OPTS, type FormState } from "../constants";

interface Props {
  editing: ScheduledMaintenance | "new" | null;
  form: FormState;
  setForm: (f: FormState) => void;
  formError: string | null;
  saving: boolean;
  isCoordinatorOrSuperadmin: boolean;
  eqOpts: SelectOption<number>[];
  tecOpts: SelectOption<number>[];
  tecnicos: Usuario[];
  responsableId: number | null;
  onClose: () => void;
  onSubmit: () => void;
}

export function AgendamientoFormModal({
  editing,
  form,
  setForm,
  formError,
  saving,
  isCoordinatorOrSuperadmin,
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
      title={editing === "new" ? "Nueva solicitud" : "Programar solicitud"}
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
        {editing === "new" ? (
          <>
            {isCoordinatorOrSuperadmin ? (
              <>
                <Input
                  label="Equipo"
                  value={
                    eqOpts.find((o) => o.value === form.equipment)?.label ??
                    ""
                  }
                  editable={false}
                />
                <Input
                  label="Tipo"
                  value={
                    KIND_OPTS.find((o) => o.value === form.kind)?.label ??
                    form.kind
                  }
                  editable={false}
                />
              </>
            ) : (
              <>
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
              </>
            )}
            <Input
              label="Fecha de solicitud"
              value={form.requested_date}
              onChangeText={(v) => setForm({ ...form, requested_date: v })}
            />
          </>
        ) : (
          <>
            <Input
              label="Equipo"
              value={
                editing
                  ? editing.equipment_name
                    ? `${editing.equipment_name}${
                        editing.equipment_asset_tag
                          ? ` (${editing.equipment_asset_tag})`
                          : ""
                      }`
                    : `Equipo #${editing.equipment}`
                  : ""
              }
              editable={false}
            />
            <Input
              label="Tipo"
              value={
                KIND_OPTS.find((o) => o.value === form.kind)?.label ?? form.kind
              }
              editable={false}
            />
            <Input
              label="Fecha programada (YYYY-MM-DD)"
              value={form.scheduled_date}
              onChangeText={(v) => setForm({ ...form, scheduled_date: v })}
            />
            <Select
              label="Responsable"
              value={responsableId}
              options={[{ label: "Sin asignar", value: 0 }, ...tecOpts]}
              onChange={(v) => {
                const user = tecnicos.find((u) => u.id === v);
                setForm({ ...form, ...assignmentPayload(v ? user : null) });
              }}
            />
            {tecOpts.length === 0 && (
              <Text className="-mt-1 text-xs text-app-text-muted dark:text-app-dark-text-muted">
                Tu rol no puede listar usuarios; asigna desde el panel web o
                pide a un administrador.
              </Text>
            )}
          </>
        )}
        <Input
          label="Notas"
          value={form.notes ?? ""}
          onChangeText={(v) => setForm({ ...form, notes: v })}
          multiline
          numberOfLines={3}
          className="h-24 py-2"
        />
      </View>
    </Modal>
  );
}
