import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select, type SelectOption } from "@/components/ui/Select";
import type { FailureInput, FailureReport } from "@/types/failure";
import { SEVERITY_OPTS } from "../constants";

interface Props {
  editing: FailureReport | "new" | null;
  form: FailureInput;
  setForm: (f: FailureInput) => void;
  formError: string | null;
  saving: boolean;
  eqOpts: SelectOption<number>[];
  onClose: () => void;
  onSubmit: () => void;
}

export function FallaFormModal({
  editing,
  form,
  setForm,
  formError,
  saving,
  eqOpts,
  onClose,
  onSubmit,
}: Props) {
  return (
    <Modal
      visible={!!editing}
      onClose={onClose}
      title={editing === "new" ? "Reportar falla" : "Editar falla"}
      footer={
        <>
          <Button variant="secondary" onPress={onClose}>
            Cancelar
          </Button>
          <Button onPress={onSubmit} loading={saving}>
            {editing === "new" ? "Reportar" : "Guardar"}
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
          label="Severidad *"
          value={form.severity}
          options={SEVERITY_OPTS}
          onChange={(v) => setForm({ ...form, severity: v })}
        />
        <Input
          label="Descripción *"
          value={form.description}
          onChangeText={(v) => setForm({ ...form, description: v })}
          multiline
          numberOfLines={4}
          className="h-28 py-2"
        />
      </View>
    </Modal>
  );
}
