import { Boxes, History, ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/Card";

const problemas = [
  {
    icon: Boxes,
    title: "Inventario disperso",
    desc: "La información de los equipos está repartida en hojas de cálculo, carpetas físicas y memorias del personal técnico.",
  },
  {
    icon: History,
    title: "Trazabilidad limitada",
    desc: "Es difícil saber cuándo se hizo el último mantenimiento, quién lo realizó y qué intervenciones se han hecho a un equipo.",
  },
  {
    icon: ShieldCheck,
    title: "Riesgo regulatorio",
    desc: "Sin un control digital es complejo evidenciar el cumplimiento de las normas de mantenimiento de equipos biomédicos.",
  },
];

export function HomeProblems() {
  return (
    <section className="mx-auto max-w-screen-2xl px-4 py-16 sm:px-6">
      <div className="mb-10 max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
          Contexto
        </p>
        <h2 className="mt-1 text-2xl font-bold text-app sm:text-3xl">
          ¿Qué problema resuelve?
        </h2>
        <p className="mt-2 text-app-muted">
          Hoy la gestión de los equipos biomédicos en la institución se hace
          de forma manual, lo que genera tres dificultades recurrentes:
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {problemas.map(({ icon: Icon, title, desc }) => (
          <Card key={title} className="border-l-4 border-l-primary">
            <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon size={20} />
            </div>
            <h3 className="text-base font-semibold text-app">{title}</h3>
            <p className="mt-1 text-sm text-app-muted">{desc}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
