import { Link } from "react-router-dom";
import { resolveMediaUrl } from "@/lib/media";
import type { Equipment } from "@/types/equipment/equipment";

interface Props {
  equipment: Equipment;
  selected: boolean;
  onToggle: (id: number) => void;
}

export function QrLabelCard({ equipment: eq, selected, onToggle }: Props) {
  const qrSrc = resolveMediaUrl(eq.qr_code_url);
  return (
    <label
      className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
        selected
          ? "border-primary bg-primary/5"
          : "border-app bg-surface hover:bg-app-muted/50"
      }`}
    >
      <input
        type="checkbox"
        className="sr-only"
        checked={selected}
        onChange={() => onToggle(eq.id)}
      />
      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg border border-app bg-white p-1">
        {qrSrc ? (
          <img
            src={qrSrc}
            alt={`QR ${eq.asset_tag}`}
            className="h-full w-full object-contain"
          />
        ) : (
          <span className="text-center text-[10px] text-app-muted">Sin QR</span>
        )}
      </div>
      <div className="min-w-0 flex-1 pr-2">
        <p className="wrap-break-word text-sm font-semibold text-app">{eq.name}</p>
        <p className="wrap-break-word font-mono text-sm font-bold text-app">
          {eq.asset_tag}
        </p>
        <p className="wrap-break-word text-xs text-app-muted">
          {[eq.branch_name, eq.location].filter(Boolean).join(" · ")}
        </p>
        <Link
          to={`/admin/equipos/${eq.id}`}
          className="text-xs text-primary hover:underline"
          onClick={(e) => e.stopPropagation()}
        >
          Ver hoja de vida
        </Link>
      </div>
    </label>
  );
}
