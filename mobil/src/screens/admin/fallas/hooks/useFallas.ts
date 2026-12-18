import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import type { SelectOption } from "@/components/ui/Select";
import { useAuth } from "@/context/AuthContext";
import { can } from "@/lib/permissions";
import { getApiErrorMessage } from "@/lib/api";
import { failuresService } from "@/services/failures.service";
import { equipmentService } from "@/services/equipment.service";
import type { FailureInput, FailureReport } from "@/types/failure";
import type { Equipment } from "@/types/equipment";
import { useNavigation } from "@react-navigation/native";
import type { DrawerNavigationProp } from "@react-navigation/drawer";
import type { AppDrawerParamList } from "@/navigation/types";
import { emptyForm } from "../constants";

export function useFallas() {
  const { usuario } = useAuth();
  const navigation = useNavigation<DrawerNavigationProp<AppDrawerParamList>>();
  const role = usuario?.role;
  const canCreate = can(role, "failures", "create");
  const canEdit = can(role, "failures", "edit");
  const canDelete = can(role, "failures", "delete");

  const [items, setItems] = useState<FailureReport[]>([]);
  const [equipos, setEquipos] = useState<Equipment[]>([]);
  const [filter, setFilter] = useState<"open" | "resolved" | "all">("open");
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState<FailureReport | "new" | null>(null);
  const [form, setForm] = useState<FailureInput>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [resolving, setResolving] = useState<FailureReport | null>(null);
  const [resolutionNotes, setResolutionNotes] = useState("");
  const [resolvingLoading, setResolvingLoading] = useState(false);
  const [toDelete, setToDelete] = useState<FailureReport | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const [fs, eq] = await Promise.all([
        failuresService.list({
          resolved: filter === "all" ? undefined : filter === "resolved",
          ordering: "-reported_at",
        }),
        // listAll: con más de una página de equipos, faltaban opciones en el
        // <Select> de "Equipo" sin ningún aviso.
        equipmentService.listAll({ ordering: "name" }),
      ]);
      setItems(fs);
      setEquipos(eq);
    } catch (err) {
      Alert.alert("Error", getApiErrorMessage(err));
    }
  }, [filter]);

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

  const openCreate = () => {
    setForm(emptyForm());
    setFormError(null);
    setEditing("new");
  };

  const openEdit = (f: FailureReport) => {
    setForm({
      equipment: f.equipment,
      description: f.description,
      severity: f.severity,
    });
    setFormError(null);
    setEditing(f);
  };

  const openResolve = (f: FailureReport) => {
    setResolving(f);
    setResolutionNotes("");
  };

  const submit = async () => {
    if (!form.equipment || !form.description) {
      setFormError("Selecciona el equipo y describe la falla.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (editing === "new") {
        await failuresService.create(form);
      } else if (editing) {
        await failuresService.update(editing.id, form);
      }
      setEditing(null);
      await load();
    } catch (err) {
      setFormError(getApiErrorMessage(err, "No se pudo guardar."));
    } finally {
      setSaving(false);
    }
  };

  const submitResolution = async () => {
    if (!resolving) return;
    setResolvingLoading(true);
    try {
      await failuresService.resolve(resolving.id, resolutionNotes || undefined);
      setResolving(null);
      setResolutionNotes("");
      if (role === "ingeniero") {
        navigation.navigate("Dashboard");
        return;
      }
      await load();
    } catch (err) {
      Alert.alert("Error", getApiErrorMessage(err));
    } finally {
      setResolvingLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await failuresService.remove(toDelete.id);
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
    filter,
    setFilter,
    refreshing,
    onRefresh,
    editing,
    setEditing,
    form,
    setForm,
    saving,
    formError,
    resolving,
    setResolving,
    resolutionNotes,
    setResolutionNotes,
    resolvingLoading,
    toDelete,
    setToDelete,
    deleting,
    eqOpts,
    openCreate,
    openEdit,
    openResolve,
    submit,
    submitResolution,
    confirmDelete,
  };
}
