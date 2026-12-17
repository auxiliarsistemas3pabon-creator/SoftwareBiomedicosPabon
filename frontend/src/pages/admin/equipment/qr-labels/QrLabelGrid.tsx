import { Fragment } from "react";
import { QrLabelCard } from "@/pages/admin/equipment/qr-labels/QrLabelCard";
import type { Equipment } from "@/types/equipment/equipment";

interface Props {
  items: Equipment[];
  selected: Set<number>;
  onToggle: (id: number) => void;
  gridCols: string;
  groupBySede: boolean;
  sedeCounts: Map<number, number>;
}

export function QrLabelGrid({
  items,
  selected,
  onToggle,
  gridCols,
  groupBySede,
  sedeCounts,
}: Props) {
  return (
    <div className={`grid grid-cols-1 gap-3 p-4 ${gridCols}`}>
      {items.map((eq, idx) => {
        const startsSede =
          groupBySede && (idx === 0 || items[idx - 1].branch !== eq.branch);
        return (
          <Fragment key={eq.id}>
            {startsSede && (
              <h2 className="col-span-full flex items-baseline gap-2 border-b border-app pb-1 pt-2 text-sm font-semibold text-app">
                {eq.branch_name ?? `Sede #${eq.branch}`}{" "}
                <span className="text-xs font-normal text-app-muted">
                  {sedeCounts.get(eq.branch)}{" "}
                  {sedeCounts.get(eq.branch) === 1 ? "etiqueta" : "etiquetas"}
                </span>
              </h2>
            )}
            <QrLabelCard
              equipment={eq}
              selected={selected.has(eq.id)}
              onToggle={onToggle}
            />
          </Fragment>
        );
      })}
    </div>
  );
}
