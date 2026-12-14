"use client";

/**
 * Field note — ported to React from Susegad UI's <sg-field-note> web component.
 * Original: https://github.com/sarat-asymmetrica/susegad-ui (packages/components/field-note)
 * Author: Sarat Chandra Gnanamgari, Asymmetrica — MIT License.
 *
 * The note beside a form field that says what is wrong and how to fix it.
 *
 *   <input id="email" type="email" required />
 *   <FieldNote htmlFor="email" validate />
 *
 * `validate` follows the browser's constraint validation and words the message
 * (the `messages` prop overrides it per check; a field's own setCustomValidity()
 * text is shown as-is). Without it, the note shows its children, as a server
 * would render it. While it shows an error, the field gets aria-invalid="true"
 * and the note's id in aria-describedby. tone="hint" is never an error.
 */

import * as React from "react";

// ────────────────────────────────────────────────────────────────────────────
// Pure core (ported byte-faithful from field-note.core.js). Which message to
// show, and when. "Reward early, punish late": never while someone is typing
// into a field for the first time; it appears when they leave a field they
// changed, or when they try to submit; once showing, it updates as they type
// and goes as soon as the value is valid.
// ────────────────────────────────────────────────────────────────────────────

export type Check =
  | "valueMissing"
  | "badInput"
  | "typeMismatch"
  | "patternMismatch"
  | "tooShort"
  | "tooLong"
  | "rangeUnderflow"
  | "rangeOverflow"
  | "stepMismatch"
  | "customError";

/** The order a person should fix things in: the first failing check wins. */
const CHECKS: Check[] = [
  "valueMissing",
  "badInput",
  "typeMismatch",
  "patternMismatch",
  "tooShort",
  "tooLong",
  "rangeUnderflow",
  "rangeOverflow",
  "stepMismatch",
  "customError",
];

const lower = (s: unknown) =>
  String(s)
    .replace(/[:*]\s*$/, "")
    .trim()
    .replace(/^[A-Z](?![A-Z])/, (c) => c.toLowerCase());
// "Email" becomes "your email"; a label that already says whose ("Your email", "the room") is kept
const yours = (s: unknown) =>
  /^(your|my|our|the|a|an)\s/i.test(lower(s)) ? lower(s) : `your ${lower(s)}`;
const has = (v: unknown) => v !== undefined && v !== null && v !== "";
const isNum = (t?: string) => t === "number" || t === "range";
const isDate = (t?: string) =>
  ["date", "time", "datetime-local", "month", "week"].includes(t ?? "");

/** Every string a person reads or hears. */
export const STRINGS: Record<string, any> = {
  prefix: { error: "Error: ", hint: "" },
  valueMissing: ({ label }: any) =>
    label ? `Enter ${yours(label)}.` : "Fill in this field.",
  valueMissingChoice: ({ label }: any) =>
    label ? `Choose ${yours(label)}.` : "Choose an option.",
  valueMissingCheck: () => "Tick this box to continue.",
  typeMismatch: ({ type }: any) =>
    type === "email"
      ? "Enter an email address like name@example.com."
      : type === "url"
        ? "Enter a web address starting with https://."
        : "Check the format of this field.",
  patternMismatch: ({ title }: any) =>
    title ? `Use this format: ${title}` : "Check the format of this field.",
  tooShort: ({ minLength, length }: any) =>
    `Use at least ${minLength} characters. You have ${length}.`,
  tooLong: ({ maxLength, length }: any) =>
    `Use ${maxLength} characters or fewer. You have ${length}.`,
  rangeUnderflow: ({ min, max, type }: any) =>
    isNum(type) && has(max)
      ? `Enter a number from ${min} to ${max}.`
      : isDate(type)
        ? `Choose ${min} or later.`
        : `Enter ${min} or more.`,
  rangeOverflow: ({ min, max, type }: any) =>
    isNum(type) && has(min)
      ? `Enter a number from ${min} to ${max}.`
      : isDate(type)
        ? `Choose ${max} or earlier.`
        : `Enter ${max} or less.`,
  stepMismatch: ({ step }: any) =>
    step && Number(step) === 1
      ? "Enter a whole number."
      : `Use steps of ${step}.`,
  badInput: ({ type }: any) =>
    type === "number"
      ? "Enter a number, using digits."
      : "Check what you entered here.",
};

/**
 * A date or time limit as a person would say it: "2026-10-16" is "16 October 2026".
 * A bare "en" (or no language) reads the Indian way, day before month. Pure.
 */
function formatBound(
  value: any,
  type: string | undefined,
  lang: string | undefined,
) {
  if (!has(value) || !isDate(type)) return value;
  const loc = !lang || /^en$/i.test(lang) ? "en-IN" : lang;
  const [d, t] = String(value).split("T");
  const [y, mo, day] = d.split("-").map(Number);
  const [h, mi] = (type === "time" ? d : (t ?? "")).split(":").map(Number);
  const f = (o: Intl.DateTimeFormatOptions) => {
    try {
      return new Intl.DateTimeFormat(loc, { timeZone: "UTC", ...o }).format(
        new Date(Date.UTC(y || 2000, (mo || 1) - 1, day || 1, h || 0, mi || 0)),
      );
    } catch {
      return value;
    }
  };
  if (type === "time")
    return Number.isFinite(h)
      ? f({ hour: "numeric", minute: "2-digit" })
      : value;
  if (type === "month") return f({ month: "long", year: "numeric" });
  if (type === "date")
    return f({ day: "numeric", month: "long", year: "numeric" });
  if (type === "datetime-local")
    return f({
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  return value; // week: "2026-W42" is already plain
}

/**
 * The message for a field's validity. A message the page gives for a check
 * (messages[check]) beats ours; a customError uses the field's own
 * validationMessage (set with setCustomValidity).
 */
function pickMessage(
  validity: ValidityState | undefined,
  f: any = {},
): { check: Check | null; message: string } {
  if (!validity || validity.valid) return { check: null, message: "" };
  const check = (CHECKS.find((c) => (validity as any)[c]) ??
    "customError") as Check;
  const own = f.messages?.[check];
  if (own) return { check, message: own };
  if (check === "customError")
    return { check, message: f.validationMessage || STRINGS.typeMismatch({}) };
  if (check === "valueMissing") {
    const fn =
      f.kind === "choice"
        ? STRINGS.valueMissingChoice
        : f.kind === "check"
          ? STRINGS.valueMissingCheck
          : STRINGS.valueMissing;
    return { check, message: fn(f) };
  }
  const fn = STRINGS[check];
  const g = {
    ...f,
    min: formatBound(f.min, f.type, f.lang),
    max: formatBound(f.max, f.type, f.lang),
  };
  return { check, message: fn ? fn(g) : f.validationMessage || "" };
}

type ShownState = { dirty: boolean; shown: boolean };
type StepEvent = "input" | "change" | "blur" | "submit" | "reset" | "server";

/** The showing state of a note. */
function nextShown(
  prev: ShownState | undefined,
  event: StepEvent,
  valid: boolean,
): ShownState {
  const s: ShownState = { dirty: !!prev?.dirty, shown: !!prev?.shown };
  switch (event) {
    case "input":
    case "change":
      s.dirty = true;
      // already showing: follow the value, and let it go as soon as it is fixed
      if (s.shown) s.shown = !valid;
      return s;
    case "blur":
      if (s.dirty) s.shown = !valid;
      return s;
    case "submit":
    case "server":
      s.dirty = true;
      s.shown = !valid;
      return s;
    case "reset":
      return { dirty: false, shown: false };
    default:
      return s;
  }
}

/** Add or remove one id in a space-separated id list (aria-describedby), keeping the others. */
function tokenList(list: string | null | undefined, id: string, on: boolean) {
  const ids = String(list ?? "")
    .split(/\s+/)
    .filter(Boolean)
    .filter((x) => x !== id);
  if (on) ids.push(id);
  return ids.join(" ");
}

// an email address, a web address, or a number (digits joined by spaces, commas, colons, slashes or dashes)
const VALUE_RE =
  /[^\s@()]+@[^\s@]+\.[A-Za-z]{2,}|https?:\/\/[^\s,]*[^\s,.]|\+?\d(?:[\d ,.:/-]*\d)?/g;

/** The message in runs: [text, isValue]. Pure. */
function valueRuns(text: string): Array<[string, boolean]> {
  const out: Array<[string, boolean]> = [];
  let at = 0;
  for (const m of String(text ?? "").matchAll(VALUE_RE)) {
    if (m.index! > at) out.push([text.slice(at, m.index), false]);
    out.push([m[0], true]);
    at = m.index! + m[0].length;
  }
  if (at < String(text ?? "").length) out.push([text.slice(at), false]);
  return out;
}

/**
 * A field's name as its label shows it, from a copy of the label without any
 * notes, hidden text or pictures inside it, so a note that sits in the label
 * can never feed its own words back into the name. aria-labelledby wins when set.
 */
function labelText(f: any): string {
  const by = f.getAttribute("aria-labelledby");
  const from = by
    ? by
        .split(/\s+/)
        .map((id: string) => document.getElementById(id))
        .filter(Boolean)
    : [f.labels?.[0]].filter(Boolean);
  const text = (from as HTMLElement[])
    .map((el) => {
      const copy = el.cloneNode(true) as HTMLElement;
      copy
        .querySelectorAll(
          '.sg-field-note, [aria-hidden="true"], .sg-vh, input, select, textarea, button',
        )
        .forEach((n) => n.remove());
      return copy.textContent || "";
    })
    .join(" ");
  return (
    text
      .replace(/\s+/g, " ")
      .replace(/\s*\*\s*$/, "")
      .trim() ||
    f.getAttribute("aria-label") ||
    ""
  );
}

// A note must not appear in the middle of a click: pressing Send blurs the
// field, the note would push Send down, and the click would miss it. While a
// pointer is down, blur steps wait until the click has finished.
let pressing = false;
const afterPress = new Set<() => void>();
if (typeof document !== "undefined") {
  addEventListener(
    "pointerdown",
    () => {
      pressing = true;
    },
    true,
  );
  const release = () =>
    setTimeout(() => {
      pressing = false;
      afterPress.forEach((f) => f());
      afterPress.clear();
    });
  addEventListener("pointerup", release, true);
  addEventListener("pointercancel", release, true);
}

// ────────────────────────────────────────────────────────────────────────────
// Registers: quiet (small text + mark), warm (margin note + pencil arrow),
// playful (margin note, inked on, with a wavy underline). Ported from
// skins/{quiet,warm,playful}.js — pure path/animation helpers.
// ────────────────────────────────────────────────────────────────────────────

/** The pencil arrow from the note up to the field, as SVG path data in a 40×28 box. Seeded, pure. */
function arrowPath(seed = 1) {
  let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1;
  const r = () => (s = (s * 48271) % 2147483647) / 2147483647 - 0.5;
  const j = (k: number) => +(r() * k).toFixed(2);
  const sx = 34 + j(2),
    sy = 24 + j(1.5); // from the note
  const ex = 10 + j(2),
    ey = 3 + j(1); // to just under the field
  const c1x = 22 + j(4),
    c1y = 27 + j(2);
  const c2x = 6 + j(3),
    c2y = 18 + j(3);
  const shaft = `M${sx} ${sy} C${c1x} ${c1y} ${c2x} ${c2y} ${ex} ${ey}`;
  const ang = Math.atan2(ey - c2y, ex - c2x);
  const arm = (a: number, len: number) =>
    `${(ex - Math.cos(a) * len).toFixed(2)} ${(ey - Math.sin(a) * len).toFixed(2)}`;
  const head = `M${arm(ang - 0.5, 6 + j(1))} L${ex} ${ey} L${arm(ang + 0.55, 5.5 + j(1))}`;
  return { shaft, head };
}

/** A hand-drawn wavy underline as path data, `w` units wide, seeded. Pure. */
function squiggle(w: number, seed = 1) {
  let s = (Math.abs(seed | 0) % 2147483646) + 1;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647 - 0.5;
  const step = 9;
  let d = `M0 ${(3 + r()).toFixed(2)}`;
  for (let x = step, up = true; x <= w; x += step, up = !up) {
    d += ` Q${(x - step / 2).toFixed(1)} ${(up ? 0.4 : 5.6) + r() * 0.8} ${x.toFixed(1)} ${(3 + r() * 0.6).toFixed(2)}`;
  }
  return d;
}

/** Draw each path of an SVG in turn with a dash as long as the path. */
function drawIn(svg: SVGSVGElement | null, { duration = 260, delay = 0 } = {}) {
  if (!svg || typeof svg.animate === "undefined") return;
  const paths = Array.from(svg.querySelectorAll("path"));
  let t = delay;
  paths.forEach((p, i) => {
    const len = (p as SVGPathElement).getTotalLength?.() || 60;
    const d = i === 0 ? duration : duration * 0.4;
    try {
      (p as any).animate(
        [
          { strokeDasharray: `${len}`, strokeDashoffset: `${len}` },
          { strokeDasharray: `${len}`, strokeDashoffset: "0" },
        ],
        {
          duration: d,
          delay: t,
          easing: "cubic-bezier(0.45, 0.05, 0.25, 1)",
          fill: "backwards",
        },
      );
    } catch {
      /* no Web Animations support: the note still shows the finished state */
    }
    t += d;
  });
}

const Mark = () => (
  <svg
    viewBox="0 0 16 16"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.5}
    strokeLinecap="round"
    aria-hidden="true"
    focusable="false"
  >
    <circle cx={8} cy={8} r={6.4} />
    <path d="M8 4.6v4.2M8 11.2v.1" />
  </svg>
);

// ────────────────────────────────────────────────────────────────────────────
// The component
// ────────────────────────────────────────────────────────────────────────────

type FormField = (
  HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
) & { form?: HTMLFormElement | null };

export interface FieldNoteHandle {
  /** Show a message from the page or a server (for example after a failed save). Empty text clears it. */
  setMessage: (text: string) => void;
  /** Check the field now, as a submit would. Returns whether it is valid. */
  check: () => boolean;
}

export interface FieldNoteProps {
  /** The field's id this note describes. Falls back to the nearest field before the note. */
  htmlFor?: string;
  /** `error` (default) or `hint` — a hint is never an error and never gets an arrow. */
  tone?: "error" | "hint";
  /** Follow the browser's constraint validation. Without it, the note shows its `children` as-is. */
  validate?: boolean;
  /** quiet: small danger text with a mark. warm (default): a margin note with a pencil arrow. playful: inked on, underlined. */
  register?: "quiet" | "warm" | "playful";
  /** Your own wording for a check, keyed by its name (e.g. `{ patternMismatch: "Use 10 digits." }`). */
  messages?: Partial<Record<Check, string>>;
  /** The note's own text, as a server would render it (shown immediately, before any validation). */
  children?: React.ReactNode;
  id?: string;
  className?: string;
}

let uid = 0;

function findField(root: HTMLElement, htmlFor?: string): FormField | null {
  if (htmlFor) {
    const scoped = (
      root.getRootNode() as Document | ShadowRoot
    ).getElementById?.(htmlFor);
    return (scoped ?? document.getElementById(htmlFor)) as FormField | null;
  }
  let n = root.previousElementSibling;
  while (n && !/^(input|select|textarea)$/i.test(n.tagName))
    n = n.previousElementSibling;
  return (
    (n as FormField | null) ??
    (root.parentElement?.querySelector(
      "input, select, textarea",
    ) as FormField | null) ??
    null
  );
}

function facts(f: any, messages: Partial<Record<Check, string>> | undefined) {
  const kind =
    f.type === "checkbox"
      ? "check"
      : f.type === "radio" || f.localName === "select"
        ? "choice"
        : "text";
  return {
    messages: messages || {},
    type: f.type,
    kind,
    label: labelText(f),
    minLength: f.minLength,
    maxLength: f.maxLength,
    min: f.getAttribute("min"),
    max: f.getAttribute("max"),
    step: f.getAttribute("step"),
    title: f.getAttribute("title"),
    length: String(f.value ?? "").length,
    validationMessage: f.validationMessage,
    lang:
      f.closest("[lang]")?.getAttribute("lang") ||
      (typeof document !== "undefined" ? document.documentElement.lang : ""),
  };
}

const FieldNote = React.forwardRef<FieldNoteHandle, FieldNoteProps>(
  function FieldNote(
    {
      htmlFor,
      tone = "error",
      validate = false,
      register = "warm",
      messages,
      children,
      id,
      className,
    },
    ref,
  ) {
    const idRef = React.useRef(id || `sg-field-note-${++uid}`);
    const seed = React.useMemo(
      () =>
        [...idRef.current].reduce(
          (a, c) => (a * 31 + c.charCodeAt(0)) >>> 0,
          7,
        ),
      [],
    );

    // the authored text, as a server would render it — the note's initial message, before any validation
    const authored =
      typeof children === "string" || typeof children === "number"
        ? String(children).replace(/\s+/g, " ").trim()
        : "";

    const [s, setS] = React.useState<ShownState>(() =>
      authored
        ? nextShown({ dirty: false, shown: false }, "server", false)
        : { dirty: false, shown: false },
    );
    const [message, setMessage] = React.useState(authored);
    const [live, setLive] = React.useState<"polite" | "off">("polite");
    const [fieldTick, setFieldTick] = React.useState(0);

    const rootRef = React.useRef<HTMLSpanElement>(null);
    const textRef = React.useRef<HTMLSpanElement>(null);
    const arrowSvgRef = React.useRef<SVGSVGElement>(null);
    const underlineSvgRef = React.useRef<SVGSVGElement>(null);
    const fieldRef = React.useRef<FormField | null>(null);
    const weSetInvalidRef = React.useRef(false);
    const wasShownRef = React.useRef(false);
    const messagesRef = React.useRef(messages);
    messagesRef.current = messages;

    const tone2 = tone === "hint" ? "hint" : "error";
    const shown = tone2 === "hint" ? !!message : s.shown && !!message;

    const step = React.useCallback((event: StepEvent) => {
      const field = fieldRef.current;
      if (!field) return;
      const valid = field.validity.valid;
      setS((prev) => nextShown(prev, event, valid));
      setMessage(
        pickMessage(field.validity, facts(field, messagesRef.current)).message,
      );
      setLive(event === "submit" ? "off" : "polite");
    }, []);

    const focusFirstInvalid = React.useCallback((field: FormField) => {
      const form = field.form;
      // as the browser does on submit: the first field with a problem takes focus (once, from its own note)
      queueMicrotask(() => {
        const first = form
          ? Array.from(form.elements).find(
              (el: any) => el.willValidate && !el.validity.valid,
            )
          : field;
        if (first === field && document.activeElement !== field)
          (field as HTMLElement).focus();
      });
    }, []);

    // find (and, while validating, bind to) the field — mirrors #findField + #bind
    React.useEffect(() => {
      const root = rootRef.current;
      if (!root) return;
      const field = findField(root, htmlFor);
      fieldRef.current = field;
      setFieldTick((t) => t + 1);
      if (!field || !validate) return;

      const offs: Array<() => void> = [];
      const on = (
        t: EventTarget,
        type: string,
        fn: EventListenerOrEventListenerObject,
      ) => {
        t.addEventListener(type, fn as any);
        offs.push(() => t.removeEventListener(type, fn as any));
      };

      on(field, "input", () => step("input"));
      on(field, "change", () => step("change"));
      // a component that empties a field as part of a new choice sends sg-reset: the field starts
      // over, and nothing is wrong until the person leaves it empty
      on(field, "sg-reset", () => step("reset"));
      on(field, "blur", () => {
        const go = () => step("blur");
        if (pressing) afterPress.add(go);
        else go();
      });
      // a submit attempt: show every note, quietly (focus goes to the first problem, which reads its note)
      on(field, "invalid", (e: Event) => {
        e.preventDefault();
        step("submit");
        focusFirstInvalid(field);
      });
      if (field.form) {
        on(field.form, "reset", () => queueMicrotask(() => step("reset")));
        // a form with novalidate still gets its notes, without the browser's bubbles
        on(field.form, "submit", (e: Event) => {
          if (field.form!.noValidate && !field.checkValidity())
            e.preventDefault();
        });
      }
      return () => offs.forEach((f) => f());
    }, [htmlFor, validate, step, focusFirstInvalid]);

    // wire aria-describedby / aria-invalid on the field, and emit sg-field-note — mirrors #describe + the tail of #render
    React.useEffect(() => {
      const field = fieldRef.current;
      const root = rootRef.current;
      if (!field || !root) return;
      const next = tokenList(
        field.getAttribute("aria-describedby"),
        idRef.current,
        shown,
      );
      if (next) field.setAttribute("aria-describedby", next);
      else field.removeAttribute("aria-describedby");
      const invalid = shown && tone2 === "error";
      if (invalid) {
        if (field.getAttribute("aria-invalid") !== "true") {
          field.setAttribute("aria-invalid", "true");
          weSetInvalidRef.current = true;
        }
      } else if (weSetInvalidRef.current) {
        field.removeAttribute("aria-invalid");
        weSetInvalidRef.current = false;
      }
      root.dispatchEvent(
        new CustomEvent("sg-field-note", {
          bubbles: true,
          composed: true,
          detail: { shown, message: shown ? message : "", field },
        }),
      );
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [shown, tone2, message, fieldTick]);

    // the arrow/underline/fade-in on first appearance — mirrors skins/{quiet,warm,playful}.js `update()`
    React.useEffect(() => {
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (shown && !wasShownRef.current && !reduced) {
        if (register === "quiet") {
          rootRef.current?.animate?.([{ opacity: 0 }, { opacity: 1 }], {
            duration: 120,
            easing: "ease-out",
          });
        } else if (register === "warm") {
          drawIn(arrowSvgRef.current);
          textRef.current?.animate?.([{ opacity: 0 }, { opacity: 1 }], {
            duration: 280,
            delay: 120,
            easing: "ease-out",
            fill: "backwards",
          });
        } else if (register === "playful") {
          const dur = Math.min(900, 180 + message.length * 14);
          drawIn(arrowSvgRef.current, { duration: 220 });
          textRef.current?.animate?.(
            [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
            {
              duration: dur,
              delay: 260,
              easing: "cubic-bezier(0.45, 0.05, 0.25, 1)",
              fill: "backwards",
            },
          );
          drawIn(underlineSvgRef.current, { duration: 320, delay: 300 + dur });
        }
      }
      wasShownRef.current = shown;
    }, [shown, register, message]);

    const [underlineWidth, setUnderlineWidth] = React.useState(40);
    React.useLayoutEffect(() => {
      if (register === "playful" && shown && textRef.current) {
        setUnderlineWidth(
          Math.max(
            20,
            Math.round(textRef.current.getBoundingClientRect().width),
          ),
        );
      }
    }, [register, shown, message]);

    const arrow = React.useMemo(() => arrowPath(seed), [seed]);
    const underlineD = React.useMemo(
      () => squiggle(underlineWidth, seed),
      [underlineWidth, seed],
    );

    React.useImperativeHandle(
      ref,
      () => ({
        setMessage(text: string) {
          const next = String(text ?? "")
            .replace(/\s+/g, " ")
            .trim();
          setMessage(next);
          setS((prev) => nextShown(prev, "server", !next));
          setLive("polite");
        },
        check() {
          step("submit");
          return !!fieldRef.current?.validity.valid;
        },
      }),
      [step],
    );

    const runs = shown ? valueRuns(message) : [];

    return (
      <span
        ref={rootRef}
        id={idRef.current}
        className={["sg-field-note", className].filter(Boolean).join(" ")}
        tone={tone2}
        data-skin={register}
        data-shown={shown ? "" : undefined}
        aria-live={live}
      >
        <span className="sg-note-deco" aria-hidden="true">
          {register !== "quiet" && (
            <svg
              ref={arrowSvgRef}
              className="sg-note-arrow"
              viewBox="0 0 40 28"
              aria-hidden="true"
              focusable="false"
            >
              <path d={arrow.shaft} />
              <path d={arrow.head} />
            </svg>
          )}
          {register === "playful" && (
            <svg
              ref={underlineSvgRef}
              className="sg-note-underline"
              viewBox={`0 0 ${underlineWidth} 6`}
              style={{ inlineSize: `${underlineWidth}px` }}
              aria-hidden="true"
            >
              <path d={underlineD} />
            </svg>
          )}
        </span>
        <span className="sg-note-mark" aria-hidden="true">
          <Mark />
        </span>
        <span className="sg-note-sr">{shown ? STRINGS.prefix[tone2] : ""}</span>
        <span className="sg-note-text" ref={textRef}>
          {runs.map(([t, isValue], i) =>
            isValue ? (
              <span key={i} className="sg-field-note__value">
                {t}
              </span>
            ) : (
              <React.Fragment key={i}>{t}</React.Fragment>
            ),
          )}
        </span>
      </span>
    );
  },
);

export default FieldNote;
