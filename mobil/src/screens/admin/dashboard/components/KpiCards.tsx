import { Text, View } from "react-native";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Wrench,
} from "lucide-react-native";
import { Card } from "@/components/ui/Card";

interface Props {
  stats: {
    equipos: number;
    operativos: number;
    pendientes: number;
    alertas: number;
  };
}

export function KpiCards({ stats }: Props) {
  const cards = [
    {
      label: "Equipos registrados",
      value: stats.equipos,
      icon: <ClipboardList size={20} color="#2563eb" />,
      bg: "bg-blue-50 dark:bg-blue-950/40",
    },
    {
      label: "Operativos",
      value: stats.operativos,
      icon: <CheckCircle2 size={20} color="#059669" />,
      bg: "bg-emerald-50 dark:bg-emerald-950/40",
    },
    {
      label: "Pendientes",
      value: stats.pendientes,
      icon: <Wrench size={20} color="#d97706" />,
      bg: "bg-amber-50 dark:bg-amber-950/40",
    },
    {
      label: "En alerta",
      value: stats.alertas,
      icon: <AlertTriangle size={20} color="#dc2626" />,
      bg: "bg-red-50 dark:bg-red-950/40",
    },
  ];

  return (
    <View className="flex-row flex-wrap gap-3">
      {cards.map((c) => (
        <Card key={c.label} className="min-w-[47%] flex-1">
          <View className="flex-row items-start justify-between">
            <View className="flex-1">
              <Text className="text-xs text-app-text-muted dark:text-app-dark-text-muted">
                {c.label}
              </Text>
              <Text className="mt-1 text-2xl font-bold text-app-text dark:text-app-dark-text">
                {c.value}
              </Text>
            </View>
            <View className={`rounded-lg p-2 ${c.bg}`}>{c.icon}</View>
          </View>
        </Card>
      ))}
    </View>
  );
}
