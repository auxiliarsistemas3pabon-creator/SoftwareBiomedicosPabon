import { Text, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import type { FailureSeverity } from "@/types/failure";
import type { WorkOrder, WorkOrderStatus } from "@/types/workorder";
import { SEVERITY_OPTS } from "../constants";

interface Props {
  completing: WorkOrder | null;
  isEngineer: boolean;
  completeFailSev: FailureSeverity;
  setCompleteFailSev: (v: FailureSeverity) => void;
  completeFailDesc: string;
  completeObs: string;
  setCompleteObs: (v: string) => void;
  completeStatus: WorkOrderStatus;
  setCompleteStatus: (v: WorkOrderStatus) => void;
  completeSaving: boolean;
  onClose: () => void;
  onSubmit: () => void;
}

export function CompleteMaintenanceModal({
  completing,
  isEngineer,
  completeFailSev,
  setCompleteFailSev,
  completeFailDesc,
  completeObs,
  setCompleteObs,
  completeStatus,
  setCompleteStatus,
  completeSaving,
  onClose,
  onSubmit,
}: Props) {
  return (
    <Modal
      visible={!!completing}
      onClose={onClose}
      title={
        completing ? `Realizar mantenimiento — ${completing.number}` : ""
      }
      footer={
        <>
          <Button variant="secondary" onPress={onClose}>
            Cancelar
          </Button>
          <Button onPress={onSubmit} loading={completeSaving}>
            {completeStatus === "FINISHED" ? "Enviar" : "Realizar mantenimiento"}
          </Button>
        </>
      }
    >
      {completing && (
        <View className="gap-3">
          <Text className="text-sm text-app-text dark:text-app-dark-text">
            {completing.equipment_asset_tag} · {completing.equipment_name}
          </Text>
          <Text className="text-sm font-medium text-app-text dark:text-app-dark-text">
            Reporte de falla
          </Text>
          <Select
            label="Severidad"
            value={completeFailSev}
            options={SEVERITY_OPTS}
            onChange={(v) => setCompleteFailSev(v)}
          />
          <Input
            label="Descripción de la falla"
            value={completeFailDesc}
            editable={false}
            multiline
            numberOfLines={3}
            className="h-24 py-2"
          />
          <Input
            label="Nota de resolución *"
            value={completeObs}
            onChangeText={setCompleteObs}
            multiline
            numberOfLines={3}
            className="h-24 py-2"
          />
          <Select
            label="Estado del mantenimiento"
            value={completeStatus}
            options={
              completing.status === "IN_PROGRESS" || !isEngineer
                ? [
                    { label: "Pendiente", value: "PENDING" },
                    { label: "En proceso", value: "IN_PROGRESS" },
                    { label: "Finalizar", value: "FINISHED" },
                  ]
                : [
                    { label: "Pendiente", value: "PENDING" },
                    { label: "En proceso", value: "IN_PROGRESS" },
                  ]
            }
            onChange={(v) => setCompleteStatus(v)}
          />
        </View>
      )}
    </Modal>
  );
}
