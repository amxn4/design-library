// Notchset mention-field 1.0.0 · https://notchset.dev/changelog
"use client";
import * as React from "react";
import { CornerDownLeft } from "@/lib/notchset/icons";
import { Field as BaseField } from "@base-ui/react/field";
import { cn } from "@/lib/utils";
import { Avatar } from "@/components/ui/notchset/avatar";
import { Link } from "@/components/ui/notchset/link-parts";

/* layout effects run as plain effects on the server, so React 18 server rendering stays silent */
const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/*
 * Mention field: @-mentions in a comment, a note or a description. Typing @ opens the people under the @, narrowing as
 * you type; ↑ ↓ choose, Enter or Tab lands the pick as a token, Esc closes. A token is stored by id (`<@id>` in the
 * value), so a rename never breaks it, and reads as the Signature wash with the person's face where its @ stands (the @
 * kept unseen under the face, so the text, caret and selection stay in step). Backspace into a token selects it, then removes
 * it whole. The field is a native textarea drawn over a mirror that paints the tokens; it grows with its text.
 * ⌘Enter or Ctrl+Enter sends. A key an input method is still composing is its own: never a pick or a send. MentionText
 * draws a sent value, each token a link to the person. Inside a Field (`inField`) the textarea is the Field's control: its
 * label and hint name it.
 *
 *   <MentionField label="Comment" people={team} value={v} onValueChange={setV} onSubmit={send} />
 */
export type MentionPerson = { id: string; name: string; detail?: string | undefined; photo?: string | undefined };
type Mark = { start: number; end: number; id: string };
const MENTION_FIELD_LABELS = { list: "People", none: "No one matches" };

/** The value's text as shown (each `<@id>` as "@Name") and where its tokens are. */
export function parseMentions(value: string, people: MentionPerson[]): { text: string; marks: Mark[] } {
  const marks: Mark[] = [];
  let text = "";
  let last = 0;
  for (const m of value.matchAll(/<@([\w-]+)>/g)) {
    text += value.slice(last, m.index);
    const who = people.find((p) => p.id === m[1]);
    const shown = `@${who?.name ?? m[1]}`;
    marks.push({ start: text.length, end: text.length + shown.length, id: m[1]! });
    text += shown;
    last = m.index! + m[0].length;
  }
  return { text: text + value.slice(last), marks };
}
const serialize = (text: string, marks: Mark[]) => {
  let out = "", at = 0;
  for (const m of [...marks].sort((a, b) => a.start - b.start)) (out += text.slice(at, m.start) + `<@${m.id}>`), (at = m.end);
  return out + text.slice(at);
};
/** The marks after an edit: the edited stretch is found by the common start and end; a token it touched is gone. */
function remark(was: string, now: string, marks: Mark[]): Mark[] {
  let p = 0;
  while (p < was.length && p < now.length && was[p] === now[p]) p++;
  let s = 0;
  while (s < was.length - p && s < now.length - p && was[was.length - 1 - s] === now[now.length - 1 - s]) s++;
  const end = was.length - s, delta = now.length - was.length;
  return marks.flatMap((m) => (m.end <= p ? [m] : m.start >= end ? [{ ...m, start: m.start + delta, end: m.end + delta }] : []));
}
/** The @query the caret is in, if any: an @ at the start or after a space, then up to 24 characters with no line break. */
function queryAt(text: string, caret: number, marks: Mark[]) {
  const before = text.slice(0, caret);
  const at = before.lastIndexOf("@");
  if (at < 0 || (at > 0 && !/\s/.test(before[at - 1]!)) || marks.some((m) => at >= m.start && at < m.end)) return null;
  const q = before.slice(at + 1);
  return q.length <= 24 && !/[\n@]/.test(q) && !/\s{2}/.test(q) ? { at, q } : null;
}
const bold = (name: string, q: string) => {
  const i = q ? name.toLowerCase().indexOf(q.toLowerCase()) : -1;
  return i < 0 ? name : <>{name.slice(0, i)}<b className="font-[number:var(--ns-weight-medium)]">{name.slice(i, i + q.length)}</b>{name.slice(i + q.length)}</>;
};

type MentionFieldProps = {
  /** names the field to a screen reader */
  label: string;
  people: MentionPerson[];
  /** the text, with each mention as `<@id>` */
  value: string;
  onValueChange: (value: string) => void;
  /** ⌘Enter or Ctrl+Enter */
  onSubmit?: ((value: string) => void) | undefined;
  placeholder?: string | undefined;
  /** where the caret starts (a draft picked up where it was left) */
  caret?: number | undefined;
  /** the fewest lines it shows (3) */
  rows?: number | undefined;
  labels?: Partial<typeof MENTION_FIELD_LABELS> | undefined;
  /** inside a Field: the textarea is the Field's control, named by its label and described by its hint (off by default) */
  inField?: boolean | undefined;
  className?: string | undefined;
};

const FIELD_TEXT = "px-3 py-2.5 text-[length:var(--ns-text-body)] pointer-coarse:text-[length:var(--ns-text-input)] leading-[var(--ns-lead-body)] whitespace-pre-wrap break-words [overflow-wrap:anywhere] font-[family-name:var(--ns-font-body)]";

const MentionField = React.forwardRef<HTMLDivElement, MentionFieldProps & Omit<React.HTMLAttributes<HTMLDivElement>, keyof MentionFieldProps>>(function MentionField({ label, people, value, onValueChange, onSubmit, placeholder, caret: startCaret, rows = 3, labels, inField = false, className, ...restProps }, ref) {
  const L = { ...MENTION_FIELD_LABELS, ...labels };
  const { text, marks } = React.useMemo(() => parseMentions(value, people), [value, people]);
  const area = React.useRef<HTMLTextAreaElement>(null);
  const mirror = React.useRef<HTMLDivElement>(null);
  const [caret, setCaret] = React.useState(startCaret ?? -1);
  const [active, setActive] = React.useState(0);
  const [closed, setClosed] = React.useState<number | null>(null);
  const [landed, setLanded] = React.useState<string | null>(null);
  const [anchor, setAnchor] = React.useState<{ left: number; top: number } | null>(null);
  const listId = React.useId();
  const q = caret >= 0 ? queryAt(text, caret, marks) : null;
  const found = q ? people.filter((p) => p.name.toLowerCase().split(/\s+/).some((w) => w.startsWith(q.q.toLowerCase())) || p.name.toLowerCase().startsWith(q.q.toLowerCase())).slice(0, 5) : [];
  const open = !!q && closed !== q.at;
  const pickIndex = Math.min(active, Math.max(0, found.length - 1));
  useIsomorphicLayoutEffect(() => {
    const at = mirror.current?.querySelector<HTMLElement>("[data-at]");
    setAnchor(at ? { left: at.offsetLeft, top: at.offsetTop + at.offsetHeight } : null);
  }, [open, q?.at, text]);
  /* the field grows with its text, and follows the mirror when it reflows without a keystroke (the web font landing,
     a new width), so the caret reaches every line the mirror draws */
  useIsomorphicLayoutEffect(() => {
    const a = area.current, m = mirror.current;
    if (!a || !m) return;
    const fit = () => void (a.style.height = `${m.offsetHeight}px`);
    fit();
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(fit);
    ro?.observe(m);
    return () => ro?.disconnect();
  }, [text]);
  const commit = (nextText: string, nextMarks: Mark[], nextCaret: number) => {
    onValueChange(serialize(nextText, nextMarks));
    requestAnimationFrame(() => {
      area.current?.setSelectionRange(nextCaret, nextCaret);
      setCaret(nextCaret);
    });
  };
  const pick = (p: MentionPerson) => {
    if (!q) return;
    const shown = `@${p.name}`, tail = text.slice(caret);
    const space = tail.startsWith(" ") ? "" : " ";
    const nextText = text.slice(0, q.at) + shown + space + tail;
    const shift = shown.length + space.length - (caret - q.at);
    const nextMarks = [...marks.map((m) => (m.start >= caret ? { ...m, start: m.start + shift, end: m.end + shift } : m)), { start: q.at, end: q.at + shown.length, id: p.id }];
    setLanded(`${q.at}:${p.id}`);
    commit(nextText, nextMarks, q.at + shown.length + 1);
    setActive(0);
  };
  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    /* a key an input method is still composing (Safari: keyCode 229) is its own: never a pick, a close or a send */
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (open && found.length) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") return e.preventDefault(), setActive((pickIndex + (e.key === "ArrowDown" ? 1 : found.length - 1)) % found.length);
      if (e.key === "Enter" || e.key === "Tab") return e.preventDefault(), pick(found[pickIndex]!);
    }
    if (open && e.key === "Escape") return e.preventDefault(), e.stopPropagation(), setClosed(q!.at);
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) return e.preventDefault(), onSubmit?.(value);
    /* Backspace into a token selects it first; the next Backspace removes it whole */
    const a = e.currentTarget;
    if (e.key === "Backspace" && a.selectionStart === a.selectionEnd) {
      const m = marks.find((x) => x.end === a.selectionStart || (a.selectionStart! > x.start && a.selectionStart! < x.end));
      if (m) {
        e.preventDefault();
        a.setSelectionRange(m.start, m.end);
      }
    }
  };
  const painted: React.ReactNode[] = [];
  let at = 0;
  for (const m of [...marks].sort((x, y) => x.start - y.start)) {
    painted.push(text.slice(at, m.start));
    const fresh = landed === `${m.start}:${m.id}`;
    const who = people.find((p) => p.id === m.id);
    painted.push(
      <span key={`${m.start}:${m.id}`} data-ns-still={fresh ? "" : undefined} className={cn("rounded-[var(--ns-radius-xs)] bg-[var(--ns-signal-wash)] text-[var(--ns-signal-ink)] shadow-[0_0_0_2px_var(--ns-signal-wash)]", fresh && "animate-[ns-wash-in_var(--ns-time-fast)_var(--ns-ease-out)]")}>
        {/* the face stands where the @ is, its end on the @'s end so it meets the name in any font (Inter's @ is wider
            than Geist's); the @ stays, unseen, so the mirror keeps the textarea's widths */}
        <span data-slot="mention-face" className="relative inline-block">
          <span className="text-transparent">@</span>
          {who && (
            <span className={cn("absolute end-0 top-1/2 grid size-[1.05em] -translate-y-1/2 [&>[data-size]]:!size-full", fresh && "[animation:ns-chip-in_var(--ns-time-slow)_var(--ns-ease-out)_both]")}>
              <Avatar name={who.name} src={who.photo} size="xs" />
            </span>
          )}
        </span>
        {text.slice(m.start + 1, m.end)}
      </span>,
    );
    at = m.end;
  }
  const rest = text.slice(at);
  if (open && q && q.at >= at) painted.push(rest.slice(0, q.at - at), <span key="at" data-at="" className="text-[var(--ns-signal-ink)]">@{q.q}</span>, rest.slice(q.at - at + 1 + q.q.length));
  else painted.push(rest);
  return (
    <div {...restProps} ref={ref} data-slot="mention-field" className={cn("relative rounded-[var(--ns-radius-sm)] bg-[var(--ns-panel)] shadow-[inset_0_0_0_1px_var(--ns-field-edge)] [transition:box-shadow_var(--ns-time-fast)] focus-within:shadow-[inset_0_0_0_1px_var(--ns-signal),0_0_0_3px_color-mix(in_oklab,var(--ns-signal)_18%,transparent)]", className)}>
      <div ref={mirror} aria-hidden className={cn(FIELD_TEXT, "pointer-events-none text-[var(--ns-ink)]")} style={{ minHeight: `calc(${rows} * var(--ns-lead-body) + 20px)` }}>
        {painted}
        {text ? "​" : <span className="text-[var(--ns-ink-3)]">{placeholder}</span>}
      </div>
      <Control
        inField={inField}
        ref={area}
        aria-label={inField ? undefined : label}
        /* a textarea keeps its own role (textbox): a combobox role is not allowed on it (axe aria-allowed-role); the pick list is named by haspopup and controls */
        aria-haspopup="listbox"
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && found.length ? `${listId}-${pickIndex}` : undefined}
        value={text}
        spellCheck
        onChange={(e) => {
          const next = e.target.value;
          setClosed(null);
          setActive(0);
          setLanded(null);
          setCaret(e.target.selectionStart);
          onValueChange(serialize(next, remark(text, next, marks)));
        }}
        onSelect={(e) => setCaret(e.currentTarget.selectionStart)}
        onBlur={() => window.setTimeout(() => setCaret(-1), 120)}
        onKeyDown={onKey}
        className={cn(FIELD_TEXT, "pointer-coarse:text-[length:var(--ns-text-input)] absolute inset-0 resize-none overflow-hidden bg-transparent text-transparent caret-[var(--ns-ink)] outline-hidden selection:bg-[color-mix(in_oklab,var(--ns-signal)_28%,transparent)] selection:text-transparent")}
      />
      {open && (
        <div
          id={listId}
          role="listbox"
          aria-label={L.list}
          data-slot="mention-list"
          data-ns-moves=""
          className="absolute z-[3] w-[min(300px,100%)] origin-top rounded-[var(--ns-radius-float)] bg-[var(--ns-raised)] p-[var(--ns-menu-pad)] shadow-[var(--ns-shadow-float)] animate-[ns-menu-in_var(--ns-time-normal)_var(--ns-ease-out)]"
          style={{ left: Math.max(0, (anchor?.left ?? 12) - 12), top: (anchor?.top ?? 40) + 6 }}
        >
          {found.length ? (
            found.map((p, i) => (
              <div
                key={p.id}
                id={`${listId}-${i}`}
                role="option"
                aria-label={p.detail ? `${p.name}, ${p.detail}` : p.name}
                aria-selected={i === pickIndex}
                onPointerDown={(e) => (e.preventDefault(), pick(p))}
                onPointerEnter={() => setActive(i)}
                className={cn("flex cursor-pointer items-center gap-2.5 rounded-[var(--ns-radius-menu-row)] px-2 py-1.5 [transition:background-color_var(--ns-time-fast)]", i === pickIndex && "bg-[var(--ns-hover)]")}
              >
                <Avatar name={p.name} src={p.photo} size="md" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[length:var(--ns-text-body)] text-[var(--ns-ink)]">{bold(p.name, q!.q)}</span>
                  {p.detail && <span className="truncate text-[length:var(--ns-text-meta)] text-[var(--ns-ink-3)]">{p.detail}</span>}
                </span>
                {i === pickIndex && <CornerDownLeft aria-hidden className="size-3.5 shrink-0 text-[var(--ns-ink-3)]" />}
              </div>
            ))
          ) : (
            <p className="m-0 px-2 py-1.5 text-[length:var(--ns-text-small)] text-[var(--ns-ink-3)]">{L.none}</p>
          )}
        </div>
      )}
    </div>
  );
});

/** The textarea, or inside a Field its control (the Field's label and hint wired to it). */
const Control = React.forwardRef<HTMLTextAreaElement, React.ComponentPropsWithoutRef<"textarea"> & { inField: boolean }>(function Control({ inField, ...rest }, ref) {
  if (!inField) return <textarea ref={ref} {...rest} className={cn(rest.className, "pointer-coarse:text-[length:var(--ns-text-input)]")} />;
  return <BaseField.Control render={<textarea ref={ref} />} {...(rest as React.ComponentPropsWithoutRef<"input">)} />;
});

type MentionTextProps = { value: string; people: MentionPerson[]; href?: ((person: MentionPerson) => string) | undefined; className?: string | undefined };
/** A sent value: its mentions as tokens, each a link to the person (`href`), or plain tokens without one. */
const MentionText = React.forwardRef<HTMLSpanElement, MentionTextProps & Omit<React.HTMLAttributes<HTMLSpanElement>, keyof MentionTextProps>>(function MentionText({ value, people, href, className, ...rest }, ref) {
  const { text, marks } = parseMentions(value, people);
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const m of marks) {
    out.push(text.slice(at, m.start));
    const p = people.find((x) => x.id === m.id);
    const look = "rounded-[var(--ns-radius-xs)] bg-[var(--ns-signal-wash)] px-0.5 text-[var(--ns-signal-ink)] no-underline shadow-[0_0_0_1px_var(--ns-signal-wash)]";
    out.push(p && href ? <Link key={m.start} href={href(p)} className={cn(look, "hover:underline")}>{text.slice(m.start, m.end)}</Link> : <span key={m.start} className={look}>{text.slice(m.start, m.end)}</span>);
    at = m.end;
  }
  out.push(text.slice(at));
  return <span {...rest} ref={ref} data-slot="mention-text" className={cn("whitespace-pre-wrap", className)}>{out}</span>;
});

export { MentionField, MentionText, MENTION_FIELD_LABELS, type MentionFieldProps };
