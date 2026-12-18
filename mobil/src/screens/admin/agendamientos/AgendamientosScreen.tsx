import { FlatList, RefreshControl } from "react-native";
import { ClipboardCheck } from "lucide-react-native";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useTheme } from "@/context/ThemeContext";
import { useAgendamientos } from "./hooks/useAgendamientos";
import { AgendamientosFilters } from "./components/AgendamientosFilters";
import { AgendamientoRow } from "./components/AgendamientoRow";
import { AgendamientoDetailModal } from "./components/AgendamientoDetailModal";
import { AgendamientoFormModal } from "./components/AgendamientoFormModal";

export function AgendamientosScreen() {
  const { colors } = useTheme();
  const s = useAgendamientos();

  return (
    <ScreenContainer scroll={false} contentClassName="gap-3">
      <AgendamientosFilters
        filter={s.filter}
        onFilterChange={s.setFilter}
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
            icon={<ClipboardCheck size={28} color={colors.textMuted} />}
            title="Sin solicitudes"
            description="No hay solicitudes de mantenimiento con este filtro."
          />
        }
        renderItem={({ item }) => (
          <AgendamientoRow
            item={item}
            canEdit={s.canEdit}
            canDelete={s.canDelete}
            showRequestingArea={s.showRequestingArea}
            onView={s.setViewing}
            onComplete={s.complete}
            onEdit={s.openEdit}
            onDelete={s.setToDelete}
          />
        )}
      />

      <AgendamientoDetailModal
        viewing={s.viewing}
        woDetail={s.woDetail}
        showRequestingArea={s.showRequestingArea}
        isEngineer={s.isEngineer}
        onClose={() => s.setViewing(null)}
      />

      <AgendamientoFormModal
        editing={s.editing}
        form={s.form}
        setForm={s.setForm}
        formError={s.formError}
        saving={s.saving}
        isCoordinatorOrSuperadmin={s.isCoordinatorOrSuperadmin}
        eqOpts={s.eqOpts}
        tecOpts={s.tecOpts}
        tecnicos={s.tecnicos}
        responsableId={s.responsableId}
        onClose={() => s.setEditing(null)}
        onSubmit={s.submit}
      />

      <ConfirmDialog
        visible={!!s.toDelete}
        title="Eliminar solicitud"
        message="¿Eliminar definitivamente esta solicitud? Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        destructive
        loading={s.deleting}
        onConfirm={s.confirmDelete}
        onCancel={() => s.setToDelete(null)}
      />
    </ScreenContainer>
  );
}
