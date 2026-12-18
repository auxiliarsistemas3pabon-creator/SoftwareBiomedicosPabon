import { useCallback, useEffect, useState } from "react";
import { Alert } from "react-native";
import type { SelectOption } from "@/components/ui/Select";
import { useAuth } from "@/context/AuthContext";
import { ROLE_LABEL, ASSIGNABLE_ROLES, can, canAssignRole } from "@/lib/permissions";
import { getApiErrorMessage } from "@/lib/api";
import { usersService } from "@/services/users.service";
import type { Usuario, Rol } from "@/types/auth";
import type { CreateUserInput, UpdateUserInput } from "@/types/user";
import { emptyForm, type CreateForm } from "../constants";

export function useUsuarios() {
  const { usuario } = useAuth();
  const myRole = usuario?.role;
  const canCreate = can(myRole, "users", "create");
  const canEdit = can(myRole, "users", "edit");
  const canDelete = can(myRole, "users", "delete");

  const [items, setItems] = useState<Usuario[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [editing, setEditing] = useState<Usuario | "new" | null>(null);
  const [form, setForm] = useState<CreateForm>(emptyForm());
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Usuario | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await usersService.list({ ordering: "username" });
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

  const ROLE_OPTS: SelectOption<Rol>[] = ASSIGNABLE_ROLES.filter((r) =>
    canAssignRole(myRole, r),
  ).map((r) => ({ label: ROLE_LABEL[r], value: r }));

  const openNew = () => {
    setForm(emptyForm());
    setFormError(null);
    setEditing("new");
  };

  const openEdit = (u: Usuario) => {
    setForm({
      username: u.username,
      email: u.email,
      first_name: u.first_name,
      last_name: u.last_name,
      role: u.role,
      phone: u.phone ?? "",
      password: "",
      is_active: u.is_active,
    });
    setFormError(null);
    setEditing(u);
  };

  const submit = async () => {
    if (!form.username || !form.email || !form.first_name || !form.last_name) {
      setFormError("Completa los campos requeridos.");
      return;
    }
    if (editing === "new" && !form.password) {
      setFormError("La contraseña es requerida.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      if (editing === "new") {
        const payload: CreateUserInput = {
          username: form.username,
          email: form.email,
          first_name: form.first_name,
          last_name: form.last_name,
          role: form.role,
          phone: form.phone || undefined,
          password: form.password,
        };
        await usersService.create(payload);
      } else if (editing) {
        const payload: UpdateUserInput = {
          username: form.username,
          email: form.email,
          first_name: form.first_name,
          last_name: form.last_name,
          role: form.role,
          phone: form.phone || undefined,
          is_active: form.is_active,
        };
        await usersService.update(editing.id, payload);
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
      await usersService.remove(toDelete.id);
      setToDelete(null);
      await load();
    } catch (err) {
      Alert.alert("Error", getApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return {
    myRole,
    myId: usuario?.id,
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
    ROLE_OPTS,
    openNew,
    openEdit,
    submit,
    confirmDelete,
  };
}
