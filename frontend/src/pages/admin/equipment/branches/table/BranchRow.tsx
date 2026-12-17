import { Building2, Landmark, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { IconHint } from "@/components/ui/IconHint";
import { Badge } from "@/components/ui/Badge";
import type { Branch } from "@/types/equipment/branch";

interface Props {
  branch: Branch;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onCreate: () => void;
  onEdit: (b: Branch) => void;
  onDelete: (b: Branch) => void;
}

export function BranchRow({
  branch: b,
  canCreate,
  canEdit,
  canDelete,
  onCreate,
  onEdit,
  onDelete,
}: Props) {
  return (
    <tr className="text-app">
      <td className="whitespace-nowrap py-3 pl-4 pr-10 text-left">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Building2 size={14} />
          </span>
          <div>
            <p className="whitespace-nowrap font-medium">{b.name}</p>
            <p className="whitespace-nowrap text-xs text-app-muted">{b.address}</p>
          </div>
        </div>
      </td>
      <td className="whitespace-nowrap py-3 pl-10 pr-10 text-center text-app-muted">{b.city}</td>
      <td className="whitespace-nowrap py-3 pl-10 pr-10 text-center text-app-muted">
        <p>{b.phone || "—"}</p>
        <p className="text-xs">{b.email || ""}</p>
      </td>
      <td className="whitespace-nowrap py-3 pl-10 pr-14 text-center">
        <Badge tone={b.is_active ? "success" : "neutral"}>
          {b.is_active ? "Activa" : "Inactiva"}
        </Badge>
      </td>
      <td className="py-3 pl-14 pr-4 text-center">
        <div className="flex flex-nowrap items-center justify-center gap-2">
          {canCreate && (
            <IconHint label="Nueva sede">
              <Button
                size="sm"
                className="h-8! w-8! px-0!"
                aria-label="Nueva sede"
                onClick={onCreate}
              >
                <Landmark size={14} />
              </Button>
            </IconHint>
          )}
          {canEdit && (
            <IconHint label="Editar">
              <Button
                size="sm"
                variant="secondary"
                className="h-8! w-8! px-0!"
                aria-label="Editar"
                onClick={() => onEdit(b)}
              >
                <Pencil size={14} />
              </Button>
            </IconHint>
          )}
          {canDelete && (
            <IconHint label="Eliminar">
              <Button
                size="sm"
                variant="danger"
                className="h-8! w-8! px-0!"
                aria-label="Eliminar"
                onClick={() => onDelete(b)}
              >
                <Trash2 size={14} />
              </Button>
            </IconHint>
          )}
        </div>
      </td>
    </tr>
  );
}
