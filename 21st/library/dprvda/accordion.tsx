"use client";

import { useComponentDefaults } from "../../runtime/appearance";
import type { AccordionDefaults } from "./defaults";
export type { AccordionDefaults } from "./defaults";

import { useState, type CSSProperties, type Ref, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import * as RadixAccordion from "@radix-ui/react-accordion";
import { cn } from "../../lib/utils";
import { useControllable } from "../../hooks/use-controllable";
import styles from "./accordion.module.css";

export interface AccordionItem {
  /** Stable key; the index is used when absent. */
  id?: string;
  /** Heading displayed for this record. Required. */
  title: ReactNode;
  /** A short fact at the header's end ("3 issues", "Updated 2 d ago"); it folds away in a narrow room. */
  meta?: ReactNode;
  /** Content displayed when the section is open. Required. */
  content: ReactNode;
  /** Whether this option is unavailable for selection. Omitted by default. */
  disabled?: boolean;
}

export interface AccordionClassNames {
  /** Classes for the root part; no override by default. */
  root?: string;
  /** Classes for the item part; no override by default. */
  item?: string;
  /** Classes for the header part; no override by default. */
  header?: string;
  /** Classes for the trigger part; no override by default. */
  trigger?: string;
  /** Classes for the meta part; no override by default. */
  meta?: string;
  /** Classes for the chevron part; no override by default. */
  chevron?: string;
  /** Classes for the content part; no override by default. */
  content?: string;
  /** Classes for the body part; no override by default. */
  body?: string;
}

export interface AccordionProps {
  /** Items rendered in the component. Required. */
  items: AccordionItem[];
  /** Controlled open item index, or indices with multiple; null closes the single panel. Omitted by default. */
  open?: number | number[] | null;
  /** Initial open item index or indices; defaults to no open panels. */
  defaultOpen?: number | number[];
  /** Reports the open index or null in single mode, or indices in multiple mode; no callback by default. */
  onOpenChange?: (open: number | number[] | null) => void;
  /** Let several sections stay open. Default false: opening one closes the other. */
  multiple?: boolean;
  /** md for settings and side panels, lg for FAQ pages. */
  size?: "md" | "lg";
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: AccordionClassNames;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLDivElement>;
}

/** Topics that open one at a time in place: FAQs, settings sections. Each header is a button; ↑ ↓ move between
 *  them, Home and End jump. A panel opens to its content's height and can be reversed mid-way (the height turns from
 *  where it is); a panel's content mounts when it first opens and stays, so closing it again is a glide, not a cut. */
export function Accordion({
  items,
  open: openProp,
  defaultOpen,
  onOpenChange,
  multiple = false,
  size: sizeProp,
  className,
  classNames,
  style,
  ref,
}: AccordionProps) {
  const scopeDefaults = useComponentDefaults<AccordionDefaults>("accordion", ["size"]);
  const size = sizeProp ?? scopeDefaults.size ?? "md";

  const keyOf = (i: number) => items[i]?.id ?? String(i);
  // Radix's previous uncontrolled state kept item ids, so a reordered list must keep the same panels open.
  // held as item keys, so a reordered list keeps the same panels open; reported as indices (the prop's shape)
  const [keys, setKeys] = useControllable(
    openProp === undefined
      ? undefined
      : (openProp === null ? [] : Array.isArray(openProp) ? openProp : [openProp]).map(keyOf),
    () => (defaultOpen === undefined ? [] : Array.isArray(defaultOpen) ? defaultOpen : [defaultOpen]).map(keyOf),
  );
  const active = multiple ? keys : keys.slice(0, 1);
  // Keep content mounted after either a user action or an external controlled update opens it.
  const [opened, setOpened] = useState(() => new Set(active));
  if (active.some((key) => !opened.has(key))) setOpened(new Set([...opened, ...active]));
  const change = (next: string | string[]) => {
    const chosen = Array.isArray(next) ? next : next ? [next] : [];
    const indices = chosen.map((key) => items.findIndex((_, i) => keyOf(i) === key)).filter((i) => i >= 0);
    const nextOpen = multiple ? indices : (indices[0] ?? null);
    setKeys(chosen);
    onOpenChange?.(nextOpen);
  };
  const rows = items.map((item, i) => (
    <RadixAccordion.Item
      key={keyOf(i)}
      value={keyOf(i)}
      disabled={item.disabled}
      data-slot="accordion-item"
      className={cn(styles.item, classNames?.item)}
    >
      <RadixAccordion.Header asChild>
        <h3 data-slot="accordion-header" className={classNames?.header}>
          <RadixAccordion.Trigger data-slot="accordion-trigger" className={cn(styles.trigger, classNames?.trigger)}>
            <span data-slot="accordion-title" className={styles.title}>
              {item.title}
            </span>
            {item.meta != null && (
              <span data-slot="accordion-meta" className={cn(styles.meta, classNames?.meta)}>
                {item.meta}
              </span>
            )}
            <ChevronDown
              aria-hidden
              data-slot="accordion-chevron"
              className={cn(styles.chevron, classNames?.chevron)}
            />
          </RadixAccordion.Trigger>
        </h3>
      </RadixAccordion.Header>
      <RadixAccordion.Content forceMount data-slot="accordion-content" className={classNames?.content}>
        <div className={styles.panel}>
          <div className={styles.clip}>
            <div data-slot="accordion-body" className={cn(styles.body, classNames?.body)}>
              {opened.has(keyOf(i)) || active.includes(keyOf(i)) ? item.content : null}
            </div>
          </div>
        </div>
      </RadixAccordion.Content>
    </RadixAccordion.Item>
  ));
  const root = cn(styles.root, classNames?.root, className);
  return multiple ? (
    <RadixAccordion.Root
      type="multiple"
      value={active}
      onValueChange={change}
      data-slot="accordion"
      data-size={size}
      className={root}
      style={style}
      ref={ref}
    >
      {rows}
    </RadixAccordion.Root>
  ) : (
    <RadixAccordion.Root
      type="single"
      collapsible
      value={active[0] ?? ""}
      onValueChange={change}
      data-slot="accordion"
      data-size={size}
      className={root}
      style={style}
      ref={ref}
    >
      {rows}
    </RadixAccordion.Root>
  );
}

export default Accordion;
