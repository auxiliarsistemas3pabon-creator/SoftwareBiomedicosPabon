import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { ScheduledMaintenance } from "@/types/scheduling";
import type { WorkOrderDetail } from "@/types/workorder";
import { WorkOrderIntervention } from "./WorkOrderIntervention";

interface Props {
  viewing: ScheduledMaintenance | null;
  woDetail: WorkOrderDetail | null;
  showRequestingArea: boolean;
  isEngineer: boolean;
  onClose: () => void;
}

export function AgendamientoDetailModal({
  viewing,
  woDetail,
  showRequestingArea,
  isEngineer,
  onClose,
}: Props) {
  return (
    <Modal
      visible={!!viewing}
      onClose={onClose}
      title="Detalle de la solicitud"
      footer={
        <Button variant="secondary" onPress={onClose}>
          Cerrar
        </Button>
      }
    >
      {viewing && (
        <View className="gap-3">
          <View>
            <Text className="text-xs font-medium uppercase text-app-text-muted dark:text-app-dark-text-muted">
              Equipo
            </Text>
            <Text className="mt-0.5 text-sm text-app-text dark:text-app-dark-text">
              {`${viewing.equipment_name ?? "Equipo"}${
                viewing.equipment_asset_tag
                  ? ` (${viewing.equipment_asset_tag})`
                  : ""
              }`}
            </Text>
          </View>
          <View>
            <Text className="text-xs font-medium uppercase text-app-text-muted dark:text-app-dark-text-muted">
              Solicitante
            </Text>
            <Text className="mt-0.5 text-sm text-app-text dark:text-app-dark-text">
              {viewing.requested_by_detail?.full_name ||
                viewing.requested_by_detail?.username ||
                "—"}
            </Text>
          </View>
          {showRequestingArea && (
            <View>
              <Text className="text-xs font-medium uppercase text-app-text-muted dark:text-app-dark-text-muted">
                Área solicitante
              </Text>
              <Text className="mt-0.5 text-sm text-app-text dark:text-app-dark-text">
                {viewing.requesting_area ?? "—"}
              </Text>
            </View>
          )}
          <View>
            <Text className="text-xs font-medium uppercase text-app-text-muted dark:text-app-dark-text-muted">
              Descripción
            </Text>
            <Text className="mt-0.5 text-sm text-app-text dark:text-app-dark-text">
              {viewing.notes?.trim() ? viewing.notes : "Sin descripción"}
            </Text>
          </View>
          {viewing.work_order?.status === "FINISHED" && (
            <View>
              <Text className="text-xs font-medium uppercase text-app-text-muted dark:text-app-dark-text-muted">
                Fecha fin
              </Text>
              <Text className="mt-0.5 text-sm text-app-text dark:text-app-dark-text">
                {viewing.work_order.end_date
                  ? new Date(viewing.work_order.end_date).toLocaleString()
                  : "—"}
              </Text>
            </View>
          )}
          {isEngineer && woDetail && (
            <WorkOrderIntervention woDetail={woDetail} />
          )}
        </View>
      )}
    </Modal>
  );
}
