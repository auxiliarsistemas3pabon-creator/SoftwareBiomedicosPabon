import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import type { Branch, BranchInput } from "@/types/branch";

interface Props {
  editing: Branch | "new" | null;
  form: BranchInput;
  setForm: (f: BranchInput) => void;
  formError: string | null;
  saving: boolean;
  onClose: () => void;
  onSubmit: () => void;
}

export function SedeFormModal({
  editing,
  form,
  setForm,
  formError,
  saving,
  onClose,
  onSubmit,
}: Props) {
  return (
    <Modal
      visible={!!editing}
      onClose={onClose}
      title={editing === "new" ? "Nueva sede" : "Editar sede"}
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
          label="Dirección *"
          value={form.address}
          onChangeText={(v) => setForm({ ...form, address: v })}
        />
        <Input
          label="Ciudad *"
          value={form.city}
          onChangeText={(v) => setForm({ ...form, city: v })}
        />
        <Input
          label="Teléfono *"
          value={form.phone ?? ""}
          onChangeText={(v) => setForm({ ...form, phone: v })}
          keyboardType="phone-pad"
          hint="Ej.: +57 300 123 4567"
        />
        <Input
          label="Email"
          value={form.email ?? ""}
          onChangeText={(v) => setForm({ ...form, email: v })}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>
    </Modal>
  );
}
