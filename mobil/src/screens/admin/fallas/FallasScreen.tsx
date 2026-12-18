import { FlatList, RefreshControl } from "react-native";
import { TriangleAlert } from "lucide-react-native";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useTheme } from "@/context/ThemeContext";
import { useFallas } from "./hooks/useFallas";
import { FallasFilters } from "./components/FallasFilters";
import { FallaRow } from "./components/FallaRow";
import { FallaFormModal } from "./components/FallaFormModal";
import { ResolveFallaModal } from "./components/ResolveFallaModal";

export function FallasScreen() {
  const { colors } = useTheme();
  const s = useFallas();

  return (
    <ScreenContainer scroll={false} contentClassName="gap-3">
      <FallasFilters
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
            icon={<TriangleAlert size={28} color={colors.textMuted} />}
            title="Sin reportes"
            description="No hay fallas con este filtro."
          />
        }
        renderItem={({ item }) => (
          <FallaRow
            item={item}
            canEdit={s.canEdit}
            canDelete={s.canDelete}
            onResolve={s.openResolve}
            onEdit={s.openEdit}
            onDelete={s.setToDelete}
          />
        )}
      />

      <FallaFormModal
        editing={s.editing}
        form={s.form}
        setForm={s.setForm}
        formError={s.formError}
        saving={s.saving}
        eqOpts={s.eqOpts}
        onClose={() => s.setEditing(null)}
        onSubmit={s.submit}
      />

      <ResolveFallaModal
        visible={!!s.resolving}
        notes={s.resolutionNotes}
        onNotesChange={s.setResolutionNotes}
        loading={s.resolvingLoading}
        onClose={() => s.setResolving(null)}
        onSubmit={s.submitResolution}
      />

      <ConfirmDialog
        visible={!!s.toDelete}
        title="Eliminar reporte"
        message="¿Eliminar definitivamente este reporte de falla? Esta acción no se puede deshacer."
        confirmLabel="Eliminar"
        destructive
        loading={s.deleting}
        onConfirm={s.confirmDelete}
        onCancel={() => s.setToDelete(null)}
      />
    </ScreenContainer>
  );
}
