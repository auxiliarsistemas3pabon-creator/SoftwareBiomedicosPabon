import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { GRAIN_OPTS, type BarRow, type Grain } from "../utils";
import { WeekBars } from "./WeekBars";
import { WeekDonut } from "./WeekDonut";

interface Props {
  total: number;
  pending: number;
  done: number;
  fromDate: string;
  setFromDate: (v: string) => void;
  toDate: string;
  setToDate: (v: string) => void;
  grain: Grain;
  setGrain: (v: Grain) => void;
  bars: BarRow[];
}

export function UsuarioDashboard({
  total,
  pending,
  done,
  fromDate,
  setFromDate,
  toDate,
  setToDate,
  grain,
  setGrain,
  bars,
}: Props) {
  return (
    <>
      <View className="flex-row flex-wrap gap-3">
        <Card className="min-w-[47%] flex-1">
          <Text className="text-xs text-app-text-muted dark:text-app-dark-text-muted">
            Solicitudes
          </Text>
          <Text className="mt-1 text-2xl font-bold text-app-text dark:text-app-dark-text">
            {total}
          </Text>
        </Card>
        <Card className="min-w-[47%] flex-1">
          <Text className="text-xs text-app-text-muted dark:text-app-dark-text-muted">
            Estado
          </Text>
          <Text className="mt-1 text-2xl font-bold text-app-text dark:text-app-dark-text">
            {pending} pendientes
          </Text>
          <Text className="text-xs text-app-text-muted dark:text-app-dark-text-muted">
            {done} cumplidas
          </Text>
        </Card>
      </View>

      <Card>
        <Input
          label="Desde"
          value={fromDate}
          onChangeText={setFromDate}
          placeholder="AAAA-MM-DD"
        />
        <Input
          label="Hasta"
          value={toDate}
          onChangeText={setToDate}
          placeholder="AAAA-MM-DD"
          containerClassName="mt-2"
        />
        <View className="mt-2">
          <Select
            label="Fechas"
            value={grain}
            onChange={setGrain}
            options={GRAIN_OPTS}
          />
        </View>
      </Card>

      <Card>
        <Text className="text-base font-semibold text-app-text dark:text-app-dark-text">
          Estado de solicitudes
        </Text>
        <Text className="mb-3 text-xs text-app-text-muted dark:text-app-dark-text-muted">
          Pendientes vs cumplidas
        </Text>
        <WeekDonut pending={pending} done={done} />
      </Card>

      <Card>
        <Text className="text-base font-semibold text-app-text dark:text-app-dark-text">
          Fecha de solicitud
        </Text>
        <Text className="mb-3 text-xs text-app-text-muted dark:text-app-dark-text-muted">
          {grain === "year"
            ? "Barras por año"
            : grain === "month"
              ? "Barras por mes"
              : "Barras por día"}
        </Text>
        <WeekBars rows={bars} />
      </Card>
    </>
  );
}
