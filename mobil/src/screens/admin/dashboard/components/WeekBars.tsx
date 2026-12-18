import { Text, View } from "react-native";
import { weekdayLabel, type BarRow } from "../utils";

export function WeekBars({ rows }: { rows: BarRow[] }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  if (rows.length === 0) {
    return (
      <Text className="py-6 text-sm text-app-text-muted dark:text-app-dark-text-muted">
        No hay solicitudes para graficar en este rango.
      </Text>
    );
  }
  return (
    <View className="h-36 flex-row items-end justify-between gap-1">
      {rows.map((row) => (
        <View key={row.date} className="flex-1 items-center">
          <View
            className="w-full rounded-t bg-sky-500"
            style={{ height: Math.max(4, (row.count / max) * 96) }}
          />
          <Text
            className="mt-1 text-[10px] text-app-text-muted dark:text-app-dark-text-muted"
            numberOfLines={1}
          >
            {row.label ?? weekdayLabel(row.date)}
          </Text>
        </View>
      ))}
    </View>
  );
}
