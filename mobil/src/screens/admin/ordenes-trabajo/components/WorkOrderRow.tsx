import { Badge } from "@/components/ui/Badge";
import { ListItem } from "@/components/ui/ListItem";
import type { WorkOrder } from "@/types/workorder";
import { statusTone } from "../constants";

interface Props {
  item: WorkOrder;
  onPress: (item: WorkOrder) => void;
}

export function WorkOrderRow({ item, onPress }: Props) {
  return (
    <ListItem
      title={`${item.number} · ${item.service_type_display ?? item.service_type}`}
      subtitle={`${item.equipment_asset_tag ?? ""} ${item.equipment_name ?? ""}`.trim()}
      meta={`${new Date(item.start_date).toLocaleDateString()} · ${
        item.technician_name ?? "Sin asignar"
      }${
        item.status === "FINISHED"
          ? ` · Fin ${
              item.end_date ? new Date(item.end_date).toLocaleString() : "—"
            }`
          : ""
      }`}
      trailing={
        <Badge tone={statusTone(item.status)}>
          {item.status_display ?? item.status}
        </Badge>
      }
      onPress={() => onPress(item)}
    />
  );
}
