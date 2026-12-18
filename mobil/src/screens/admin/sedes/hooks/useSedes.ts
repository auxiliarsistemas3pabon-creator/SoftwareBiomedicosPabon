import { useCallback, useEffect, useState } from "react";
import { Alert } from "react-native";
import { useAuth } from "@/context/AuthContext";
import { can } from "@/lib/permissions";
import { getApiErrorMessage } from "@/lib/api";
import { branchesService } from "@/services/branches.service";
import type { Branch, BranchInput } from "@/types/branch";
import { PHONE_RE, emptyForm } from "../constants";

export function useSedes() {
  const { usuario } = useAuth();
  const role = usuario?.role;
  const canCreate = can(role, "branches", "create");
  const canEdit = can(role, "branches", "edit");
  const canDelete = can(role, "branches", "delete");

  const [items, setItems] = useState<Branch[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState<Branch | "new" | null>(null);
  const [form, setForm] = useState<BranchInput>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Branch | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await branchesService.list({ ordering: "name" });
      setItems(data);
    } catch (err) {
      Alert.alert("Error", getApiErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const openNew = () => {
    setForm(emptyForm());
    setFormError(null);
    setEditing("new");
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
    setFormError(null);
    setEditing(b);
  };

  const submit = async () => {
    if (!form.name || !form.address || !form.city) {
      setFormError("Nombre, dirección y ciudad son requeridos.");
      return;
    }
    if (!form.phone?.trim()) {
      setFormError("El teléfono es obligatorio.");
      return;
    }
    if (!PHONE_RE.test(form.phone.trim())) {
      setFormError("El teléfono no tiene un formato válido. Ej.: +57 300 123 4567");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (editing === "new") {
        await branchesService.create(form);
      } else if (editing) {
        await branchesService.update(editing.id, form);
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
      await branchesService.remove(toDelete.id);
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
    refreshing,
    onRefresh,
    editing,
    setEditing,
    form,
    setForm,
    saving,
    formError,
    toDelete,
    setToDelete,
    deleting,
    openNew,
    openEdit,
    submit,
    confirmDelete,
  };
}
