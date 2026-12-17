import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  BookOpen,
  Boxes,
  GraduationCap,
  HeartPulse,
  ShieldCheck,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export function HomeHero() {
  return (
    <section className="border-b border-app bg-app-muted">
      <div className="mx-auto grid max-w-screen-2xl items-center gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.3fr_1fr] md:py-16">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-app bg-surface px-3 py-1 text-xs font-medium text-app-muted">
            <GraduationCap size={14} className="text-primary" />
            Trabajo de grado · Ingeniería de Software · Universidad Cooperativa de Colombia
          </span>
          <h1 className="mt-5 text-3xl font-bold leading-tight text-app sm:text-4xl md:text-5xl">
            Un solo lugar para gestionar todos los{" "}
            <span className="text-primary">equipos biomédicos</span>{" "}
            de la clínica.
          </h1>
          <p className="mt-4 max-w-xl text-app-muted">
            Sistema web desarrollado para Clínica Pabón que centraliza el
            inventario, los mantenimientos y la trazabilidad de los equipos
            biomédicos, reemplazando el manejo manual y disperso de la
            información.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link to="/login">
              <Button size="lg" rightIcon={<ArrowRight size={16} />}>
                Acceder al sistema
              </Button>
            </Link>
            <a href="#sobre-el-proyecto">
              <Button size="lg" variant="secondary" leftIcon={<BookOpen size={16} />}>
                Sobre el proyecto
              </Button>
            </a>
          </div>
        </div>

        {/* Tarjeta lateral con info clínica, no el paboncito que ya sale en el login */}
        <Card padding="lg" className="bg-surface">
          <div className="flex items-center gap-3">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <HeartPulse size={22} />
            </div>
            <div>
              <p className="text-sm text-app-muted">Institución</p>
              <p className="text-lg font-semibold text-app">Clínica Pabón</p>
            </div>
          </div>
          <hr className="my-5 border-app" />
          <ul className="space-y-3 text-sm">
            <li className="flex items-start gap-2 text-app">
              <Activity size={16} className="mt-0.5 text-primary" />
              <span>Departamento de Ingeniería Clínica.</span>
            </li>
            <li className="flex items-start gap-2 text-app">
              <Boxes size={16} className="mt-0.5 text-primary" />
              <span>Inventario unificado por sede y servicio.</span>
            </li>
            <li className="flex items-start gap-2 text-app">
              <ShieldCheck size={16} className="mt-0.5 text-primary" />
              <span>Cumplimiento de la normativa vigente.</span>
            </li>
          </ul>
        </Card>
      </div>
    </section>
  );
}
