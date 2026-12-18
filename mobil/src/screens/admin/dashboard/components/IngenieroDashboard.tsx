import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { WorkOrder } from "@/types/workorder";

interface Props {
  assigned: number;
  pending: number;
  inProgress: number;
  resolved: number;
  queueOrders: WorkOrder[];
}

export function IngenieroDashboard({
  assigned,
  pending,
  inProgress,
  resolved,
  queueOrders,
}: Props) {
  return (
    <>
      <View className="flex-row flex-wrap gap-3">
        <Card className="min-w-[47%] flex-1">
          <Text className="text-xs text-app-text-muted dark:text-app-dark-text-muted">
            Tareas asignadas
          </Text>
          <Text className="mt-1 text-2xl font-bold text-app-text dark:text-app-dark-text">
            {assigned}
          </Text>
        </Card>
        <Card className="min-w-[47%] flex-1">
          <Text className="text-xs text-app-text-muted dark:text-app-dark-text-muted">
            Tareas pendientes
          </Text>
          <Text className="mt-1 text-2xl font-bold text-app-text dark:text-app-dark-text">
            {pending}
          </Text>
        </Card>
        <Card className="min-w-[47%] flex-1">
          <Text className="text-xs text-app-text-muted dark:text-app-dark-text-muted">
            En proceso
          </Text>
          <Text className="mt-1 text-2xl font-bold text-app-text dark:text-app-dark-text">
            {inProgress}
          </Text>
        </Card>
        <Card className="min-w-[47%] flex-1">
          <Text className="text-xs text-app-text-muted dark:text-app-dark-text-muted">
            Tareas resueltas
          </Text>
          <Text className="mt-1 text-2xl font-bold text-app-text dark:text-app-dark-text">
            {resolved}
          </Text>
        </Card>
      </View>

      <Card>
        <Text className="text-base font-semibold text-app-text dark:text-app-dark-text">
          Cola de trabajo
        </Text>
        <Text className="mb-3 text-xs text-app-text-muted dark:text-app-dark-text-muted">
          Pendientes por resolver
        </Text>
        {queueOrders.length === 0 ? (
          <Text className="text-sm text-app-text-muted dark:text-app-dark-text-muted">
            No hay tareas pendientes.
          </Text>
        ) : (
          <View className="gap-3">
            {queueOrders.slice(0, 8).map((wo, idx) => (
              <View
                key={wo.id}
                className={
                  idx === Math.min(queueOrders.length, 8) - 1
                    ? "flex-row items-center justify-between"
                    : "flex-row items-center justify-between border-b border-app-border dark:border-app-dark-border pb-2"
                }
              >
                <View className="flex-1 pr-2">
                  <Text
                    className="text-sm font-medium text-app-text dark:text-app-dark-text"
                    numberOfLines={1}
                  >
                    {wo.equipment_name ?? wo.number}
                  </Text>
                  <Text
                    className="text-xs text-app-text-muted dark:text-app-dark-text-muted"
                    numberOfLines={1}
                  >
                    {wo.number} · {wo.equipment_asset_tag ?? ""}
                  </Text>
                </View>
                <Badge tone={wo.status === "IN_PROGRESS" ? "info" : "warning"}>
                  {wo.status_display ?? wo.status}
                </Badge>
              </View>
            ))}
          </View>
        )}
      </Card>
    </>
  );
}
