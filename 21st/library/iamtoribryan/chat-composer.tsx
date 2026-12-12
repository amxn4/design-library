// ChatComposer: the one chat input every Klarhimmel app uses (Felix 2026-10-22 18:37 on the /ws assistant: "make the chat input
// smaller and use the prefered design"; 18:48 the reference: Gemini's pill, + left, model picker and mic right, fully rounded).
// Also measured, one capture pass 18:4x: ChatGPT (one 52 px pill row, two rows once the text wraps), Lovable (text over a tool row).
// - One pill row: + | text | tools | send. Send keeps its place but shows only once there is text (or while answering).
// - Two rows (text over + , tools, send; a 28 px corner) when the text wraps, with chips, or with tools in a narrow box (< 28rem).
//   It stays two rows until the text is cleared, so it never flips back and forth while typing.
// - Grows with the text up to maxRows, then scrolls. No resize handle, no hint text under it.
// - Enter sends, Shift+Enter adds a line, a keystroke inside an IME composition is left alone.
// - Right side: the app's tools, a model picker (model), a mic for dictation (dictation) where send will be; send shows with text.
// - While the answer streams (busy) send becomes a quiet stop square (Felix 18:49, Gemini loading). Near maxLength a count shows; over it, send waits.
// Product logic (queueing while busy, pasted text as chips, drafts) stays in the app: it passes chips and tools in.
import { useEffect, useId, useLayoutEffect, useRef, useState, type ClipboardEvent, type ReactNode, type Ref } from 'react';
import { ArrowUp, ChevronDown, ChevronUp, Mic, Plus, Square, X } from 'lucide-react';
import { cn } from '../lib/utils';
import { Menu, MenuContent, MenuItem, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuSub, MenuTrigger } from './menu';

/** One line in the + menu: an action, or a submenu (items). Files picks files through the composer's own file input. */
/** The model picker on the right: the current model's short name, a menu of models, and an optional thinking level. */
export interface ComposerModel {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; short?: string; description?: string; tag?: string }[];
  thinking?: { label?: string; value: string; onChange: (value: string) => void; options: { value: string; label: string }[] };
}
/** `keepFocus`: the item moves focus elsewhere (an editor, a frame): `onSelect` runs once the menu has closed, and focus is not returned to the +. */
export type ComposerMenuItem = { label: string; icon?: ReactNode; onSelect?: () => void; files?: boolean; items?: ComposerMenuItem[]; disabled?: boolean; keepFocus?: boolean };

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface ChatComposerLabels { send: string; stop: string; working: string; attach: string; more: string; model: string; thinking: string; dictate: string; stopDictating: string; count: (n: number, max: number) => string }
const EN: ChatComposerLabels = { send: 'Send', stop: 'Stop', working: 'Working', attach: 'Add files', more: 'Add files and more', model: 'Model', thinking: 'Thinking level', dictate: 'Dictate', stopDictating: 'Stop dictating', count: (n, max) => `${n} of ${max}` };

export interface ChatComposerProps {
  /** Required: names the text box (not shown). */
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Enter or the send button, with text that may be sent. The app clears `value`. */
  onSend: (text: string) => void;
  placeholder?: string;
  /** An answer is streaming: send becomes stop (or a quiet Working without onStop). Typing goes on. */
  busy?: boolean;
  onStop?: () => void;
  disabled?: boolean;
  /** Shows a count from 90 % of it; over it, send waits. */
  maxLength?: number;
  /** Rows it grows to before it scrolls. */
  maxRows?: number;
  /** Shows + at the start (a real file input). The app shows what was picked as chips. */
  attach?: { onFiles: (files: File[]) => void; accept?: string; multiple?: boolean };
  /** With it, + opens a menu above the box (+ turns into X while open): groups of the app's own items, a line between groups,
   *  submenus with a chevron. An item with `files: true` opens the file picker (needs attach). Without it, + opens the picker. */
  menu?: ComposerMenuItem[][];
  /** The model, shown and changed on the right (Felix 18:53). Models and levels come from the app. */
  model?: ComposerModel;
  /** A mic for dictation (the browser's speech recognition writes into the box; no audio is kept). Hidden where the browser has none.
   *  `lang` is a BCP 47 tag ("sv-SE"); default: the page's language. */
  dictation?: boolean | { lang?: string };
  /** Above the text, inside the box: attachments, what is open beside the chat, a long paste (ComposerChip). */
  chips?: ReactNode;
  /** Send works with no typed text, because the app has something else to send (an attachment picked as a chip; Klar Agent KA-155).
   *  The app decides: a chip that only says what is open beside the chat is not a message. */
  canSendEmpty?: boolean;
  /** Before send: a model picker, a mode toggle, a mic (ComposerTool). In the pill's row; below the text in a narrow box. */
  tools?: ReactNode;
  autoFocus?: boolean;
  inputRef?: Ref<HTMLTextAreaElement>;
  onPaste?: (e: ClipboardEvent<HTMLTextAreaElement>) => void;
  /** One small line under the box: a disclaimer ("Answers can be wrong."), a privacy link. */
  note?: ReactNode;
  labels?: Partial<ChatComposerLabels>;
  className?: string;
}

const iconBtn = 'inline-flex size-10 shrink-0 items-center justify-center rounded-kh-pill transition-[background-color,color,opacity] duration-(--kh-dur) pointer-coarse:size-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)';

// The grid's two layouts, written out so the class names are static. Row: + | text | tools | send. Stacked: text, then + … tools send (model and mic stay right, Felix 18:53).
const ROW = { grid: 'rounded-kh-pill', attach: 'col-start-1 row-start-1', text: 'col-start-2 row-start-1 col-span-1 self-center px-1.5', tools: 'col-start-3 row-start-1', send: 'col-start-4 row-start-1' };
const STACK = { grid: 'rounded-[1.75rem]', attach: 'col-start-1 row-start-2', text: 'col-start-1 row-start-1 col-span-4 px-2.5 pt-1.5', tools: 'col-start-3 row-start-2', send: 'col-start-4 row-start-2' };
// Tools in a narrow box: stacked below 28rem, one row from there.
const NARROW = {
  grid: 'rounded-[1.75rem] @md:rounded-kh-pill',
  attach: 'col-start-1 row-start-2 @md:row-start-1',
  text: 'col-start-1 row-start-1 col-span-4 px-2.5 pt-1.5 @md:col-start-2 @md:col-span-1 @md:self-center @md:px-1.5 @md:pt-0',
  tools: 'col-start-3 row-start-2 @md:row-start-1',
  send: 'col-start-4 row-start-2 @md:row-start-1',
};

/** A chat input: one pill row that grows into two, + and tools inside, send and stop at the end. */
export function ChatComposer({ label, value, onChange, onSend, placeholder, busy, onStop, disabled, maxLength, maxRows = 8, attach, chips, canSendEmpty, tools, autoFocus, inputRef, onPaste, note, menu, model, dictation, labels, className }: ChatComposerProps) {
  const w = { ...EN, ...labels };
  const id = useId();
  const ta = useRef<HTMLTextAreaElement | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const [wrapped, setWrapped] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const away = useRef(false);
  const [composing, setComposing] = useState(false);
  const speech = useDictation(dictation, value, onChange);
  const setRef = (el: HTMLTextAreaElement | null) => {
    ta.current = el;
    if (typeof inputRef === 'function') inputRef(el);
    else if (inputRef) inputRef.current = el;
  };
  const length = value.length;
  const over = !!maxLength && length > maxLength;
  const near = !!maxLength && length >= maxLength * 0.9;
  const typed = value.trim() !== '';
  const ready = typed || !!canSendEmpty;
  const canSend = !disabled && !busy && !over && ready;
  const stacked = wrapped || !!chips;
  const L = stacked ? STACK : tools || model ? NARROW : ROW;

  // Grow with the text up to maxRows; once it wraps in the row, stacked until it is cleared. Not measured while it is not rendered
  // (inside a display:none tab, scrollHeight is 0 and a 0px height stayed after the tab showed: nothing could be typed, Klar Agent
  // 10-23 at 390); a width change, including becoming visible, measures again.
  const fit = useRef<() => void>(() => {});
  fit.current = () => {
    const el = ta.current;
    if (!el) return;
    if (!value) setWrapped(false);
    if (el.getClientRects().length === 0) { el.style.height = ''; return; }
    el.style.height = 'auto';
    const line = parseFloat(getComputedStyle(el).lineHeight) || 24;
    const max = line * maxRows;
    el.style.height = `${Math.min(el.scrollHeight, max)}px`;
    el.style.overflowY = el.scrollHeight > max ? 'auto' : 'hidden';
    if (el.scrollHeight <= max) el.scrollTop = 0; // a scroll left from the moment it outgrew one row would clip the first line
    if (value && !stacked && el.scrollHeight > line * 1.5) setWrapped(true);
  };
  useIsoLayoutEffect(() => fit.current(), [value, stacked, maxRows]);
  useEffect(() => {
    const el = ta.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    let width = -1;
    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(e?.contentRect.width ?? 0);
      if (w !== width) { width = w; fit.current(); }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const send = () => { if (canSend) { speech.stop(); onSend(value); } ta.current?.focus(); };
  const hasTools = !!tools || !!model;

  return (
    <div className={cn('@container min-w-0', className)}>
      <form
        onSubmit={(e) => { e.preventDefault(); send(); }}
        className={cn(
          'grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-1 gap-y-1 border bg-kh-surface p-2 shadow-kh-2 transition-[border-color] duration-(--kh-dur)',
          over ? 'border-kh-danger' : 'border-kh-line hover:border-kh-line-strong focus-within:border-kh-line-strong',
          // The field's focus ring sits on the shell, as InputGroup's does: the textarea itself draws none (KA-113).
          'has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2 has-[textarea:focus-visible]:outline-(--kh-focus)',
          disabled && 'bg-kh-surface-2 opacity-70',
          L.grid,
        )}
      >
        {chips && <div className="col-span-4 row-start-1 flex flex-wrap gap-1.5 px-1 pt-0.5">{chips}</div>}
        {attach || menu ? (
          <div className={cn('flex', L.attach, chips && 'row-start-3')}>
            {menu ? (
              <Menu open={menuOpen} onOpenChange={setMenuOpen}>
                <MenuTrigger asChild>
                  <button type="button" aria-label={w.more} title={menuOpen ? undefined : w.more} disabled={disabled}
                    className={cn(iconBtn, 'text-kh-ink-2 hover:bg-(--kh-bubble) hover:text-kh-ink disabled:pointer-events-none disabled:opacity-50 data-[state=open]:bg-(--kh-bubble) data-[state=open]:text-kh-ink')}>
                    {menuOpen ? <X aria-hidden className="size-5" /> : <Plus aria-hidden className="size-5" />}
                  </button>
                </MenuTrigger>
                <MenuContent side="top" align="start" className="min-w-64 rounded-[1.5rem] p-2"
                  onCloseAutoFocus={(e) => { if (away.current) { away.current = false; e.preventDefault(); } }}>
                  {menu.filter((g) => g.length).map((group, gi) => (
                    <div key={gi}>
                      {gi > 0 && <MenuSeparator />}
                      {group.map((it) => <ComposerMenuLine key={it.label} it={it} pickFiles={() => file.current?.click()} away={away} />)}
                    </div>
                  ))}
                </MenuContent>
              </Menu>
            ) : (
              <button type="button" aria-label={w.attach} title={w.attach} disabled={disabled} onClick={() => file.current?.click()}
                className={cn(iconBtn, 'text-kh-ink-2 hover:bg-(--kh-bubble) hover:text-kh-ink disabled:pointer-events-none disabled:opacity-50')}>
                <Plus aria-hidden className="size-5" />
              </button>
            )}
            {attach && <input ref={file} type="file" tabIndex={-1} aria-hidden aria-label={w.attach} accept={attach.accept} multiple={attach.multiple} className="sr-only"
              onChange={(e) => { const files = [...(e.currentTarget.files ?? [])]; e.currentTarget.value = ''; if (files.length) attach.onFiles(files); ta.current?.focus(); }} />}
          </div>
        ) : <span className={cn('w-1', L.attach, chips && 'row-start-3')} />}
        {/* The placeholder is drawn here, not by the textarea: 3 px right of the caret so the caret never sits on its first letter, and
            gone the moment there is text or an IME composition starts (Felix 19:24 "placeholder text overlap issues", cmux WebKit). */}
        {placeholder && !value && !composing && (
          <span aria-hidden className={cn('pointer-events-none ml-[3px] min-w-0 truncate text-kh-body leading-6 text-kh-muted', L.text, chips && 'row-start-2')}>{placeholder}</span>
        )}
        <textarea
          ref={setRef}
          rows={1}
          aria-label={label}
          aria-invalid={over || undefined}
          aria-describedby={near ? `${id}-n` : undefined}
          value={value}
          aria-placeholder={placeholder || undefined}
          disabled={disabled}
          autoFocus={autoFocus}
          onCompositionStart={() => setComposing(true)}
          onCompositionEnd={() => setComposing(false)}
          onChange={(e) => onChange(e.target.value)}
          onPaste={onPaste}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }}
          className={cn('min-w-0 resize-none bg-transparent py-0 text-kh-body leading-6 text-kh-ink outline-none placeholder:text-kh-muted', L.text, chips && 'row-start-2')}
        />
        {hasTools && <div className={cn('flex min-w-0 flex-wrap items-center gap-0.5', L.tools, chips && 'row-start-3')}>{tools}{model && <ModelPicker model={model} w={w} />}</div>}
        <div className={cn('flex items-center gap-1', L.send, chips && 'row-start-3')}>
          {near && maxLength && <span id={`${id}-n`} className={cn('shrink-0 px-1 text-kh-caption tabular-nums', over ? 'font-medium text-kh-danger' : 'text-kh-muted')}>{w.count(length, maxLength)}</span>}
          {speech.supported && !busy && (speech.on || !ready) ? (
            <button type="button" aria-label={speech.on ? w.stopDictating : w.dictate} title={speech.on ? w.stopDictating : w.dictate} aria-pressed={speech.on} disabled={disabled} onClick={speech.toggle}
              className={cn(iconBtn, speech.on ? 'bg-kh-ink text-kh-on-ink' : 'text-kh-ink-2 hover:bg-(--kh-bubble) hover:text-kh-ink')}>
              <Mic aria-hidden className={cn('size-5', speech.on && 'motion-safe:animate-pulse')} />
            </button>
          ) : busy ? (
            <button type="button" aria-label={onStop ? w.stop : w.working} title={onStop ? w.stop : w.working} disabled={!onStop} onClick={onStop}
              className={cn(iconBtn, 'bg-(--kh-bubble) text-kh-ink hover:bg-kh-line disabled:opacity-60')}>
              {onStop ? <Square aria-hidden className="size-3 rounded-[2px] fill-current" /> : <span aria-hidden className="size-1.5 animate-pulse rounded-kh-pill bg-current" />}
            </button>
          ) : (
            // Kept in place while empty (no jump when it shows), hidden from sight and from the tab order.
            <button type="submit" aria-label={w.send} title={w.send} disabled={!canSend} aria-hidden={!ready || undefined} tabIndex={ready ? undefined : -1}
              className={cn(iconBtn, canSend ? 'bg-[var(--kh-chat-accent,var(--kh-ink))] text-[var(--kh-chat-on-accent,var(--kh-on-ink))] hover:opacity-85' : 'bg-(--kh-bubble) text-kh-muted', !ready && 'invisible')}>
              <ArrowUp aria-hidden className="size-5" strokeWidth={2.25} />
            </button>
          )}
        </div>
      </form>
      {note && <p className="mt-2 px-4 text-center text-kh-caption text-kh-muted [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-kh-ink">{note}</p>}
    </div>
  );
}

function ModelPicker({ model, w }: { model: ComposerModel; w: ChatComposerLabels }) {
  const [open, setOpen] = useState(false);
  const current = model.options.find((o) => o.value === model.value);
  const levels = model.thinking;
  return (
    <Menu open={open} onOpenChange={setOpen}>
      <MenuTrigger asChild>
        <button type="button" aria-label={`${w.model}: ${current?.label ?? model.value}`}
          className="inline-flex h-10 items-center gap-1.5 rounded-kh-pill px-3 text-kh-small text-kh-ink-2 transition-colors duration-(--kh-dur) hover:bg-(--kh-bubble) hover:text-kh-ink pointer-coarse:h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus) data-[state=open]:bg-(--kh-bubble) data-[state=open]:text-kh-ink">
          <span className="max-w-32 truncate">{current?.short ?? current?.label ?? model.value}</span>
          {open ? <ChevronUp aria-hidden className="size-4" /> : <ChevronDown aria-hidden className="size-4" />}
        </button>
      </MenuTrigger>
      <MenuContent side="top" align="end" className="min-w-64 rounded-[1.5rem] p-2">
        <MenuRadioGroup value={model.value} onValueChange={model.onChange}>
          {model.options.map((o) => <MenuRadioItem key={o.value} value={o.value} description={o.description} badge={o.tag} checkAt="start" closes>{o.label}</MenuRadioItem>)}
        </MenuRadioGroup>
        {levels && levels.options.length > 0 && <>
          <MenuSeparator />
          <MenuSub label={levels.label ?? w.thinking}>
            <MenuRadioGroup value={levels.value} onValueChange={levels.onChange}>
              {levels.options.map((o) => <MenuRadioItem key={o.value} value={o.value} checkAt="start" closes>{o.label}</MenuRadioItem>)}
            </MenuRadioGroup>
          </MenuSub>
        </>}
      </MenuContent>
    </Menu>
  );
}

// The browser's speech recognition (Chrome, Edge, Safari) writes what is said after the text already in the box, live.
type Recognition = { lang: string; continuous: boolean; interimResults: boolean; start(): void; stop(): void; abort(): void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };
function useDictation(opt: ChatComposerProps['dictation'], value: string, onChange: (v: string) => void) {
  const [supported, setSupported] = useState(false);
  const [on, setOn] = useState(false);
  const rec = useRef<Recognition | null>(null);
  const live = useRef({ value, onChange });
  live.current = { value, onChange };
  useEffect(() => {
    const Ctor = typeof window === 'undefined' ? undefined : ((window as unknown as Record<string, unknown>).SpeechRecognition ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition) as (new () => Recognition) | undefined;
    setSupported(!!opt && !!Ctor);
    return () => rec.current?.abort();
  }, [opt]);
  const stop = () => { rec.current?.stop(); };
  const toggle = () => {
    if (on) { stop(); return; }
    const Ctor = ((window as unknown as Record<string, unknown>).SpeechRecognition ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition) as new () => Recognition;
    const r = new Ctor();
    r.lang = (typeof opt === 'object' && opt.lang) || document.documentElement.lang || 'en';
    r.continuous = true;
    r.interimResults = true;
    const base = live.current.value;
    const sep = base && !/\s$/.test(base) ? ' ' : '';
    r.onresult = (e) => {
      let said = '';
      for (let i = 0; i < e.results.length; i++) said += e.results[i]![0]!.transcript;
      live.current.onChange(base + sep + said.trimStart());
    };
    r.onend = () => { setOn(false); rec.current = null; };
    r.onerror = () => { setOn(false); rec.current = null; };
    rec.current = r;
    r.start();
    setOn(true);
  };
  return { supported, on, toggle, stop };
}

function ComposerMenuLine({ it, pickFiles, away }: { it: ComposerMenuItem; pickFiles: () => void; away: { current: boolean } }) {
  if (it.items?.length) return <MenuSub icon={it.icon} label={it.label}>{it.items.map((x) => <ComposerMenuLine key={x.label} it={x} pickFiles={pickFiles} away={away} />)}</MenuSub>;
  // The file picker opens after the menu has closed and handed focus back, or the browser drops the click.
  return <MenuItem icon={it.icon} disabled={it.disabled} onSelect={() => { if (it.files) setTimeout(pickFiles, 0); if (!it.keepFocus) return it.onSelect?.(); away.current = true; setTimeout(() => it.onSelect?.(), 0); }}>{it.label}</MenuItem>;
}

/** One chip inside the composer: a file, what is open beside the chat, a long paste. Remove takes it out. */
export function ComposerChip({ icon, children, onRemove, removeLabel = 'Remove', title }: { icon?: ReactNode; children: ReactNode; onRemove?: () => void; removeLabel?: string; title?: string }) {
  return (
    <span title={title} className={cn('inline-flex min-h-8 max-w-full items-center gap-1.5 rounded-kh-pill bg-(--kh-bubble) pl-2.5 text-kh-caption text-kh-ink', !onRemove && 'pr-2.5')}>
      {icon && <span aria-hidden className="shrink-0 text-kh-muted [&>svg]:size-3.5">{icon}</span>}
      <span className="min-w-0 truncate">{children}</span>
      {onRemove && (
        <button type="button" aria-label={removeLabel} onClick={onRemove}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-kh-pill text-kh-muted hover:bg-kh-line hover:text-kh-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--kh-focus)">
          <X aria-hidden className="size-3.5" />
        </button>
      )}
    </span>
  );
}

/** A quiet tool in the composer: a picker's trigger (text + chevron, like Gemini's model picker), a toggle (pressed), or an icon (a mic). */
export function ComposerTool({ icon, children, pressed, onClick, label, end }: { icon?: ReactNode; children?: ReactNode; pressed?: boolean; onClick?: () => void; label?: string; end?: ReactNode }) {
  return (
    <button type="button" aria-pressed={pressed} aria-label={label} title={label} onClick={onClick}
      className={cn('inline-flex h-10 items-center gap-1.5 rounded-kh-pill px-3 text-kh-small transition-colors duration-(--kh-dur) pointer-coarse:h-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus) [&_svg]:size-4',
        pressed ? 'bg-(--kh-bubble) text-kh-ink' : 'text-kh-ink-2 hover:bg-(--kh-bubble) hover:text-kh-ink', !children && 'w-10 justify-center px-0 pointer-coarse:w-11 [&_svg]:size-5')}>
      {icon}{children}{end}
    </button>
  );
}
