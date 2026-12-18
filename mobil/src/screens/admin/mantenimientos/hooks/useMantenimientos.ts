import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import type { SelectOption } from "@/components/ui/Select";
import { useAuth } from "@/context/AuthContext";
import { can } from "@/lib/permissions";
import { getApiErrorMessage } from "@/lib/api";
import { maintenanceService } from "@/services/maintenance.service";
import { equipmentService } from "@/services/equipment.service";
import { usersService } from "@/services/users.service";
import { assignableUserOptions } from "@/lib/users";
import type { MaintenanceInput, MaintenanceRecord } from "@/types/maintenance";
import type { Equipment } from "@/types/equipment";
import type { Usuario } from "@/types/auth";
import { emptyForm } from "../constants";

export function useMantenimientos() {
  const { usuario } = useAuth();
  const role = usuario?.role;
  const canCreate = can(role, "maintenance", "create");
  const canEdit = can(role, "maintenance", "edit");
  const canDelete = can(role, "maintenance", "delete");

  const [items, setItems] = useState<MaintenanceRecord[]>([]);
  const [equipos, setEquipos] = useState<Equipment[]>([]);
  const [tecnicos, setTecnicos] = useState<Usuario[]>([]);
  const [filterKind, setFilterKind] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState<MaintenanceRecord | "new" | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<MaintenanceInput>(emptyForm());
  const [toDelete, setToDelete] = useState<MaintenanceRecord | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const [m, eq] = await Promise.all([
        maintenanceService.list({
          kind: filterKind ?? undefined,
          ordering: "-date",
        }),
        // listAll: con más de una página de equipos, faltaban opciones en el
        // <Select> de "Equipo" sin ningún aviso.
        equipmentService.listAll({ ordering: "name" }),
      ]);
      setItems(m);
      setEquipos(eq);
      // El listado de usuarios solo lo permite el rol admin; si falla (403),
      // el selector de técnicos queda vacío pero la pantalla sigue viva.
      usersService
        .list({ is_active: true })
        .then(setTecnicos)
        .catch(() => setTecnicos([]));
    } catch (err) {
      Alert.alert("Error", getApiErrorMessage(err));
    }
  }, [filterKind]);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const eqOpts: SelectOption<number>[] = useMemo(
    () =>
      equipos.map((e) => ({
        label: `${e.asset_tag} · ${e.name}`,
        value: e.id,
      })),
    [equipos],
  );

  const tecOpts: SelectOption<number>[] = useMemo(
    () => assignableUserOptions(tecnicos),
    [tecnicos],
  );

  const responsableId =
    form.assigned_technician ?? form.assigned_engineer ?? null;

  const openCreate = () => {
    setForm(emptyForm());
    setFormError(null);
    setEditing("new");
  };

  const openEdit = (m: MaintenanceRecord) => {
    setForm({
      equipment: m.equipment,
      kind: m.kind,
      date: m.date,
      description: m.description,
      observations: m.observations ?? "",
      assigned_technician: m.assigned_technician ?? null,
      assigned_engineer: m.assigned_engineer ?? null,
      cost: m.cost ?? undefined,
    });
    setFormError(null);
    setEditing(m);
  };

  const submit = async () => {
    if (!form.equipment || !form.kind || !form.date || !form.description) {
      setFormError("Completa los campos requeridos.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (editing === "new") {
        await maintenanceService.create(form);
      } else if (editing) {
        await maintenanceService.update(editing.id, form);
      }
      setEditing(null);
      await load();
    } catch (err) {
      setFormError(getApiErrorMessage(err, "No se pudo guardar."));
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await maintenanceService.remove(toDelete.id);
      setToDelete(null);
      await load();
    } catch (err) {
      Alert.alert("Error", getApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return {
    canCreate,
    canEdit,
    canDelete,
    items,
    tecnicos,
    filterKind,
    setFilterKind,
    refreshing,
    onRefresh,
    editing,
    setEditing,
    saving,
    formError,
    form,
    setForm,
    toDelete,
    setToDelete,
    deleting,
    eqOpts,
    tecOpts,
    responsableId,
    openCreate,
    openEdit,
    submit,
    confirmDelete,
  };
}
