// Notchset shortcut-sheet 1.0.0 · https://notchset.dev/changelog
"use client";
import * as React from "react";
import { useControllableOpen } from "@/lib/notchset/controllable";
import { cn } from "@/lib/utils";
import { buttonBase, buttonIntents, buttonSizes } from "@/lib/notchset/button-class";
import { Dialog as Base } from "@base-ui/react/dialog";
import { Search } from "@/lib/notchset/icons";
import { modalLevel, modalScrim } from "@/lib/notchset/modal";
import { useInStage, useSurfaceContainer } from "@/lib/notchset/portal";
import { KeyboardHint } from "@/components/ui/notchset/keyboard-hint";
import { hintProps, type Shortcut } from "@/components/ui/notchset/key-cap-parts";
import { asCtrl, capsOf, isApple, keyCap, keyCapTone } from "@/components/ui/notchset/key-cap-parts";
import { SearchField } from "@/components/ui/notchset/search-field";
import { inField, layerOpen } from "@/lib/notchset/layers";
import { fill, fillNodes } from "@/lib/notchset/words";
import { FIELD, FieldFrame, useFieldText, type FieldShared, type FieldSize } from "@/components/ui/notchset/field-parts";

/*
 * Shortcut sheet: every key an app binds, in groups, fed by the one command list (the palette's `Command` rows) so it
 * prints only rows that carry keys, the keys that work. It is drawn in the palette's frame and motion: 640, corner 12,
 * the ring and the dialog shadow, a 48 search row on top with a hairline under it, no title and no close key; then one
 * column of groups (12/16 heads in ink-3) whose rows are 36, corner 8, the label 14/20 ink at the start and the keys at
 * the end. ? opens it (⌘/ in a text field); Search filters by words or key; a key pressed on the list lights its row
 * with the hover wash and says what it does.
 *
 *   <ShortcutSheet open={open} onOpenChange={setOpen} groups={[["Anywhere", [["⌘K", "Search and commands"], [{ keys: "G", then: "P" }, "Go to Projects"]]]]} />
 */
/** a row: its keys, what they do, and optionally the key map's id (printed as data-key, for a test to find) */
export type ShortcutGroup = [label: string, rows: [keys: Shortcut, label: string, id?: string][]];
/** a row of the one command list (the palette's Command): only rows with a shortcut are shown */
type ShortcutCommand = { id?: string | undefined; label: string; group: string; shortcut?: Shortcut | undefined };
type ShortcutSheetProps = {
  /** the one command list (CommandMenu's commands); the sheet shows its rows that carry keys, grouped */
  commands?: readonly ShortcutCommand[] | undefined;
  /** the groups as they are (a host with no command list) */
  groups?: ShortcutGroup[] | undefined;
  /** classes for the dialog's surface */
  className?: string | undefined;
  /** open (controlled, with onOpenChange); leave it out and use defaultOpen for a sheet that keeps its own state */
  open?: boolean | undefined;
  /** opened on arrival when uncontrolled */
  defaultOpen?: boolean | undefined;
  onOpenChange?: ((open: boolean) => void) | undefined;
  /** What the sheet is, said to a screen reader; says how to open the sheet when left out. */
  description?: React.ReactNode;
  /** Bind ? (outside fields) and ⌘/ (anywhere) to open it. On by default; turn off where the host binds them. */
  bindKeys?: boolean | undefined;
  /** its built-in words (SHORTCUT_SHEET_LABELS) */
  labels?: Partial<ShortcutSheetLabels> | undefined;
};
/** The sheet's words, over the English defaults: `{key}` is the key that opens it, `{query}` what was typed. */
const SHORTCUT_SHEET_LABELS = {
  title: "Keyboard shortcuts",
  description: "Everything you do with a mouse, you can do from here. Open this sheet with {key} anywhere.",
  find: "Search",
  list: "Shortcuts",
  nothing: "No shortcut for “{query}”. Try “next”, “new” or a key like J.",
};
type ShortcutSheetLabels = typeof SHORTCUT_SHEET_LABELS;

/* a layer already open over the page keeps its keys (layers.ts) */

/** Opens the sheet with ? (never while typing) and ⌘/ (also inside a field), while mounted. */
export function useShortcutSheetKeys(open: () => void, on = true) {
  const latest = React.useRef(open);
  React.useEffect(() => {
    latest.current = open;
  });
  React.useEffect(() => {
    if (!on) return;
    const down = (e: KeyboardEvent) => {
      if (e.isComposing || e.defaultPrevented) return;
      const slash = (e.metaKey || e.ctrlKey) && !e.altKey && e.key === "/";
      const q = e.key === "?" && !e.metaKey && !e.ctrlKey && !e.altKey && !inField(e.target);
      if (!slash && !q) return;
      if (layerOpen()) return;
      e.preventDefault();
      latest.current();
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [on]);
}

/** One spelling for a key, from caps or a press: ⇧ ⌥ ⌘, ↵, arrows, Space, Esc, letters upper case. */
const normal = (k: string) =>
  k
    .replace(/Shift\s?/g, "⇧")
    .replace(/Alt\s?|Option\s?/g, "⌥")
    .replace(/Ctrl\s?|Cmd\s?/g, "⌘")
    .replace(/Enter|Return/g, "↵")
    .replace(/Escape/g, "Esc")
    .replace(/\s+/g, "")
    .toUpperCase();
const NAMED: Record<string, string> = { Enter: "↵", ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓", Backspace: "⌫", " ": "SPACE", Escape: "ESC", Tab: "TAB" };
function chordOf(e: React.KeyboardEvent) {
  const k = NAMED[e.key] ?? (e.key.length === 1 ? e.key.toUpperCase() : e.key.toUpperCase());
  const sym = e.key.length === 1 && !/[a-z]/i.test(e.key);
  return `${e.metaKey || e.ctrlKey ? "⌘" : ""}${e.altKey ? "⌥" : ""}${e.shiftKey && !sym ? "⇧" : ""}${k}`;
}
const keyText = (s: Shortcut) => (typeof s === "string" ? s : `${s.keys} ${s.then ?? ""}`);
const said = (s: Shortcut) => (typeof s === "string" ? s : s.then ? `${s.keys} then ${s.then}` : s.keys);

function Marked({ text, q }: { text: string; q: string }) {
  const i = q ? text.toLowerCase().indexOf(q) : -1;
  if (i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <mark className="rounded-[var(--ns-radius-xs)] bg-[var(--ns-selected)] text-[var(--ns-ink)]">{text.slice(i, i + q.length)}</mark>
      {text.slice(i + q.length)}
    </>
  );
}

const ShortcutSheet = React.forwardRef<HTMLDivElement, ShortcutSheetProps>(function ShortcutSheet({ commands, groups: groupsProp, open: openProp, defaultOpen, onOpenChange, description, bindKeys = true, labels, className }, ref) {
  const L = { ...SHORTCUT_SHEET_LABELS, ...labels };
  const groups = React.useMemo(() => groupsProp ?? groupsOf(commands ?? []), [groupsProp, commands]);
  const [open, setOpen] = useControllableOpen({ open: openProp, defaultOpen, onOpenChange });
  const field = React.useRef<HTMLInputElement>(null);
  const portalContainer = useSurfaceContainer();
  const inStage = useInStage();
  const [q, setQ] = React.useState("");
  const [hit, setHit] = React.useState<{ id: string; n: number } | null>(null);
  const [live, setLive] = React.useState("");
  const list = React.useRef<HTMLDivElement>(null);
  const pendingG = React.useRef(0);
  useShortcutSheetKeys(() => setOpen(true), bindKeys && !open);
  const query = q.trim().toLowerCase();
  const shown = groups
    .map(([label, rows]) => [label, rows.map((r, i) => ({ id: `${label}:${i}`, keys: r[0], label: r[1], key: r[2] })).filter((r) => !query || r.label.toLowerCase().includes(query) || normal(keyText(r.keys)).replace(/\s/g, "") === normal(query))] as const)
    .filter(([, rows]) => rows.length);
  const change = (o: boolean) => {
    if (!o) {
      setQ("");
      setHit(null);
      setLive("");
    }
    setOpen(o);
  };
  const tryKey = (e: React.KeyboardEvent) => {
    if (inField(e.target) || ["Escape", "Tab", "Meta", "Control", "Shift", "Alt"].includes(e.key)) return;
    const c = chordOf(e);
    const all = groups.flatMap(([label, rows]) => rows.map((r, i) => ({ id: `${label}:${i}`, keys: r[0], label: r[1] })));
    let rows = Date.now() - pendingG.current < 1500 ? all.filter((r) => typeof r.keys !== "string" && normal(r.keys.keys) === "G" && r.keys.then && normal(r.keys.then) === c) : [];
    if (!rows.length) rows = all.filter((r) => typeof r.keys === "string" && normal(r.keys) === c);
    pendingG.current = c === "G" ? Date.now() : 0;
    if (!rows.length && c === "G" && all.some((r) => typeof r.keys !== "string" && normal(r.keys.keys) === "G")) {
      e.preventDefault();
      return setLive("G … now a page’s letter");
    }
    if (!rows.length) return setLive(`${c} isn’t bound here.`);
    e.preventDefault();
    const r = rows[0]!;
    setHit((h) => ({ id: r.id, n: (h?.n ?? 0) + 1 }));
    setLive(`${said(r.keys)}: ${r.label}`);
    requestAnimationFrame(() => list.current?.querySelector(`[data-row="${CSS.escape(r.id)}"]`)?.scrollIntoView({ block: "nearest" }));
  };
  return (
    <Base.Root open={open} onOpenChange={change} modal={!inStage}>
      <Base.Portal container={portalContainer}>
        <Base.Backdrop className={cn(modalScrim, "in-data-ns-stage-layer:bg-transparent")} />
        <Base.Popup
          ref={ref}
          data-slot="shortcut-sheet"
          aria-label={L.title}
          initialFocus={field}
          className={cn(
            "fixed top-28 start-1/2 flex max-h-[calc(100dvh-136px)] w-[min(640px,calc(100vw-48px))] -translate-x-1/2 flex-col overflow-hidden rounded-[calc(var(--ns-radius)*1.2)] bg-[var(--ns-raised)] shadow-[0_0_0_1px_var(--ns-line),var(--ns-shadow-dialog)] outline-hidden rtl:translate-x-1/2 phone:top-2 phone:w-[calc(100vw-24px)] in-data-ns-stage-layer:absolute in-data-ns-stage-layer:top-6 in-data-ns-stage-layer:max-h-[calc(100%-48px)] in-data-ns-stage-layer:w-[min(640px,calc(100%-24px))]",
            "[animation:ns-palette-in_var(--ns-time-normal)_var(--ns-ease-out)] data-ending-style:[animation:ns-palette-out_var(--ns-time-fast)_var(--ns-ease-exit)_forwards] less-motion:[animation:none]!",
            modalLevel.surface,
            className,
          )}
        >
          <Base.Description className="sr-only">{description ?? fillNodes(L.description, { key: "?" })}</Base.Description>
          {/* the palette's search row: a 16 glyph, the input with no box, a hairline under it */}
          <div className="flex h-12 shrink-0 items-center gap-2 border-b border-[var(--ns-line)] px-4 text-[var(--ns-ink-3)] has-[input:focus-visible]:[outline:var(--ns-focus-width)_solid_var(--ns-signal)] has-[input:focus-visible]:[outline-offset:calc(-1*var(--ns-focus-width))]">
            <Search aria-hidden className="size-4 shrink-0" />
            <input
              ref={field}
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={L.find}
              aria-label={L.find}
              className="min-w-0 flex-1 bg-transparent text-[length:var(--ns-text-input)] pointer-coarse:text-[length:var(--ns-text-input)] text-[var(--ns-ink)] outline-hidden placeholder:text-[var(--ns-ink-3)] [&::-webkit-search-cancel-button]:hidden"
              onKeyDown={(e) => {
                if (e.key !== "ArrowDown") return;
                e.preventDefault();
                list.current?.focus();
              }}
            />
          </div>
          {/* the list takes keys to try (focus it, ↓ from Search, press one): one column, inset 6 */}
          <div ref={list} tabIndex={0} role="region" aria-label={L.list} onKeyDown={tryKey} className="min-h-0 overflow-auto overscroll-contain p-1.5 outline-hidden ns-thin-scroll ns-focus-inset">
            {shown.map(([label, rows]) => (
              <section key={label} aria-label={label} className="flex flex-col pb-1.5 last:pb-0">
                <h3 className="m-0 px-2 pt-2 pb-1 text-[length:var(--ns-text-meta)] font-[number:var(--ns-weight-regular)] text-[var(--ns-ink-3)]">{label}</h3>
                {rows.map((r) => (
                  <div
                    key={r.id}
                    data-row={r.id}
                    data-key={r.key}
                    data-hit={hit?.id === r.id || undefined}
                    className="flex min-h-9 items-center justify-between gap-3 rounded-[var(--ns-radius-sm)] px-2 text-[length:var(--ns-text-body)] text-[var(--ns-ink)] data-hit:bg-[var(--ns-hover)]"
                  >
                    <span className="min-w-0">
                      <Marked text={r.label} q={query} />
                    </span>
                    <KeyboardHint {...hintProps(r.keys)} className="shrink-0" />
                  </div>
                ))}
              </section>
            ))}
            {!shown.length && <p className="m-0 px-4 py-7 text-center text-[length:var(--ns-text-meta)] text-[var(--ns-ink-3)]">{fill(L.nothing, { query: q.trim() })}</p>}
          </div>
          <p aria-live="polite" className="sr-only">
            {live}
          </p>
        </Base.Popup>
      </Base.Portal>
    </Base.Root>
  );
});

/** The one command list as the sheet's groups: only rows that carry keys, in the list's order, grouped. */
function groupsOf(commands: readonly ShortcutCommand[]): ShortcutGroup[] {
  const by = new Map<string, ShortcutGroup[1]>();
  for (const c of commands) if (c.shortcut) (by.get(c.group) ?? by.set(c.group, []).get(c.group)!).push([c.shortcut, c.label, c.id ?? c.label]);
  return [...by];
}

/* ---- The recorder: the sheet's rows, each one's keys a button that records new ones ---- */

/** A row the recorder can change: its id, what it does, its keys ("mod+shift+l"; mod is ⌘ on Apple, else Ctrl), and
 *  the keys it came with, for Reset. */
type ShortcutRecorderRow = { id: string; label: string; keys: string; defaultKeys?: string | undefined; /** a quiet line under the title */ detail?: string | undefined };
/* the field part's shared set; required has no empty state to refuse here (every row always holds its keys) */
type ShortcutRecorderProps = Omit<FieldShared, "required" | "size"> & {
  /** the keys on the ladder: sm (the default here, a row's quiet key), md or lg */
  size?: FieldSize | undefined;
  /** the app's key map, one group of rows */
  rows: ShortcutRecorderRow[];
  /** a new chord for a row (and on a swap the old row's). Return a promise to save; a refusal puts the keys back. */
  onRebind?: ((id: string, chord: string) => void | Promise<unknown>) | undefined;
  /** a row ready to record at first paint, without taking focus (a stage that shows recording at rest) */
  defaultRecording?: string | undefined;
  /** the browser's own chords it refuses, with what each does; the defaults: tabs, windows, quit, address, reload */
  reserved?: Record<string, string> | undefined;
  /** its built-in words (SHORTCUT_RECORDER_LABELS) */
  labels?: Partial<ShortcutRecorderLabels> | undefined;
  className?: string | undefined;
  "data-slot"?: string | undefined;
};
const FADE = "[animation:ns-fade_var(--ns-time-fast)_var(--ns-ease-out)_both]";
/** The recorder's words: `{row}` a row, `{keys}`/`{old}` its chords aloud, `{owner}` a chord's row, `{does}` the
 *  browser's use of it, `{key}` an unbindable key. */
const SHORTCUT_RECORDER_LABELS = {
  title: "Keyboard shortcuts",
  find: "Find a shortcut",
  nothing: "No shortcut matches “{query}”.",
  change: "{row}: {keys}. Change shortcut",
  recording: "Recording a shortcut for {row}. Press the keys; Esc cancels",
  press: "Press keys…",
  reset: "Reset",
  resetName: "Reset {row} to {keys}",
  taken: "Taken by",
  keepLooking: "Keep looking",
  swap: "Swap",
  clash: "{keys} is {owner}’s. Pick another.",
  pickAnother: "Pick another",
  now: "{row} is now {keys}",
  swapped: "{row} is now {keys}; {owner} is {old}",
  back: "{row} is back to {keys}",
  keeps: "{row} keeps {keys}",
  already: "{row} is already {keys}",
  refused: "{keys} {does} in your browser; pick another",
  notAKey: "{key} can’t be a shortcut; try a letter or a digit with {mod}",
  failed: "Couldn’t save; {rows}.",
  stillIs: "{row} is still {keys}",
  lit: "{keys}: {row}",
};
type ShortcutRecorderLabels = typeof SHORTCUT_RECORDER_LABELS;
const RESERVED_CHORDS: Record<string, string> = {
  "mod+w": "closes the tab",
  "mod+t": "opens a tab",
  "mod+n": "opens a window",
  "mod+q": "quits the browser",
  "mod+l": "goes to the address bar",
  "mod+r": "reloads the page",
  "mod+shift+n": "opens a private window",
  "mod+shift+t": "reopens a tab",
};
const MODS = ["mod", "alt", "shift"];
const MOD_CODES = new Set(["ShiftLeft", "ShiftRight", "ControlLeft", "ControlRight", "AltLeft", "AltRight", "MetaLeft", "MetaRight"]);
const CODE_KEYS: Record<string, string> = { Slash: "/", Period: ".", Comma: ",", BracketLeft: "[", BracketRight: "]", Semicolon: ";", Quote: "'", Backquote: "`", Minus: "-", Equal: "=", Space: "space", Enter: "enter" };
/** The physical key (e.code), whatever the layout prints on it: KeyL is "l" on any keyboard. */
function keyOfCode(code: string) {
  const m = /^Key([A-Z])$/.exec(code) ?? /^Digit(\d)$/.exec(code);
  return m ? m[1]!.toLowerCase() : (CODE_KEYS[code] ?? null);
}
/** A key press as a stored chord: "mod+shift+l"; without `key`, only the modifiers held. */
function storedChord(e: { metaKey: boolean; ctrlKey: boolean; altKey: boolean; shiftKey: boolean }, apple: boolean, key?: string | null) {
  return [(apple ? e.metaKey : e.ctrlKey) && "mod", e.altKey && "alt", e.shiftKey && "shift", key].filter(Boolean).join("+");
}
/** A stored chord as caps: "mod+shift+l" is ⌘⇧L (Ctrl Shift L off Apple); modifiers alone print every one. */
function printChord(chord: string) {
  const parts = chord ? chord.split("+") : [];
  const glyph: Record<string, string> = { mod: "⌘", alt: "⌥", shift: "⇧" };
  const key = parts.find((p) => !MODS.includes(p));
  const mods = MODS.filter((m) => parts.includes(m)).map((m) => glyph[m]).join("");
  return mods + (key === undefined ? "" : key === "space" ? "Space" : key === "enter" ? "↵" : key.toUpperCase());
}
/** A stored chord said aloud: "Command Shift L" on Apple, "Ctrl Shift L" elsewhere. */
function sayChord(chord: string, apple: boolean) {
  const p = printChord(chord);
  return (apple ? p.replace(/⌘/g, "Command ").replace(/⌥/g, "Option ").replace(/⇧/g, "Shift ") : asCtrl(p).replace(/⌃/g, "Ctrl ")).replace(/\s+/g, " ").trim();
}
const noSubscribe = () => () => {};
const coarse = () => typeof matchMedia !== "undefined" && matchMedia("(pointer: coarse)").matches;
function useCoarse() {
  return React.useSyncExternalStore(
    (f) => {
      if (typeof matchMedia === "undefined") return () => {};
      const q = matchMedia("(pointer: coarse)");
      q.addEventListener?.("change", f);
      return () => q.removeEventListener?.("change", f);
    },
    coarse,
    () => false,
  );
}

const ShortcutRecorder = React.forwardRef<HTMLDivElement, ShortcutRecorderProps & Omit<React.HTMLAttributes<HTMLDivElement>, keyof ShortcutRecorderProps>>(function ShortcutRecorder({ label, hint, error, disabled, reason, size = "sm", name, rows: given, onRebind, defaultRecording, reserved = RESERVED_CHORDS, labels, className, "data-slot": slot = "shortcut-recorder" , ...rest }, ref) {
  /* the shared field set: a label above, the line under (error, reason, hint), read with the rows */
  const text = useFieldText({ label, hint, error, disabled, reason });
  const L = { ...SHORTCUT_RECORDER_LABELS, ...labels };
  const apple = React.useSyncExternalStore(noSubscribe, isApple, () => false);
  const touch = useCoarse();
  /* the key map as the host gave it, with the changes made here on top until it hands back new rows */
  const [seed, setSeed] = React.useState(given);
  const [keys, setKeys] = React.useState<Record<string, string>>({});
  if (seed !== given) {
    setSeed(given);
    setKeys({});
  }
  const rows = given.map((r) => ({ ...r, keys: keys[r.id] ?? r.keys, defaultKeys: r.defaultKeys ?? r.keys }));
  const row = (id: string) => rows.find((r) => r.id === id)!;
  const [rec, setRec] = React.useState<string | null>(defaultRecording ?? null);
  /* recording at rest, set by the host: it took no focus, so a press on it keeps it recording, now with focus */
  const [ready, setReady] = React.useState(defaultRecording != null);
  const [held, setHeld] = React.useState("");
  const [clash, setClash] = React.useState<{ chord: string; owner: string } | null>(null);
  const [lit, setLit] = React.useState<string | null>(null);
  const [said, setSaid] = React.useState<{ text: string; bad?: boolean } | null>(null);
  const [find, setFind] = React.useState("");
  const btns = React.useRef<Record<string, HTMLButtonElement | null>>({});
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  React.useEffect(() => () => clearTimeout(timer.current), []);
  const say = (k: string) => sayChord(k, apple);
  const flash = (id: string) => {
    clearTimeout(timer.current);
    setLit(id);
    timer.current = setTimeout(() => setLit((l) => (l === id ? null : l)), 1400);
  };
  const stop = (id: string, refocus = true) => {
    setRec(null);
    setReady(false);
    setHeld("");
    setClash(null);
    if (refocus) requestAnimationFrame(() => btns.current[id]?.focus());
  };
  const apply = (changes: Record<string, string>, ok: string) => {
    const before = Object.fromEntries(Object.keys(changes).map((id) => [id, row(id).keys]));
    setKeys((k) => ({ ...k, ...changes }));
    setSaid({ text: ok });
    const saves = Object.entries(changes).map(([id, chord]) => onRebind?.(id, chord));
    if (!saves.some((p) => p && typeof (p as Promise<unknown>).then === "function")) return;
    Promise.all(saves).catch(() => {
      setKeys((k) => ({ ...k, ...before }));
      setSaid({ text: fill(L.failed, { rows: Object.keys(before).map((id) => fill(L.stillIs, { row: row(id).label, keys: say(before[id]!) })).join(", ") }), bad: true });
    });
  };
  const record = (id: string, e: React.KeyboardEvent) => {
    /* Tab leaves the row unrecorded and moves on, as Tab does */
    if (e.key === "Tab") return stop(id, false);
    e.preventDefault();
    const r = row(id);
    if (e.key === "Escape") {
      setLit(null);
      setSaid({ text: fill(L.keeps, { row: r.label, keys: say(r.keys) }) });
      return stop(id);
    }
    if (MOD_CODES.has(e.code)) return setHeld(storedChord(e, apple));
    const key = keyOfCode(e.code);
    if (!key) return setSaid({ text: fill(L.notAKey, { key: e.key, mod: apple ? "⌘" : "Ctrl" }), bad: true });
    const chord = storedChord(e, apple, key);
    setHeld(chord);
    setClash(null);
    setLit(null);
    if (reserved[chord]) return setSaid({ text: fill(L.refused, { keys: say(chord), does: reserved[chord]! }), bad: true });
    if (chord === r.keys) return (setSaid({ text: fill(L.already, { row: r.label, keys: say(chord) }) }), stop(id));
    const owner = rows.find((x) => x.keys === chord && x.id !== id);
    if (owner) {
      /* refused in the button and said in words under the card; it keeps recording */
      setClash({ chord, owner: owner.id });
      setLit(owner.id);
      setHeld("");
      setSaid({ text: fill(L.clash, { keys: say(chord), owner: owner.label }), bad: true });
      return;
    }
    apply({ [id]: chord }, fill(L.now, { row: r.label, keys: say(chord) }));
    flash(id);
    stop(id);
  };
  /* the sheet's own: with focus in the list, a bound chord lights its row */
  const tryKey = (e: React.KeyboardEvent) => {
    if (rec || inField(e.target)) return;
    const key = keyOfCode(e.code);
    const hit = key && rows.find((x) => x.keys === storedChord(e, apple, key));
    if (!hit) return;
    e.preventDefault();
    flash(hit.id);
    setSaid({ text: fill(L.lit, { keys: say(hit.keys), row: hit.label }) });
  };
  const q = find.trim().toLowerCase();
  const shown = rows.filter((r) => !q || r.label.toLowerCase().includes(q));
  return (
    <FieldFrame text={text} label={label} disabled={disabled}>
    <div {...rest} ref={ref} data-slot={slot} data-ns-recorder="" className={cn("flex w-[540px] max-w-full flex-col", className)}>
      {/* with a name, a plain form posts each row's chord under name.rowId */}
      {name ? rows.map((r) => <FIELD.Input key={r.id} type="hidden" name={`${name}.${r.id}`} value={r.keys} />) : null}
      <section aria-label={L.title} onKeyDown={tryKey} className="rounded-[var(--ns-radius-lg)] [corner-shape:var(--ns-corner)] bg-[var(--ns-panel)] shadow-[inset_0_0_0_1px_var(--ns-line),0_1px_2px_rgb(0_0_0/0.04)] forced-colors:outline forced-colors:outline-1 forced-colors:-outline-offset-1 forced-colors:outline-[CanvasText]">
        <header className="flex flex-wrap items-center gap-3 border-b border-[var(--ns-line-soft)] px-6 py-4 phone:px-4">
          <h3 className="m-0 flex-1 text-[length:var(--ns-text-body)] font-[number:var(--ns-weight-medium)] tracking-[-0.01em] text-[var(--ns-ink)]">{L.title}</h3>
          <SearchField value={find} onValueChange={setFind} placeholder={L.find} aria-label={L.find} size="sm" className="w-[220px] phone:w-full" />
        </header>
        <div role="group" aria-label={label ? undefined : L.title} aria-labelledby={text.labelId} aria-describedby={text.lineId} data-invalid={error ? "" : undefined} data-disabled={disabled ? "" : undefined} className="px-3 py-3 phone:px-2">
          {shown.map((r) => {
            const on = rec === r.id;
            const changed = r.keys !== r.defaultKeys;
            return (
              <div key={r.id} data-row={r.id}>
                <div data-lit={lit === r.id ? "" : undefined} className="flex min-h-11 items-center gap-3 rounded-[var(--ns-radius)] px-3 text-[var(--ns-ink)] [transition:background-color_var(--ns-time-fast)] data-lit:bg-[var(--ns-selected)]">
                  <span className="flex min-w-0 flex-1 flex-col py-2 [overflow-wrap:anywhere]">
                    <span>{r.label}</span>
                    {r.detail ? <span className="text-[length:var(--ns-text-small)] text-[var(--ns-ink-3)]">{r.detail}</span> : null}
                  </span>
                  {touch ? (
                    /* a phone has no keys to press: each row's keys read as they are */
                    <span data-slot="shortcut-recorder-keys" data-truncate="" role="img" aria-label={fill(L.lit, { keys: say(r.keys), row: r.label })} className="flex max-w-1/2 min-w-0 flex-wrap justify-end gap-0.5 [&>kbd]:max-w-full [&>kbd]:overflow-hidden">
                      {capsOf(apple ? printChord(r.keys) : asCtrl(printChord(r.keys))).map((c, i) => (
                        <kbd key={i} aria-hidden className={cn(keyCap, keyCapTone.surface)}>
                          {c}
                        </kbd>
                      ))}
                    </span>
                  ) : (
                    <>
                      {changed && !on && (
                        <button
                          type="button"
                          aria-label={fill(L.resetName, { row: r.label, keys: say(r.defaultKeys) })}
                          disabled={disabled}
                          onClick={() => (apply({ [r.id]: r.defaultKeys }, fill(L.back, { row: r.label, keys: say(r.defaultKeys) })), flash(r.id))}
                          className={cn(buttonBase, buttonSizes[size], buttonIntents.ghost)}
                        >
                          {L.reset}
                        </button>
                      )}
                      <button
                        ref={(el) => {
                          btns.current[r.id] = el;
                        }}
                        type="button"
                        data-slot="shortcut-recorder-key"
                        data-ns-press=""
                        data-keys={r.keys}
                        aria-label={on ? fill(L.recording, { row: r.label }) : fill(L.change, { row: r.label, keys: say(r.keys) })}
                        aria-pressed={on}
                        disabled={disabled}
                        onClick={() => {
                          if (on && ready) return setReady(false);
                          if (on) return stop(r.id);
                          setRec(r.id);
                          setReady(false);
                          setHeld("");
                          setClash(null);
                          setLit(null);
                          setSaid(null);
                        }}
                        onKeyDown={(e) => on && record(r.id, e)}
                        onKeyUp={(e) => on && !clash && MOD_CODES.has(e.code) && setHeld(storedChord(e, apple))}
                        onBlur={(e) => on && !ready && !clash && !e.currentTarget.closest("[data-ns-recorder]")?.contains(e.relatedTarget as Node | null) && stop(r.id, false)}
                        className={cn(
                          buttonBase,
                          buttonSizes[size],
                          on ? buttonIntents.tonal : buttonIntents.secondary,
                          FIELD.minHeight[size],
                          "h-auto min-w-28 justify-end px-2 [transition:background-color_var(--ns-time-fast),color_var(--ns-time-fast)]",
                        )}
                      >
                        <span className="grid justify-items-end [&>*]:col-start-1 [&>*]:row-start-1 [&_kbd]:rounded-[calc(var(--ns-radius-ladder-sm)-6px)]">
                          <span key={r.keys} aria-hidden={on || undefined} className={cn("inline-flex [transition:opacity_var(--ns-time-fast)]", FADE, on && "opacity-0")}>
                            <KeyboardHint keys={printChord(r.keys)} />
                          </span>
                          {on &&
                            (held ? (
                              <span className={cn("inline-flex", FADE)}>
                                <KeyboardHint keys={printChord(held)} held />
                              </span>
                            ) : (
                              <span className={cn("text-[length:var(--ns-text-small)]", clash ? "text-[var(--ns-bad-ink)]" : "text-[var(--ns-ink-3)]", FADE)}>{clash ? L.pickAnother : L.press}</span>
                            ))}
                        </span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
          {!shown.length && <p className="m-0 px-3 py-3 text-[length:var(--ns-text-small)] text-[var(--ns-ink-3)]">{fill(L.nothing, { query: find.trim() })}</p>}
        </div>
      </section>
      <p aria-live="polite" className={cn("m-0 mt-3 min-h-5 px-1 text-[length:var(--ns-text-small)] leading-5", said?.bad ? "text-[var(--ns-bad-ink)]" : "text-[var(--ns-ink-3)]")}>
        {said?.text}
      </p>
    </div>
    </FieldFrame>
  );
});

export { printChord, RESERVED_CHORDS, SHORTCUT_RECORDER_LABELS, SHORTCUT_SHEET_LABELS, ShortcutRecorder, ShortcutSheet, sayChord, type ShortcutRecorderLabels, type ShortcutRecorderProps, type ShortcutRecorderRow, type ShortcutSheetLabels, type ShortcutSheetProps };
