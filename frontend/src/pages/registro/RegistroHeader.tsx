import { BadgeCheck } from "lucide-react";

export function RegistroHeader() {
  return (
    <div className="mb-6 flex items-start gap-3">
      <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <BadgeCheck size={22} />
      </div>
      <div>
        <h1 className="text-2xl font-bold text-app">Solicitar registro</h1>
        <p className="mt-1 text-sm text-app-muted">
          Completa tus datos. Tu cuenta deberá ser aprobada por un
          administrador antes de poder ingresar al sistema.
        </p>
      </div>
    </div>
  );
}
