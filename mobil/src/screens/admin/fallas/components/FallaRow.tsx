import { View } from "react-native";
import { Check, Pencil, Trash2 } from "lucide-react-native";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ListItem } from "@/components/ui/ListItem";
import { useTheme } from "@/context/ThemeContext";
import type { FailureReport } from "@/types/failure";
import { severityLabel, severityTone } from "../constants";

interface Props {
  item: FailureReport;
  canEdit: boolean;
  canDelete: boolean;
  onResolve: (item: FailureReport) => void;
  onEdit: (item: FailureReport) => void;
  onDelete: (item: FailureReport) => void;
}

export function FallaRow({
  item,
  canEdit,
  canDelete,
  onResolve,
  onEdit,
  onDelete,
}: Props) {
  const { colors } = useTheme();
  const showResolve = !item.resolved && canEdit;
  const showEdit = !item.resolved && canEdit;
  const showDelete = canDelete;
  const hasActions = showResolve || showEdit || showDelete;
  return (
    <ListItem
      title={item.equipment_asset_tag ?? `Equipo #${item.equipment}`}
      subtitle={item.description}
      meta={`${item.reported_at?.slice(0, 10)} · ${item.branch_name ?? ""}`}
      trailing={
        <View className="items-end gap-1">
          <Badge tone={severityTone(item.severity)} className="self-end">
            {severityLabel(item.severity)}
          </Badge>
          <Badge
            tone={item.resolved ? "success" : "danger"}
            className="self-end"
          >
            {item.resolved ? "Resuelta" : "Abierta"}
          </Badge>
        </View>
      }
      actions={
        hasActions ? (
          <>
            {showResolve && (
              <Button
                size="sm"
                onPress={() => onResolve(item)}
                leftIcon={<Check size={14} color="#fff" />}
                className="flex-1"
              >
                Resolver
              </Button>
            )}
            {showEdit && (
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
            {showDelete && (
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
