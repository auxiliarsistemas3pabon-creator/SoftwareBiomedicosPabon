const features = [
  {
    title: "Hojas de vida",
    desc: "Registro completo y actualizado de cada equipo biomédico.",
  },
  {
    title: "Mantenimientos preventivos y correctivos",
    desc: "Programa, ejecuta y documenta intervenciones técnicas.",
  },
  {
    title: "Reportes y trazabilidad",
    desc: "Consulta el estado e historial de cada equipo en tiempo real.",
  },
  {
    title: "Usuarios y roles",
    desc: "Control de acceso por rol dentro de la clínica.",
  },
];

export function LoginBrandPanel() {
  return (
    <aside className="relative hidden min-h-dvh lg:flex min-w-0 flex-col bg-gradient-to-br from-primary via-primary-dark to-primary-darker px-6 py-5 text-white">
      <div className="inline-flex w-fit items-center gap-2 rounded-lg bg-white px-2 py-1.5 shadow-md">
        <img
          src="/icons/logo-clinica.webp"
          width={360}
          height={219}
          alt="Clínica Pabón"
          className="h-8 w-auto"
        />
        <span className="h-6 w-px shrink-0 bg-gray-200" aria-hidden />
        <img
          src="/icons/logo-centro-pabon.webp"
          width={256}
          height={218}
          alt="Centro de Cuidados Cardioneurovasculares Pabón S.A.S."
          className="h-8 w-auto"
        />
      </div>

      <div className="relative z-10 mt-4 max-w-46">
        <h1 className="text-xs font-medium uppercase tracking-[0.16em] text-white/80">
          Gestión de equipos biomédicos
        </h1>
        <p className="mt-1 text-xl font-bold italic leading-snug tracking-tight">
          Trabajamos con el corazón
        </p>
        <ul className="mt-3 space-y-1.5">
          {features.map((f) => (
            <li key={f.title} className="flex gap-1.5">
              <span className="mt-0.5 inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-medium">
                ✓
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium leading-snug">{f.title}</p>
                <p className="text-xs leading-snug text-white/75">{f.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <img
        src="/images/paboncitobiomedico.webp"
        width={480}
        height={480}
        loading="lazy"
        decoding="async"
        alt=""
        aria-hidden
        className="pointer-events-none absolute bottom-0 right-0 z-0 h-52 w-auto max-w-[46%] object-contain object-bottom drop-shadow-2xl"
      />
    </aside>
  );
}
