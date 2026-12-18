import { View } from "react-native";
import { Plus } from "lucide-react-native";
import { Button } from "@/components/ui/Button";

interface Props {
  canCreate: boolean;
  onCreate: () => void;
}

export function UsuariosHeader({ canCreate, onCreate }: Props) {
  return (
    <View className="gap-3 px-4 pt-4">
      {canCreate && (
        <Button
          onPress={onCreate}
          leftIcon={<Plus size={16} color="#fff" />}
          fullWidth
        >
          Nuevo usuario
        </Button>
      )}
    </View>
  );
}
