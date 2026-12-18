import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";

interface Props {
  visible: boolean;
  notes: string;
  onNotesChange: (v: string) => void;
  loading: boolean;
  onClose: () => void;
  onSubmit: () => void;
}

export function ResolveFallaModal({
  visible,
  notes,
  onNotesChange,
  loading,
  onClose,
  onSubmit,
}: Props) {
  return (
    <Modal
      visible={visible}
      onClose={onClose}
      title="Marcar como resuelta"
      footer={
        <>
          <Button variant="secondary" onPress={onClose}>
            Cancelar
          </Button>
          <Button onPress={onSubmit} loading={loading}>
            Resolver
          </Button>
        </>
      }
    >
      <View className="gap-3">
        <Text className="text-sm text-app-text-muted dark:text-app-dark-text-muted">
          Describe brevemente cómo se resolvió.
        </Text>
        <Input
          label="Notas de resolución"
          value={notes}
          onChangeText={onNotesChange}
          multiline
          numberOfLines={4}
          className="h-28 py-2"
        />
      </View>
    </Modal>
  );
}
