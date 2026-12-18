import { Text, View } from "react-native";
import { Plus } from "lucide-react-native";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { STATUS_OPTS } from "../constants";

interface Props {
  isEngineer: boolean;
  statusFilter: string | null;
  onStatusFilterChange: (v: string | null) => void;
  canCreate: boolean;
  onCreate: () => void;
}

export function WorkOrderFilters({
  isEngineer,
  statusFilter,
  onStatusFilterChange,
  canCreate,
  onCreate,
}: Props) {
  return (
    <View className="gap-3 px-4 pt-4">
      {isEngineer && (
        <Text className="text-sm text-app-text-muted dark:text-app-dark-text-muted">
          Órdenes que te asignaron. Ábrelas para realizar el mantenimiento.
        </Text>
      )}
      <Select
        value={statusFilter}
        onChange={(v) => onStatusFilterChange(v || null)}
        options={[{ label: "Todo estado", value: "" }, ...STATUS_OPTS]}
        placeholder="Filtrar por estado"
      />
      {canCreate && (
        <Button
          onPress={onCreate}
          leftIcon={<Plus size={16} color="#fff" />}
          fullWidth
        >
          Nueva orden
        </Button>
      )}
    </View>
  );
}
