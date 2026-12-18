import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import type { SelectOption } from "@/components/ui/Select";
import { useAuth } from "@/context/AuthContext";
import { can } from "@/lib/permissions";
import { getApiErrorMessage } from "@/lib/api";
import { schedulingService } from "@/services/scheduling.service";
import { equipmentService } from "@/services/equipment.service";
import { usersService } from "@/services/users.service";
import { workOrdersService } from "@/services/workorders.service";
import { assignableUserOptions } from "@/lib/users";
import type { ScheduledMaintenance } from "@/types/scheduling";
import type { Equipment } from "@/types/equipment";
import type { Usuario } from "@/types/auth";
import type { WorkOrderDetail } from "@/types/workorder";
import { emptyForm, today, type FormState } from "../constants";

export function useAgendamientos() {
  const { usuario } = useAuth();
  const role = usuario?.role;
  const canCreate = can(role, "scheduling", "create");
  const canEdit = can(role, "scheduling", "edit");
  const canDelete = can(role, "scheduling", "delete");
  const showRequestingArea = role === "superadmin" || role === "ingeniero";
  const isEngineer = role === "ingeniero";
  const isCoordinatorOrSuperadmin =
    role === "coordinador" || role === "superadmin";

  const [items, setItems] = useState<ScheduledMaintenance[]>([]);
  const [equipos, setEquipos] = useState<Equipment[]>([]);
  const [tecnicos, setTecnicos] = useState<Usuario[]>([]);
  const [filter, setFilter] = useState<"pending" | "completed" | "all">(
    "pending",
  );
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState<ScheduledMaintenance | "new" | null>(
    null,
  );
  const [viewing, setViewing] = useState<ScheduledMaintenance | null>(null);
  const [woDetail, setWoDetail] = useState<WorkOrderDetail | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm());
  const [toDelete, setToDelete] = useState<ScheduledMaintenance | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const [list, eq] = await Promise.all([
        schedulingService.list({
          is_completed:
            filter === "all" ? undefined : filter === "completed",
          ordering: "-requested_date",
        }),
        // listAll: con más de una página de equipos, faltaban opciones en el
        // <Select> de "Equipo" sin ningún aviso.
        equipmentService.listAll({ ordering: "name" }),
      ]);
      setItems(list);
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
  }, [filter]);

  useEffect(() => {
    load();
  }, [load]);

  const workOrderId = viewing?.work_order?.id;
  useEffect(() => {
    if (!isEngineer || !workOrderId) {
      setWoDetail(null);
      return;
    }
    let cancelled = false;
    workOrdersService
      .details(workOrderId)
      .then((d) => {
        if (!cancelled) setWoDetail(d);
      })
      .catch(() => {
        if (!cancelled) setWoDetail(null);
      });
    return () => {
      cancelled = true;
    };
  }, [isEngineer, workOrderId]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const eqOpts: SelectOption<number>[] = useMemo(
    () => equipos.map((e) => ({ label: `${e.asset_tag} · ${e.name}`, value: e.id })),
    [equipos],
  );
  const tecOpts: SelectOption<number>[] = useMemo(
    () => assignableUserOptions(tecnicos),
    [tecnicos],
  );

  const responsableId =
    form.assigned_technician ?? form.assigned_engineer ?? null;

  const openCreate = () => {
    setForm({
      ...emptyForm(),
      equipment: equipos[0]?.id ?? 0,
      requested_date: today(),
    });
    setFormError(null);
    setEditing("new");
  };

  const openEdit = (s: ScheduledMaintenance) => {
    setForm({
      equipment: s.equipment,
      kind: s.kind,
      requested_date: s.requested_date,
      scheduled_date: s.scheduled_date ?? "",
      notes: s.notes ?? "",
      assigned_technician: s.assigned_technician ?? null,
      assigned_engineer: s.assigned_engineer ?? null,
    });
    setFormError(null);
    setEditing(s);
  };

  const submit = async () => {
    if (!form.equipment) {
      setFormError("El equipo es requerido.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (editing === "new") {
        await schedulingService.create({
          equipment: form.equipment,
          kind: form.kind,
          requested_date: form.requested_date || today(),
          notes: form.notes,
        });
      } else if (editing) {
        await schedulingService.update(editing.id, {
          scheduled_date: form.scheduled_date || null,
          notes: form.notes,
          assigned_technician: form.assigned_technician,
          assigned_engineer: form.assigned_engineer,
        });
      }
      setEditing(null);
      await load();
    } catch (err) {
      setFormError(getApiErrorMessage(err, "No se pudo guardar."));
    } finally {
      setSaving(false);
    }
  };

  const complete = async (it: ScheduledMaintenance) => {
    try {
      await schedulingService.complete(it.id);
      await load();
    } catch (err) {
      Alert.alert("Error", getApiErrorMessage(err));
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await schedulingService.remove(toDelete.id);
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
    showRequestingArea,
    isEngineer,
    isCoordinatorOrSuperadmin,
    items,
    tecnicos,
    filter,
    setFilter,
    refreshing,
    editing,
    setEditing,
    viewing,
    setViewing,
    woDetail,
    saving,
    formError,
    form,
    setForm,
    toDelete,
    setToDelete,
    deleting,
    onRefresh,
    eqOpts,
    tecOpts,
    responsableId,
    openCreate,
    openEdit,
    submit,
    complete,
    confirmDelete,
  };
}
