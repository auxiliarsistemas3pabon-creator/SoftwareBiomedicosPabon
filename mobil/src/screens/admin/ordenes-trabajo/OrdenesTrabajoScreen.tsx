import { FlatList, RefreshControl } from "react-native";
import { FileText } from "lucide-react-native";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { EmptyState } from "@/components/ui/EmptyState";
import { useTheme } from "@/context/ThemeContext";
import { useOrdenesTrabajo } from "./hooks/useOrdenesTrabajo";
import { WorkOrderFilters } from "./components/WorkOrderFilters";
import { WorkOrderRow } from "./components/WorkOrderRow";
import { WorkOrderFormModal } from "./components/WorkOrderFormModal";
import { WorkOrderDetailModal } from "./components/WorkOrderDetailModal";
import { CompleteMaintenanceModal } from "./components/CompleteMaintenanceModal";

export function OrdenesTrabajoScreen() {
  const { colors } = useTheme();
  const s = useOrdenesTrabajo();

  return (
    <ScreenContainer scroll={false} contentClassName="gap-3">
      <WorkOrderFilters
        isEngineer={s.isEngineer}
        statusFilter={s.statusFilter}
        onStatusFilterChange={s.setStatusFilter}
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
            icon={<FileText size={28} color={colors.textMuted} />}
            title={s.isEngineer ? "Sin tareas asignadas" : "Sin órdenes"}
            description={
              s.isEngineer
                ? "No tienes órdenes de trabajo con este filtro."
                : "No hay órdenes de trabajo con este filtro."
            }
          />
        }
        renderItem={({ item }) => (
          <WorkOrderRow item={item} onPress={s.openDetail} />
        )}
      />

      <WorkOrderFormModal
        visible={s.editing === "new"}
        form={s.form}
        setForm={s.setForm}
        formError={s.formError}
        saving={s.saving}
        eqOpts={s.eqOpts}
        tecOpts={s.tecOpts}
        onClose={() => s.setEditing(null)}
        onSubmit={s.submit}
      />

      <WorkOrderDetailModal
        detail={s.detail}
        detailLoading={s.detailLoading}
        statusSaving={s.statusSaving}
        canEdit={s.canEdit}
        isEngineer={s.isEngineer}
        onChangeStatus={s.changeStatus}
        onClose={() => s.setDetail(null)}
      />

      <CompleteMaintenanceModal
        completing={s.completing}
        isEngineer={s.isEngineer}
        completeFailSev={s.completeFailSev}
        setCompleteFailSev={s.setCompleteFailSev}
        completeFailDesc={s.completeFailDesc}
        completeObs={s.completeObs}
        setCompleteObs={s.setCompleteObs}
        completeStatus={s.completeStatus}
        setCompleteStatus={s.setCompleteStatus}
        completeSaving={s.completeSaving}
        onClose={() => s.setCompleting(null)}
        onSubmit={() => void s.submitComplete()}
      />
    </ScreenContainer>
  );
}
