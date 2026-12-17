import { LineChart, ShieldCheck, Stethoscope, Wrench } from "lucide-react";
import { Card } from "@/components/ui/Card";

const modulos = [
  {
    icon: Stethoscope,
    title: "Hojas de vida",
    desc: "Ficha completa de cada equipo: marca, modelo, serie, ubicación, responsable y documentación asociada.",
  },
  {
    icon: Wrench,
    title: "Mantenimientos",
    desc: "Programación de preventivos, registro de correctivos y cronograma anual visible para todo el equipo técnico.",
  },
  {
    icon: LineChart,
    title: "Reportes",
    desc: "Indicadores de cumplimiento, tiempos de intervención y exportación de información para auditorías.",
  },
  {
    icon: ShieldCheck,
    title: "Roles y permisos",
    desc: "Administrador, técnico y usuario clínico, cada uno con accesos diseñados a su responsabilidad.",
  },
];

export function HomeModules() {
  return (
    <section
      id="sobre-el-proyecto"
      className="mx-auto max-w-screen-2xl px-4 py-16 sm:px-6"
    >
      <div className="mb-10 max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
          Módulos del sistema
        </p>
        <h2 className="mt-1 text-2xl font-bold text-app sm:text-3xl">
          Una plataforma, cuatro grandes áreas
        </h2>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {modulos.map(({ icon: Icon, title, desc }) => (
          <Card key={title} className="flex gap-4">
            <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon size={22} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-app">{title}</h3>
              <p className="mt-1 text-sm text-app-muted">{desc}</p>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
