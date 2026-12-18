import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import type { SelectOption } from "@/components/ui/Select";
import { useAuth } from "@/context/AuthContext";
import { can } from "@/lib/permissions";
import { getApiErrorMessage } from "@/lib/api";
import { equipmentService } from "@/services/equipment.service";
import { branchesService } from "@/services/branches.service";
import { modelsService } from "@/services/models.service";
import type { Equipment, EquipmentInput } from "@/types/equipment";
import type { Branch } from "@/types/branch";
import type { EquipmentModel } from "@/types/brand";
import { emptyForm } from "../constants";

export function useEquipos() {
  const { usuario } = useAuth();
  const role = usuario?.role;
  const canCreate = can(role, "equipment", "create");
  const canEdit = can(role, "equipment", "edit");
  const canDelete = can(role, "equipment", "delete");

  const [items, setItems] = useState<Equipment[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [filterBranch, setFilterBranch] = useState<number | null>(null);

  const [branches, setBranches] = useState<Branch[]>([]);
  const [models, setModels] = useState<EquipmentModel[]>([]);

  const [editing, setEditing] = useState<Equipment | "new" | null>(null);
  const [form, setForm] = useState<EquipmentInput>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Equipment | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      // listAll, no list: con más de una página de equipos (20), .list()
      // devolvía solo la primera y el resto desaparecía de la lista sin
      // ningún aviso.
      const eq = await equipmentService.listAll({
        search: search || undefined,
        status: filterStatus ?? undefined,
        branch: filterBranch ?? undefined,
        ordering: "name",
      });
      setItems(eq);
      // Sedes y modelos son para los <Select> de crear/editar. El técnico no
      // puede listar sedes (403) pero tampoco puede crear equipos: si falla,
      // la pantalla sigue viva con la lista. Misma razón para listAll acá:
      // el catálogo de modelos ya supera una página.
      branchesService.list({ is_active: true }).then(setBranches).catch(() => {});
      modelsService.listAll({ is_active: true }).then(setModels).catch(() => {});
    } catch (err) {
      Alert.alert("Error", getApiErrorMessage(err));
    }
  }, [search, filterStatus, filterBranch]);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const openCreate = () => {
    setForm(emptyForm());
    setFormError(null);
    setEditing("new");
  };

  const openEdit = (e: Equipment) => {
    setForm({
      name: e.name,
      asset_tag: e.asset_tag,
      equipment_model: e.equipment_model,
      branch: e.branch,
      location: e.location,
      purchase_date: e.purchase_date,
      status: e.status,
      risk_class: e.risk_class,
    });
    setFormError(null);
    setEditing(e);
  };

  const submit = async () => {
    if (
      !form.name ||
      !form.asset_tag ||
      !form.equipment_model ||
      !form.branch ||
      !form.purchase_date
    ) {
      setFormError("Completa los campos requeridos.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (editing === "new") {
        await equipmentService.create(form);
      } else if (editing) {
        await equipmentService.update(editing.id, form);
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
      await equipmentService.remove(toDelete.id);
      setToDelete(null);
      await load();
    } catch (err) {
      Alert.alert("Error", getApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  const branchOpts: SelectOption<number>[] = useMemo(
    () => branches.map((b) => ({ label: b.name, value: b.id })),
    [branches],
  );
  const modelOpts: SelectOption<number>[] = useMemo(
    () =>
      models.map((m) => ({
        label: `${m.brand_name ?? ""} ${m.name}`.trim(),
        value: m.id,
      })),
    [models],
  );

  return {
    canCreate,
    canEdit,
    canDelete,
    items,
    refreshing,
    onRefresh,
    search,
    setSearch,
    filterStatus,
    setFilterStatus,
    filterBranch,
    setFilterBranch,
    editing,
    setEditing,
    form,
    setForm,
    saving,
    formError,
    toDelete,
    setToDelete,
    deleting,
    openCreate,
    openEdit,
    submit,
    confirmDelete,
    branchOpts,
    modelOpts,
  };
}
