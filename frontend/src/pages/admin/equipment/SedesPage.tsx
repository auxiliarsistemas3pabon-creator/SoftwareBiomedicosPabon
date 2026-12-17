import { useEffect, useMemo, useState } from "react";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { BranchHeader } from "@/pages/admin/equipment/branches/table/BranchHeader";
import { BranchFilters } from "@/pages/admin/equipment/branches/table/BranchFilters";
import { BranchTable } from "@/pages/admin/equipment/branches/table/BranchTable";
import { BranchPagination } from "@/pages/admin/equipment/branches/table/BranchPagination";
import { BranchFormModal } from "@/pages/admin/equipment/branches/modals/BranchFormModal";
import { useAuth } from "@/context/AuthContext";
import { branchesService } from "@/services/branches.service";
import { can } from "@/lib/permissions";
import { getApiErrorMessage, getApiFieldErrors } from "@/lib/api";
import { startsWithLetter } from "@/utils/equipment/equipment.names.utils";
import type { Branch, BranchInput } from "@/types/equipment/branch";

const empty: BranchInput = {
  name: "",
  address: "",
  city: "",
  phone: "",
  email: "",
  is_active: true,
};

// Mismo formato que valida el backend (apps/branches/models.py): opcional "+",
// luego 7-20 dígitos / espacios / guiones / paréntesis.
const PHONE_RE = /^\+?[0-9\s\-()]{7,20}$/;

/** Valida en el cliente lo mismo que el backend, para no gastar un viaje al
 *  servidor y decir exactamente qué campo falla. */
const PAGE_SIZE = 6;

function validateBranch(form: BranchInput): Record<string, string> {
  const errs: Record<string, string> = {};
  if (!form.name.trim()) errs.name = "El nombre es obligatorio.";
  if (!form.address.trim()) errs.address = "La dirección es obligatoria.";
  if (!form.city.trim()) errs.city = "La ciudad es obligatoria.";
  if (!form.phone?.trim()) {
    errs.phone = "El teléfono es obligatorio.";
  } else if (!PHONE_RE.test(form.phone.trim())) {
    errs.phone = "Formato no válido. Ej.: +57 300 123 4567";
  }
  return errs;
}

export function SedesPage() {
  const { usuario } = useAuth();
  const role = usuario?.role;

  const [allItems, setAllItems] = useState<Branch[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [editing, setEditing] = useState<Branch | null>(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState<BranchInput>(empty);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const [toDelete, setToDelete] = useState<Branch | null>(null);
  const [deleting, setDeleting] = useState(false);

  const canCreate = can(role, "branches", "create");
  const canEdit = can(role, "branches", "edit");
  const canDelete = can(role, "branches", "delete");

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      setAllItems(await branchesService.listAll({ ordering: "name" }));
    } catch (err) {
      setError(getApiErrorMessage(err, "No se pudieron cargar las sedes"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [search]);

  // Actualiza el formulario y limpia el error del/los campo(s) tocado(s).
  const update = (patch: Partial<BranchInput>) => {
    setForm((f) => ({ ...f, ...patch }));
    setFieldErrors((fe) => {
      if (Object.keys(fe).length === 0) return fe;
      const next = { ...fe };
      for (const k of Object.keys(patch)) delete next[k];
      return next;
    });
  };

  const openCreate = () => {
    setForm(empty);
    setFieldErrors({});
    setCreating(true);
  };

  const openEdit = (b: Branch) => {
    setForm({
      name: b.name,
      address: b.address,
      city: b.city,
      phone: b.phone ?? "",
      email: b.email ?? "",
      is_active: b.is_active,
    });
    setFieldErrors({});
    setEditing(b);
  };

  const closeModal = () => {
    setCreating(false);
    setEditing(null);
    setForm(empty);
    setFieldErrors({});
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    const clientErrors = validateBranch(form);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await branchesService.update(editing.id, form);
      } else {
        await branchesService.create(form);
      }
      closeModal();
      await load();
    } catch (err) {
      // Si el backend devolvió errores por campo (formato de teléfono, nombre
      // duplicado…), se muestran debajo del input correspondiente en vez de
      // un alert sin contexto.
      const apiErrors = getApiFieldErrors(err);
      if (Object.keys(apiErrors).length > 0) {
        setFieldErrors(apiErrors);
      } else {
        alert(getApiErrorMessage(err, "Error al guardar"));
      }
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await branchesService.remove(toDelete.id);
      setToDelete(null);
      await load();
    } catch (err) {
      alert(getApiErrorMessage(err, "No se pudo eliminar"));
    } finally {
      setDeleting(false);
    }
  };

  const nameOptions = useMemo(() => {
    const seen = new Set<string>();
    const options: { value: string; label: string }[] = [];
    for (const b of allItems) {
      const label = b.name.trim();
      if (!label) continue;
      const key = label.toLocaleLowerCase("es");
      if (seen.has(key)) continue;
      seen.add(key);
      options.push({ value: key, label });
    }
    options.sort((a, b) => a.label.localeCompare(b.label, "es"));
    return options;
  }, [allItems]);

  const filtered = useMemo(
    () =>
      allItems.filter(
        (b) => !search.trim() || startsWithLetter(b.name, search),
      ),
    [allItems, search],
  );

  const count = filtered.length;
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const start = count === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const end = Math.min(safePage * PAGE_SIZE, count);
  const items = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="mx-auto flex max-w-screen-2xl flex-col gap-6">
      <BranchHeader />

      <Card>
        <BranchFilters nameOptions={nameOptions} setSearch={setSearch} />

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <BranchTable
          items={items}
          loading={loading}
          canCreate={canCreate}
          canEdit={canEdit}
          canDelete={canDelete}
          onCreate={openCreate}
          onEdit={openEdit}
          onDelete={setToDelete}
        />

        <BranchPagination
          count={count}
          start={start}
          end={end}
          page={safePage}
          totalPages={totalPages}
          loading={loading}
          setPage={setPage}
        />
      </Card>

      <BranchFormModal
        open={creating || !!editing}
        editing={editing}
        form={form}
        setForm={setForm}
        update={update}
        fieldErrors={fieldErrors}
        saving={saving}
        onClose={closeModal}
        onSubmit={submit}
      />

      <ConfirmDialog
        open={!!toDelete}
        title="Eliminar sede"
        description={`¿Eliminar la sede "${toDelete?.name}"? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        danger
        loading={deleting}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />
    </div>
  );
}
