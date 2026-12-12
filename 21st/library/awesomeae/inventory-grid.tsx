import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ItemSlot } from "@/registry/critui/item-slot";
import type { Rarity } from "@/registry/critui/rarity-badge";

export type InventoryItem = {
  id: string;
  label: string;
  icon: ReactNode;
  rarity?: Rarity;
  quantity?: number;
  tooltip?: ReactNode;
};

export function InventoryGrid({
  items,
  slots = items.length,
  columns = 5,
  selected,
  onSelect,
  label = "Inventory",
  className,
  style,
  ...props
}: ComponentProps<"div"> & {
  items: InventoryItem[];
  /** Total slots; the ones past `items` render empty. */
  slots?: number;
  columns?: number;
  /** Id of the selected item. */
  selected?: string;
  onSelect?: (id: string) => void;
  /** Accessible name of the grid. */
  label?: string;
}) {
  const empty = Math.max(0, slots - items.length);
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("grid w-fit gap-2", className)}
      style={{ gridTemplateColumns: `repeat(${columns}, max-content)`, ...style }}
      {...props}
    >
      {items.map((item) => (
        <ItemSlot
          key={item.id}
          label={item.label}
          rarity={item.rarity}
          quantity={item.quantity}
          tooltip={item.tooltip}
          selected={selected === undefined ? undefined : selected === item.id}
          onClick={onSelect && (() => onSelect(item.id))}
        >
          {item.icon}
        </ItemSlot>
      ))}
      {Array.from({ length: empty }, (_, index) => (
        <ItemSlot key={`empty-${index}`} tabIndex={-1} />
      ))}
    </div>
  );
}
