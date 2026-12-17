const numeros = [
  { value: "100%", label: "Equipos digitalizados" },
  { value: "24/7", label: "Disponibilidad de la plataforma" },
  { value: "3", label: "Roles diferenciados" },
  { value: "0", label: "Pérdida de información" },
];

export function HomeNumbers() {
  return (
    <section className="border-y border-app bg-app-muted">
      <div className="mx-auto grid max-w-screen-2xl gap-6 px-4 py-10 sm:px-6 md:grid-cols-4">
        {numeros.map((n) => (
          <div key={n.label} className="text-center">
            <p className="text-3xl font-bold text-primary sm:text-4xl">
              {n.value}
            </p>
            <p className="mt-1 text-xs uppercase tracking-wider text-app-muted">
              {n.label}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
