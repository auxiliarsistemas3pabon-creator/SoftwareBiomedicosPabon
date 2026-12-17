import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface Props {
  correo: string;
  onContinue: () => void;
}

export function RegistroSuccess({ correo, onContinue }: Props) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-app-muted p-6">
      <Card padding="lg" className="w-full max-w-md text-center">
        <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
          <CheckCircle2 size={28} />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-app">Solicitud enviada</h1>
        <p className="mt-2 text-sm text-app-muted">
          Hemos recibido tu solicitud de registro. Un administrador la
          revisará y recibirás una notificación al correo{" "}
          <strong className="text-app">{correo}</strong> cuando tu cuenta
          esté activa.
        </p>
        <Button className="mt-6" fullWidth onClick={onContinue}>
          Ir a iniciar sesión
        </Button>
      </Card>
    </div>
  );
}
