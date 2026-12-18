import { Pencil, Trash2 } from "lucide-react-native";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ListItem } from "@/components/ui/ListItem";
import { useTheme } from "@/context/ThemeContext";
import { assignedUserName } from "@/lib/users";
import type { MaintenanceRecord } from "@/types/maintenance";
import { kindLabel, kindTone } from "../constants";

interface Props {
  item: MaintenanceRecord;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (item: MaintenanceRecord) => void;
  onDelete: (item: MaintenanceRecord) => void;
}

export function MantenimientoRow({
  item,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: Props) {
  const { colors } = useTheme();
  const hasActions = canEdit || canDelete;
  return (
    <ListItem
      title={`${item.equipment_asset_tag ?? ""} · ${item.equipment_name ?? ""}`.trim() ||
        "Equipo"}
      subtitle={
        item.observations
          ? `${item.description}\nObservaciones: ${item.observations}`
          : item.description
      }
      meta={`${item.date} · ${
        assignedUserName(item.assigned_technician_detail) ??
        assignedUserName(item.assigned_engineer_detail) ??
        item.technician?.trim() ??
        "Sin asignar"
      }`}
      trailing={<Badge tone={kindTone(item.kind)}>{kindLabel(item.kind)}</Badge>}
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
