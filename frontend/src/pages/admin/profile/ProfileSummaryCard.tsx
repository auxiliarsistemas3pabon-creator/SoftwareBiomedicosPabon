import { Key, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { IconHint } from "@/components/ui/IconHint";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ROLE_LABEL } from "@/lib/permissions";
import type { Usuario } from "@/types/authentication/auth";

interface Props {
  usuario: Usuario;
  fullName: string;
  initials: string;
  onChangePassword: () => void;
}

export function ProfileSummaryCard({
  usuario,
  fullName,
  initials,
  onChangePassword,
}: Props) {
  return (
    <Card padding="lg">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-2xl font-bold text-primary">
          {initials}
        </div>
        <div className="flex flex-1 flex-col gap-1">
          <h2 className="text-base font-semibold text-app">{fullName}</h2>
          <p className="text-sm text-app-muted">@{usuario.username}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <Badge tone="primary">
              <ShieldCheck size={12} className="mr-1" />
              {ROLE_LABEL[usuario.role]}
            </Badge>
            <Badge tone={usuario.is_active ? "success" : "neutral"}>
              {usuario.is_active ? "Activo" : "Inactivo"}
            </Badge>
          </div>
        </div>
        <IconHint label="Cambiar contraseña">
          <Button
            variant="secondary"
            className="h-8! w-8! px-0!"
            aria-label="Cambiar contraseña"
            onClick={onChangePassword}
          >
            <Key size={14} />
          </Button>
        </IconHint>
      </div>
    </Card>
  );
}
