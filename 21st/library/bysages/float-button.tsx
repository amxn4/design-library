import {
  injectComponentStyle,
  resolveComponentMessages,
  type ComponentMessages,
  type ComponentMessagesOverride,
} from "@bysages/core";
import type {
  ButtonHTMLAttributes,
  HTMLAttributes,
  ReactElement,
  ReactNode,
} from "react";
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useMemo,
  useState,
} from "react";

/* ------------------------------------------------------------------ */
/* Adjacent local modules from the Elements monorepo, inlined verbatim */
/* so this component stands alone:                                    */
/*   packages/react/src/components/config-provider/index.tsx (useConfig) */
/*   packages/react/src/internal/messages.ts (useComponentMessages)    */
/*   packages/react/src/components/button/index.tsx (Button)           */
/* ------------------------------------------------------------------ */

interface ConfigContext {
  locale?: string;
  messages?: ComponentMessagesOverride;
}

const ConfigContextImpl = createContext<ConfigContext>({});

/** The nearest provider's snapshot, or an empty one when no provider
 * wraps the caller. */
function useConfig(): ConfigContext {
  return useContext(ConfigContextImpl);
}

/** Complete wrapper-owned copy for the nearest ConfigProvider, resolved
 * from its locale and partial message overrides. */
function useComponentMessages(): ComponentMessages {
  const config = useConfig();

  return useMemo(
    () => resolveComponentMessages(config.locale ?? "en", config.messages),
    [config.locale, config.messages],
  );
}

/** The control recipe as a standalone button: the variant chooses how it
 * rests, the tone chooses the pigment. Ink is the solemn default; any
 * action can carry the primary weight. */
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "solid" | "outline" | "ghost" | "subtle";
  tone?: "ink" | "info" | "success" | "warning" | "danger";
  size?: "sm" | "md" | "lg";
  /** Icon-only: the silhouette squares to the control height. */
  square?: boolean;
  /** Render the child element as the button — the recipe rides on it
   * (a router Link, say) instead of wrapping it in a nested <button>. */
  asChild?: boolean;
  disabled?: boolean;
  children?: ReactNode;
}

function Button({
  variant = "solid",
  tone = "ink",
  size = "md",
  square = false,
  asChild = false,
  disabled = false,
  type = "button",
  children,
  ...rest
}: ButtonProps) {
  injectComponentStyle("button");
  const partProps = {
    ...rest,
    "data-scope": "button",
    "data-part": "root",
    "data-variant": variant,
    "data-tone": tone,
    "data-size": size,
    "data-square": square ? "true" : undefined,
    // Press feedback and pointer light ride motion attributes, so
    // consumers can detach them per element too.
    "data-motion": "ink-ripple lit",
  } as const;

  if (asChild) {
    const child = Children.only(children);
    return isValidElement(child)
      ? cloneElement(child as ReactElement<Record<string, unknown>>, partProps)
      : null;
  }

  return (
    <button type={type} disabled={disabled} {...partProps}>
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* FloatButton — verbatim from                                        */
/* packages/react/src/components/float-button/index.tsx               */
/* ------------------------------------------------------------------ */

export type FloatButtonPlacement =
  "bottom-end" | "bottom-start" | "top-end" | "top-start";

export type FloatButtonSize = "sm" | "md" | "lg";

/** The group's openness, shared from the mooring to its parts. */
export interface FloatButtonContextValue {
  open: boolean;
  /** The group's button rung; the trigger takes it whole, the items
   * step down one. */
  size: FloatButtonSize;
  toggle: () => void;
  /** Folds the fan — an Item calls this once its action fires, the way
   * a speed dial closes after a choice. */
  close: () => void;
}

/** Context for {@link FloatButtonContextValue}, exported so a custom
 * part can read the group's state. */
export const FLOAT_BUTTON_CONTEXT =
  createContext<FloatButtonContextValue | null>(null);

export interface FloatButtonRootProps extends HTMLAttributes<HTMLDivElement> {
  /** Controlled openness: leave unset to let the group hold its own
   * state; while set, the Trigger reports back through
   * `onOpenChange`. */
  open?: boolean;
  /** Which corner the group moors at. */
  placement?: FloatButtonPlacement;
  /** One rung of the button ladder for the whole group. */
  size?: FloatButtonSize;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

/**
 * A floating action and its fanned-out alternatives — FAB and speed
 * dial in one family. The Root moors the group at a page corner and
 * holds the openness (mirrored from `open` when controlled); the
 * Trigger flips it; each Item is a round action with its name surfacing
 * beside it while the group is open. The buttons are the shared recipe
 * (vessels here: round); this family owns only the mooring, the fan
 * and the fold.
 */
function Root({
  open: openProp,
  placement = "bottom-end",
  size,
  onOpenChange,
  children,
  ...rest
}: FloatButtonRootProps) {
  const [inner, setInner] = useState(false);
  const open = openProp !== undefined ? openProp : inner;
  const setOpen = (value: boolean) => {
    setInner(value);
    onOpenChange?.(value);
  };
  return (
    <FLOAT_BUTTON_CONTEXT.Provider
      value={{
        open,
        size: size ?? "lg",
        toggle: () => setOpen(!open),
        close: () => setOpen(false),
      }}
    >
      <div
        {...rest}
        data-scope="float-button"
        data-part="root"
        data-placement={placement}
        data-state={open ? "open" : "closed"}
      >
        {children}
      </div>
    </FLOAT_BUTTON_CONTEXT.Provider>
  );
}

const STEP_DOWN: Record<FloatButtonSize, "sm" | "md"> = {
  lg: "md",
  md: "sm",
  sm: "sm",
};

function Trigger({
  label,
  children,
}: {
  label?: string;
  children?: ReactNode;
}) {
  const context = useContext(FLOAT_BUTTON_CONTEXT);
  const messages = useComponentMessages();
  return (
    <Button
      variant="solid"
      square
      size={context?.size ?? "lg"}
      onClick={() => context?.toggle()}
      aria-label={label || messages.floatButton.actions}
      aria-expanded={context ? context.open : false}
    >
      {children}
    </Button>
  );
}

interface FloatButtonItemProps {
  /** The action's name: the button's accessible name and the
   * annotation surfaced beside it while the group is open. */
  label: string;
  disabled?: boolean;
  onClick?: () => void;
  children?: ReactNode;
}

function Item({
  label,
  disabled = false,
  onClick,
  children,
}: FloatButtonItemProps) {
  const context = useContext(FLOAT_BUTTON_CONTEXT);
  return (
    <div data-scope="float-button" data-part="item">
      <Button
        variant="outline"
        square
        size={context ? STEP_DOWN[context.size] : "md"}
        disabled={disabled}
        aria-label={label}
        onClick={() => {
          onClick?.();
          // The dial folds once the action is chosen.
          context?.close();
        }}
      >
        {children}
      </Button>
      <span
        data-scope="float-button"
        data-part="item-label"
        // The accessible name rides the button; the annotation is
        // for the eyes only.
        aria-hidden="true"
      >
        {label}
      </span>
    </div>
  );
}

export const FloatButton = Object.assign(Root, { Root, Trigger, Item });

injectComponentStyle("float-button");

export default FloatButton;
