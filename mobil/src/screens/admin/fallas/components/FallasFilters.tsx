import { View } from "react-native";
import { Plus } from "lucide-react-native";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { FILTER_OPTS } from "../constants";

interface Props {
  filter: "open" | "resolved" | "all";
  onFilterChange: (v: "open" | "resolved" | "all") => void;
  canCreate: boolean;
  onCreate: () => void;
}

export function FallasFilters({
  filter,
  onFilterChange,
  canCreate,
  onCreate,
}: Props) {
  return (
    <View className="gap-3 px-4 pt-4">
      <Select
        value={filter}
        options={FILTER_OPTS}
        onChange={(v) => onFilterChange(v as any)}
      />
      {canCreate && (
        <Button
          onPress={onCreate}
          leftIcon={<Plus size={16} color="#fff" />}
          fullWidth
        >
          Reportar falla
        </Button>
      )}
    </View>
  );
}
