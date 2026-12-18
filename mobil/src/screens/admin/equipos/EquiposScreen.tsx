import { FlatList, RefreshControl } from "react-native";
import { QrCode } from "lucide-react-native";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useTheme } from "@/context/ThemeContext";
import { useEquipos } from "./hooks/useEquipos";
import { EquiposFilters } from "./components/EquiposFilters";
import { EquipoRow } from "./components/EquipoRow";
import { EquipoFormModal } from "./components/EquipoFormModal";

export function EquiposScreen() {
  const { colors } = useTheme();
  const s = useEquipos();

  return (
    <ScreenContainer scroll={false} contentClassName="gap-3">
      <EquiposFilters
        search={s.search}
        onSearchChange={s.setSearch}
        filterStatus={s.filterStatus}
        onFilterStatusChange={s.setFilterStatus}
        filterBranch={s.filterBranch}
        onFilterBranchChange={s.setFilterBranch}
        branchOpts={s.branchOpts}
        canCreate={s.canCreate}
        onCreate={s.openCreate}
      />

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
            icon={<QrCode size={28} color={colors.textMuted} />}
            title="Sin equipos"
            description="Aún no hay equipos que coincidan con los filtros."
          />
        }
        renderItem={({ item }) => (
          <EquipoRow
            item={item}
            canEdit={s.canEdit}
            canDelete={s.canDelete}
            onEdit={s.openEdit}
            onDelete={s.setToDelete}
          />
        )}
      />

      <EquipoFormModal
        editing={s.editing}
        form={s.form}
        setForm={s.setForm}
        formError={s.formError}
        saving={s.saving}
        modelOpts={s.modelOpts}
        branchOpts={s.branchOpts}
        onClose={() => s.setEditing(null)}
        onSubmit={s.submit}
      />

      <ConfirmDialog
        visible={!!s.toDelete}
        title="Eliminar equipo"
        message={`¿Eliminar definitivamente "${s.toDelete?.name ?? ""}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        destructive
        loading={s.deleting}
        onConfirm={s.confirmDelete}
        onCancel={() => s.setToDelete(null)}
      />
    </ScreenContainer>
  );
}
