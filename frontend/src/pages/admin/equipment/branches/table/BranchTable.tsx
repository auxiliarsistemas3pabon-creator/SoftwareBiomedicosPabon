import { BranchRow } from "@/pages/admin/equipment/branches/table/BranchRow";
import type { Branch } from "@/types/equipment/branch";

interface Props {
  items: Branch[];
  loading: boolean;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  onCreate: () => void;
  onEdit: (b: Branch) => void;
  onDelete: (b: Branch) => void;
}

export function BranchTable({
  items,
  loading,
  canCreate,
  canEdit,
  canDelete,
  onCreate,
  onEdit,
  onDelete,
}: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-app text-left text-xs uppercase tracking-wider text-app-muted">
            <th className="whitespace-nowrap pb-2 pl-4 pr-10 text-left font-medium">Sede</th>
            <th className="whitespace-nowrap pb-2 pl-10 pr-10 text-center font-medium">Ciudad</th>
            <th className="whitespace-nowrap pb-2 pl-10 pr-10 text-center font-medium">Contacto</th>
            <th className="whitespace-nowrap pb-2 pl-10 pr-14 text-center font-medium">Estado</th>
            <th className="whitespace-nowrap pb-2 pl-14 pr-4 text-center font-medium">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-(--border)">
          {loading ? (
            <tr>
              <td colSpan={5} className="py-8 text-center text-app-muted">
                Cargando...
              </td>
            </tr>
          ) : items.length === 0 ? (
            <tr>
              <td colSpan={5} className="py-8 text-center text-app-muted">
                No hay sedes registradas.
              </td>
            </tr>
          ) : (
            items.map((b) => (
              <BranchRow
                key={b.id}
                branch={b}
                canCreate={canCreate}
                canEdit={canEdit}
                canDelete={canDelete}
                onCreate={onCreate}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
