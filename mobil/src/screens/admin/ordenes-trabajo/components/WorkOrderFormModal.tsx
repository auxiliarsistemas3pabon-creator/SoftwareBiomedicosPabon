import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select, type SelectOption } from "@/components/ui/Select";
import type { WorkOrderInput } from "@/types/workorder";
import { STATUS_OPTS, TYPE_OPTS } from "../constants";

interface Props {
  visible: boolean;
  form: WorkOrderInput;
  setForm: (f: WorkOrderInput) => void;
  formError: string | null;
  saving: boolean;
  eqOpts: SelectOption<number>[];
  tecOpts: SelectOption<number>[];
  onClose: () => void;
  onSubmit: () => void;
}

export function WorkOrderFormModal({
  visible,
  form,
  setForm,
  formError,
  saving,
  eqOpts,
  tecOpts,
  onClose,
  onSubmit,
}: Props) {
  return (
    <Modal
      visible={visible}
      onClose={onClose}
      title="Nueva orden de trabajo"
      footer={
        <>
          <Button variant="secondary" onPress={onClose}>
            Cancelar
          </Button>
          <Button onPress={onSubmit} loading={saving}>
            Crear
          </Button>
        </>
      }
    >
      <View className="gap-3">
        {formError && <Text className="text-sm text-red-600">{formError}</Text>}
        <Select
          label="Equipo *"
          value={form.equipment || null}
          options={eqOpts}
          onChange={(v) => setForm({ ...form, equipment: v })}
        />
        <Input
          label="Número de orden *"
          value={form.number}
          onChangeText={(v) => setForm({ ...form, number: v })}
        />
        <Select
          label="Tipo *"
          value={form.service_type}
          options={TYPE_OPTS}
          onChange={(v) => setForm({ ...form, service_type: v })}
        />
        <Input
          label="Inicio (YYYY-MM-DDTHH:mm)"
          value={form.start_date}
          onChangeText={(v) => setForm({ ...form, start_date: v })}
        />
        <Select
          label="Técnico responsable"
          value={form.technician ?? null}
          options={[{ label: "Sin asignar", value: 0 }, ...tecOpts]}
          onChange={(v) =>
            setForm({ ...form, technician: v ? Number(v) : null })
          }
        />
        <Select
          label="Estado"
          value={form.status}
          options={STATUS_OPTS}
          onChange={(v) => setForm({ ...form, status: v })}
        />
        <Input
          label="Descripción *"
          value={form.description}
          onChangeText={(v) => setForm({ ...form, description: v })}
          multiline
          numberOfLines={3}
          className="h-24 py-2"
        />
      </View>
    </Modal>
  );
}
