import { Pencil, Trash2 } from "lucide-react-native";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ListItem } from "@/components/ui/ListItem";
import { useTheme } from "@/context/ThemeContext";
import { ROLE_LABEL, canAssignRole } from "@/lib/permissions";
import type { Usuario, Rol } from "@/types/auth";

interface Props {
  item: Usuario;
  myRole: Rol | undefined;
  myId: number | undefined;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (item: Usuario) => void;
  onDelete: (item: Usuario) => void;
}

export function UsuarioRow({
  item,
  myRole,
  myId,
  canEdit,
  canDelete,
  onEdit,
  onDelete,
}: Props) {
  const { colors } = useTheme();
  const editable = canEdit && canAssignRole(myRole, item.role);
  const deletable =
    canDelete && canAssignRole(myRole, item.role) && item.id !== myId;
  const hasActions = editable || deletable;
  return (
    <ListItem
      title={`${item.first_name} ${item.last_name}`.trim() || item.username}
      subtitle={`${item.username} · ${item.email}`}
      meta={ROLE_LABEL[item.role]}
      trailing={
        <Badge tone={item.is_active ? "success" : "neutral"}>
          {item.is_active ? "Activo" : "Inactivo"}
        </Badge>
      }
      actions={
        hasActions ? (
          <>
            {editable && (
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
            {deletable && (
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
