import { Link } from "react-router-dom";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PUBLIC_REGISTRATION_ENABLED } from "@/lib/featureFlags";

export function HomeCallToAction() {
  return (
    <section className="mx-auto max-w-screen-2xl px-4 py-14 sm:px-6">
      <Card padding="lg" className="text-center">
        <h2 className="text-2xl font-bold text-app sm:text-3xl">
          ¿Listo para empezar?
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-app-muted">
          Ingresa con tu cuenta institucional. Si aún no tienes acceso,
          solicita el registro al administrador del sistema.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/login">
            <Button size="lg">Iniciar sesión</Button>
          </Link>
          {PUBLIC_REGISTRATION_ENABLED && (
            <Link to="/registro">
              <Button size="lg" variant="secondary">
                Solicitar registro
              </Button>
            </Link>
          )}
        </div>
      </Card>
    </section>
  );
}
