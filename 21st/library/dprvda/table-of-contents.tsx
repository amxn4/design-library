"use client";

import { useMessages } from "../../runtime/localization";
import { english as englishMessages } from "./messages";
import { useDeprecatedProp } from "../../hooks/use-deprecated-prop";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type Ref,
  type RefObject,
} from "react";
import { ChevronDown } from "lucide-react";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useWidthAs } from "../../hooks/use-content-width";
import { glideProps, useIndicator } from "../../hooks/use-indicator";
import { useMotionTokens } from "../../hooks/use-motion-tokens";
import { cn } from "../../lib/utils";
import { useControllable } from "../../hooks/use-controllable";
import styles from "./table-of-contents.module.css";

export interface TocItem {
  /** Stable identifier used to match this record across updates. Required. */
  id: string;
  /** Text displayed for this item. Required. */
  label: string;
  /** 1 for a section, 2 for a sub-section, 3 below that. Default 1. */
  level?: number;
}

export type TableOfContentsClassNames = Partial<
  Record<"root" | "title" | "list" | "item" | "link" | "marker" | "rail" | "toggle", string>
>;

export interface TableOfContentsProps {
  /** The sections in page order; read from the page when left out. */
  items?: TocItem[];
  /** The element that scrolls the content; the window by default. */
  scrollRoot?: RefObject<HTMLElement | null>;
  /** Headings to read when `items` is left out. Default "h2[id], h3[id]". */
  selector?: string;
  /** Controlled id of the active section; null clears the indication; omit to use defaultValue. */
  value?: string | null;
  /** Initial id of the active section when uncontrolled. Defaults to null. */
  defaultValue?: string | null;
  /** Reports id of the active section after an edit; no callback by default. */
  onValueChange?: (id: string | null) => void;
  /** Pixels a sticky header covers at the top. Default 0. */
  offset?: number;
  /** Labelled rail or compact tick marks; defaults to rail. */
  appearance?: "rail" | "ticks";
  /** Legacy appearance setting; omitted by default. @deprecated Use appearance instead. */
  variant?: "rail" | "ticks";
  /** Fill the rail with how far the page is read. Default true. */
  progress?: boolean;
  /** Default "On this page"; null for none. */
  title?: ReactNode;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: TableOfContentsClassNames;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Receives the documented root element; no ref by default. */
  ref?: Ref<HTMLElement>;
}

/**
 * The sections of a long page beside it, the one being read marked as the page scrolls. The marker travels down the
 * rail, the rail fills with how far the page is read, and a click glides to a section and hands it focus. The ticks
 * variant is a column of short marks that opens into names on attention; a narrow room folds it into one line.
 */
export function TableOfContents({
  items: itemsProp,
  scrollRoot,
  selector = "h2[id], h3[id]",
  value,
  defaultValue = null,
  onValueChange,
  offset = 0,
  appearance,
  variant: variantProp,
  progress = true,
  title: titleProp,
  className,
  classNames,
  style,
  ref,
}: TableOfContentsProps) {
  const i18n = useMessages("table-of-contents", englishMessages);

  useDeprecatedProp("table-of-contents", "variant", "appearance", variantProp !== undefined);
  const variant = appearance ?? variantProp ?? "rail";
  const title = titleProp === undefined ? i18n("title") : titleProp;

  const [read, setRead] = useState<TocItem[]>([]);
  const items = itemsProp ?? read;
  // choosing the section already current is not a change, so the hook holds the value and the report is guarded
  const [current, setCurrent] = useControllable<string | null>(value, defaultValue);
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const attach = useComposedRef(root, ref);
  const fill = useRef<HTMLSpanElement>(null);
  // a click scrolls the page itself; the spy waits until it lands so the marker does not visit every section between
  const steering = useRef<string | null>(null);
  const motion = useMotionTokens(root);
  const folded = useWidthAs(root, (w) => w > 0 && w < 192, false);
  const [listRef, box] = useIndicator<HTMLOListElement>("[data-slot=table-of-contents-item][data-current]", current);

  const choose = (id: string | null) => {
    setCurrent(id);
    if (id !== current) onValueChange?.(id);
  };

  // headings read from the page when no items are given
  useEffect(() => {
    if (itemsProp) return;
    const host: ParentNode = scrollRoot?.current ?? document;
    const found = [...host.querySelectorAll<HTMLElement>(selector)].map((h) => ({
      id: h.id,
      label: h.textContent?.trim() ?? h.id,
      level: Number(h.tagName[1]) > 2 ? Number(h.tagName[1]) - 1 : 1,
    }));
    setRead(found);
  }, [itemsProp, scrollRoot, selector]);

  // the spy: on scroll frames only, the last section whose heading has passed the line under the sticky header
  useEffect(() => {
    const scroller: HTMLElement | Window = scrollRoot?.current ?? window;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const top = scroller instanceof Window ? 0 : scroller.getBoundingClientRect().top;
      const line = top + offset + 12;
      let at: string | null = items[0]?.id ?? null;
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top <= line) at = it.id;
      }
      const el = scroller instanceof Window ? document.documentElement : scroller;
      const max = el.scrollHeight - el.clientHeight;
      const done = max > 0 ? Math.min(1, (scroller instanceof Window ? window.scrollY : el.scrollTop) / max) : 1;
      // the last section is current once the page cannot scroll further
      if (done >= 0.995 && items.length) at = items[items.length - 1].id;
      fill.current?.style.setProperty("--_read", String(done));
      if (steering.current) {
        if (steering.current === at || done >= 0.995) steering.current = null;
        else return;
      }
      choose(at);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      scroller.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }); // every render: the items, offset and the controlled value are read fresh; the listener is cheap to swap

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const scroller = scrollRoot?.current;
    const top = scroller
      ? el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop - offset
      : el.getBoundingClientRect().top + window.scrollY - offset;
    steering.current = id;
    choose(id);
    (scroller ?? window).scrollTo({ top: Math.max(0, top - 8), behavior: motion.reduced ? "auto" : "smooth" });
    // the heading takes focus without a second jump, so the keyboard continues from the section
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
    el.focus({ preventScroll: true });
    setOpen(false);
  };

  useLayoutEffect(() => {
    if (!folded) setOpen(false);
  }, [folded]);

  const currentLabel = items.find((i) => i.id === current)?.label;
  const list = (
    <ol ref={listRef} data-slot="table-of-contents-list" className={cn(styles.list, classNames?.list)}>
      {variant === "rail" && (
        <span aria-hidden className={cn(styles.rail, classNames?.rail)} data-slot="table-of-contents-rail">
          {progress && <span ref={fill} className={styles.read} />}
        </span>
      )}
      {box && (
        <span
          aria-hidden
          data-slot="table-of-contents-marker"
          {...glideProps(box)}
          className={cn(styles.marker, "glide glide-2d", classNames?.marker)}
        />
      )}
      {items.map((it) => {
        const on = it.id === current;
        return (
          <li
            key={it.id}
            data-slot="table-of-contents-item"
            data-current={on ? "" : undefined}
            data-level={Math.min(3, it.level ?? 1)}
            className={cn(styles.item, classNames?.item)}
          >
            <a
              href={`#${it.id}`}
              aria-current={on ? "location" : undefined}
              className={cn(styles.link, classNames?.link)}
              onClick={(e) => {
                e.preventDefault();
                go(it.id);
              }}
            >
              {variant === "ticks" && <span aria-hidden className={styles.tick} />}
              <span className={styles.label}>{it.label}</span>
            </a>
          </li>
        );
      })}
    </ol>
  );

  return (
    <nav
      ref={attach}
      aria-label={typeof title === "string" ? title : i18n("onThisPage")}
      data-slot="table-of-contents"
      data-variant={variant}
      data-folded={folded ? "" : undefined}
      data-open={open ? "" : undefined}
      className={cn(styles.root, classNames?.root, className)}
      style={style}
    >
      {folded ? (
        <>
          <button
            type="button"
            aria-expanded={open}
            className={cn(styles.toggle, "ix m-control", classNames?.toggle)}
            onClick={() => setOpen((o) => !o)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
            }}
          >
            <span className={styles.toggleText}>
              <span className={styles.toggleTitle}>{title ?? i18n("onThisPage")}</span>
              {currentLabel && <span className={styles.toggleCurrent}>{currentLabel}</span>}
            </span>
            <ChevronDown aria-hidden className={cn(styles.chevron, "size-4")} />
          </button>
          {open && (
            <div
              className={styles.drop}
              onKeyDown={(e) => {
                if (e.key === "Escape") setOpen(false);
              }}
            >
              {list}
            </div>
          )}
        </>
      ) : (
        <>
          {title !== null && (
            <p className={cn(styles.title, classNames?.title)} data-slot="table-of-contents-title">
              {title}
            </p>
          )}
          {list}
        </>
      )}
    </nav>
  );
}

export default TableOfContents;
