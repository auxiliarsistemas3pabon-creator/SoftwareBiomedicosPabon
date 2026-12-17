// Se carga una vez antes de toda la suite (ver `test.setupFiles` en
// vite.config.ts). Registra los matchers de jest-dom (toBeInTheDocument,
// toHaveClass, etc.) sobre `expect` de Vitest.
import "@testing-library/jest-dom/vitest";

import { cleanup, configure } from "@testing-library/react";
import { afterEach } from "vitest";

// @testing-library/react solo registra su propio afterEach(cleanup) cuando
// detecta un `afterEach` global (test.globals: true en la config). Como acá
// no usamos globals (imports explícitos de "vitest" en cada test), sin esto
// el DOM montado por `render()` se acumula entre tests del mismo archivo.
afterEach(() => {
  cleanup();
});

// Máquinas lentas / CI compartido: damos más margen a findBy*/waitFor. Solo se
// agota cuando la prueba va a fallar de todos modos; las que pasan no esperan
// más. Debe quedar por debajo de testTimeout (30 s).
configure({ asyncUtilTimeout: 10000 });
