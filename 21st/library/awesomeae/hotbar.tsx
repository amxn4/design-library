import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { ItemSlot } from "@/registry/critui/item-slot";
import type { Rarity } from "@/registry/critui/rarity-badge";

export type HotbarSlot = {
  id: string;
  /** Key that triggers the slot, shown in its corner. */
  key: string;
  /** Item name. A slot without a label is empty. */
  label?: string;
  icon?: ReactNode;
  quantity?: number;
  rarity?: Rarity;
};

export function Hotbar({
  slots,
  active,
  onSelect,
  label = "Hotbar",
  className,
  ...props
}: Omit<ComponentProps<"div">, "children" | "onSelect"> & {
  slots: HotbarSlot[];
  /** Id of the selected slot. */
  active?: string;
  onSelect?: (id: string) => void;
  /** Accessible name of the group. */
  label?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap gap-1.5", className)} {...props}>
      {slots.map((slot) => (
        <ItemSlot
          key={slot.id}
          label={slot.label}
          rarity={slot.label ? slot.rarity : undefined}
          quantity={slot.quantity}
          selected={slot.id === active}
          aria-keyshortcuts={slot.key}
          tabIndex={onSelect ? undefined : -1}
          onClick={onSelect && (() => onSelect(slot.id))}
          className={cn(!slot.label && "border-dashed bg-transparent")}
        >
          <span
            aria-hidden
            className="absolute top-0.5 left-1 font-[family-name:var(--crit-font,var(--font-mono))] [font-style:var(--crit-italic,normal)] text-[0.6875rem] leading-none font-semibold text-muted-foreground uppercase"
          >
            {slot.key}
          </span>
          {slot.label && slot.icon}
        </ItemSlot>
      ))}
    </div>
  );
}
