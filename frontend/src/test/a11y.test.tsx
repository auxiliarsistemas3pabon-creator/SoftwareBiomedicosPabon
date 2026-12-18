/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Pruebas automáticas de accesibilidad (axe-core) sobre componentes de UI y
 * páginas públicas.
 *
 * Límites: jsdom no calcula layout ni estilos, así que la regla `color-contrast`
 * no es evaluable aquí (se cubre con Lighthouse sobre el build). Axe detecta
 * solo una parte de WCAG: no sustituye la revisión manual con teclado y lector
 * de pantalla.
 */
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import * as axeMatchers from "vitest-axe/matchers";
import type { AxeMatchers } from "vitest-axe/matchers";

// vitest-axe aún tipa sus matchers sobre el espacio `Vi` (Vitest < 1); en Vitest 4 hay que
// aumentar `Assertion` del módulo `vitest`.
declare module "vitest" {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type, @typescript-eslint/no-unused-vars
  interface Assertion<T = any> extends AxeMatchers {}
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface AsymmetricMatchersContaining extends AxeMatchers {}
}

expect.extend(axeMatchers);

const h = vi.hoisted(() => ({
  auth: { usuario: null as any, isAuthenticated: false, login: vi.fn(), logout: vi.fn(), refreshUser: vi.fn(), loading: false },
}));

vi.mock("@/lib/featureFlags", () => ({ PUBLIC_REGISTRATION_ENABLED: true }));
vi.mock("@/context/AuthContext", () => ({ useAuth: () => h.auth }));
vi.mock("@/context/ThemeContext", () => ({
  useTheme: () => ({ theme: "light", toggleTheme: () => {} }),
  ThemeProvider: ({ children }: any) => children,
}));
vi.mock("@/services/users.service", () => ({ usersService: { setPassword: vi.fn() } }));

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardHeader } from "@/components/ui/Card";
import { Combobox } from "@/components/ui/Combobox";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { Tabs } from "@/components/ui/Tabs";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { HomePage } from "@/pages/HomePage";
import { LoginPage } from "@/pages/LoginPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { RecuperarPasswordPage } from "@/pages/RecuperarPasswordPage";
import { RegistroPage } from "@/pages/RegistroPage";

/** `color-contrast` no es medible sin layout real (ver cabecera). */
const AXE_OPTIONS = { rules: { "color-contrast": { enabled: false } } };

async function expectNoViolations(container: HTMLElement) {
  const results = await axe(container, AXE_OPTIONS);
  expect(results).toHaveNoViolations();
}

beforeEach(() => {
  h.auth.usuario = null;
  h.auth.isAuthenticated = false;
});

describe("Accesibilidad (axe) - componentes de UI", () => {
  it("Button: variantes, cargando y deshabilitado", async () => {
    const { container } = render(
      <div>
        <Button>Guardar</Button>
        <Button variant="danger">Eliminar</Button>
        <Button variant="secondary" loading>
          Enviando
        </Button>
        <Button disabled>Inactivo</Button>
      </div>,
    );
    await expectNoViolations(container);
  });

  it("Input: con etiqueta, ayuda, error y contraseña", async () => {
    const { container } = render(
      <form>
        <Input label="Nombre" hint="Como aparece en el documento" />
        <Input label="Correo" type="email" error="Correo inválido" />
        <Input label="Contraseña" type="password" />
      </form>,
    );
    await expectNoViolations(container);
  });

  it("Select: con etiqueta y placeholder", async () => {
    const { container } = render(
      <Select
        label="Estado"
        placeholder="Seleccione"
        options={[
          { value: "a", label: "Activo" },
          { value: "b", label: "Inactivo" },
        ]}
      />,
    );
    await expectNoViolations(container);
  });

  it("Tabs", async () => {
    const { container } = render(
      <Tabs
        value="uno"
        onChange={() => {}}
        items={[
          { value: "uno", label: "Uno" },
          { value: "dos", label: "Dos" },
        ]}
      />,
    );
    await expectNoViolations(container);
  });

  it("Badge, Card y CardHeader", async () => {
    const { container } = render(
      <Card>
        <CardHeader title="Resumen" subtitle="Último mes" />
        <Badge tone="success">Activo</Badge>
      </Card>,
    );
    await expectNoViolations(container);
  });

  it("Combobox con nombre accesible", async () => {
    const { container } = render(
      <Combobox
        ariaLabel="Buscar equipo"
        options={[
          { value: "1", label: "Monitor" },
          { value: "2", label: "Ventilador" },
        ]}
        onSelect={() => {}}
      />,
    );
    await expectNoViolations(container);
  });

  it("ThemeToggle tiene nombre accesible", async () => {
    const { container } = render(<ThemeToggle />);
    await expectNoViolations(container);
  });

  it("Modal abierto (diálogo con título)", async () => {
    render(
      <Modal open onClose={() => {}} title="Nuevo equipo">
        <Input label="Nombre" />
      </Modal>,
    );
    await expectNoViolations(document.body);
  });

  it("ConfirmDialog abierto", async () => {
    render(<ConfirmDialog open danger title="Eliminar equipo" description="No se puede deshacer" onConfirm={() => {}} onClose={() => {}} />);
    await expectNoViolations(document.body);
  });
});

describe("Accesibilidad (axe) - páginas públicas", () => {
  const pages: Array<[string, () => React.ReactElement]> = [
    ["Inicio", () => <HomePage />],
    ["Login", () => <LoginPage />],
    ["Registro", () => <RegistroPage />],
    ["Recuperar contraseña", () => <RecuperarPasswordPage />],
    ["404", () => <NotFoundPage />],
  ];

  it.each(pages)("%s", async (_name, build) => {
    const { container } = render(<MemoryRouter>{build()}</MemoryRouter>);
    await expectNoViolations(container);
  });
});
