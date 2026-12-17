import { Briefcase } from "lucide-react";

interface Props {
  value: string;
  error?: string;
  onChange: (value: string) => void;
}

export function RegistroCargoSelect({ value, error, onChange }: Props) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="cargo" className="text-sm font-medium text-app">
        Cargo
      </label>
      <div className="relative">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-app-muted">
          <Briefcase size={16} />
        </span>
        <select
          id="cargo"
          name="cargo"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full appearance-none rounded-lg border bg-surface py-2.5 pl-10 pr-3 text-sm text-app outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
            error
              ? "border-red-400 focus:border-red-500 focus:ring-red-500/20"
              : "border-app"
          }`}
        >
          <option value="">Selecciona un cargo</option>
          <option value="tecnico">Usuario operativo</option>
          <option value="enfermeria">Enfermería</option>
          <option value="medico">Médico</option>
          <option value="administrativo">Administrativo</option>
        </select>
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
