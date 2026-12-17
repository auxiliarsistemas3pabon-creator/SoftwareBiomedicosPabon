import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

interface Props {
  fromDraft: string;
  toDraft: string;
  onFromChange: (v: string) => void;
  onToChange: (v: string) => void;
  onApply: () => void;
}

export function EngineerDateFilters({ fromDraft, toDraft, onFromChange, onToChange, onApply }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Input
        type="date"
        label="Desde"
        value={fromDraft}
        max={toDraft || undefined}
        onChange={(e) => {
          const value = e.target.value;
          onFromChange(value);
        }}
      />
      <Input
        type="date"
        label="Hasta"
        value={toDraft}
        min={fromDraft || undefined}
        onChange={(e) => {
          const value = e.target.value;
          onToChange(value);
        }}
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
