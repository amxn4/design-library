"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/utils";
import { focusAfterRemoval } from "../../lib/focus";
import { IconAction } from "./icon-action";

/** A value inside a field (a tag, a chosen option) with its remove button. */
export function FieldChip({
  children,
  onRemove,
  removeLabel,
  active,
  disabled,
  invalid,
  className,
  textClassName,
  removeClassName,
  flip,
  fit,
}: {
  children: ReactNode;
  onRemove?: () => void;
  removeLabel: string;
  active?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  className?: string;
  textClassName?: string;
  removeClassName?: string;
  /** A stable key: the chip grows in, slides and leaves a ghost inside a container that runs useFlip. */
  flip?: string;
  /** One of a row's items that useFit counts (the row folds what does not fit into "+N"). */
  fit?: boolean;
}) {
  return (
    <span
      data-slot="field-chip"
      data-flip={flip}
      data-fit-item={fit ? "" : undefined}
      data-active={active ? "" : undefined}
      className={cn(
        "inline-flex h-6 max-w-full items-center gap-1 rounded-chip bg-hover-2 ps-2 text-xs text-ink",
        !onRemove && "pe-2",
        active && "shadow-[inset_0_0_0_1px_var(--pui-accent)]",
        // organism-allow: tone-map-copy -- the field's invalid state, not a tone table
        invalid && "bg-red-tint text-red",
        className,
      )}
    >
      <span data-slot="field-chip-text" className={cn("truncate", textClassName)}>
        {children}
      </span>
      {onRemove && (
        <IconAction
          data-slot="field-chip-remove"
          size="xs"
          tabIndex={-1}
          disabled={disabled}
          aria-label={removeLabel}
          onClick={(e) => {
            e.stopPropagation();
            const chip = e.currentTarget.closest("[data-slot=field-chip]");
            focusAfterRemoval(chip, { scope: chip?.closest("[data-slot=field-control]") });
            onRemove();
          }}
          className={removeClassName}
        >
          <X className="size-3" />
        </IconAction>
      )}
    </span>
  );
}
