import { resolveMediaUrl } from "@/lib/media";
import type { Equipment } from "@/types/equipment/equipment";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => {
    switch (c) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

function buildPrintHtml(items: Equipment[], columns: number): string {
  const labels = items
    .map((eq) => {
      const sede = [eq.branch_name, eq.location].filter(Boolean).join(" · ");
      const modelo = [eq.brand_name, eq.equipment_model_name]
        .filter(Boolean)
        .join(" ");
      const qrUrl = resolveMediaUrl(eq.qr_code_url);
      const qr = qrUrl
        ? `<img src="${escapeHtml(qrUrl)}" alt="QR ${escapeHtml(eq.asset_tag)}" />`
        : `<div class="noqr">Sin QR</div>`;
      return `
        <div class="label">
          <div class="qr">${qr}</div>
          <div class="meta">
            <p class="name">${escapeHtml(eq.name)}</p>
            <p class="tag">${escapeHtml(eq.asset_tag)}</p>
            ${modelo ? `<p class="sub">${escapeHtml(modelo)}</p>` : ""}
            ${sede ? `<p class="sub">${escapeHtml(sede)}</p>` : ""}
          </div>
        </div>`;
    })
    .join("");

  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8" />
<title>Etiquetas QR de equipos</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap" rel="stylesheet" />
<style>
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  .sheet {
    display: grid;
    grid-template-columns: repeat(${columns}, 1fr);
    gap: 8px;
    padding: 10mm;
  }
  .label {
    display: flex;
    align-items: center;
    gap: 10px;
    border: 1px solid #111;
    border-radius: 6px;
    padding: 8px;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .qr { flex: 0 0 auto; }
  .qr img { display: block; width: ${columns >= 4 ? 70 : columns === 3 ? 90 : 120}px; height: auto; }
  .noqr {
    width: ${columns >= 4 ? 70 : columns === 3 ? 90 : 120}px; height: ${columns >= 4 ? 70 : columns === 3 ? 90 : 120}px;
    display: flex; align-items: center; justify-content: center;
    font-size: 10px; color: #999; border: 1px dashed #ccc;
  }
  .meta { min-width: 0; }
  .name { margin: 0; font-size: ${columns >= 4 ? 10 : 12}px; font-weight: 700; line-height: 1.2; }
  .tag { margin: 2px 0 0; font-size: ${columns >= 4 ? 12 : 15}px; font-weight: 700; }
  .sub { margin: 1px 0 0; font-size: ${columns >= 4 ? 8 : 9}px; color: #444; line-height: 1.2; }
  @page { margin: 8mm; }
  @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
</style>
</head>
<body>
  <div class="sheet">${labels}</div>
  <script>
    window.addEventListener("load", function () {
      setTimeout(function () { window.focus(); window.print(); }, 300);
    });
  </script>
</body>
</html>`;
}

export function printEquipmentLabels(items: Equipment[], columns: number): boolean {
  if (items.length === 0) return false;
  const win = window.open("", "_blank", "width=900,height=700");
  if (!win) return false;
  win.document.write(buildPrintHtml(items, columns));
  win.document.close();
  return true;
}
