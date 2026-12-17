import { Link } from "react-router-dom";
import { PUBLIC_REGISTRATION_ENABLED } from "@/lib/featureFlags";

export function LoginLinks() {
  return (
    <div className="mt-3 flex flex-col items-start gap-1 text-xs">
      <Link to="/recuperar-password" className="text-primary hover:underline">
        ¿Olvidaste tu contraseña?
      </Link>
      {PUBLIC_REGISTRATION_ENABLED ? (
        <Link to="/registro" className="text-primary hover:underline">
          ¿No tienes cuenta? Solicitar registro
        </Link>
      ) : (
        <p className="text-app-muted">
          ¿No tienes cuenta? El registro de nuevos usuarios lo realiza un
          administrador.
        </p>
      )}
    </div>
  );
}
