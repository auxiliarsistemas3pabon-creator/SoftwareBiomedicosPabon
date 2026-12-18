import { FlatList, RefreshControl } from "react-native";
import { Wrench } from "lucide-react-native";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useTheme } from "@/context/ThemeContext";
import { useMantenimientos } from "./hooks/useMantenimientos";
import { MantenimientosFilters } from "./components/MantenimientosFilters";
import { MantenimientoRow } from "./components/MantenimientoRow";
import { MantenimientoFormModal } from "./components/MantenimientoFormModal";

export function MantenimientosScreen() {
  const { colors } = useTheme();
  const s = useMantenimientos();

  return (
    <ScreenContainer scroll={false} contentClassName="gap-3">
      <MantenimientosFilters
        filterKind={s.filterKind}
        onFilterKindChange={s.setFilterKind}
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
            icon={<Wrench size={28} color={colors.textMuted} />}
            title="Sin registros"
            description="Aún no hay mantenimientos registrados."
          />
        }
        renderItem={({ item }) => (
          <MantenimientoRow
            item={item}
            canEdit={s.canEdit}
            canDelete={s.canDelete}
            onEdit={s.openEdit}
            onDelete={s.setToDelete}
          />
        )}
      />

      <MantenimientoFormModal
        editing={s.editing}
        form={s.form}
        setForm={s.setForm}
        formError={s.formError}
        saving={s.saving}
        eqOpts={s.eqOpts}
        tecOpts={s.tecOpts}
        tecnicos={s.tecnicos}
        responsableId={s.responsableId}
        onClose={() => s.setEditing(null)}
        onSubmit={s.submit}
      />

      <ConfirmDialog
        visible={!!s.toDelete}
        title="Eliminar mantenimiento"
        message="¿Eliminar definitivamente este registro de mantenimiento? Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        destructive
        loading={s.deleting}
        onConfirm={s.confirmDelete}
        onCancel={() => s.setToDelete(null)}
      />
    </ScreenContainer>
  );
}
