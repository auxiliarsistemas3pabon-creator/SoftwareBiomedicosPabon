import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import type { SelectOption } from "@/components/ui/Select";
import { useAuth } from "@/context/AuthContext";
import { can } from "@/lib/permissions";
import { getApiErrorMessage } from "@/lib/api";
import { workOrdersService } from "@/services/workorders.service";
import { equipmentService } from "@/services/equipment.service";
import { assignableUserOptions } from "@/lib/users";
import { usersService } from "@/services/users.service";
import type { Equipment } from "@/types/equipment";
import type { Usuario } from "@/types/auth";
import type { FailureSeverity } from "@/types/failure";
import type {
  WorkOrder,
  WorkOrderDetail,
  WorkOrderInput,
  WorkOrderStatus,
} from "@/types/workorder";
import { emptyForm } from "../constants";

export function useOrdenesTrabajo() {
  const { usuario } = useAuth();
  const role = usuario?.role;
  const isEngineer = role === "ingeniero";
  const canCreate = can(role, "work_orders", "create");
  const canEdit = can(role, "work_orders", "edit");

  const [items, setItems] = useState<WorkOrder[]>([]);
  const [equipos, setEquipos] = useState<Equipment[]>([]);
  const [tecnicos, setTecnicos] = useState<Usuario[]>([]);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [editing, setEditing] = useState<"new" | null>(null);
  const [form, setForm] = useState<WorkOrderInput>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [detail, setDetail] = useState<WorkOrderDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [statusSaving, setStatusSaving] = useState(false);
  const [completing, setCompleting] = useState<WorkOrder | null>(null);
  const [completeObs, setCompleteObs] = useState("");
  const [completeFailDesc, setCompleteFailDesc] = useState("");
  const [completeFailSev, setCompleteFailSev] =
    useState<FailureSeverity>("MEDIUM");
  const [completeSaving, setCompleteSaving] = useState(false);
  const [completeStatus, setCompleteStatus] =
    useState<WorkOrderStatus>("IN_PROGRESS");

  const load = useCallback(async () => {
    try {
      const [list, eq] = await Promise.all([
        workOrdersService.list({
          ordering: "-start_date",
          status: statusFilter ?? undefined,
        }),
        // listAll: con más de una página de equipos, faltaban opciones en el
        // <Select> de "Equipo" sin ningún aviso.
        equipmentService.listAll({ ordering: "name" }),
      ]);
      setItems(list);
      setEquipos(eq);
      usersService
        .list({ is_active: true })
        .then(setTecnicos)
        .catch(() => setTecnicos([]));
    } catch (err) {
      Alert.alert("Error", getApiErrorMessage(err));
    }
  }, [statusFilter]);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const eqOpts: SelectOption<number>[] = useMemo(
    () => equipos.map((e) => ({ label: `${e.asset_tag} · ${e.name}`, value: e.id })),
    [equipos],
  );
  const tecOpts = useMemo(() => assignableUserOptions(tecnicos), [tecnicos]);

  const openCreate = () => {
    setForm({ ...emptyForm(), equipment: equipos[0]?.id ?? 0 });
    setFormError(null);
    setEditing("new");
  };

  const submit = async () => {
    if (!form.equipment || !form.number || !form.description) {
      setFormError("Equipo, número y descripción son obligatorios.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      await workOrdersService.create({
        ...form,
        technician: form.technician || null,
      });
      setEditing(null);
      await load();
    } catch (err) {
      setFormError(getApiErrorMessage(err, "No se pudo guardar."));
    } finally {
      setSaving(false);
    }
  };

  const openDetail = async (w: WorkOrder) => {
    setDetail(w as WorkOrderDetail);
    setDetailLoading(true);
    try {
      setDetail(await workOrdersService.details(w.id));
    } catch (err) {
      Alert.alert("Error", getApiErrorMessage(err));
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  };

  const changeStatus = async (status: WorkOrderStatus) => {
    if (!detail) return;
    if (isEngineer && status === "FINISHED") {
      setCompleting(detail);
      setCompleteFailDesc(detail.description ?? "");
      setCompleteFailSev("MEDIUM");
      setCompleteObs("");
      setCompleteStatus(
        detail.status === "PENDING" ? "IN_PROGRESS" : detail.status,
      );
      setDetail(null);
      return;
    }
    setStatusSaving(true);
    try {
      await workOrdersService.update(detail.id, { status });
      setDetail({ ...detail, status });
      await load();
    } catch (err) {
      Alert.alert("Error", getApiErrorMessage(err));
    } finally {
      setStatusSaving(false);
    }
  };

  const submitComplete = async () => {
    if (!completing) return;
    const notes = completeObs.trim();
    if (!notes) {
      Alert.alert("Falta la nota", "La nota de resolución es obligatoria.");
      return;
    }
    if (
      isEngineer &&
      completing.status === "PENDING" &&
      completeStatus === "FINISHED"
    ) {
      Alert.alert(
        "No se puede finalizar de una",
        "Primero pasa la orden a En proceso.",
      );
      return;
    }
    setCompleteSaving(true);
    try {
      if (completeStatus === "FINISHED") {
        await workOrdersService.complete(completing.id, {
          observations: notes,
          status: "FINISHED",
          failure_description: completeFailDesc.trim() || completing.description,
          failure_severity: completeFailSev,
          failure_resolution_notes: notes,
        });
      } else {
        await workOrdersService.complete(completing.id, {
          observations: notes,
          status: completeStatus,
        });
      }
      setCompleting(null);
      await load();
    } catch (err) {
      Alert.alert("Error", getApiErrorMessage(err, "No se pudo registrar el mantenimiento"));
    } finally {
      setCompleteSaving(false);
    }
  };

  return {
    isEngineer,
    canCreate,
    canEdit,
    items,
    statusFilter,
    setStatusFilter,
    refreshing,
    onRefresh,
    editing,
    setEditing,
    form,
    setForm,
    saving,
    formError,
    detail,
    setDetail,
    detailLoading,
    statusSaving,
    completing,
    setCompleting,
    completeObs,
    setCompleteObs,
    completeFailDesc,
    completeFailSev,
    setCompleteFailSev,
    completeSaving,
    completeStatus,
    setCompleteStatus,
    eqOpts,
    tecOpts,
    openCreate,
    submit,
    openDetail,
    changeStatus,
    submitComplete,
  };
}
