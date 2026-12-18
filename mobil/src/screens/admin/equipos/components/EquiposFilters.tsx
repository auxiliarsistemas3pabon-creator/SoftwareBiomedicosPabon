import { View } from "react-native";
import { Plus } from "lucide-react-native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select, type SelectOption } from "@/components/ui/Select";
import { STATUS_OPTS } from "../constants";

interface Props {
  search: string;
  onSearchChange: (v: string) => void;
  filterStatus: string | null;
  onFilterStatusChange: (v: string | null) => void;
  filterBranch: number | null;
  onFilterBranchChange: (v: number | null) => void;
  branchOpts: SelectOption<number>[];
  canCreate: boolean;
  onCreate: () => void;
}

export function EquiposFilters({
  search,
  onSearchChange,
  filterStatus,
  onFilterStatusChange,
  filterBranch,
  onFilterBranchChange,
  branchOpts,
  canCreate,
  onCreate,
}: Props) {
  return (
    <View className="gap-3 px-4 pt-4">
      <Input
        placeholder="Buscar por nombre o asset tag…"
        value={search}
        onChangeText={onSearchChange}
      />
      <View className="flex-row gap-3">
        <View className="flex-1">
          <Select
            value={filterStatus}
            onChange={(v) => onFilterStatusChange(v || null)}
            options={[{ label: "Todos los estados", value: "" }, ...STATUS_OPTS]}
            placeholder="Estado"
          />
        </View>
        <View className="flex-1">
          <Select
            value={filterBranch}
            onChange={(v) => onFilterBranchChange(v ? Number(v) : null)}
            options={[
              { label: "Todas las sedes", value: 0 as number },
              ...branchOpts,
            ]}
            placeholder="Sede"
          />
        </View>
      </View>
      {canCreate && (
        <Button
          onPress={onCreate}
          leftIcon={<Plus size={16} color="#fff" />}
          fullWidth
        >
          Nuevo equipo
        </Button>
      )}
    </View>
  );
}
