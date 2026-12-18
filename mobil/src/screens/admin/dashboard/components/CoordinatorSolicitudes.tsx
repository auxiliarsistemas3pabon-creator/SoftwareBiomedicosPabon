import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { GRAIN_OPTS, type BarRow, type Grain } from "../utils";
import { WeekBars } from "./WeekBars";
import { WeekDonut } from "./WeekDonut";

interface Props {
  total: number;
  pending: number;
  done: number;
  bars: BarRow[];
  fromDraft: string;
  setFromDraft: (v: string) => void;
  toDraft: string;
  setToDraft: (v: string) => void;
  grainDraft: Grain;
  setGrainDraft: (v: Grain) => void;
  onApply: () => void;
}

export function CoordinatorSolicitudes({
  total,
  pending,
  done,
  bars,
  fromDraft,
  setFromDraft,
  toDraft,
  setToDraft,
  grainDraft,
  setGrainDraft,
  onApply,
}: Props) {
  return (
    <>
      <Card>
        <Text className="text-base font-semibold text-app-text dark:text-app-dark-text">
          Solicitudes
        </Text>
        <Text className="mb-3 text-xs text-app-text-muted dark:text-app-dark-text-muted">
          {total} solicitudes en el rango
        </Text>
        <Input
          label="Desde"
          value={fromDraft}
          onChangeText={setFromDraft}
          placeholder="AAAA-MM-DD"
        />
        <Input
          label="Hasta"
          value={toDraft}
          onChangeText={setToDraft}
          placeholder="AAAA-MM-DD"
          containerClassName="mt-2"
        />
        <View className="mt-2">
          <Select
            label="Fechas"
            value={grainDraft}
            onChange={setGrainDraft}
            options={GRAIN_OPTS}
          />
        </View>
        <View className="mt-3">
          <Button variant="secondary" onPress={onApply}>
            Aplicar filtros
          </Button>
        </View>
      </Card>
      <Card>
        <Text className="text-base font-semibold text-app-text dark:text-app-dark-text">
          Estado de solicitudes
        </Text>
        <WeekDonut pending={pending} done={done} />
      </Card>
      <Card>
        <Text className="text-base font-semibold text-app-text dark:text-app-dark-text">
          Fecha de solicitud
        </Text>
        <WeekBars rows={bars} />
      </Card>
    </>
  );
}
