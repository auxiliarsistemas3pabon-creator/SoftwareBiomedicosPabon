import { FlatList, RefreshControl } from "react-native";
import { Building2 } from "lucide-react-native";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useTheme } from "@/context/ThemeContext";
import { useSedes } from "./hooks/useSedes";
import { SedesHeader } from "./components/SedesHeader";
import { SedeRow } from "./components/SedeRow";
import { SedeFormModal } from "./components/SedeFormModal";

export function SedesScreen() {
  const { colors } = useTheme();
  const s = useSedes();

  return (
    <ScreenContainer scroll={false} contentClassName="gap-3">
      <SedesHeader canCreate={s.canCreate} onCreate={s.openNew} />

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
            icon={<Building2 size={28} color={colors.textMuted} />}
            title="Sin sedes"
          />
        }
        renderItem={({ item }) => (
          <SedeRow
            item={item}
            canEdit={s.canEdit}
            canDelete={s.canDelete}
            onEdit={s.openEdit}
            onDelete={s.setToDelete}
          />
        )}
      />

      <SedeFormModal
        editing={s.editing}
        form={s.form}
        setForm={s.setForm}
        formError={s.formError}
        saving={s.saving}
        onClose={() => s.setEditing(null)}
        onSubmit={s.submit}
      />

      <ConfirmDialog
        visible={!!s.toDelete}
        title="Eliminar sede"
        message={`¿Eliminar la sede "${s.toDelete?.name ?? ""}"?`}
        destructive
        confirmLabel="Eliminar"
        loading={s.deleting}
        onConfirm={s.confirmDelete}
        onCancel={() => s.setToDelete(null)}
      />
    </ScreenContainer>
  );
}
