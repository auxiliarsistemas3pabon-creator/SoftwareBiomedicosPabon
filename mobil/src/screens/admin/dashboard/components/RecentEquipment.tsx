import { Text, View } from "react-native";
import { Activity } from "lucide-react-native";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { useTheme } from "@/context/ThemeContext";
import type { Equipment } from "@/types/equipment";
import { labelStatus } from "../utils";

export function RecentEquipment({ recientes }: { recientes: Equipment[] }) {
  const { colors } = useTheme();
  return (
    <Card>
      <View className="mb-3 flex-row items-center justify-between">
        <View>
          <Text className="text-base font-semibold text-app-text dark:text-app-dark-text">
            Equipos recientes
          </Text>
          <Text className="text-xs text-app-text-muted dark:text-app-dark-text-muted">
            Últimos creados
          </Text>
        </View>
        <Activity size={16} color={colors.textMuted} />
      </View>
      {recientes.length === 0 ? (
        <Text className="text-sm text-app-text-muted dark:text-app-dark-text-muted">
          Aún no hay equipos registrados.
        </Text>
      ) : (
        <View className="gap-3">
          {recientes.map((eq, idx) => (
            <View
              key={eq.id}
              className={
                idx === recientes.length - 1
                  ? "flex-row items-center justify-between"
                  : "flex-row items-center justify-between border-b border-app-border dark:border-app-dark-border pb-2"
              }
            >
              <View className="flex-1 pr-2">
                <Text
                  className="text-sm font-medium text-app-text dark:text-app-dark-text"
                  numberOfLines={1}
                >
                  {eq.name}
                </Text>
                <Text
                  className="text-xs text-app-text-muted dark:text-app-dark-text-muted"
                  numberOfLines={1}
                >
                  {eq.asset_tag} · {eq.branch_name ?? "Sin sede"}
                </Text>
              </View>
              <Badge
                tone={
                  eq.status === "ACTIVE"
                    ? "success"
                    : eq.status === "IN_MAINTENANCE"
                      ? "warning"
                      : eq.status === "IN_REPAIR"
                        ? "danger"
                        : "neutral"
                }
              >
                {labelStatus(eq.status)}
              </Badge>
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}
