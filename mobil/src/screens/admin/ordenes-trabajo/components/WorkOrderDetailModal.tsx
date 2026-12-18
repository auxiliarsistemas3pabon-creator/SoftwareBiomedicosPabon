import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import type { WorkOrderDetail, WorkOrderStatus } from "@/types/workorder";
import { STATUS_OPTS } from "../constants";

interface Props {
  detail: WorkOrderDetail | null;
  detailLoading: boolean;
  statusSaving: boolean;
  canEdit: boolean;
  isEngineer: boolean;
  onChangeStatus: (status: WorkOrderStatus) => void;
  onClose: () => void;
}

export function WorkOrderDetailModal({
  detail,
  detailLoading,
  statusSaving,
  canEdit,
  isEngineer,
  onChangeStatus,
  onClose,
}: Props) {
  return (
    <Modal
      visible={!!detail}
      onClose={onClose}
      title={detail ? `Orden ${detail.number}` : ""}
      footer={
        <Button variant="secondary" onPress={onClose}>
          Cerrar
        </Button>
      }
    >
      {detail && (
        <View className="gap-3">
          <Text className="text-sm text-app-text dark:text-app-dark-text">
            Número: {detail.number}
          </Text>
          <Text className="text-sm text-app-text dark:text-app-dark-text">
            Equipo: {detail.equipment_asset_tag} · {detail.equipment_name}
          </Text>
          <Text className="text-sm text-app-text dark:text-app-dark-text">
            Tipo: {detail.service_type_display ?? detail.service_type}
          </Text>
          <Text className="text-sm text-app-text dark:text-app-dark-text">
            Estado: {detail.status_display ?? detail.status}
          </Text>
          <Text className="text-sm text-app-text dark:text-app-dark-text">
            Inicio: {new Date(detail.start_date).toLocaleString()}
          </Text>
          {(detail.status === "FINISHED" || detail.end_date) && (
            <Text className="text-sm text-app-text dark:text-app-dark-text">
              Fecha fin:{" "}
              {detail.end_date
                ? new Date(detail.end_date).toLocaleString()
                : "—"}
            </Text>
          )}
          <Text className="text-sm text-app-text dark:text-app-dark-text">
            Asignado: {detail.technician_name ?? "Sin asignar"}
          </Text>
          <Text className="text-sm text-app-text-muted dark:text-app-dark-text-muted">
            Descripción: {detail.description}
          </Text>
          {canEdit && detail.status !== "FINISHED" && (
            <Select
              label="Estado"
              value={detail.status}
              options={STATUS_OPTS}
              onChange={(v) => onChangeStatus(v)}
            />
          )}
          {isEngineer &&
            (detail.status === "PENDING" ||
              detail.status === "IN_PROGRESS") && (
              <Button
                onPress={() => onChangeStatus("FINISHED")}
                loading={statusSaving}
              >
                Realizar mantenimiento
              </Button>
            )}
          {statusSaving && (
            <Text className="text-xs text-app-text-muted dark:text-app-dark-text-muted">
              Guardando...
            </Text>
          )}
          {detailLoading ? (
            <Text className="text-sm text-app-text-muted dark:text-app-dark-text-muted">
              Cargando elementos...
            </Text>
          ) : (
            <View className="gap-1">
              <Text className="text-sm text-app-text dark:text-app-dark-text">
                Repuestos: {detail.spare_parts?.length ?? 0}
              </Text>
              <Text className="text-sm text-app-text dark:text-app-dark-text">
                Mediciones: {detail.measurements?.length ?? 0}
              </Text>
              <Text className="text-sm text-app-text dark:text-app-dark-text">
                Evidencias: {detail.evidences?.length ?? 0}
              </Text>
              <Text className="text-sm text-app-text dark:text-app-dark-text">
                Firmas: {detail.signatures?.length ?? 0}
              </Text>
              <Text className="text-xs text-app-text-muted dark:text-app-dark-text-muted">
                El detalle completo (repuestos, mediciones, evidencias,
                firmas, costos) se gestiona desde el panel web.
              </Text>
            </View>
          )}
        </View>
      )}
    </Modal>
  );
}
