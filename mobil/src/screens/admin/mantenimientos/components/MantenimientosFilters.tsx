import { View } from "react-native";
import { Plus } from "lucide-react-native";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { KIND_OPTS } from "../constants";

interface Props {
  filterKind: string | null;
  onFilterKindChange: (v: string | null) => void;
  canCreate: boolean;
  onCreate: () => void;
}

export function MantenimientosFilters({
  filterKind,
  onFilterKindChange,
  canCreate,
  onCreate,
}: Props) {
  return (
    <View className="gap-3 px-4 pt-4">
      <Select
        value={filterKind}
        onChange={(v) => onFilterKindChange(v || null)}
        options={[{ label: "Todos los tipos", value: "" }, ...KIND_OPTS]}
        placeholder="Filtrar por tipo"
      />
      {canCreate && (
        <Button
          onPress={onCreate}
          leftIcon={<Plus size={16} color="#fff" />}
          fullWidth
        >
          Registrar mantenimiento
        </Button>
      )}
    </View>
  );
}
