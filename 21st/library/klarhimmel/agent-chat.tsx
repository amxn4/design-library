// The shared chat: messages, their action row, the loader, the thread and the empty start, used with ChatComposer by every app
// (Felix 2026-10-22 18:48-18:49, Gemini references in ~/.omni/fleet/briefs/2026-10-22/design-root-1848p, -1849q, -1849r).
// - The person's message: a rounded bubble on the right; no avatar, no name.
// - The assistant's reply: plain text at reading width; no bubble, icon or name. A quiet icon row under it.
// - While the assistant works: a small animated loader where the reply will start, no words, no skeleton; the reply then
//   streams in its place. The composer's send turns into stop (ChatComposer busy).
// - One scroll: the thread scrolls with the page, the composer sticks to the view's bottom (Felix 19:21).
// - On send the new message moves near the top and the reply streams in below it; the view does not chase the stream. While
//   there is more below the fold, a round arrow floats bottom-centre above the composer (Felix 18:50, Gemini scroll).
// - No day dividers. An empty chat: a centred greeting, the composer, suggestion rows under it, on the plain canvas (no glow:
//   Felix 18:55 "remove the gradient we don't need it").
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, Check, Copy, MoreHorizontal, RotateCw, ThumbsDown, ThumbsUp } from 'lucide-react';
import { cn } from '../lib/utils';
import { klarhimmelMark } from '../theme/brand';
import './agent-chat.css';
import { Menu, MenuContent, MenuItem, MenuTrigger } from './menu';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

// The element that scrolls the thread: its nearest scrolling ancestor, or the window (null).
function scrollerOf(el: HTMLElement | null): HTMLElement | null {
  for (let p = el?.parentElement; p && p !== document.body; p = p.parentElement) {
    const o = getComputedStyle(p).overflowY;
    if ((o === 'auto' || o === 'scroll') && p.scrollHeight > p.clientHeight) return p;
  }
  return null;
}

/** The conversation and its composer. By default it scrolls with the page (one scroll, the window's or the app's main area; Felix
 *  2026-10-22 19:21 "The inline scrollbar makes the experience feel janky"): the messages flow in the document and the composer
 *  sticks to the bottom of the view. `scroll="inner"` is for a box of fixed height that must scroll by itself; its scrollbar is
 *  hidden. When `anchor` changes (the id of the newest message the person sent), that message scrolls near the top and the reply
 *  grows under it; a round arrow takes the person to the bottom while more is below. */
export function ChatThread({ children, composer, anchor, scroll = 'page', jumpLabel = 'Scroll to the bottom', className }: {
  children: ReactNode;
  /** The ChatComposer, at the bottom of the view. */
  composer?: ReactNode;
  /** Changes on each send: the id of the newest user message. */
  anchor?: string | number;
  /** page: scrolls with the page (default). inner: its own scroll area (give it a height), scrollbar hidden. */
  scroll?: 'page' | 'inner';
  jumpLabel?: string;
  className?: string;
}) {
  const inner = scroll === 'inner';
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const spacer = useRef<HTMLDivElement>(null);
  const foot = useRef<HTMLDivElement>(null);
  const [below, setBelow] = useState(false);
  const scroller = useCallback(() => (inner ? box.current : scrollerOf(list.current)), [inner]);
  const view = useCallback(() => { const sc = scroller(); return sc ? sc.getBoundingClientRect() : { top: 0, bottom: window.innerHeight, height: window.innerHeight }; }, [scroller]);
  // The bottom edge content may reach: the composer's top (it sits over the view's bottom), or the view's bottom.
  const floor = useCallback(() => (foot.current ? foot.current.getBoundingClientRect().top : view().bottom), [view]);
  // More below: the end of the real content (the spacer's top) is more than one composer height under the floor. The room kept
  // under a new message never counts. Less than that is a reply's last line or a card's buttons just above the composer, where the
  // arrow would sit on them and a tap would jump instead of acting (Klar Agent KA-143, 11-05: it covered a card's Ändra at 390 px).
  const measure = useCallback(() => {
    const sp = spacer.current;
    if (sp) setBelow(sp.getBoundingClientRect().top - floor() > Math.max(24, foot.current?.offsetHeight ?? 0));
  }, [floor]);
  // Room under the newest user message, so it can sit near the top before the reply fills the view; it shrinks as the reply grows.
  const fit = useCallback(() => {
    const sp = spacer.current;
    if (!sp) return;
    const users = list.current?.querySelectorAll<HTMLElement>('[data-kh-chat-user]');
    const last = users?.[users.length - 1];
    if (!last || anchor === undefined) { sp.style.height = '0px'; return; }
    const v = view();
    const content = sp.getBoundingClientRect().top - last.getBoundingClientRect().top;
    const footH = foot.current?.offsetHeight ?? 0;
    sp.style.height = `${Math.max(0, v.height - footH - content - parseFloat(getComputedStyle(last).scrollMarginTop || '0'))}px`;
  }, [anchor, view]);
  useIsoLayoutEffect(() => {
    if (anchor === undefined) return;
    fit();
    const users = list.current?.querySelectorAll<HTMLElement>('[data-kh-chat-user]');
    users?.[users.length - 1]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [anchor]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const sc = scroller();
    const target: HTMLElement | Window = sc ?? window;
    const on = () => measure();
    target.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { fit(); measure(); });
    if (list.current) ro?.observe(list.current);
    measure();
    return () => { target.removeEventListener('scroll', on); window.removeEventListener('resize', on); ro?.disconnect(); };
  }, [scroller, fit, measure]);
  const jump = () => {
    const sp = spacer.current;
    if (!sp) return;
    const by = sp.getBoundingClientRect().top - floor() + 16;
    (scroller() ?? window).scrollBy({ top: by, behavior: 'smooth' });
  };
  const messages = (
    <div ref={list} className="mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 pt-6 pb-4">
      {children}
      <div ref={spacer} aria-hidden className="-mt-8 shrink-0" />
    </div>
  );
  const footer = composer && (
    <div ref={foot} className={cn('z-10 shrink-0 bg-(--kh-chat-bg)', !inner && 'sticky bottom-0')}>
      <div className="relative mx-auto w-full max-w-3xl px-4 pb-3 pt-1">
        {below && (
          <button type="button" aria-label={jumpLabel} title={jumpLabel} onClick={jump}
            className="absolute -top-12 left-1/2 inline-flex size-9 -translate-x-1/2 items-center justify-center rounded-kh-pill border border-kh-line bg-kh-surface text-kh-ink-2 shadow-kh-2 transition-colors duration-(--kh-dur) hover:text-kh-ink pointer-coarse:size-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)">
            <ArrowDown aria-hidden className="size-4" />
          </button>
        )}
        {composer}
      </div>
    </div>
  );
  // --kh-chat-bg: what is behind the composer's strip, so text scrolling under it does not show; set it where the thread sits on
  // something other than the surface (a page on the canvas: [--kh-chat-bg:var(--kh-canvas)]). A host page (a hotel's guest chat)
  // sets --kh-chat-ground once above the chat instead, and --kh-chat-accent with --kh-chat-on-accent for the person's bubble and the
  // send button: the kit reads them with today's look as the fallback, so no host needs !important (UI-27).
  return inner ? (
    <div className={cn('flex min-h-0 flex-col [--kh-chat-bg:var(--kh-chat-ground,var(--kh-surface))]', className)}>
      <div ref={box} className="relative min-h-0 flex-1 overflow-y-auto [overflow-anchor:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{messages}</div>
      {footer}
    </div>
  ) : (
    <div className={cn('flex flex-col [--kh-chat-bg:var(--kh-chat-ground,var(--kh-surface))] [overflow-anchor:none]', className)}>
      <div className="flex-1">{messages}</div>
      {footer}
    </div>
  );
}

/** One message. `from="user"`: a bubble on the right. `from="assistant"`: plain text, with `actions` (MessageActions) under it. */
export function ChatMessage({ from, children, actions, className }: { from: 'user' | 'assistant'; children: ReactNode; actions?: ReactNode; className?: string }) {
  if (from === 'user') {
    return (
      <div data-kh-chat-user className={cn('flex scroll-mt-[var(--kh-chat-top,5rem)] justify-end', className)}>
        <div className="max-w-[min(80%,36rem)] whitespace-pre-wrap rounded-[1.5rem] bg-[var(--kh-chat-accent,var(--kh-bubble))] px-5 py-3 text-kh-body leading-6 text-[var(--kh-chat-on-accent,var(--kh-ink))] [overflow-wrap:anywhere]">{children}</div>
      </div>
    );
  }
  return (
    <div className={cn('min-w-0', className)}>
      {/* Rich text as it streams: headings, bold, lists, links, code (render the Markdown in the app; the look is here). */}
      <div className={cn('text-kh-body leading-7 text-kh-ink [overflow-wrap:anywhere] [&>*+*]:mt-4',
        '[&_h1]:mt-7 [&_h1]:text-[1.375rem] [&_h1]:font-semibold [&_h2]:mt-7 [&_h2]:text-[1.25rem] [&_h2]:font-medium [&_h3]:mt-6 [&_h3]:font-semibold [&_:is(h1,h2,h3)+*]:mt-2',
        '[&_strong]:font-semibold [&_ul]:list-disc [&_ol]:list-decimal [&_:is(ul,ol)]:space-y-2 [&_:is(ul,ol)]:pl-6 [&_li]:pl-1 [&_li]:marker:text-kh-muted',
        '[&_a]:underline [&_a]:underline-offset-4 [&_a]:decoration-kh-line-strong [&_a:hover]:decoration-kh-ink [&_code]:rounded [&_code]:bg-(--kh-bubble) [&_code]:px-1 [&_code]:text-[0.9em]',
        '[&_pre]:overflow-x-auto [&_pre]:rounded-kh-lg [&_pre]:bg-(--kh-bubble) [&_pre]:p-4 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_blockquote]:border-l-2 [&_blockquote]:border-kh-line-strong [&_blockquote]:pl-4 [&_blockquote]:text-kh-ink-2')}>{children}</div>
      {actions && <div className="mt-2 -ml-2">{actions}</div>}
    </div>
  );
}

export interface MessageActionsLabels { good: string; bad: string; retry: string; copy: string; copied: string; more: string }
const EN: MessageActionsLabels = { good: 'Good answer', bad: 'Bad answer', retry: 'Try again', copy: 'Copy', copied: 'Copied', more: 'More' };

const quiet = 'inline-flex size-9 items-center justify-center rounded-kh-pill text-kh-muted transition-colors duration-(--kh-dur) hover:bg-(--kh-bubble) hover:text-kh-ink pointer-coarse:size-11 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus) [&_svg]:size-[1.125rem]';

/** The quiet icon row under a reply: rate it, try again, copy it, more. Each shows only when the app gives it. */
export function MessageActions({ rating, onRate, onRetry, copyText, more, labels }: {
  /** The person's rating, so the pressed thumb stays pressed. */
  rating?: 'good' | 'bad' | null;
  onRate?: (rating: 'good' | 'bad' | null) => void;
  onRetry?: () => void;
  /** The reply as text: Copy copies it and says Copied. */
  copyText?: string;
  more?: { label: string; onSelect: () => void; danger?: boolean }[];
  labels?: Partial<MessageActionsLabels>;
}) {
  const w = { ...EN, ...labels };
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = () => {
    if (copyText === undefined) return;
    void navigator.clipboard?.writeText(copyText);
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div className="flex items-center gap-0.5">
      {onRate && <>
        <button type="button" aria-label={w.good} title={w.good} aria-pressed={rating === 'good'} onClick={() => onRate(rating === 'good' ? null : 'good')} className={cn(quiet, rating === 'good' && 'text-kh-ink [&_svg]:fill-current')}><ThumbsUp aria-hidden /></button>
        <button type="button" aria-label={w.bad} title={w.bad} aria-pressed={rating === 'bad'} onClick={() => onRate(rating === 'bad' ? null : 'bad')} className={cn(quiet, rating === 'bad' && 'text-kh-ink [&_svg]:fill-current')}><ThumbsDown aria-hidden /></button>
      </>}
      {onRetry && <button type="button" aria-label={w.retry} title={w.retry} onClick={onRetry} className={quiet}><RotateCw aria-hidden /></button>}
      {copyText !== undefined && (
        <button type="button" aria-label={copied ? w.copied : w.copy} title={copied ? w.copied : w.copy} onClick={copy} className={quiet}>
          {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
        </button>
      )}
      {copyText !== undefined && <span role="status" className="sr-only">{copied ? w.copied : ''}</span>}
      {more && more.length > 0 && (
        <Menu>
          <MenuTrigger asChild><button type="button" aria-label={w.more} title={w.more} className={quiet}><MoreHorizontal aria-hidden /></button></MenuTrigger>
          <MenuContent align="start">{more.map((m) => <MenuItem key={m.label} danger={m.danger} onSelect={m.onSelect}>{m.label}</MenuItem>)}</MenuContent>
        </Menu>
      )}
    </div>
  );
}

/**
 * Where the reply will start while the assistant works: the Klarhimmel mark rising over its horizon, no words (Felix 18:37 10-22 removed
 * a visible "Thinking…"; the 10-24 variants with words or dots went unpicked and were removed 10-25). The label is the screen-reader
 * name. Swap it for the reply as it streams. live: false inside a region that already announces (a role=log), so the loader is not a
 * second live region in it.
 */
export function ChatLoader({ label = 'Answering', className, live = true }: { label?: string; className?: string; live?: boolean }) {
  return (
    <div role={live ? 'status' : undefined} className={cn('flex h-7 items-center gap-2.5', className)}>
      <svg aria-hidden viewBox="0 0 32 32" width="18" height="18" className="kh-chat-mark size-[1.125rem] shrink-0 overflow-visible text-kh-ink">
        <path className="kh-chat-dome" fill="currentColor" d={klarhimmelMark.paths[0]} />
        <path className="kh-chat-line" fill="currentColor" d={klarhimmelMark.paths[1]} />
      </svg>
      <span className="sr-only">{label}</span>
    </div>
  );
}

/** An empty chat: a centred greeting, the composer (children), suggestion rows under it. */
export function ChatStart({ greeting, children, suggestions = [], className }: {
  greeting: ReactNode;
  /** The ChatComposer. */
  children: ReactNode;
  /** Up to four: each fills or sends a first message. */
  suggestions?: { label: string; icon?: ReactNode; onSelect: () => void }[];
  className?: string;
}) {
  return (
    <div className={cn('flex w-full flex-col items-center justify-center px-4 py-12 @container', className)}>
      <h2 className="text-center font-kh-display text-[clamp(1.375rem,6cqw,2.5rem)] font-normal leading-tight tracking-tight text-kh-ink">{greeting}</h2>
      <div className="mt-8 w-full max-w-3xl">{children}</div>
      {suggestions.length > 0 && (
        <ul className="mt-5 flex w-full max-w-3xl flex-col items-start px-2">
          {suggestions.slice(0, 4).map((s) => (
            <li key={s.label} className="max-w-full">
              <button type="button" onClick={s.onSelect}
                className="flex min-h-11 max-w-full items-center gap-3 rounded-kh-pill px-3 text-left text-kh-body text-kh-ink-2 transition-colors duration-(--kh-dur) hover:bg-(--kh-bubble) hover:text-kh-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus) [&_svg]:size-[1.125rem] [&_svg]:shrink-0 [&_svg]:text-kh-muted">
                {s.icon}<span className="truncate">{s.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
