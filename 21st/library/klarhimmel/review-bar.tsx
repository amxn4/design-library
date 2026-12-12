// Preview-only chrome: flip between versions of a page, say like or don't like for each version and for each section of it, and pick a final
// version, all relayed to the agent that asked (docs/review-bar.md).
// It is not a block and never ships on a published page: it draws nothing unless `preview` is set or the address has ?review=1.
// The wire format is docs/answer-contract.md, the same as scripts/report-answer.js: POST {relay}/answers, GET {relay}/status, the copy line.
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '../lib/utils';

export interface ReviewVersion { id: string; label: string; href: string }
export interface ReviewRelay { url: string; token: string }
export interface ReviewAddress { seat: string; repo: string; session: string; page: string; askedAt?: string }
export type ReviewChoice = 'like' | 'dislike';
export type ReviewStatus = 'open' | 'defaulted' | 'answered' | 'applied' | 'superseded';

/** Only an http address on this machine, no credentials: 127.0.0.1, localhost or [::1]. Nothing else is ever contacted. */
export function isLocalRelay(raw: string | undefined): boolean {
  if (!raw) return false;
  let u: URL;
  try { u = new URL(raw); } catch { return false; }
  return u.protocol === 'http:' && !u.username && !u.password && (u.hostname === '127.0.0.1' || u.hostname === 'localhost' || u.hostname === '[::1]');
}

export interface ReviewSection { id: string; label: string }

/** `<decisionPrefix>-<versionId>`: each version is one answerable decision. */
export const decisionId = (prefix: string, versionId: string) => `${prefix}-${versionId}`;
/** `<decisionPrefix>-<versionId>-<sectionId>`: each (version, section) pair is one. */
export const sectionDecisionId = (prefix: string, versionId: string, sectionId: string) => `${prefix}-${versionId}-${sectionId}`;
/** `<decisionPrefix>-pick`: the final pick between the versions. */
export const pickId = (prefix: string) => `${prefix}-pick`;

/** The body of POST {relay}/answers. `choice` is `like` or `dislike` (for the final pick: the label of the version picked), `text` the note. */
export function answerPayload(a: { id: string; address: ReviewAddress; choice: string; note: string; now?: Date }) {
  return { id: a.id, version: 1, seat: a.address.seat, repo: a.address.repo, session: a.address.session, choice: a.choice, text: a.note.trim(), answeredAt: (a.now ?? new Date()).toISOString(), page: a.address.page };
}

/** ANSWER <id> v1 to <seat> (session <session>): <choice>, <note> */
export function copyLine(a: { id: string; address: ReviewAddress; choice: string; note: string }): string {
  return `ANSWER ${a.id} v1 to ${a.address.seat || '-'} (session ${a.address.session || '-'}): ${[a.choice, a.note.trim()].filter(Boolean).join(', ')}`;
}

const STATUS_WORDS: Record<ReviewStatus, string> = { open: 'Open', defaulted: 'Defaulted', answered: 'Answered', applied: 'Applied', superseded: 'Superseded' };
const DOT: Record<ReviewStatus, string> = {
  open: 'rounded-kh-pill border-2 border-kh-muted',
  defaulted: 'rotate-45 border-2 border-kh-muted',
  answered: 'rounded-kh-pill bg-kh-accent',
  applied: 'bg-kh-accent',
  superseded: 'rounded-kh-pill border-2 border-kh-muted bg-kh-surface-3',
};
const POLL_MS = 5000;
const OFFLINE_POLL_MS = 30000;

const isPreview = (preview: boolean | undefined) =>
  !!preview || (typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('review') === '1');

const btn = 'inline-flex min-h-11 items-center justify-center rounded-kh border px-3 text-kh-small font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)';

/** The element a section marker is anchored to: `[data-kh-section="<id>"]`. A lookup by attribute value, so an odd id is never a selector. */
const sectionElement = (id: string): HTMLElement | null => [...document.querySelectorAll<HTMLElement>('[data-kh-section]')].find((e) => e.getAttribute('data-kh-section') === id) ?? null;

export function ReviewBar({ versions, current, relay, address, decisionPrefix, preview, sections, final }: {
  versions: ReviewVersion[]; current: string; relay?: ReviewRelay; address: ReviewAddress; decisionPrefix: string; preview?: boolean;
  /** Sections of the page to review one by one: each is found as `[data-kh-section="<id>"]` and gets a marker (an id that is not on the page is skipped). */
  sections?: ReviewSection[];
  /** A final pick between the versions: one decision `<decisionPrefix>-pick`, the options are the version labels, plus a note. */
  final?: { question: string };
}) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Record<string, ReviewStatus>>({});
  const [messages, setMessages] = useState<Record<string, string>>({});
  const [sending, setSending] = useState<string>('');
  const live = isPreview(preview);
  const ok = isLocalRelay(relay?.url) && !!relay?.token;
  const base = ok ? relay!.url.replace(/\/+$/, '') : '';
  const here = versions.find((v) => v.id === current) ?? versions[0];
  const secs = sections ?? [];
  // every decision on this page: the versions, each (version, section) pair, and the pick
  const ids = [
    ...versions.map((v) => decisionId(decisionPrefix, v.id)),
    ...versions.flatMap((v) => secs.map((x) => sectionDecisionId(decisionPrefix, v.id, x.id))),
    ...(final ? [pickId(decisionPrefix)] : []),
  ];
  const idsKey = ids.join(',');
  const failures = useRef(0);

  // Live status of every decision, from the relay: on load and every 5 s (30 s after three failures, and not while the tab is hidden).
  useEffect(() => {
    if (!live || !base) return;
    let stop = false;
    let timer = 0;
    const tick = async () => {
      if (!document.hidden) {
        try {
          const r = await fetch(`${base}/status?ids=${encodeURIComponent(idsKey)}`, { headers: { 'X-KH-Token': relay!.token }, credentials: 'omit', redirect: 'error', cache: 'no-store' });
          if (!r.ok) throw new Error(String(r.status));
          const list = (await r.json()) as { id: string; status: string }[];
          failures.current = 0;
          if (!stop) setStatus((s) => ({ ...s, ...Object.fromEntries((Array.isArray(list) ? list : []).filter((x) => idsKey.split(',').includes(x.id)).map((x) => [x.id, (x.status in STATUS_WORDS ? x.status : 'open') as ReviewStatus])) }));
        } catch { failures.current++; }
      }
      if (!stop) timer = window.setTimeout(tick, failures.current > 2 ? OFFLINE_POLL_MS : POLL_MS);
    };
    void tick();
    return () => { stop = true; window.clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, base, idsKey]);

  if (!live || !here) return null;

  const lineOf = (id: string) => copyLine({ id, address, choice: choices[id] ?? '', note: notes[id] ?? '' });
  const say = (id: string, m: string) => setMessages((x) => ({ ...x, [id]: m }));
  const send = async (id: string) => {
    const choice = choices[id] ?? '';
    const note = notes[id] ?? '';
    if (!choice) { say(id, id === pickId(decisionPrefix) ? 'Pick a version first.' : 'Pick like or don\'t like first.'); return; }
    const fallback = async (why: string) => {
      try { await navigator.clipboard.writeText(lineOf(id)); say(id, `${why} The answer line is copied: paste it to the agent.`); } catch { say(id, `${why} Copy the answer line and paste it to the agent.`); }
    };
    if (!base) { await fallback(relay?.url && !isLocalRelay(relay.url) ? 'The relay address is not on this machine, so it is not used.' : 'No relay is set.'); return; }
    setSending(id);
    say(id, 'Sending…');
    try {
      const r = await fetch(`${base}/answers`, { method: 'POST', headers: { 'X-KH-Token': relay!.token, 'Content-Type': 'application/json' }, body: JSON.stringify(answerPayload({ id, address, choice, note })), credentials: 'omit', redirect: 'error', cache: 'no-store' });
      if (!r.ok) throw Object.assign(new Error('http'), { http: r.status });
      const j = (await r.json().catch(() => ({}))) as { status?: string };
      const st = (j.status && j.status in STATUS_WORDS ? j.status : 'answered') as ReviewStatus;
      setStatus((x) => ({ ...x, [id]: st }));
      say(id, `Sent. ${STATUS_WORDS[st]}.`);
    } catch (e) {
      const http = (e as { http?: number }).http;
      await fallback(http === 401 || http === 403 ? 'The relay refused this page\'s token.' : http ? `The relay answered ${http}.` : 'The relay is not reachable.');
    } finally { setSending(''); }
  };
  const setChoice = (id: string, c: string) => setChoices((s) => ({ ...s, [id]: s[id] === c ? '' : c }));
  const setNote = (id: string, n: string) => setNotes((s) => ({ ...s, [id]: n }));

  const id = decisionId(decisionPrefix, here.id);
  const choice = choices[id] ?? '';
  const note = notes[id] ?? '';
  const line = lineOf(id);
  const pid = pickId(decisionPrefix);

  return (
    <>
      {/* For `answer register <page.html>`: the same attributes as a report page, hidden. A hidden <main> beside the page's own is valid HTML. */}
      <main hidden data-kh-relay={relay?.url ?? ''} data-kh-token={relay?.token ?? ''} data-kh-page={address.page}>
        <ul>
          {versions.map((v) => (
            <li key={v.id} data-kh-decision data-id={decisionId(decisionPrefix, v.id)} data-version="1" data-seat={address.seat} data-repo={address.repo} data-session={address.session} data-asked-at={address.askedAt ?? ''}>
              <h3>{`Version ${v.label}: like or don't like?`}</h3>
            </li>
          ))}
          {versions.flatMap((v) => secs.map((x) => (
            <li key={`${v.id}-${x.id}`} data-kh-decision data-id={sectionDecisionId(decisionPrefix, v.id, x.id)} data-version="1" data-seat={address.seat} data-repo={address.repo} data-session={address.session} data-asked-at={address.askedAt ?? ''}>
              <h3>{`Version ${v.label}, ${x.label}: like or don't like?`}</h3>
            </li>
          )))}
          {final && (
            <li data-kh-decision data-id={pid} data-version="1" data-seat={address.seat} data-repo={address.repo} data-session={address.session} data-asked-at={address.askedAt ?? ''}>
              <h3>{final.question}</h3>
            </li>
          )}
        </ul>
      </main>
      {secs.length > 0 && (
        <SectionMarkers sections={secs} versionLabel={here.label} choices={choices} notes={notes} status={status} messages={messages} sending={sending}
          idOf={(sid) => sectionDecisionId(decisionPrefix, here.id, sid)} setChoice={setChoice} setNote={setNote} send={send} />
      )}
      <aside aria-label="Review" data-kh-review-bar className="@container fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto border-t border-kh-line-strong bg-kh-surface pb-[env(safe-area-inset-bottom)] text-kh-ink shadow-kh-2">
        <div className="mx-auto flex max-w-kh-page flex-col gap-2 px-kh-gutter py-2">
          <div className="flex items-center justify-between gap-3 @2xl:hidden">
            <button type="button" aria-expanded={open} aria-controls={`${uid}-panel`} onClick={() => setOpen((o) => !o)} className={cn(btn, 'border-kh-line-strong bg-kh-surface')}>
              Review: {here.label}
            </button>
            <StatusDot status={status[id]} />
          </div>
          <div id={`${uid}-panel`} className={cn('flex-col gap-3 @2xl:flex', open ? 'flex' : 'hidden')}>
            <div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center">
              <nav aria-label="Versions" className="flex flex-wrap gap-2">
                {versions.map((v) => {
                  const vid = decisionId(decisionPrefix, v.id);
                  return (
                    <a key={v.id} href={v.href} aria-current={v.id === here.id ? 'page' : undefined} className={cn(btn, 'gap-2 no-underline', v.id === here.id ? 'border-kh-ink bg-kh-ink text-kh-on-ink' : 'border-kh-line-strong bg-kh-surface text-kh-ink')}>
                      {v.label}
                      <StatusDot status={status[vid]} />
                    </a>
                  );
                })}
              </nav>
              <div role="group" aria-label={`Verdict on ${here.label}`} className="flex gap-2">
                {(['like', 'dislike'] as const).map((c) => (
                  <button key={c} type="button" aria-pressed={choice === c} onClick={() => setChoice(id, c)} className={cn(btn, choice === c ? 'border-kh-ink bg-kh-ink text-kh-on-ink' : 'border-kh-line-strong bg-kh-surface')}>
                    {c === 'like' ? 'Like' : 'Don\'t like'}
                  </button>
                ))}
              </div>
              <label className="flex min-w-0 flex-1 flex-col gap-1 text-kh-caption text-kh-muted @2xl:flex-row @2xl:items-center">
                <span className="sr-only @2xl:not-sr-only @2xl:shrink-0">Note</span>
                <input type="text" value={note} onChange={(e) => setNote(id, e.target.value)} aria-label={`Note on ${here.label}`} placeholder="Note (optional)" className="min-h-11 min-w-0 flex-1 rounded-kh border border-kh-line-strong bg-kh-canvas px-3 text-kh-small text-kh-ink" />
              </label>
              <button type="button" disabled={sending === id} onClick={() => void send(id)} className={cn(btn, 'border-kh-ink bg-kh-ink text-kh-on-ink disabled:opacity-50')}>Send</button>
            </div>
            {messages[id] && <p role="status" className="text-kh-caption text-kh-ink-2 [overflow-wrap:anywhere]">{messages[id]}</p>}
            {final && (
              <fieldset data-kh-pick className="flex flex-col gap-2 rounded-kh border border-kh-line p-3 @2xl:flex-row @2xl:flex-wrap @2xl:items-center">
                <legend className="px-1 text-kh-small font-medium">{final.question} <StatusDot status={status[pid]} /></legend>
                <div role="radiogroup" aria-label={final.question} className="flex flex-wrap gap-2">
                  {versions.map((v) => (
                    <label key={v.id} className={cn(btn, 'cursor-pointer gap-2 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-(--kh-focus)', choices[pid] === v.label ? 'border-kh-ink bg-kh-ink text-kh-on-ink' : 'border-kh-line-strong bg-kh-surface')}>
                      <input type="radio" name={`${uid}-pick`} value={v.label} checked={choices[pid] === v.label} onChange={() => setChoices((s) => ({ ...s, [pid]: v.label }))} className="sr-only" />
                      {v.label}
                    </label>
                  ))}
                </div>
                <label className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="sr-only">Which version, and what to take from the others</span>
                  <input type="text" value={notes[pid] ?? ''} onChange={(e) => setNote(pid, e.target.value)} placeholder="Which version, and what to take from the others" className="min-h-11 min-w-0 flex-1 rounded-kh border border-kh-line-strong bg-kh-canvas px-3 text-kh-small text-kh-ink @2xl:min-w-64" />
                </label>
                <button type="button" disabled={sending === pid} onClick={() => void send(pid)} className={cn(btn, 'border-kh-ink bg-kh-ink text-kh-on-ink disabled:opacity-50')}>Send pick</button>
                {messages[pid] && <p role="status" className="w-full text-kh-caption text-kh-ink-2 [overflow-wrap:anywhere]">{messages[pid]}</p>}
              </fieldset>
            )}
          </div>
          <details className="text-kh-caption text-kh-muted">
            <summary className="inline-flex min-h-6 cursor-pointer items-center">Answer by copying</summary>
            <code className="mt-1 block [overflow-wrap:anywhere]" data-kh-copy-line>{line}</code>
          </details>
        </div>
      </aside>
    </>
  );
}

/**
 * One marker per section that is on the page: a button "Review <label>" in the section's top right corner (fixed, kept in view while the section is, updated on
 * scroll and resize through the CSSOM, so no inline style is ever written into the HTML) that opens a small panel for the current version of that section.
 * Markers are in page order, so the keyboard reaches them in that order; a section id that is not on the page draws nothing.
 */
function SectionMarkers({ sections, versionLabel, idOf, choices, notes, status, messages, sending, setChoice, setNote, send }: {
  sections: ReviewSection[]; versionLabel: string; idOf: (sectionId: string) => string;
  choices: Record<string, string>; notes: Record<string, string>; status: Record<string, ReviewStatus>; messages: Record<string, string>; sending: string;
  setChoice: (id: string, c: string) => void; setNote: (id: string, n: string) => void; send: (id: string) => Promise<void>;
}) {
  const uid = useId();
  const [found, setFound] = useState<ReviewSection[]>([]);
  const [openId, setOpenId] = useState('');
  const nodes = useRef(new Map<string, HTMLElement>());
  const key = sections.map((s) => s.id).join('\n');

  // which sections are on the page, in document order (looked up once the page is there, and again when sections change)
  useEffect(() => {
    const els = sections.map((s) => ({ s, el: sectionElement(s.id) })).filter((x): x is { s: ReviewSection; el: HTMLElement } => !!x.el);
    els.sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    setFound(els.map((x) => x.s));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const place = useCallback(() => {
    for (const s of found) {
      const el = sectionElement(s.id);
      const node = nodes.current.get(s.id);
      if (!el || !node) continue;
      const r = el.getBoundingClientRect();
      const top = Math.min(Math.max(r.top + 8, 8), Math.max(8, r.bottom - 48));
      const shown = r.bottom > 56 && r.top < window.innerHeight - 96;
      node.style.top = `${Math.round(top)}px`;
      node.style.visibility = shown || openId === s.id ? 'visible' : 'hidden';
      node.dataset.up = top > window.innerHeight * 0.45 ? 'true' : 'false';
    }
  }, [found, openId]);
  useLayoutEffect(() => {
    place();
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(place); };
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on); };
  }, [place]);

  return (
    <>
      {found.map((s) => {
        const id = idOf(s.id);
        const isOpen = openId === s.id;
        const choice = choices[id] ?? '';
        return (
          <div key={s.id} ref={(n) => { if (n) nodes.current.set(s.id, n); else nodes.current.delete(s.id); }} data-kh-marker={s.id} data-up="false"
            className="group fixed right-2 z-40 invisible"
            onKeyDown={(e) => { if (e.key === 'Escape' && isOpen) { setOpenId(''); (e.currentTarget.querySelector('button[aria-expanded]') as HTMLElement | null)?.focus(); } }}>
            <button type="button" aria-expanded={isOpen} aria-controls={`${uid}-${s.id}`} onClick={() => setOpenId(isOpen ? '' : s.id)}
              className={cn(btn, 'min-h-9 gap-2 border-kh-ink bg-kh-surface px-2.5 text-kh-caption shadow-kh-2')}>
              Review {s.label}
              <StatusDot status={status[id]} />
            </button>
            {isOpen && (
              <div id={`${uid}-${s.id}`} role="group" aria-label={`Review ${s.label}, version ${versionLabel}`}
                className="absolute right-0 top-full mt-1 flex w-72 max-w-[calc(100vw-1rem)] flex-col gap-2 rounded-kh-lg border border-kh-line-strong bg-kh-surface p-3 shadow-kh-3 group-data-[up=true]:bottom-full group-data-[up=true]:top-auto group-data-[up=true]:mb-1 group-data-[up=true]:mt-0">
                <p className="text-kh-small font-medium">{s.label}, version {versionLabel}</p>
                <div role="group" aria-label={`Verdict on ${s.label}`} className="flex gap-2">
                  {(['like', 'dislike'] as const).map((c) => (
                    <button key={c} type="button" aria-pressed={choice === c} onClick={() => setChoice(id, c)} className={cn(btn, 'flex-1', choice === c ? 'border-kh-ink bg-kh-ink text-kh-on-ink' : 'border-kh-line-strong bg-kh-surface')}>
                      {c === 'like' ? 'Like' : 'Don\'t like'}
                    </button>
                  ))}
                </div>
                <input type="text" value={notes[id] ?? ''} onChange={(e) => setNote(id, e.target.value)} aria-label={`Note on ${s.label}`} placeholder="Note (optional)" className="min-h-11 rounded-kh border border-kh-line-strong bg-kh-canvas px-3 text-kh-small text-kh-ink" />
                <button type="button" disabled={sending === id} onClick={() => void send(id)} className={cn(btn, 'border-kh-ink bg-kh-ink text-kh-on-ink disabled:opacity-50')}>Send</button>
                {messages[id] && <p role="status" className="text-kh-caption text-kh-ink-2 [overflow-wrap:anywhere]">{messages[id]}</p>}
              </div>
            )}
          </div>
        );
      })}
    </>
  );
}

/** A dot with a shape and a word (never colour alone) for the relay's status of one decision; nothing until the relay has said. */
function StatusDot({ status }: { status: ReviewStatus | undefined }) {
  if (!status) return null;
  return (
    <span className="inline-flex items-center gap-1 text-kh-caption" title={STATUS_WORDS[status]}>
      <span aria-hidden data-state={status} className={cn('inline-block size-2.5', DOT[status])} />
      <span className="sr-only">{STATUS_WORDS[status]}</span>
    </span>
  );
}
