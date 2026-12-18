import { Check, Pencil, Trash2 } from "lucide-react-native";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ListItem } from "@/components/ui/ListItem";
import { useTheme } from "@/context/ThemeContext";
import { assignedUserName } from "@/lib/users";
import type { ScheduledMaintenance } from "@/types/scheduling";

interface Props {
  item: ScheduledMaintenance;
  canEdit: boolean;
  canDelete: boolean;
  showRequestingArea: boolean;
  onView: (item: ScheduledMaintenance) => void;
  onComplete: (item: ScheduledMaintenance) => void;
  onEdit: (item: ScheduledMaintenance) => void;
  onDelete: (item: ScheduledMaintenance) => void;
}

export function AgendamientoRow({
  item,
  canEdit,
  canDelete,
  showRequestingArea,
  onView,
  onComplete,
  onEdit,
  onDelete,
}: Props) {
  const { colors } = useTheme();
  const showActive = !item.is_completed && canEdit;
  const showEdit = !item.is_completed && canEdit;
  const showDelete = canDelete;
  const hasActions = showActive || showEdit || showDelete;
  const solicitante =
    item.requested_by_detail?.full_name || item.requested_by_detail?.username;
  const responsable =
    assignedUserName(item.assigned_technician_detail) ??
    assignedUserName(item.assigned_engineer_detail);
  const woStatus = item.work_order?.status;
  const estado =
    item.is_completed || woStatus === "FINISHED"
      ? "Cumplida"
      : woStatus === "IN_PROGRESS"
        ? "En proceso"
        : "Pendiente";
  return (
    <ListItem
      title={`${item.equipment_asset_tag ?? ""} · ${item.equipment_name ?? ""}`.trim() ||
        "Equipo"}
      subtitle={solicitante}
      meta={[
        item.requested_date,
        showRequestingArea && item.requesting_area
          ? `Área: ${item.requesting_area}`
          : null,
        responsable ? `Resp.: ${responsable}` : null,
      ]
        .filter(Boolean)
        .join(" · ")}
      onPress={() => onView(item)}
      trailing={
        <Badge
          tone={
            item.is_completed
              ? "success"
              : woStatus === "IN_PROGRESS"
                ? "info"
                : "warning"
          }
        >
          {estado}
        </Badge>
      }
      actions={
        hasActions ? (
          <>
            {showActive && (
              <Button
                size="sm"
                onPress={() => onComplete(item)}
                leftIcon={<Check size={14} color="#fff" />}
                className="flex-1"
              >
                Completar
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
                {item.scheduled_date ? "Editar" : "Programar"}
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
