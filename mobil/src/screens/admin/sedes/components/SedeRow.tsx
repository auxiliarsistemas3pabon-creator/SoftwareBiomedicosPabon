import { Pencil, Trash2 } from "lucide-react-native";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ListItem } from "@/components/ui/ListItem";
import { useTheme } from "@/context/ThemeContext";
import type { Branch } from "@/types/branch";

interface Props {
  item: Branch;
  canEdit: boolean;
  canDelete: boolean;
  onEdit: (item: Branch) => void;
  onDelete: (item: Branch) => void;
}

export function SedeRow({ item, canEdit, canDelete, onEdit, onDelete }: Props) {
  const { colors } = useTheme();
  return (
    <ListItem
      title={item.name}
      subtitle={`${item.address} · ${item.city}`}
      meta={[item.phone, item.email].filter(Boolean).join(" · ") || undefined}
      trailing={
        <Badge tone={item.is_active ? "success" : "neutral"}>
          {item.is_active ? "Activa" : "Inactiva"}
        </Badge>
      }
      actions={
        canEdit || canDelete ? (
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
