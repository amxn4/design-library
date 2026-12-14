"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/* ─────────────────────────────────────────────────────────
 * CHAT COMPOSER — a compact agent chat panel
 *
 * A fixed-size card with context tabs and icon actions in the
 * header, a conversation region, and a composer. The panel
 * opens resting on a finished exchange; when the user sends a
 * prompt, their bubble rises in and the scripted agent steps
 * replay one by one (the newest one "resolves" into focus).
 *
 * Props
 *   tabs           context tabs shown in the header
 *   initialPrompt  the user bubble shown before anything is sent
 *   messages       agent steps (label, source, duration, body)
 *   placeholder    composer placeholder
 *   stepDelay      ms between agent steps after a send
 *   onSend / onTabChange / onNewChat / onHistory / onMore
 *
 * Themed with the shadcn variables so light and dark both work.
 * Reduced motion skips the entrance animations.
 *
 * Adapted from Beautiful UI (beautifului.dev), MIT License © 2026 Shane Levine.
 * ───────────────────────────────────────────────────────── */

const KEYFRAMES = `
@keyframes cc-fade-up{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){[data-cc-anim]{animation:none!important;transition:none!important}}
`;

const EASE = "cubic-bezier(0.23, 1, 0.32, 1)";

/** one agent step in the thread */
export type ChatComposerMessage = {
  /** what the agent did, e.g. "Queried" */
  label: string;
  /** what it touched, e.g. "Billing events" */
  source: string;
  /** how long it took, e.g. "4s" */
  duration: string;
  /** the result, as prose */
  body: ReactNode;
};

export type ChatComposerProps = {
  /** context tabs in the header; the first is active initially */
  tabs: string[];
  /** the user prompt shown in the resting state */
  initialPrompt: string;
  /** scripted agent steps, revealed in order after each send */
  messages: ChatComposerMessage[];
  /** composer placeholder */
  placeholder?: string;
  /** ms between agent steps after a send */
  stepDelay?: number;
  /** fired with the trimmed prompt when the user sends */
  onSend?: (text: string) => void;
  /** fired when a header tab is chosen */
  onTabChange?: (tab: string) => void;
  onNewChat?: () => void;
  onHistory?: () => void;
  onMore?: () => void;
  className?: string;
};

function Icon({ children, size = 15, strokeWidth = 2 }: { children: ReactNode; size?: number; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

function Step({ message, resolving }: { message: ChatComposerMessage; resolving: boolean }) {
  return (
    <div
      data-cc-anim
      className="flex w-full flex-col gap-1.5 transition-[opacity,filter,transform] duration-[400ms]"
      style={{
        opacity: resolving ? 0.55 : 1,
        filter: resolving ? "blur(0.5px)" : "blur(0)",
        transform: resolving ? "scale(0.985)" : "scale(1)",
        transformOrigin: "top left",
        transitionTimingFunction: EASE,
        animation: `cc-fade-up 400ms ${EASE} both`,
      }}
    >
      <div className="flex items-center gap-1.5 text-[13.5px] leading-[1.3]">
        <span className="font-medium text-foreground">{message.label}</span>
        <span className="text-muted-foreground">{message.source}</span>
        <span aria-hidden className="size-[3px] rounded-full bg-muted-foreground/50" />
        <span className="tabular-nums text-muted-foreground">{message.duration}</span>
      </div>
      <p className="text-[14.5px] leading-normal text-foreground">{message.body}</p>
    </div>
  );
}

export default function ChatComposer({
  tabs,
  initialPrompt,
  messages,
  placeholder = "Ask anything…",
  stepDelay = 1200,
  onSend,
  onTabChange,
  onNewChat,
  onHistory,
  onMore,
  className = "",
}: ChatComposerProps) {
  /* how many agent steps are visible; starts fully revealed */
  const [shown, setShown] = useState(messages.length);
  const [sending, setSending] = useState(false);
  const [draft, setDraft] = useState("");
  const [submitted, setSubmitted] = useState(initialPrompt);
  const [sendId, setSendId] = useState(0);
  const [tab, setTab] = useState(tabs[0] ?? "");
  const inputRef = useRef<HTMLInputElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);

  /* reveal the steps one at a time after a send */
  useEffect(() => {
    if (!sending) return;
    if (shown >= messages.length) {
      const t = setTimeout(() => setSending(false), stepDelay);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 500 : stepDelay);
    return () => clearTimeout(t);
  }, [sending, shown, messages.length, stepDelay]);

  /* keep the newest content in view */
  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [shown, sendId]);

  const canSend = draft.trim().length > 0;

  const send = () => {
    if (!canSend) return;
    const text = draft.trim();
    setSubmitted(text);
    onSend?.(text);
    setDraft("");
    setShown(0);
    setSending(true);
    setSendId((n) => n + 1);
  };

  const actions: { label: string; onClick?: () => void; icon: ReactNode }[] = [
    { label: "New chat", onClick: onNewChat, icon: <path d="M12 5v14M5 12h14" /> },
    { label: "History", onClick: onHistory, icon: <g><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></g> },
    { label: "More options", onClick: onMore, icon: <g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></g> },
  ];

  return (
    <section
      aria-label="Chat"
      className={`flex h-[300px] w-full max-w-[496px] flex-col overflow-hidden rounded-[14px] border border-border bg-card text-card-foreground shadow-[0_1px_2px_rgba(0,0,0,0.04),0_10px_28px_-14px_rgba(0,0,0,0.18)] ${className}`}
    >
      <style dangerouslySetInnerHTML={{ __html: KEYFRAMES }} />

      {/* header — tabs + actions */}
      <div className="flex shrink-0 items-center justify-between border-b border-border p-1.5">
        <div className="flex items-center gap-0.5">
          {tabs.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={tab === item}
              onClick={() => { setTab(item); onTabChange?.(item); }}
              className={`rounded-[6px] px-2 py-[3px] text-[14.5px] transition-[background-color,color] duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                tab === item ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-0.5">
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              aria-label={action.label}
              title={action.label}
              onClick={action.onClick}
              className="flex size-6 items-center justify-center rounded-[6px] text-muted-foreground transition-colors duration-100 hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Icon>{action.icon}</Icon>
            </button>
          ))}
        </div>
      </div>

      {/* conversation — fixed region so the card never changes shape */}
      <div ref={threadRef} aria-live="polite" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-3 pb-1 pt-3">
        <div className="flex justify-end pl-14">
          <div
            key={sendId}
            data-cc-anim
            className="rounded-xl bg-muted px-3 py-1.5 text-[14.5px] leading-[1.4] text-foreground"
            style={{ animation: sendId ? `cc-fade-up 300ms ${EASE} both` : undefined }}
          >
            {submitted}
          </div>
        </div>

        {messages.slice(0, shown).map((message, i) => (
          <Step key={`${sendId}-${i}`} message={message} resolving={sending && i === shown - 1} />
        ))}
      </div>

      {/* composer */}
      <div className="mt-auto shrink-0 p-1.5">
        <div
          role="presentation"
          onClick={() => inputRef.current?.focus()}
          className="flex cursor-text flex-col gap-2 rounded-[10px] border border-border bg-muted/50 p-2.5 shadow-[0_1px_2px_rgba(0,0,0,0.035)] transition-[border-color,box-shadow,background-color] duration-150 focus-within:border-foreground/20 focus-within:ring-2 focus-within:ring-ring/20 focus-within:bg-background focus-within:shadow-[0_0_0_3px_rgba(127,127,127,0.12)]"
        >
          <input
            ref={inputRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) { event.preventDefault(); send(); }
              if (event.key === "Escape") setDraft("");
            }}
            placeholder={placeholder}
            aria-label="Chat prompt"
            className="min-h-[18px] bg-transparent text-[14.5px] leading-[1.4] text-foreground focus:outline-none focus-visible:outline-none focus-visible:ring-0 placeholder:text-muted-foreground"
          />
          <div className="flex items-center justify-end">
            <button
              type="button"
              aria-label="Send"
              disabled={!canSend}
              onClick={send}
              className={`flex size-7 items-center justify-center rounded-[8px] transition-[background-color,color,transform] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring enabled:active:scale-[0.96] ${
                canSend ? "bg-primary text-primary-foreground shadow-sm" : "bg-foreground/10 text-muted-foreground"
              }`}
            >
              <Icon size={16} strokeWidth={2.4}><path d="M12 19V5M5 12l7-7 7 7" /></Icon>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
