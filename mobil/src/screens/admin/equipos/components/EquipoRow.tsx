import { Pencil, Trash2 } from "lucide-react-native";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ListItem } from "@/components/ui/ListItem";
import { useTheme } from "@/context/ThemeContext";
import type { Equipment } from "@/types/equipment";
import { statusLabel, statusTone } from "../constants";

interface Props {
  item: Equipment;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (item: Equipment) => void;
  onDelete: (item: Equipment) => void;
}

export function EquipoRow({ item, canEdit, canDelete, onEdit, onDelete }: Props) {
  const { colors } = useTheme();
  const hasActions = canEdit || canDelete;
  return (
    <ListItem
      title={item.name}
      subtitle={`${item.asset_tag} · ${item.brand_name ?? ""} ${item.equipment_model_name ?? ""}`.trim()}
      meta={`${item.branch_name ?? "Sin sede"} · ${item.location}`}
      trailing={
        <Badge tone={statusTone(item.status)}>
          {statusLabel(item.status)}
        </Badge>
      }
      actions={
        hasActions ? (
          <>
            {canEdit && (
              <Button
                variant="secondary"
                size="sm"
                onPress={() => onEdit(item)}
                leftIcon={<Pencil size={14} color={colors.text} />}
                className="flex-1"
              >
                Editar
              </Button>
            )}
            {canDelete && (
              <Button
                variant="danger"
                size="sm"
                onPress={() => onDelete(item)}
                leftIcon={<Trash2 size={14} color="#fff" />}
                className="flex-1"
              >
                Eliminar
              </Button>
            )}
          </>
        ) : undefined
      }
    />
  );
}
