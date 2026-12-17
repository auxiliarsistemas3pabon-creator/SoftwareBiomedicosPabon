import { LogOut, Moon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ThemeToggle } from "@/components/ui/ThemeToggle";

export function ProfileSettings({ onLogout }: { onLogout: () => void }) {
  return (
    <Card padding="lg">
      <h3 className="mb-4 text-base font-semibold text-app">Configuración</h3>
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-start gap-2">
            <Moon size={14} className="mt-0.5 text-app-muted" />
            <div>
              <p className="text-sm font-medium text-app">Apariencia</p>
              <p className="text-xs text-app-muted">
                Cambia entre modo claro y modo oscuro.
              </p>
            </div>
          </div>
          <ThemeToggle />
        </div>
        <div className="border-t border-app pt-4">
          <Button
            variant="secondary"
            leftIcon={<LogOut size={14} />}
            onClick={onLogout}
          >
            Cerrar sesión
          </Button>
        </div>
      </div>
    </Card>
  );
}
