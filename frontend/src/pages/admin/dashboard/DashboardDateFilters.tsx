import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { DateGrain } from "@/types/dashboard/charts";

interface Props {
  fromDraft: string;
  setFromDraft: (v: string) => void;
  toDraft: string;
  setToDraft: (v: string) => void;
  grainDraft: DateGrain;
  setGrainDraft: (v: DateGrain) => void;
  onApply: () => void;
}

export function DashboardDateFilters({
  fromDraft,
  setFromDraft,
  toDraft,
  setToDraft,
  grainDraft,
  setGrainDraft,
  onApply,
}: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-4">
      <Input
        type="date"
        label="Desde"
        value={fromDraft}
        max={toDraft || undefined}
        onChange={(e) => setFromDraft(e.target.value)}
      />
      <Input
        type="date"
        label="Hasta"
        value={toDraft}
        min={fromDraft || undefined}
        onChange={(e) => setToDraft(e.target.value)}
      />
      <Select
        label="Fechas"
        value={grainDraft}
        onChange={(e) => setGrainDraft(e.target.value as DateGrain)}
        options={[
          { value: "day", label: "Día" },
          { value: "month", label: "Mes" },
          { value: "year", label: "Año" },
        ]}
      />
      <div className="flex items-end">
        <Button
          type="button"
          variant="secondary"
          onClick={onApply}
          className="w-full"
        >
          Aplicar filtros
        </Button>
      </div>
    </div>
  );
}
