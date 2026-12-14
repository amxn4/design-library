// This is file of your component
// You can use any dependencies from npm; we import them automatically in package.json

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";

/* ==========================================================================
   Types
   ========================================================================== */

type IconName = "summarize" | "draft" | "code" | "ideas";

interface Shortcut {
  id: string;
  label: string;
  hint: string;
  icon: IconName;
  prompt: string; // what gets sent when the shortcut is tapped
}

interface Message {
  id: number;
  role: "user" | "assistant";
  text: string;
}

interface AIFabDockProps {
  shortcuts?: Shortcut[];
  title?: string;
  placeholder?: string;
  defaultOpen?: boolean;
  onSend?: (text: string) => void; // called with every message the person sends
}

// end of types


/* ==========================================================================
   Constants
   ========================================================================== */

const DEFAULT_SHORTCUTS: Shortcut[] = [
  { id: "summarize", label: "Summarize page", hint: "Key points in seconds", icon: "summarize", prompt: "Summarize this page for me" },
  { id: "draft", label: "Draft a reply", hint: "Polite and to the point", icon: "draft", prompt: "Draft a reply to my last email" },
  { id: "code", label: "Explain code", hint: "Plain-English walkthrough", icon: "code", prompt: "Explain this code in simple terms" },
  { id: "ideas", label: "Brainstorm ideas", hint: "Fresh angles to try", icon: "ideas", prompt: "Brainstorm ideas for a product launch" },
];

// Canned replies so the demo works without a backend
function mockReply(prompt: string): string {
  const p = prompt.toLowerCase();
  if (p.includes("summar"))
    return "Here is the short version: the page covers three main ideas, a clear problem, a simple approach and the results so far. Want me to turn it into bullet points?";
  if (p.includes("draft") || p.includes("reply"))
    return "Here is a draft: Thanks for getting in touch. I looked into this and can have an answer for you by Friday. Does that timing work on your side?";
  if (p.includes("code") || p.includes("explain"))
    return "In plain terms, this code takes a list, keeps only the items that match a rule, and returns the new list. Nothing in the original list is changed.";
  if (p.includes("idea") || p.includes("brainstorm"))
    return "A few angles: a behind-the-scenes launch diary, an early-access waitlist with perks, and a live demo day with real customers. Which one fits best?";
  return "Good question. Tell me a little more about what you are working on and I will give you something specific you can use right away.";
}

const STREAM_MS = 45; // delay between streamed words
const THINK_MS = 800; // pause before the reply starts

// end of constants


/* ==========================================================================
   Inline SVG icons
   ========================================================================== */

function Svg({ children, size = 18 }: { children: ReactNode; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const SparkleIcon = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2.5 14.2 9l6.5 2.2-6.5 2.2L12 20l-2.2-6.6L3.3 11.2 9.8 9 12 2.5Z" />
    <path d="M19 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" opacity="0.7" />
  </svg>
);

const CloseIcon = () => (
  <Svg size={18}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Svg>
);

const SendIcon = () => (
  <Svg size={18}>
    <path d="m5 12 14-7-5 14-2.5-5.5L5 12Z" />
  </Svg>
);

const RefreshIcon = () => (
  <Svg size={16}>
    <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
    <path d="M21 3v5h-5" />
  </Svg>
);

const SHORTCUT_ICONS: Record<IconName, ReactNode> = {
  summarize: (
    <Svg>
      <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
      <path d="M14 2v4a2 2 0 0 0 2 2h4" />
      <path d="M8 13h8M8 17h5" />
    </Svg>
  ),
  draft: (
    <Svg>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </Svg>
  ),
  code: (
    <Svg>
      <path d="m16 18 6-6-6-6" />
      <path d="m8 6-6 6 6 6" />
    </Svg>
  ),
  ideas: (
    <Svg>
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2Z" />
    </Svg>
  ),
};

// end of icons


/* ==========================================================================
   Small pieces
   ========================================================================== */

function TypingDots() {
  return (
    <div className="flex items-center gap-1 px-1 py-1.5" aria-label="Assistant is typing">
      {[0, 1, 2].map((i) => (
        <span key={i} className="fab-dot h-1.5 w-1.5 rounded-full bg-violet-300" style={{ animationDelay: `${i * 0.16}s` }} />
      ))}
    </div>
  );
}

// end of small pieces


/* ==========================================================================
   Main component
   ========================================================================== */

export default function AIFabDock({
  shortcuts = DEFAULT_SHORTCUTS,
  title = "AI Assistant",
  placeholder = "Ask anything…",
  defaultOpen = false,
  onSend,
}: AIFabDockProps) {
  // ---- State ----
  const [open, setOpen] = useState(defaultOpen);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [typing, setTyping] = useState(false); // waiting for the reply to start
  const [streaming, setStreaming] = useState(false); // reply is being written out
  // end of state

  // ---- Refs and ids ----
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const nextId = useRef(1);
  const panelId = useId();
  // end of refs and ids

  const busy = typing || streaming;
  const hasChat = messages.length > 0;

  // ---- Timers ----
  const clearTimers = () => {
    timers.current.forEach((t) => {
      window.clearTimeout(t);
      window.clearInterval(t);
    });
    timers.current = [];
  };

  useEffect(() => clearTimers, []);
  // end of timers

  // ---- Open and close ----
  const openDock = useCallback(() => {
    setOpen(true);
    // The panel becomes visible straight away, so the cursor can go in the prompt line right now
    requestAnimationFrame(() => inputRef.current?.focus({ preventScroll: true }));
  }, []);

  const closeDock = useCallback((returnFocus = true) => {
    setOpen(false);
    // The round button reappears once the panel has faded, so give it a moment before focusing
    if (returnFocus) window.setTimeout(() => triggerRef.current?.focus({ preventScroll: true }), 380);
  }, []);

  // Escape closes the dock, and so does clicking anywhere outside it
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") closeDock();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) closeDock(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, closeDock]);
  // end of open and close

  // ---- Keep the newest message in view ----
  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);
  // end of scroll

  // ---- Sending a message, then "typing" and streaming a mock reply ----
  const send = (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;

    onSend?.(text);
    setMessages((prev) => [...prev, { id: nextId.current++, role: "user", text }]);
    setDraft("");
    setTyping(true);

    const replyId = nextId.current++;
    const words = mockReply(text).split(" ");

    timers.current.push(
      window.setTimeout(() => {
        setTyping(false);
        setStreaming(true);
        setMessages((prev) => [...prev, { id: replyId, role: "assistant", text: "" }]);

        let i = 0;
        const interval = window.setInterval(() => {
          i += 1;
          setMessages((prev) =>
            prev.map((m) => (m.id === replyId ? { ...m, text: words.slice(0, i).join(" ") } : m))
          );
          if (i >= words.length) {
            window.clearInterval(interval);
            setStreaming(false);
          }
        }, STREAM_MS);
        timers.current.push(interval);
      }, THINK_MS)
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
  };

  const newChat = () => {
    clearTimers();
    setMessages([]);
    setTyping(false);
    setStreaming(false);
    inputRef.current?.focus({ preventScroll: true });
  };
  // end of sending

  return (
    <>
      {/* Component-scoped CSS so no tailwind.config changes are needed */}
      <style>{`
        /* Sizes and easing shared by every part of the dock */
        .fab {
          --fab-w: min(380px, calc(100vw - 2rem));
          --fab-h: min(540px, calc(100vh - 3rem));
          --fab-ease: cubic-bezier(0.22, 1, 0.36, 1);
        }

        /* The shell grows from a 56px circle into the full panel */
        .fab-shell {
          width: 56px;
          height: 56px;
          border-radius: 28px;
          box-shadow: 0 10px 30px rgba(99, 102, 241, 0.55), 0 0 40px rgba(217, 70, 239, 0.35);
          transition:
            width 0.6s var(--fab-ease),
            height 0.6s var(--fab-ease),
            border-radius 0.6s var(--fab-ease),
            box-shadow 0.6s ease;
        }
        .fab[data-open="true"] .fab-shell {
          width: var(--fab-w);
          height: var(--fab-h);
          border-radius: 26px;
          box-shadow: 0 30px 80px rgba(0, 0, 0, 0.6);
        }

        /* Two backgrounds cross-fade: bright gradient while closed, dark glass while open */
        .fab-gradient, .fab-glass, .fab-aura { transition: opacity 0.5s ease; }
        .fab-glass { opacity: 0; }
        .fab[data-open="true"] .fab-gradient { opacity: 0; }
        .fab[data-open="true"] .fab-glass { opacity: 1; }
        .fab[data-open="true"] .fab-aura { opacity: 0; }

        /* The round button fades out with a blur, spinning a little as it goes */
        .fab-trigger {
          opacity: 1;
          filter: blur(0);
          transform: scale(1) rotate(0deg);
          transition: opacity 0.3s ease, filter 0.3s ease, transform 0.45s var(--fab-ease), visibility 0s 0.3s;
        }
        .fab[data-open="true"] .fab-trigger {
          opacity: 0;
          filter: blur(8px);
          transform: scale(0.6) rotate(-45deg);
          visibility: hidden;
          pointer-events: none;
          transition: opacity 0.2s ease, filter 0.2s ease, transform 0.35s var(--fab-ease), visibility 0s 0.2s;
        }

        .fab[data-open="false"] .fab-trigger:hover { transform: scale(1.06); }
        .fab[data-open="false"] .fab-trigger:active { transform: scale(0.92); }

        /* The panel contents fade in sharp from a blur, a beat after the box starts growing */
        .fab-panel {
          opacity: 0;
          filter: blur(12px);
          transform: scale(0.94);
          transform-origin: bottom right;
          visibility: hidden;
          transition: opacity 0.3s ease, filter 0.3s ease, transform 0.45s var(--fab-ease), visibility 0s 0.45s;
        }
        .fab[data-open="true"] .fab-panel {
          opacity: 1;
          filter: blur(0);
          transform: scale(1);
          visibility: visible;
          transition: opacity 0.4s ease 0.16s, filter 0.4s ease 0.16s, transform 0.5s var(--fab-ease) 0.16s, visibility 0s 0s;
        }

        /* Soft pulse around the closed button */
        @keyframes fab-ping {
          0% { transform: scale(1); opacity: 0.5; }
          100% { transform: scale(1.8); opacity: 0; }
        }
        .fab-ping { animation: fab-ping 2.4s ease-out infinite; }
        .fab[data-open="true"] .fab-ping { animation: none; opacity: 0; }

        /* Typing dots and new message entrance */
        @keyframes fab-dot { 0%, 100% { opacity: 0.25; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-3px); } }
        .fab-dot { animation: fab-dot 1s ease-in-out infinite; }

        @keyframes fab-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .fab-rise { animation: fab-rise 0.35s var(--fab-ease) both; }

        /* Reduced motion: switch states instantly */
        @media (prefers-reduced-motion: reduce) {
          .fab-shell, .fab-gradient, .fab-glass, .fab-aura, .fab-trigger, .fab-panel { transition: none !important; }
          .fab-ping, .fab-dot, .fab-rise { animation: none !important; }
        }
      `}</style>

      {/* Pinned to the bottom-right corner of the screen */}
      <div ref={rootRef} data-open={open} className="fab fixed bottom-4 right-4 z-50 sm:bottom-6 sm:right-6">
        {/* Glow and pulse behind the closed button */}
        <div aria-hidden="true" className="fab-aura pointer-events-none absolute inset-0">
          <span className="fab-ping absolute inset-0 rounded-full bg-violet-400/50" />
          <span className="absolute -inset-2 rounded-full bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 opacity-40 blur-xl" />
        </div>

        {/* The shell: a circle that grows into the panel. Anchored to the bottom-right so it grows up and to the left. */}
        <div className="fab-shell relative ml-auto overflow-hidden border border-white/15">
          <div aria-hidden="true" className="fab-gradient absolute inset-0 bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500" />
          <div aria-hidden="true" className="fab-glass absolute inset-0 bg-[#0d0f1a]/85 backdrop-blur-2xl backdrop-saturate-150" />

          {/* ----- The round button (visible while closed) ----- */}
          <button
            ref={triggerRef}
            type="button"
            onClick={openDock}
            aria-label={`Open ${title}`}
            aria-expanded={open}
            aria-controls={panelId}
            className="fab-trigger absolute inset-0 flex items-center justify-center rounded-full text-white outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080d]"
          >
            <SparkleIcon size={26} />
          </button>

          {/* ----- The panel (visible while open). It always has its full size, so nothing reflows while the shell grows. ----- */}
          <div
            id={panelId}
            role="dialog"
            aria-label={title}
            className="fab-panel absolute bottom-0 right-0 flex flex-col text-slate-200"
            style={{ width: "var(--fab-w)", height: "var(--fab-h)" }}
          >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/30">
                <SparkleIcon size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-white">{title}</div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Online
                </div>
              </div>

              {hasChat && (
                <button
                  type="button"
                  onClick={newChat}
                  aria-label="Start a new chat"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
                >
                  <RefreshIcon />
                </button>
              )}

              {/* The X button */}
              <button
                type="button"
                onClick={() => closeDock()}
                aria-label="Close assistant"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-all duration-300 hover:rotate-90 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
              >
                <CloseIcon />
              </button>
            </div>

            {/* Body: shortcuts at first, then the conversation */}
            <div ref={bodyRef} className="flex-1 overflow-y-auto px-4 py-4 [scrollbar-color:rgba(255,255,255,0.15)_transparent] [scrollbar-width:thin]">
              {!hasChat ? (
                <div className="fab-rise">
                  <h2 className="text-xl font-semibold tracking-tight text-white">How can I help?</h2>
                  <p className="mt-1 text-sm text-slate-400">Pick a shortcut or type your own question below.</p>

                  <ul className="mt-5 space-y-2">
                    {shortcuts.map((s, i) => (
                      <li key={s.id} className="fab-rise" style={{ animationDelay: `${0.1 + i * 0.06}s` }}>
                        <button
                          type="button"
                          onClick={() => send(s.prompt)}
                          className="group flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-left transition-all duration-300 hover:-translate-y-0.5 hover:border-violet-300/30 hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-300"
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-400/15 text-violet-200 transition-colors duration-300 group-hover:bg-violet-400/25">
                            {SHORTCUT_ICONS[s.icon]}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-medium text-slate-100">{s.label}</span>
                            <span className="block text-xs text-slate-400">{s.hint}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="space-y-3" aria-live="polite">
                  {messages.map((m) => (
                    <div key={m.id} className={`fab-rise flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div
                        className={
                          m.role === "user"
                            ? "max-w-[85%] rounded-2xl rounded-br-md bg-gradient-to-br from-indigo-500 to-violet-500 px-3.5 py-2 text-sm text-white shadow-lg shadow-indigo-900/30"
                            : "max-w-[85%] rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.05] px-3.5 py-2 text-sm leading-relaxed text-slate-200"
                        }
                      >
                        {m.text}
                      </div>
                    </div>
                  ))}

                  {typing && (
                    <div className="fab-rise flex justify-start">
                      <div className="rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.05] px-3">
                        <TypingDots />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Prompt line */}
            <form onSubmit={handleSubmit} className="border-t border-white/10 p-3">
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] py-1.5 pl-4 pr-1.5 transition-colors duration-300 focus-within:border-violet-300/50 focus-within:bg-white/[0.08]">
                <input
                  ref={inputRef}
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={placeholder}
                  aria-label="Message"
                  autoComplete="off"
                  className="min-w-0 flex-1 bg-transparent text-sm text-slate-100 outline-none placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || busy}
                  aria-label="Send message"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/30 transition-all duration-300 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 active:scale-95 disabled:scale-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <SendIcon />
                </button>
              </div>
              <p className="mt-2 text-center text-[11px] text-slate-500">Enter to send · Esc to close</p>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

// end of main component
