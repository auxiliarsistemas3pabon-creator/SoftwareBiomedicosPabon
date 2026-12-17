import { RefreshCw, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { IconHint } from "@/components/ui/IconHint";

interface Props {
  canRegenerate: boolean;
  regenerating: boolean;
  onRefresh: () => void;
  onRegenerate: () => void;
}

export function QrLabelHeader({
  canRegenerate,
  regenerating,
  onRefresh,
  onRegenerate,
}: Props) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-app">Etiquetas QR</h1>
        <p className="text-sm text-app-muted">
          Genera e imprime los códigos QR de los equipos. Al escanearlos se
          abre la hoja de vida del equipo (previo inicio de sesión).
        </p>
      </div>
      <div className="flex flex-nowrap items-center gap-2">
        <IconHint label="Actualizar">
          <Button
            variant="secondary"
            className="h-8! w-8! px-0!"
            aria-label="Actualizar"
            onClick={onRefresh}
          >
            <RotateCw size={14} />
          </Button>
        </IconHint>
        {canRegenerate && (
          <IconHint label="Regenerar QR de todos">
            <Button
              variant="secondary"
              className="h-8! w-8! px-0!"
              aria-label="Regenerar QR de todos"
              loading={regenerating}
              onClick={onRegenerate}
            >
              <RefreshCw size={14} />
            </Button>
          </IconHint>
        )}
      </div>
    </div>
  );
}
