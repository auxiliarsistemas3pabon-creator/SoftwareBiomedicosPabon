import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select, type SelectOption } from "@/components/ui/Select";
import type { Equipment, EquipmentInput } from "@/types/equipment";
import { RISK_OPTS, STATUS_OPTS } from "../constants";

interface Props {
  editing: Equipment | "new" | null;
  form: EquipmentInput;
  setForm: (f: EquipmentInput) => void;
  formError: string | null;
  saving: boolean;
  modelOpts: SelectOption<number>[];
  branchOpts: SelectOption<number>[];
  onClose: () => void;
  onSubmit: () => void;
}

export function EquipoFormModal({
  editing,
  form,
  setForm,
  formError,
  saving,
  modelOpts,
  branchOpts,
  onClose,
  onSubmit,
}: Props) {
  return (
    <Modal
      visible={!!editing}
      onClose={onClose}
      title={editing === "new" ? "Nuevo equipo" : "Editar equipo"}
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
        <Input
          label="Nombre *"
          value={form.name}
          onChangeText={(v) => setForm({ ...form, name: v })}
        />
        <Input
          label="Asset tag *"
          value={form.asset_tag}
          onChangeText={(v) => setForm({ ...form, asset_tag: v })}
          autoCapitalize="characters"
        />
        <Select
          label="Modelo *"
          value={form.equipment_model || null}
          options={modelOpts}
          onChange={(v) => setForm({ ...form, equipment_model: v })}
        />
        <Select
          label="Sede *"
          value={form.branch || null}
          options={branchOpts}
          onChange={(v) => setForm({ ...form, branch: v })}
        />
        <Input
          label="Ubicación *"
          value={form.location}
          onChangeText={(v) => setForm({ ...form, location: v })}
        />
        <Input
          label="Fecha de compra * (YYYY-MM-DD)"
          value={form.purchase_date}
          onChangeText={(v) => setForm({ ...form, purchase_date: v })}
        />
        <Select
          label="Estado *"
          value={form.status}
          options={STATUS_OPTS}
          onChange={(v) => setForm({ ...form, status: v as any })}
        />
        <Select
          label="Clasificación de riesgo *"
          value={form.risk_class}
          options={RISK_OPTS}
          onChange={(v) => setForm({ ...form, risk_class: v as any })}
        />
      </View>
    </Modal>
  );
}
