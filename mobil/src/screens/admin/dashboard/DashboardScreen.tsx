import { RefreshControl } from "react-native";
import { ScreenContainer } from "@/components/ui/ScreenContainer";
import { useTheme } from "@/context/ThemeContext";
import { useDashboard } from "./hooks/useDashboard";
import { DashboardGreeting } from "./components/DashboardGreeting";
import { UsuarioDashboard } from "./components/UsuarioDashboard";
import { IngenieroDashboard } from "./components/IngenieroDashboard";
import { KpiCards } from "./components/KpiCards";
import { CoordinatorSolicitudes } from "./components/CoordinatorSolicitudes";
import { RecentEquipment } from "./components/RecentEquipment";

export function DashboardScreen() {
  const { colors } = useTheme();
  const s = useDashboard();

  return (
    <ScreenContainer
      refreshControl={
        <RefreshControl
          refreshing={s.refreshing}
          onRefresh={s.onRefresh}
          tintColor={colors.primary}
        />
      }
    >
      <DashboardGreeting
        usuario={s.usuario}
        isUsuario={s.isUsuario}
        isIngeniero={s.isIngeniero}
      />

      {s.isUsuario ? (
        <UsuarioDashboard
          total={s.usuarioFiltered.length}
          pending={s.pending}
          done={s.done}
          fromDate={s.fromDate}
          setFromDate={s.setFromDate}
          toDate={s.toDate}
          setToDate={s.setToDate}
          grain={s.grain}
          setGrain={s.setGrain}
          bars={s.usuarioBars}
        />
      ) : s.isIngeniero ? (
        <IngenieroDashboard
          assigned={s.assignedOrders.length}
          pending={s.pendingOrders.length}
          inProgress={s.inProgressOrders.length}
          resolved={s.resolvedOrders.length}
          queueOrders={s.queueOrders}
        />
      ) : (
        <>
          <KpiCards stats={s.stats} />

          {s.isCoordinador && (
            <CoordinatorSolicitudes
              total={s.coordFiltered.length}
              pending={s.coordPending}
              done={s.coordDone}
              bars={s.coordBars}
              fromDraft={s.fromDraft}
              setFromDraft={s.setFromDraft}
              toDraft={s.toDraft}
              setToDraft={s.setToDraft}
              grainDraft={s.grainDraft}
              setGrainDraft={s.setGrainDraft}
              onApply={() => {
                s.setCoordFrom(s.fromDraft);
                s.setCoordTo(s.toDraft);
                s.setCoordGrain(s.grainDraft);
              }}
            />
          )}

          <RecentEquipment recientes={s.recientes} />
        </>
      )}
    </ScreenContainer>
  );
}
