import { Text, View } from "react-native";
import type { WorkOrderDetail } from "@/types/workorder";

export function WorkOrderIntervention({ woDetail }: { woDetail: WorkOrderDetail }) {
  return (
    <View className="gap-3 border-t border-app pt-3">
      <Text className="text-xs font-medium uppercase text-app-text-muted dark:text-app-dark-text-muted">
        Intervención · Orden {woDetail.number}
      </Text>
      <View>
        <Text className="text-sm font-semibold text-app-text dark:text-app-dark-text">
          Repuestos
        </Text>
        {(woDetail.spare_parts ?? []).length === 0 ? (
          <Text className="mt-0.5 text-xs text-app-text-muted dark:text-app-dark-text-muted">
            Sin registros.
          </Text>
        ) : (
          (woDetail.spare_parts ?? []).map((r) => (
            <Text
              key={r.id}
              className="mt-0.5 text-sm text-app-text dark:text-app-dark-text"
            >
              {r.name} · {r.reference} · x{r.quantity} · ${r.total_cost}
            </Text>
          ))
        )}
      </View>
      <View>
        <Text className="text-sm font-semibold text-app-text dark:text-app-dark-text">
          Mediciones
        </Text>
        {(woDetail.measurements ?? []).length === 0 ? (
          <Text className="mt-0.5 text-xs text-app-text-muted dark:text-app-dark-text-muted">
            Sin registros.
          </Text>
        ) : (
          (woDetail.measurements ?? []).map((r) => (
            <Text
              key={r.id}
              className="mt-0.5 text-sm text-app-text dark:text-app-dark-text"
            >
              {r.parameter}: {r.measured_value} {r.unit} (esp.{" "}
              {r.expected_value}) {r.passed ? "OK" : "No"}
            </Text>
          ))
        )}
      </View>
      <View>
        <Text className="text-sm font-semibold text-app-text dark:text-app-dark-text">
          Evidencias
        </Text>
        {(woDetail.evidences ?? []).length === 0 ? (
          <Text className="mt-0.5 text-xs text-app-text-muted dark:text-app-dark-text-muted">
            Sin registros.
          </Text>
        ) : (
          (woDetail.evidences ?? []).map((r) => (
            <Text
              key={r.id}
              className="mt-0.5 text-sm text-app-text dark:text-app-dark-text"
            >
              {r.evidence_type}: {r.description}
            </Text>
          ))
        )}
      </View>
      <View>
        <Text className="text-sm font-semibold text-app-text dark:text-app-dark-text">
          Firmas
        </Text>
        {(woDetail.signatures ?? []).length === 0 ? (
          <Text className="mt-0.5 text-xs text-app-text-muted dark:text-app-dark-text-muted">
            Sin registros.
          </Text>
        ) : (
          (woDetail.signatures ?? []).map((r) => (
            <Text
              key={r.id}
              className="mt-0.5 text-sm text-app-text dark:text-app-dark-text"
            >
              {r.signed_by}
              {r.signed_at
                ? ` · ${new Date(r.signed_at).toLocaleString()}`
                : ""}
            </Text>
          ))
        )}
      </View>
      <View>
        <Text className="text-sm font-semibold text-app-text dark:text-app-dark-text">
          Costos
        </Text>
        {woDetail.cost ? (
          <Text className="mt-0.5 text-sm text-app-text dark:text-app-dark-text">
            Mano de obra ${woDetail.cost.labor_cost} · Repuestos $
            {woDetail.cost.spare_parts_cost} · Transporte $
            {woDetail.cost.transport_cost} · Otros $
            {woDetail.cost.other_cost} · Total $
            {woDetail.cost.total ?? "—"}
          </Text>
        ) : (
          <Text className="mt-0.5 text-xs text-app-text-muted dark:text-app-dark-text-muted">
            Sin costos registrados.
          </Text>
        )}
      </View>
    </View>
  );
}
