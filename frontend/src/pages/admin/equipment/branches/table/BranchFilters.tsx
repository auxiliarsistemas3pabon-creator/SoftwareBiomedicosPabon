import { Combobox } from "@/components/ui/Combobox";

interface Props {
  nameOptions: { value: string; label: string }[];
  setSearch: (value: string) => void;
}

export function BranchFilters({ nameOptions, setSearch }: Props) {
  return (
    <div className="mb-4 max-w-sm">
      <Combobox
        options={nameOptions}
        onQueryChange={setSearch}
        onSelect={(opt) => setSearch(opt?.label ?? "")}
        placeholder="Buscar sede..."
        ariaLabel="Buscar sede por nombre"
      />
    </div>
  );
}
