import { Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";

export function WeekDonut({ pending, done }: { pending: number; done: number }) {
  const total = pending + done;
  const size = 140;
  const r = 42;
  const c = 2 * Math.PI * r;
  const pendingLen = total === 0 ? 0 : (pending / total) * c;
  return (
    <View className="items-center gap-3">
      {total === 0 ? (
        <Text className="py-6 text-sm text-app-text-muted dark:text-app-dark-text-muted">
          No hay solicitudes en el rango seleccionado.
        </Text>
      ) : (
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke="#10b981"
            strokeWidth={16}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke="#f59e0b"
            strokeWidth={16}
            fill="none"
            strokeDasharray={`${pendingLen} ${c}`}
            strokeLinecap="butt"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
      )}
      <View className="flex-row gap-4">
        <Text className="text-xs text-app-text-muted dark:text-app-dark-text-muted">
          Pendientes: {pending}
        </Text>
        <Text className="text-xs text-app-text-muted dark:text-app-dark-text-muted">
          Cumplidas: {done}
        </Text>
      </View>
    </View>
  );
}
