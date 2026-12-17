import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { DateGrain } from "@/types/dashboard/charts";

interface Props {
  fromDate: string;
  setFromDate: (v: string) => void;
  toDate: string;
  setToDate: (v: string) => void;
  grain: DateGrain;
  setGrain: (v: DateGrain) => void;
}

export function AreaOpsDateFilters({ fromDate, setFromDate, toDate, setToDate, grain, setGrain }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Input
        type="date"
        label="Desde"
        value={fromDate}
        onChange={(e) => setFromDate(e.target.value)}
      />
      <Input
        type="date"
        label="Hasta"
        value={toDate}
        onChange={(e) => setToDate(e.target.value)}
      />
      <Select
        label="Fechas"
        value={grain}
        onChange={(e) => setGrain(e.target.value as DateGrain)}
        options={[
          { value: "day", label: "Día" },
          { value: "month", label: "Mes" },
          { value: "year", label: "Año" },
        ]}
      />
    </div>
  );
}
