"use client";

import { numberFormatter, useLocale, useMessages } from "../../runtime/localization";
import { parseLocaleNumber } from "../../lib/number";
import { english as englishMessages } from "./messages";
import { useDeprecatedProp } from "../../hooks/use-deprecated-prop";

import type { CSSProperties, Ref } from "react";

import { useComponentDefaults } from "../../runtime/appearance";
import type { InlineEditDefaults } from "./defaults";
import { cssEase } from "../../lib/motion-tokens";
export type { InlineEditDefaults } from "./defaults";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type AnimationEvent,
  type ElementType,
  type KeyboardEvent,
} from "react";
import { AlertCircle, Check, Pencil } from "lucide-react";
import { Spinner } from "../spinner/spinner";
import { useComposedRef } from "../../hooks/use-composed-ref";
import { useMotionTokens } from "../../hooks/use-motion-tokens";
import { cn } from "../../lib/utils";
import { useControllable } from "../../hooks/use-controllable";
import styles from "./inline-edit.module.css";

export type InlineEditClassNames = Partial<
  Record<"root" | "tail" | "pencil" | "box" | "spinner" | "problem" | "hint" | "field", string>
>;

export interface InlineEditProps {
  /** Classes for the named visual parts; no part overrides by default. */
  classNames?: InlineEditClassNames;
  /** Controlled committed text; omitted by default to keep accepted edits locally. */
  value?: string;
  /** Initial committed text when uncontrolled; defaults to an empty string. */
  defaultValue?: string;
  /** Reports committed text after onSave succeeds; no callback by default. */
  onValueChange?: (value: string) => void;
  /** Saves the new text; return a promise to show progress, throw to keep editing with the message. */
  onSave: (next: string) => void | Promise<unknown>;
  /** What is being edited, for assistive tech: "Report title". */
  label: string;
  /** Say what is wrong with the text, or nothing to accept it. */
  validate?: (next: string) => string | null | undefined;
  /** Text shown before a value is entered or selected. Defaults to "Empty". */
  placeholder?: string;
  /** Wrap and allow line breaks (⌘/Ctrl+Enter saves). */
  multiline?: boolean;
  /** Title or body text treatment; defaults to body. */
  textStyle?: "title" | "body";
  /** Legacy textStyle setting; omitted by default. @deprecated Use textStyle instead. */
  variant?: "title" | "body";
  /** The element the text renders as. Default span (title: h2). */
  as?: "h1" | "h2" | "h3" | "p" | "span";
  /** Prevents interaction with the control. Defaults to false. */
  disabled?: boolean;
  /** Inline styles on the documented visual root; no inline overrides by default. */
  style?: CSSProperties;
  /** Receives the display text or editing root; no ref by default. */
  ref?: Ref<HTMLElement>;
  /** Receives the native field; no ref by default. */
  fieldRef?: Ref<HTMLInputElement | HTMLTextAreaElement>;
  /** Classes on the documented visual root; no override by default. */
  className?: string;
  /**
   * text (default): a value in running text or a heading, with its pencil and the "Enter saves" hint. cell: a value in a
   * table cell or a dense row: fills the cell, no pencil and no hint (the hover tint says it edits), and a problem floats
   * under the cell instead of pushing the row open.
   */
  density?: "text" | "cell";
  /** Where the text sits in its box: start (default) or end (numbers in a column). */
  align?: "start" | "end";
  /** The text shown for the committed value (a price written as money); the value itself by default. */
  format?: (value: string) => string;
  /** The text the field starts with when editing begins (a price without its currency sign); the value by default. */
  toDraft?: (value: string) => string;
  /** Turns the typed text, once validate accepts it, into the value saved (a canonical number); the text by default. */
  parse?: (draft: string) => string;
  /** The on-screen keyboard to offer (decimal or numeric for numbers); text by default. */
  inputMode?: "text" | "decimal" | "numeric";
}

/**
 * Text that becomes a field in the same place, without moving: click it or press Enter to edit, Enter (or ⌘Enter
 * when multiline) saves, Escape cancels, leaving saves. Saving shows progress; a failure keeps the edit and says why.
 */
export function InlineEdit({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  onSave,
  label,
  validate,
  placeholder: placeholderProp,
  multiline = false,
  textStyle: textStyleProp,
  variant: variantProp,
  as,
  disabled,
  className,
  classNames,
  style,
  ref,
  fieldRef,
  density = "text",
  align = "start",
  format,
  toDraft,
  parse,
  inputMode,
}: InlineEditProps) {
  const i18n = useMessages("inline-edit", englishMessages);
  const placeholder = placeholderProp === undefined ? i18n("placeholder") : placeholderProp;

  const scopeDefaults = useComponentDefaults<InlineEditDefaults>("inline-edit", ["variant"]);
  useDeprecatedProp(
    "inline-edit",
    "variant",
    "textStyle",
    variantProp !== undefined || (textStyleProp === undefined && scopeDefaults.variant !== undefined),
  );
  const variant = textStyleProp ?? variantProp ?? scopeDefaults.variant ?? "body";

  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange);
  const [editing, setEditing] = useState(false);
  const draftOf = (v: string) => (toDraft && v ? toDraft(v) : v);
  const [draft, setDraft] = useState(() => draftOf(value));
  const [state, setState] = useState<"idle" | "saving">("idle");
  const [problem, setProblem] = useState<string | null>(null);
  // a save that worked leaves an afterglow on the text: a check where the pencil was and a tint that fades
  const [saved, setSaved] = useState(0);
  const field = useRef<HTMLTextAreaElement & HTMLInputElement>(null);
  const display = useRef<HTMLElement>(null);
  const attach = useComposedRef(display, ref);
  const attachField = useComposedRef<HTMLInputElement | HTMLTextAreaElement>(field, fieldRef);
  const problemId = useId();
  // the text becomes the field in place: the frame grows from the text's width to the field's, and shrinks back to
  // the text when the edit ends; the words themselves never move
  const motion = useMotionTokens(display);
  const swapFrom = useRef<{ w: number; h: number } | null>(null);
  const switchTo = (next: boolean) => {
    const el = display.current;
    swapFrom.current = el ? { w: el.offsetWidth, h: el.offsetHeight } : null;
    setEditing(next);
  };
  useLayoutEffect(() => {
    const el = display.current,
      from = swapFrom.current;
    swapFrom.current = null;
    if (!el || !from || motion.reduced) return;
    const ease = motion.ease.standard;
    const timing = {
      duration: motion.duration.considered * 1000 * 0.6,
      easing: cssEase(ease, undefined),
    };
    const w = el.offsetWidth,
      h = el.offsetHeight;
    if (Math.abs(w - from.w) > 1 || Math.abs(h - from.h) > 1)
      el.animate(
        [
          { width: `${from.w}px`, height: `${from.h}px`, overflow: "clip" },
          { width: `${w}px`, height: `${h}px`, overflow: "clip" },
        ],
        timing,
      );
    el.querySelector("[data-slot=inline-edit-hint]")?.animate(
      [
        { opacity: 0, transform: "translateY(-4px)" },
        { opacity: 1, transform: "none" },
      ],
      timing,
    );
  }, [editing]); // eslint-disable-line react-hooks/exhaustive-deps -- only a swap of modes morphs
  const Tag = (as ?? (variant === "title" ? "h2" : "span")) as ElementType;
  useEffect(() => {
    if (!editing) setDraft(draftOf(value));
  }, [value, editing]); // eslint-disable-line react-hooks/exhaustive-deps -- toDraft is read with the value it shapes
  useLayoutEffect(() => {
    if (editing) {
      field.current?.focus();
      field.current?.select();
    }
  }, [editing]);

  const type = variant === "title" ? styles.title : styles.body;
  const cell = density === "cell";
  const shown = (value && format ? format(value) : value) || placeholder;
  const cut = shown.search(/\S+\s*$/);
  const lead = cut > 0 ? shown.slice(0, cut) : "";
  const tail = cut > 0 ? shown.slice(cut) : shown;
  // focus goes back to the value once it shows again, unless it has already moved on to another control (tabbing on,
  // a click into the next field: focusing the value then would blur that field, which saves and closes it)
  const focusBack = () =>
    requestAnimationFrame(() => {
      const now = document.activeElement;
      if (now && now !== document.body && now.isConnected && !display.current?.contains(now)) return;
      display.current?.focus();
    });
  const save = async () => {
    if (state === "saving") return;
    const typed = multiline ? draft : draft.trim();
    if (typed === draftOf(value)) {
      switchTo(false);
      setProblem(null);
      return;
    }
    const p = validate?.(typed);
    if (p) {
      setProblem(p);
      field.current?.focus();
      return;
    }
    const next = parse ? parse(typed) : typed;
    if (next === value) {
      switchTo(false);
      setProblem(null);
      return;
    }
    setState("saving");
    try {
      await onSave(next);
      setValue(next);
      switchTo(false);
      setProblem(null);
      setSaved((n) => n + 1);
      focusBack();
    } catch (e) {
      setProblem(e instanceof Error ? e.message : i18n("notSavedTryAgain"));
      field.current?.focus();
    } finally {
      setState("idle");
    }
  };
  const cancel = () => {
    setDraft(draftOf(value));
    setProblem(null);
    switchTo(false);
    focusBack();
  };

  if (!editing) {
    return (
      <Tag
        ref={attach}
        style={style}
        data-slot="inline-edit"
        tabIndex={disabled ? undefined : 0}
        role={disabled ? undefined : "button"}
        aria-label={disabled ? undefined : i18n("edit", { label: label, value: value || placeholder })}
        onClick={() => !disabled && switchTo(true)}
        onKeyDown={(e: KeyboardEvent) => {
          if (!disabled && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            switchTo(true);
          }
        }}
        data-empty={value ? undefined : ""}
        data-saved={saved ? "" : undefined}
        data-density={cell ? "cell" : undefined}
        data-align={align === "end" ? "end" : undefined}
        onAnimationEnd={(e: AnimationEvent) => {
          if (e.target === e.currentTarget) setSaved(0);
        }}
        dir="auto"
        className={cn(
          "reveal-host",
          styles.display,
          type,
          multiline ? "block whitespace-pre-wrap" : cell ? "block" : "inline-block",
          classNames?.root,
          className,
        )}
      >
        {disabled ? (
          shown
        ) : (
          <>
            {lead}
            {/* the last word and the pencil never part: a full last line moves both to the next line together */}
            <span data-slot="inline-edit-tail" className={cn(styles.tail, classNames?.tail)}>
              {tail}
              {saved ? (
                <Check aria-hidden data-slot="inline-edit-saved" className={cn(styles.pencil, styles.saved)} />
              ) : cell ? null : (
                <Pencil
                  aria-hidden
                  data-slot="inline-edit-pencil"
                  className={cn("reveal", styles.pencil, classNames?.pencil)}
                />
              )}
            </span>
          </>
        )}
      </Tag>
    );
  }
  const common = {
    ref: attachField,
    value: draft,
    "aria-label": label,
    "aria-invalid": problem ? true : undefined,
    "aria-errormessage": problem ? problemId : undefined,
    "aria-busy": state === "saving" ? true : undefined,
    // saving keeps the field and its focus; it only stops typing until the result arrives
    readOnly: state === "saving",
    "data-slot": "inline-edit-field",
    dir: "auto",
    inputMode,
    placeholder,
    onChange: (e: ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => {
      setDraft(e.target.value);
      if (problem) setProblem(null);
    },
    onBlur: () => void save(),
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        cancel();
      } else if (e.key === "Enter" && (!multiline || e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        void save();
      }
    },
    className: cn(styles.field, type, classNames?.field),
  };
  return (
    <div
      data-slot="inline-edit"
      ref={attach}
      style={style}
      data-editing=""
      data-multiline={multiline ? "" : undefined}
      data-density={cell ? "cell" : undefined}
      data-align={align === "end" ? "end" : undefined}
      className={cn(styles.editor, classNames?.root, className)}
    >
      <div data-slot="inline-edit-box" className={cn(styles.box, classNames?.box)}>
        {multiline ? (
          <textarea
            /* organism-allow: raw-control -- the edit field itself, sized to the text it replaces */ {...common}
            rows={1}
          />
        ) : (
          <input
            // organism-allow: raw-control -- the edit field itself, sized to the text it replaces
            {...common}
            size={Math.max(8, draft.length + 1)}
          />
        )}
        {state === "saving" && (
          <span data-slot="inline-edit-spinner" className={cn(styles.spinner, classNames?.spinner)}>
            <Spinner size="sm" label={i18n("saving")} />
          </span>
        )}
      </div>
      {problem ? (
        <span
          id={problemId}
          role="alert"
          data-slot="inline-edit-problem"
          className={cn(styles.problem, classNames?.problem)}
        >
          <AlertCircle aria-hidden />
          {problem}
        </span>
      ) : cell ? null : (
        <span data-slot="inline-edit-hint" className={cn(styles.hint, classNames?.hint)}>
          {multiline ? i18n("enterSavesEscCancels") : i18n("enterSavesEscCancels2")}
        </span>
      )}
    </div>
  );
}

export interface InlineNumberProps extends Omit<
  InlineEditProps,
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "onSave"
  | "validate"
  | "multiline"
  | "format"
  | "toDraft"
  | "parse"
  | "inputMode"
> {
  /** Controlled committed number; null is no value. Omitted by default to keep accepted edits locally. */
  value?: number | null;
  /** Initial number when uncontrolled; null (no value) by default. */
  defaultValue?: number | null;
  /** Reports the committed number after onSave succeeds. */
  onValueChange?: (value: number | null) => void;
  /** Saves the new number (null when cleared and `optional`); return a promise to show progress, throw to refuse. */
  onSave: (next: number | null) => void | Promise<unknown>;
  /** A further check on the number read (after the range and step checks); say what is wrong, or nothing. */
  validate?: (next: number | null) => string | null | undefined;
  /** How the number reads, as Intl options: { style: "unit", unit: "kilogram" }, fraction digits, sign display. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Money in this ISO currency ("EUR"): shorthand for formatOptions { style: "currency", currency }. */
  currency?: string;
  /** The locale to read and write in; the page's locale by default. */
  locale?: string;
  /** The smallest accepted number; none by default. */
  min?: number;
  /** The largest accepted number; none by default. */
  max?: number;
  /** Accepted numbers are min (or 0) plus whole steps: 1 for counts, 0.01 for cents. None by default. */
  step?: number;
  /** Clearing the field saves null instead of being refused. Default false. */
  optional?: boolean;
}

/**
 * A number or an amount of money that reads as formatted text and edits in place: typed in the reader's locale ("1.234,5"
 * in German, "1,234.5" in English, a pasted "€1,234.50" too), checked against min, max and step with the reason said,
 * and saved as a number. Tabular figures; `density="cell"` fits it in a table cell with the figures at the end.
 */
export function InlineNumber({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  onSave,
  validate,
  formatOptions,
  currency,
  locale: localeProp,
  min,
  max,
  step,
  optional = false,
  density = "text",
  align,
  className,
  ...rest
}: InlineNumberProps) {
  const i18n = useMessages("inline-edit", englishMessages);
  const locale = useLocale(localeProp);
  const [value, setValue] = useControllable<number | null>(valueProp, defaultValue, onValueChange);
  const show = useMemo(
    () => numberFormatter(locale, currency ? { style: "currency", currency, ...formatOptions } : formatOptions),
    [locale, currency, formatOptions],
  );
  // the field holds the bare number in the reader's locale, at least the fraction digits it is shown with ("12.50")
  const typed = useMemo(() => {
    const digits = show.resolvedOptions().minimumFractionDigits;
    return numberFormatter(locale, {
      useGrouping: false,
      minimumFractionDigits: digits,
      maximumFractionDigits: 20,
    });
  }, [show, locale]);
  const plain = (n: number) => show.format(n);
  const check = (text: string) => {
    if (!text.trim()) return optional ? validate?.(null) : i18n("needed");
    const n = parseLocaleNumber(text, locale);
    if (n === null) return i18n("notANumber", { example: typed.format(1234.5) });
    if (min !== undefined && n < min) return i18n("atLeast", { min: plain(min) });
    if (max !== undefined && n > max) return i18n("atMost", { max: plain(max) });
    if (step) {
      const k = (n - (min ?? 0)) / step;
      if (Math.abs(k - Math.round(k)) > 1e-9) return i18n("inSteps", { step: plain(step) });
    }
    return validate?.(n);
  };
  const canonical = (n: number | null) => (n === null ? "" : String(n));
  return (
    <InlineEdit
      {...rest}
      density={density}
      align={align ?? (density === "cell" ? "end" : "start")}
      className={cn(styles.numeric, className)}
      value={canonical(value)}
      onValueChange={(v) => setValue(v === "" ? null : Number(v))}
      format={(v) => show.format(Number(v))}
      toDraft={(v) => typed.format(Number(v))}
      parse={(t) => canonical(t.trim() ? parseLocaleNumber(t, locale) : null)}
      validate={check}
      inputMode={step !== undefined && Number.isInteger(step) && (min ?? 0) >= 0 ? "numeric" : "decimal"}
      onSave={(v) => onSave(v === "" ? null : Number(v))}
    />
  );
}

export default InlineEdit;
