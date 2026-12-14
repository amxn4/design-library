"use client";

import * as React from "react";

/**
 * Ported from MillaiStudio/millai-ui `src/lib/components/control/MButton.vue`.
 * Flattened here (tiny leaf primitive, no sub-dependencies) rather than
 * published separately.
 */
type MButtonVariant = "primary" | "plain" | "secondary" | "ghost";

interface MButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: MButtonVariant;
  compact?: boolean;
}

const MButton = React.forwardRef<HTMLButtonElement, MButtonProps>(
  (
    {
      variant = "primary",
      compact = false,
      type = "button",
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const classes = [
      "m-button",
      `m-button--${variant}`,
      compact ? "m-button--compact" : "",
      className,
    ]
      .filter(Boolean)
      .join(" ");
    return (
      <button ref={ref} type={type} className={classes} {...rest}>
        {children}
      </button>
    );
  },
);
MButton.displayName = "MButton";

/**
 * Ported from MillaiStudio/millai-ui `src/lib/components/navigation/context.ts`
 * (Vue provide/inject key) -> a plain React context. A side panel item can be
 * used standalone via the `active`/`onSelect` props, or inside a navigation
 * provider that shares the currently selected id.
 */
export interface NavigationContextValue {
  selected: string;
  select: (id: string) => void;
}

export const NavigationContext = React.createContext<
  NavigationContextValue | undefined
>(undefined);

export interface MSidePanelItemProps {
  /** Identifier of the item. */
  id: string;
  /** Label displayed next to the (optional) icon. */
  label: string;
  /** Explicitly controls the selected state; omit to use NavigationContext. */
  active?: boolean;
  /** Optional leading icon. Can be a node, or a render-prop receiving { active }. */
  icon?: React.ReactNode | ((args: { active: boolean }) => React.ReactNode);
  /** Fired when the item is clicked, mirroring the original `select` emit. */
  onSelect?: (id: string) => void;
}

/**
 * Ported from MillaiStudio/millai-ui `src/lib/components/navigation/MSidePanelItem.vue` (MIT).
 * A selectable row for a collapsible side panel.
 */
const MSidePanelItem: React.FC<MSidePanelItemProps> = ({
  id,
  label,
  active,
  icon,
  onSelect,
}) => {
  const context = React.useContext(NavigationContext);

  const selected =
    active !== undefined ? active : context ? context.selected === id : false;

  const handleSelect = (): void => {
    context?.select(id);
    onSelect?.(id);
  };

  return (
    <MButton
      variant="plain"
      className={[
        "m-side-panel-item",
        selected ? "m-side-panel-item--selected" : "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-current={selected ? "page" : undefined}
      onClick={handleSelect}
    >
      {icon ? (
        <span className="m-side-panel-item__icon">
          {typeof icon === "function" ? icon({ active: selected }) : icon}
        </span>
      ) : null}
      <span className="m-side-panel-item__label">{label}</span>
    </MButton>
  );
};

export default MSidePanelItem;
