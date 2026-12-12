"use client";

import { useDeprecatedProp } from "../../hooks/use-deprecated-prop";

import { useEffect, useRef, type CSSProperties, type ComponentProps, type RefObject } from "react";

import { useComponentDefaults } from "../../runtime/appearance";
import type { ItemDefaults } from "./defaults";
export type { ItemDefaults } from "./defaults";

import type { ReactNode, Ref } from "react";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useWidthAs } from "../../hooks/use-content-width";
import { cn } from "../../lib/utils";
import { useControllable } from "../../hooks/use-controllable";
import styles from "./item.module.css";

export interface ItemClassNames {
  /** Classes for the root part; no override by default. */
  root?: string;
  /** Classes for the main part; no override by default. */
  main?: string;
  /** Classes for the media part; no override by default. */
  media?: string;
  /** Classes for the text part; no override by default. */
  text?: string;
  /** Classes for the title part; no override by default. */
  title?: string;
  /** Classes for the description part; no override by default. */
  description?: string;
  /** Classes for the meta part; no override by default. */
  meta?: string;
  /** Classes for the actions part; no override by default. */
  actions?: string;
}

export interface ItemProps {
  /** Heading shown above the content. Required. */
  title: ReactNode;
  /** Supporting text beneath the label or heading. Defaults to no supporting text. */
  description?: ReactNode;
  /** Icon tile, avatar or thumbnail on the start side. */
  media?: ReactNode;
  /** Right-aligned meta: time, count, status. */
  meta?: ReactNode;
  /** Trailing controls. Clicks inside do not trigger the row. They wait for attention (hover, focus in the row, the
   *  row selected; always shown on touch) and stay while one of them is pressed or has its menu open. */
  actions?: ReactNode;
  /** Show the actions at rest instead of with attention. Default false. */
  actionsAtRest?: boolean;
  /** URL opened when the item is activated. Defaults to a non-link item. */
  href?: string;
  /** Called when an item is activated; no handler by default. */
  onSelect?: () => void;
  /** Controlled selected indication; omitted by default to use defaultSelected. */
  selected?: boolean;
  /** Initial selected indication when uncontrolled; defaults to false. */
  defaultSelected?: boolean;
  /** Reports selecting the row; no callback by default, and onSelect remains the activation event. */
  onSelectedChange?: (selected: boolean) => void;
  /** Visual weight; defaults to ghost. @deprecated The values plain and card alias ghost and secondary. */
  variant?: "ghost" | "outline" | "secondary" | "plain" | "card";
  /** Control size within the supported size steps. Defaults to "md". */
  size?: "sm" | "md";
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: ItemClassNames;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLDivElement>;
}

/** Watched by nothing: a row that has no fold to make measures nothing. */
const UNWATCHED: RefObject<HTMLDivElement | null> = { current: null };

const VARIANT: Record<NonNullable<ItemProps["variant"]>, string | undefined> = {
  ghost: undefined,
  plain: undefined,
  outline: styles.outline,
  secondary: styles.card,
  card: styles.card,
};

/**
 * The generic list row every list is built from: media, title, description, meta and actions. It becomes a link or a
 * button when given `href` / `onSelect`, keeping trailing actions separately focusable. It answers its room: below
 * 20rem the meta joins the description line so the title keeps the whole width; trailing actions wait for attention.
 */
export function Item({
  title,
  description,
  media,
  meta,
  actions,
  actionsAtRest = false,
  href,
  onSelect,
  selected: selectedProp,
  defaultSelected,
  onSelectedChange,
  variant: variantProp,
  size: sizeProp,
  className,
  style,
  classNames,
  ref,
}: ItemProps) {
  const scopeDefaults = useComponentDefaults<ItemDefaults>("item", ["variant", "size"]);
  const requestedVariant = variantProp ?? scopeDefaults.variant ?? "ghost";
  useDeprecatedProp("Item", 'variant="plain"', 'variant="ghost"', requestedVariant === "plain");
  useDeprecatedProp("Item", 'variant="card"', 'variant="secondary"', requestedVariant === "card");
  const variant = requestedVariant === "ghost" ? "plain" : requestedVariant === "secondary" ? "card" : requestedVariant;
  const [selected, setSelected] = useControllable(selectedProp, defaultSelected ?? false);
  const selectable = defaultSelected !== undefined || onSelectedChange !== undefined;
  const choose = () => {
    // an item nobody listens to stays a plain row: it keeps no selection of its own
    if (selectable) setSelected(true);
    onSelectedChange?.(true);
    onSelect?.();
  };
  const size = sizeProp ?? scopeDefaults.size ?? "md";

  const interactive = !!(href || onSelect || selectable);
  // only a row with both a description and a meta has a fold to make, so only such a row measures its width (one
  // observer, read when the width crosses 20rem); no containment, so a row can sit in a scrolling strip at its own width
  const root = useRef<HTMLDivElement>(null);
  const rootRef = useComposedRef(root, ref);
  const narrow = useWidthAs(description && meta ? root : UNWATCHED, (w) => w < 320, false);
  const tools = useRef<HTMLSpanElement>(null);
  // the actions stay shown while one is pressed (a favourite that is on) or has its menu open; watched only for those
  // attributes, so a still row costs nothing
  const hasActions = !!actions && !actionsAtRest;
  useEffect(() => {
    const el = tools.current;
    if (!el || !hasActions || typeof MutationObserver === "undefined") return;
    const held = '[aria-pressed="true"],[aria-expanded="true"],[data-state="open"]';
    const update = () => el.toggleAttribute("data-shown", !!el.querySelector(held));
    update();
    const watch = new MutationObserver(update);
    watch.observe(el, {
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-pressed", "aria-expanded", "data-state"],
    });
    return () => watch.disconnect();
  }, [hasActions]);
  const body = (
    <>
      {media && (
        <span data-slot="item-media" className={cn(styles.media, classNames?.media)}>
          {media}
        </span>
      )}
      <span className={cn(styles.text, classNames?.text)} data-slot="item-text">
        <span data-slot="item-title" className={cn(styles.title, classNames?.title)}>
          {title}
        </span>
        {description && (
          <span data-slot="item-description" className={cn(styles.description, classNames?.description)}>
            {description}
          </span>
        )}
      </span>
      {meta && (
        <span data-slot="item-meta" className={cn(styles.meta, classNames?.meta)}>
          {meta}
        </span>
      )}
    </>
  );
  return (
    <div
      ref={rootRef}
      style={style}
      data-slot="item"
      data-narrow={narrow || undefined}
      data-variant={variant}
      data-state={selected ? "selected" : undefined}
      data-selected={selected || undefined}
      data-interactive={interactive || undefined}
      className={cn(
        "reveal-host",
        styles.root,
        VARIANT[variant],
        size === "sm" && styles.sm,
        classNames?.root,
        className,
      )}
    >
      {href ? (
        <a
          href={href}
          onClick={selectable ? choose : undefined}
          className={cn(styles.main, classNames?.main)}
          data-slot="item-main"
          aria-current={selected ? "page" : undefined}
        >
          {body}
        </a>
      ) : onSelect || selectable ? (
        <button
          type="button"
          onClick={choose}
          aria-pressed={selected}
          className={cn(styles.main, classNames?.main)}
          data-slot="item-main"
        >
          {body}
        </button>
      ) : (
        <div className={cn(styles.main, classNames?.main)} data-slot="item-main">
          {body}
        </div>
      )}
      {actions && (
        <span
          ref={tools}
          data-slot="item-actions"
          className={cn(styles.actions, !actionsAtRest && "reveal", classNames?.actions)}
        >
          {actions}
        </span>
      )}
    </div>
  );
}

export type ItemIconPalette = "green" | "orange" | "red" | "blue" | "violet";
export type ItemIconTone = "neutral" | "accent" | "success" | "warning" | "danger" | "info" | ItemIconPalette;
const ICON_TONES: Record<ItemIconTone, string> = {
  neutral: "neutral",
  accent: "accent",
  success: "green",
  warning: "orange",
  danger: "red",
  info: "blue",
  green: "green",
  orange: "orange",
  red: "red",
  blue: "blue",
  violet: "violet",
};

/** A tinted tile behind an icon — the default media for items. Its corner follows the look's control radius. */
export function ItemIcon({
  children,
  tone = "neutral",
  palette,
  className,
  ...props
}: ComponentProps<"span"> & {
  /** Semantic colour; defaults to neutral. @deprecated Named colours should use palette instead. */
  tone?: ItemIconTone;
  /** Explicit decorative colour overriding the semantic tone; omitted by default. */
  palette?: ItemIconPalette;
}) {
  useDeprecatedProp(
    "ItemIcon",
    "tone",
    "a semantic tone or palette for a named colour",
    ["green", "orange", "red", "blue", "violet"].includes(tone),
  );
  return (
    <span
      {...props}
      data-slot="item-icon"
      data-tone={palette ?? ICON_TONES[tone]}
      className={cn(styles.icon, className)}
    >
      {children}
    </span>
  );
}

export default Item;
