import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";
import { can } from "@/lib/permissions";
import { equipmentService } from "@/services/equipment.service";
import { branchesService } from "@/services/branches.service";
import { getApiErrorMessage } from "@/lib/api";
import type { Equipment } from "@/types/equipment/equipment";
import type { Branch } from "@/types/equipment/branch";
import { startsWithLetter } from "@/utils/equipment/equipment.names.utils";
import { QrLabelHeader } from "@/pages/admin/equipment/qr-labels/QrLabelHeader";
import { QrLabelFilters } from "@/pages/admin/equipment/qr-labels/QrLabelFilters";
import { QrLabelGrid } from "@/pages/admin/equipment/qr-labels/QrLabelGrid";
import { QrLabelPagination } from "@/pages/admin/equipment/qr-labels/QrLabelPagination";

export { printEquipmentLabels } from "@/utils/equipment/equipment.qr.print";

// Cuántas etiquetas se muestran en pantalla por página (la selección y la
// impresión siguen abarcando todos los equipos, no solo la página visible).
const PAGE_SIZE = 20;

export function EtiquetasQrPage() {
  const { usuario } = useAuth();
  const canRegenerate = can(usuario?.role, "equipment", "edit");

  const [items, setItems] = useState<Equipment[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [nameQuery, setNameQuery] = useState("");
  const [branchFilter, setBranchFilter] = useState("");
  const [columns, setColumns] = useState("3");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [regenerating, setRegenerating] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const load = async (opts: { silent?: boolean } = {}) => {
    if (!opts.silent) setLoading(true);
    setError(null);
    try {
      // El filtro por sede es opcional: si el rol no puede listar sedes
      // (técnico), no se rompe la página.
      const [eq, brs] = await Promise.all([
        equipmentService.listAll({ ordering: "name" }),
        branchesService.list({ ordering: "name" }).catch(() => [] as Branch[]),
      ]);
      setBranches(brs);
      setItems((prev) => {
        if (opts.silent) {
          // Refresco en segundo plano: respetamos lo que el usuario deseleccionó
          // y marcamos por defecto los equipos nuevos (recién creados) para que
          // aparezcan listos para imprimir.
          const knownIds = new Set(prev.map((e) => e.id));
          const newIds = eq.filter((e) => !knownIds.has(e.id)).map((e) => e.id);
          if (newIds.length) {
            setSelected((sel) => new Set([...sel, ...newIds]));
            setNotice(
              `${newIds.length} equipo(s) nuevo(s) agregado(s) al panel.`,
            );
          }
        } else {
          setSelected(new Set(eq.map((e) => e.id)));
        }
        return eq;
      });
    } catch (err) {
      if (!opts.silent) {
        setError(getApiErrorMessage(err, "No se pudieron cargar los equipos"));
      }
    } finally {
      if (!opts.silent) setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, []);

  // Al volver a la pestaña, refrescamos en silencio: si se creó un equipo
  // en otra vista, su etiqueta QR aparece sin recargar la página.
  useEffect(() => {
    const onFocus = () => void load({ silent: true });
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  // Cada equipo es una opción: al escribir se filtran las coincidencias
  // (igual que marca y modelo), sin juntar los nombres repetidos.
  const nameOptions = useMemo(() => {
    return items
      .filter((eq) => !branchFilter || String(eq.branch) === branchFilter)
      .map((eq) => ({
        value: String(eq.id),
        label: eq.name,
        hint: eq.asset_tag,
      }))
      .sort(
        (a, b) =>
          a.label.localeCompare(b.label, "es") ||
          a.hint.localeCompare(b.hint, "es"),
      );
  }, [items, branchFilter]);

  const filtered = useMemo(() => {
    const query = nameQuery.trim();
    const list = items.filter((eq) => {
      if (branchFilter && String(eq.branch) !== branchFilter) return false;
      if (query && !startsWithLetter(eq.name, query)) return false;
      return true;
    });
    if (!query) return list;
    return list.sort(
      (a, b) =>
        (a.branch_name ?? "").localeCompare(b.branch_name ?? "", "es") ||
        a.asset_tag.localeCompare(b.asset_tag, "es"),
    );
  }, [items, branchFilter, nameQuery]);

  // Cuántas etiquetas tiene cada sede (para el título de cada grupo).
  const sedeCounts = useMemo(() => {
    const counts = new Map<number, number>();
    if (nameQuery.trim()) {
      for (const eq of filtered) counts.set(eq.branch, (counts.get(eq.branch) ?? 0) + 1);
    }
    return counts;
  }, [filtered, nameQuery]);

  // Volver a la página 1 cuando cambian los filtros.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPage(1);
  }, [branchFilter, nameQuery]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageStart = (currentPage - 1) * PAGE_SIZE;
  const paged = filtered.slice(pageStart, pageStart + PAGE_SIZE);

  const allFilteredSelected =
    filtered.length > 0 && filtered.every((eq) => selected.has(eq.id));

  const toggle = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAllFiltered = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allFilteredSelected) filtered.forEach((eq) => next.delete(eq.id));
      else filtered.forEach((eq) => next.add(eq.id));
      return next;
    });
  };

  const regenerateAll = async () => {
    setRegenerating(true);
    setNotice(null);
    setError(null);
    try {
      const { regenerated } = await equipmentService.regenerateQrAll();
      await load();
      setNotice(`Se regeneraron ${regenerated} códigos QR.`);
    } catch (err) {
      setError(getApiErrorMessage(err, "No se pudieron regenerar los QR"));
    } finally {
      setRegenerating(false);
    }
  };

  const gridCols =
    columns === "2"
      ? "sm:grid-cols-2"
      : columns === "4"
        ? "sm:grid-cols-3 lg:grid-cols-4"
        : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <div className="mx-auto flex min-w-0 max-w-screen-2xl flex-col gap-6">
      <QrLabelHeader
        canRegenerate={canRegenerate}
        regenerating={regenerating}
        onRefresh={() => void load({ silent: true })}
        onRegenerate={() => void regenerateAll()}
      />

      {notice && (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 text-sm text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300">
          {notice}
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <Card padding="none" className="min-w-0 overflow-x-clip">
        <QrLabelFilters
          nameOptions={nameOptions}
          setNameQuery={setNameQuery}
          branchFilter={branchFilter}
          setBranchFilter={setBranchFilter}
          branchOptions={branches.map((b) => ({ value: String(b.id), label: b.name }))}
          columns={columns}
          setColumns={setColumns}
          allFilteredSelected={allFilteredSelected}
          onToggleAll={toggleAllFiltered}
        />

        {loading ? (
          <p className="py-10 text-center text-sm text-app-muted">Cargando...</p>
        ) : filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-app-muted">
            No hay equipos con los filtros actuales.
          </p>
        ) : (
          <QrLabelGrid
            items={paged}
            selected={selected}
            onToggle={toggle}
            gridCols={gridCols}
            groupBySede={!!nameQuery.trim()}
            sedeCounts={sedeCounts}
          />
        )}
        {filtered.length > 0 && !loading && (
          <QrLabelPagination
            start={pageStart + 1}
            end={pageStart + paged.length}
            total={filtered.length}
            page={currentPage}
            totalPages={totalPages}
            setPage={setPage}
          />
        )}
      </Card>
    </div>
  );
}
