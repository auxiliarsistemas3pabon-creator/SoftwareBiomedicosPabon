import { Button } from "@/components/ui/Button";
import { Combobox } from "@/components/ui/Combobox";
import { Select } from "@/components/ui/Select";

export const COLUMN_OPTIONS = [
  { value: "2", label: "2 por fila (grandes)" },
  { value: "3", label: "3 por fila" },
  { value: "4", label: "4 por fila (pequeñas)" },
];

interface Props {
  nameOptions: { value: string; label: string; hint?: string }[];
  setNameQuery: (value: string) => void;
  branchFilter: string;
  setBranchFilter: (value: string) => void;
  branchOptions: { value: string; label: string }[];
  columns: string;
  setColumns: (value: string) => void;
  allFilteredSelected: boolean;
  onToggleAll: () => void;
}

export function QrLabelFilters({
  nameOptions,
  setNameQuery,
  branchFilter,
  setBranchFilter,
  branchOptions,
  columns,
  setColumns,
  allFilteredSelected,
  onToggleAll,
}: Props) {
  return (
    <div className="flex w-full min-w-0 flex-nowrap items-center gap-3 border-b border-app px-4 py-4">
      <div className="min-w-0 flex-1 basis-0">
        <Combobox
          options={nameOptions}
          onQueryChange={setNameQuery}
          onSelect={(opt) => setNameQuery(opt?.label ?? "")}
          placeholder="Escribe el nombre del equipo..."
          ariaLabel="Buscar equipo por nombre"
        />
      </div>
      <div className="min-w-0 flex-1 basis-0 overflow-hidden">
        <Select
          className="px-4!"
          placeholder="Todas las sedes"
          value={branchFilter}
          onChange={(e) => setBranchFilter(e.target.value)}
          options={branchOptions}
        />
      </div>
      <div className="min-w-0 flex-1 basis-0 overflow-hidden">
        <Select
          className="px-4!"
          value={columns}
          onChange={(e) => setColumns(e.target.value)}
          options={COLUMN_OPTIONS}
        />
      </div>
      <Button
        variant="secondary"
        className="shrink-0 whitespace-nowrap px-4!"
        onClick={onToggleAll}
      >
        {allFilteredSelected ? "Quitar selección" : "Seleccionar todos"}
      </Button>
    </div>
  );
}
