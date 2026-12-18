import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select, type SelectOption } from "@/components/ui/Select";
import { Modal } from "@/components/ui/Modal";
import type { Usuario, Rol } from "@/types/auth";
import type { CreateForm } from "../constants";

interface Props {
  editing: Usuario | "new" | null;
  form: CreateForm;
  setForm: (f: CreateForm) => void;
  formError: string | null;
  saving: boolean;
  roleOpts: SelectOption<Rol>[];
  onClose: () => void;
  onSubmit: () => void;
}

export function UsuarioFormModal({
  editing,
  form,
  setForm,
  formError,
  saving,
  roleOpts,
  onClose,
  onSubmit,
}: Props) {
  return (
    <Modal
      visible={!!editing}
      onClose={onClose}
      title={editing === "new" ? "Nuevo usuario" : "Editar usuario"}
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
          label="Usuario *"
          value={form.username}
          onChangeText={(v) => setForm({ ...form, username: v })}
          autoCapitalize="none"
        />
        <Input
          label="Email *"
          value={form.email}
          onChangeText={(v) => setForm({ ...form, email: v })}
          autoCapitalize="none"
          keyboardType="email-address"
        />
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Input
              label="Nombres *"
              value={form.first_name}
              onChangeText={(v) => setForm({ ...form, first_name: v })}
            />
          </View>
          <View className="flex-1">
            <Input
              label="Apellidos *"
              value={form.last_name}
              onChangeText={(v) => setForm({ ...form, last_name: v })}
            />
          </View>
        </View>
        <Input
          label="Teléfono"
          value={form.phone}
          onChangeText={(v) => setForm({ ...form, phone: v })}
          keyboardType="phone-pad"
        />
        <Select
          label="Rol *"
          value={form.role}
          options={roleOpts}
          onChange={(v) => setForm({ ...form, role: v })}
        />
        {editing === "new" && (
          <Input
            label="Contraseña *"
            value={form.password}
            onChangeText={(v) => setForm({ ...form, password: v })}
            secureTextEntry
          />
        )}
      </View>
    </Modal>
  );
}
