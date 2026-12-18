import { useState, useCallback } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "@/context/AuthContext";
import { equipmentService } from "@/services/equipment.service";
import { failuresService } from "@/services/failures.service";
import { schedulingService } from "@/services/scheduling.service";
import { workOrdersService } from "@/services/workorders.service";
import type { Equipment } from "@/types/equipment";
import type { ScheduledMaintenance } from "@/types/scheduling";
import type { WorkOrder } from "@/types/workorder";
import { grainKey, grainLabel, sixMonthsAgoIso, todayIso } from "../utils";

export function useDashboard() {
  const { usuario } = useAuth();
  const isUsuario = usuario?.role === "usuario";
  const isIngeniero = usuario?.role === "ingeniero";
  const isCoordinador = usuario?.role === "coordinador";
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    equipos: 0,
    operativos: 0,
    pendientes: 0,
    alertas: 0,
  });
  const [recientes, setRecientes] = useState<Equipment[]>([]);
  const [myRequests, setMyRequests] = useState<ScheduledMaintenance[]>([]);
  const [myOrders, setMyOrders] = useState<WorkOrder[]>([]);
  const [coordSchedules, setCoordSchedules] = useState<ScheduledMaintenance[]>(
    [],
  );
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [grain, setGrain] = useState<"day" | "month" | "year">("month");
  const [fromDraft, setFromDraft] = useState(sixMonthsAgoIso);
  const [toDraft, setToDraft] = useState(todayIso);
  const [grainDraft, setGrainDraft] = useState<"day" | "month" | "year">(
    "month",
  );
  const [coordFrom, setCoordFrom] = useState(sixMonthsAgoIso);
  const [coordTo, setCoordTo] = useState(todayIso);
  const [coordGrain, setCoordGrain] = useState<"day" | "month" | "year">(
    "month",
  );

  const load = useCallback(async () => {
    try {
      if (isUsuario) {
        const rows = await schedulingService.listAll().catch(() => []);
        setMyRequests(rows);
        return;
      }
      if (isIngeniero) {
        const rows = await workOrdersService.listAll().catch(() => []);
        setMyOrders(rows);
        return;
      }
      // listAll (no list): con más equipos/fallas/solicitudes que una página
      // (20), .list() los trunca en silencio y los contadores quedan mal —
      // aquí es justo donde más se nota, son las cifras que se muestran primero.
      // Cada métrica atrapa su propio error: el ingeniero ya no tiene acceso
      // a "scheduling" (403), y eso no debe apagar también equipos/fallas.
      const [equipos, fallasAbiertas, agendaPendiente, todasSolicitudes] =
        await Promise.all([
        equipmentService.listAll({ ordering: "-created_at" }).catch(() => []),
        failuresService.listAll({ resolved: false }).catch(() => []),
        schedulingService.listAll({ is_completed: false }).catch(() => []),
        isCoordinador
          ? schedulingService.listAll().catch(() => [])
          : Promise.resolve([]),
      ]);
      const operativos = equipos.filter((e) => e.status === "ACTIVE").length;
      setStats({
        equipos: equipos.length,
        operativos,
        pendientes: agendaPendiente.length,
        alertas: fallasAbiertas.length,
      });
      setRecientes(equipos.slice(0, 5));
      setCoordSchedules(todasSolicitudes);
    } catch {
      // Silencioso: el dashboard nunca debe romper si una métrica falla.
    }
  }, [isUsuario, isIngeniero, isCoordinador]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const usuarioFiltered = myRequests.filter((r) => {
    const d = r.requested_date.slice(0, 10);
    if (fromDate && d < fromDate) return false;
    if (toDate && d > toDate) return false;
    return true;
  });
  const pending = usuarioFiltered.filter((r) => !r.is_completed).length;
  const done = usuarioFiltered.filter((r) => r.is_completed).length;
  const usuarioBars = (() => {
    const buckets = new Map<string, number>();
    for (const r of usuarioFiltered) {
      const key = grainKey(r.requested_date, grain);
      buckets.set(key, (buckets.get(key) ?? 0) + 1);
    }
    return Array.from(buckets.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({
        date,
        count,
        label: grainLabel(date, grain),
      }));
  })();
  const coordFiltered = coordSchedules.filter((r) => {
    const d = r.requested_date.slice(0, 10);
    if (coordFrom && d < coordFrom) return false;
    if (coordTo && d > coordTo) return false;
    return true;
  });
  const coordPending = coordFiltered.filter((r) => !r.is_completed).length;
  const coordDone = coordFiltered.filter((r) => r.is_completed).length;
  const coordBars = (() => {
    const buckets = new Map<string, number>();
    for (const r of coordFiltered) {
      const key = grainKey(r.requested_date, coordGrain);
      buckets.set(key, (buckets.get(key) ?? 0) + 1);
    }
    return Array.from(buckets.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, count]) => ({
        date,
        count,
        label: grainLabel(date, coordGrain),
      }));
  })();
  const assignedOrders = myOrders.filter((o) => o.status !== "CANCELLED");
  const pendingOrders = myOrders.filter((o) => o.status === "PENDING");
  const inProgressOrders = myOrders.filter((o) => o.status === "IN_PROGRESS");
  const resolvedOrders = myOrders.filter((o) => o.status === "FINISHED");
  const queueOrders = [...pendingOrders, ...inProgressOrders];

  return {
    usuario,
    isUsuario,
    isIngeniero,
    isCoordinador,
    refreshing,
    onRefresh,
    stats,
    recientes,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    grain,
    setGrain,
    fromDraft,
    setFromDraft,
    toDraft,
    setToDraft,
    grainDraft,
    setGrainDraft,
    setCoordFrom,
    setCoordTo,
    setCoordGrain,
    usuarioFiltered,
    pending,
    done,
    usuarioBars,
    coordFiltered,
    coordPending,
    coordDone,
    coordBars,
    assignedOrders,
    pendingOrders,
    inProgressOrders,
    resolvedOrders,
    queueOrders,
  };
}
