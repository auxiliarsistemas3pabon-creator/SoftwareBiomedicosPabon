import { FlatList, RefreshControl } from "react-native";
import { Users } from "lucide-react-native";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useTheme } from "@/context/ThemeContext";
import { useUsuarios } from "./hooks/useUsuarios";
import { UsuariosHeader } from "./components/UsuariosHeader";
import { UsuarioRow } from "./components/UsuarioRow";
import { UsuarioFormModal } from "./components/UsuarioFormModal";

export function UsuariosScreen() {
  const { colors } = useTheme();
  const s = useUsuarios();

  return (
    <ScreenContainer scroll={false} contentClassName="gap-3">
      <UsuariosHeader canCreate={s.canCreate} onCreate={s.openNew} />

      <FlatList
        className="flex-1"
        contentContainerClassName="px-4 pb-6 gap-2"
        data={s.items}
        keyExtractor={(it) => String(it.id)}
        refreshControl={
          <RefreshControl
            refreshing={s.refreshing}
            onRefresh={s.onRefresh}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <EmptyState
            icon={<Users size={28} color={colors.textMuted} />}
            title="Sin usuarios"
          />
        }
        renderItem={({ item }) => (
          <UsuarioRow
            item={item}
            myRole={s.myRole}
            myId={s.myId}
            canEdit={s.canEdit}
            canDelete={s.canDelete}
            onEdit={s.openEdit}
            onDelete={s.setToDelete}
          />
        )}
      />

      <UsuarioFormModal
        editing={s.editing}
        form={s.form}
        setForm={s.setForm}
        formError={s.formError}
        saving={s.saving}
        roleOpts={s.ROLE_OPTS}
        onClose={() => s.setEditing(null)}
        onSubmit={s.submit}
      />

      <ConfirmDialog
        visible={!!s.toDelete}
        title="Eliminar usuario"
        message={`¿Eliminar a ${s.toDelete?.username ?? ""}? Esta acción no se puede deshacer.`}
        destructive
        confirmLabel="Eliminar"
        loading={s.deleting}
        onConfirm={s.confirmDelete}
        onCancel={() => s.setToDelete(null)}
      />
    </ScreenContainer>
  );
}
