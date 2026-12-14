"use client";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { AnimatePresence, animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useTransform, type ValueAnimationTransition } from "framer-motion";
import { cn } from "@/lib/utils";
import { useSound } from "@/lib/ui-sounds";

export interface ChatHeadProps {
  /** Bounces the head, peeks new messages and drifts it between the edges until someone touches the stage. */
  autoplay?: boolean;
  /** Name shown on the head, in the peek and in the panel header. */
  name?: string;
  /** Called with the text of a quick reply when the visitor taps one. */
  onReply?: (text: string) => void;
  /** Called when the head is dropped on the target or dismissed with the Delete key. */
  onDismiss?: () => void;
  /** Plays interface sounds on interaction. They follow the site-wide sound switch and stay silent in autoplay. */
  enableSound?: boolean;
  /** Extra classes for the stage. It is 360px wide at most and 540px tall. */
  className?: string;
}

const MAXW = 360;
const H = 540;
const HEAD = 60;
const M = 14;
const INCOMING = ["Lunch at 1?", "Sent you the deck", "Did the build go out?", "Look at this animation", "Free for a quick call?"];
const QUICK = ["On it", "Give me 5", "Yes!"];
const FOCUS = "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3] dark:focus-visible:outline-[#0a84ff]";
const INSTANT: ValueAnimationTransition = { duration: 0 };

/** A ref that reads true while the element is on screen and the tab is visible. Read it inside timers. */
function useOnScreen(ref: RefObject<HTMLElement | null>) {
  const on = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let inView = false;
    const update = () => {
      on.current = inView && !document.hidden;
    };
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    }, { threshold: 0.1 });
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [ref]);
  return on;
}

/**
 * A chat that lives in a floating head, like the bubbles on a phone. Drag it
 * anywhere and it flings to the nearest edge; drop it on the target at the
 * bottom to dismiss it. New messages make it bounce and peek a preview beside
 * it. Tap it and the whole conversation springs out of the bubble. It floats
 * over a stand-in page inside its own bounded stage, so it works in any
 * container. Keyboard: Enter or Space opens and closes, Escape closes, arrow
 * keys move the head, Delete dismisses it.
 */
export function ChatHead({ autoplay = false, name = "Maya", onReply, onDismiss, enableSound = true, className }: ChatHeadProps) {
  const still = useReducedMotion() === true;
  const play = useSound(enableSound);
  const uid = useId();
  const stage = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLButtonElement>(null);
  const wRef = useRef(MAXW);
  const x = useMotionValue(MAXW - HEAD - M);
  const y = useMotionValue(120);
  const bounce = useMotionValue(1);
  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [overBin, setOverBin] = useState(false);
  const [gone, setGone] = useState(false);
  const [unread, setUnread] = useState(1);
  const [peek, setPeek] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<{ me: boolean; t: string }[]>([{ me: false, t: "Hey! Got a sec?" }]);
  const [side, setSide] = useState<"l" | "r">("r");
  const [live, setLive] = useState(false);
  const openRef = useRef(false);
  const goneRef = useRef(false);
  const touched = useRef(false);
  const moved = useRef(false);
  const refocus = useRef(false);
  const timers = useRef<number[]>([]);
  const peekTimer = useRef<number | undefined>(undefined);
  const onScreen = useOnScreen(stage);

  useEffect(() => {
    openRef.current = open;
  }, [open]);
  useEffect(() => {
    goneRef.current = gone;
  }, [gone]);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  useEffect(() => {
    const t = timers;
    return () => {
      t.current.forEach((id) => window.clearTimeout(id));
      window.clearTimeout(peekTimer.current);
    };
  }, []);

  // The stage can shrink on small screens; keep the head docked to its real edge.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const w = el.offsetWidth;
      wRef.current = w;
      if (x.get() > w / 2) x.set(w - HEAD - M);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [x]);

  const spring = useCallback((cfg: ValueAnimationTransition): ValueAnimationTransition => (still ? INSTANT : cfg), [still]);

  const snap = (vx = 0) => {
    const w = wRef.current;
    const cx = x.get() + HEAD / 2 + vx * 0.15;
    const toL = cx < w / 2;
    setSide(toL ? "l" : "r");
    animate(x, toL ? M : w - HEAD - M, spring({ type: "spring", stiffness: 380, damping: 26, velocity: vx }));
    animate(y, Math.max(M + 40, Math.min(H - HEAD - 110, y.get())), spring({ type: "spring", stiffness: 380, damping: 30 }));
  };
  const nearBin = () => Math.hypot(x.get() + HEAD / 2 - wRef.current / 2, y.get() + HEAD / 2 - (H - 70)) < 60;

  const arrive = useCallback(
    (t: string) => {
      setMsgs((m) => [...m, { me: false, t }]);
      if (openRef.current) return;
      setUnread((u) => u + 1);
      if (goneRef.current) return;
      if (!still) animate(bounce, [1, 1.22, 0.92, 1.05, 1], { duration: 0.6 });
      setPeek(t);
      window.clearTimeout(peekTimer.current);
      peekTimer.current = window.setTimeout(() => setPeek(null), 2400);
    },
    [bounce, still],
  );

  // Autoplay: a new message every few ticks and a drift to the other edge, while the stage is on screen.
  useEffect(() => {
    if (!autoplay || still) return;
    let k = 0;
    const id = window.setInterval(() => {
      if (touched.current) {
        window.clearInterval(id);
        return;
      }
      if (!onScreen.current) return;
      k++;
      if (k % 3 === 1) arrive(INCOMING[k % INCOMING.length]);
      if (k % 3 === 2) {
        animate(x, k % 2 ? M : wRef.current - HEAD - M, { type: "spring", stiffness: 160, damping: 18 });
        setSide(k % 2 ? "l" : "r");
        animate(y, 90 + ((k * 70) % 220), { type: "spring", stiffness: 160, damping: 20 });
      }
    }, 1900);
    return () => window.clearInterval(id);
  }, [autoplay, still, arrive, onScreen, x, y]);

  useEffect(() => {
    if (gone) backRef.current?.focus();
    else if (refocus.current) {
      refocus.current = false;
      headRef.current?.focus();
    }
  }, [gone]);

  const touch = () => {
    touched.current = true;
    setLive(true);
  };

  const toggle = () => {
    // A click that ends a drag is not a tap.
    if (moved.current) return;
    const willOpen = !open;
    play(willOpen ? "pop" : "tap", willOpen ? 1 : 0.6);
    setOpen(willOpen);
    setUnread(0);
    setPeek(null);
    if (willOpen) {
      animate(x, wRef.current - HEAD - M, spring({ type: "spring", stiffness: 300, damping: 26 }));
      animate(y, 14, spring({ type: "spring", stiffness: 300, damping: 26 }));
      setSide("r");
    }
  };

  const dismiss = () => {
    play("drop");
    onDismiss?.();
    animate(x, wRef.current / 2 - HEAD / 2, { duration: still ? 0 : 0.2 });
    animate(y, H - 70 - HEAD / 2, { duration: still ? 0 : 0.2 });
    later(() => {
      setGone(true);
      setOpen(false);
    }, still ? 0 : 200);
  };

  const dock = (toL: boolean, ny?: number) => {
    setSide(toL ? "l" : "r");
    animate(x, toL ? M : wRef.current - HEAD - M, spring({ type: "spring", stiffness: 380, damping: 26 }));
    if (ny !== undefined) animate(y, Math.max(M, Math.min(H - HEAD - M, ny)), spring({ type: "spring", stiffness: 380, damping: 30 }));
  };

  const headKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      dock(true);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      dock(false);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      dock(side === "l", y.get() - 48);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      dock(side === "l", y.get() + 48);
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      dismiss();
    }
  };

  const stageKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && open) {
      e.stopPropagation();
      play("tap", 0.6);
      setOpen(false);
      headRef.current?.focus();
    }
  };

  const binScale = useTransform(y, [H - 260, H - 120], [0.6, 1]);
  const peekXr = useTransform(x, (n) => n - 212);
  const peekXl = useTransform(x, (n) => n + HEAD + 10);
  const originX = useTransform(x, (n) => n + HEAD / 2);
  const originY = useTransform(y, (n) => n + HEAD / 2);
  const panelOrigin = useMotionTemplate`${originX}px ${originY}px`;
  const panelId = `${uid}-panel`;
  const hintId = `${uid}-hint`;

  return (
    <div
      ref={stage}
      className={cn(
        "relative h-[540px] w-[360px] max-w-full overflow-hidden rounded-[28px] bg-white text-[#1d1d1f] shadow-[0_0_0_1px_rgba(0,0,0,.06),0_24px_50px_-30px_rgba(0,0,0,.35)] dark:bg-black dark:text-[#f5f5f7] dark:shadow-[0_0_0_1px_rgba(255,255,255,.1),0_24px_50px_-30px_rgba(0,0,0,.9)]",
        className,
      )}
      onPointerDown={touch}
      onFocusCapture={touch}
      onKeyDown={stageKey}
    >
      {/* a quiet page underneath so the head reads as floating over your site */}
      <div className="absolute inset-x-6 top-6 flex flex-col gap-3" aria-hidden="true">
        <div className="mb-3 flex items-center justify-between">
          <div className="h-3 w-16 rounded-full bg-[#e8e8ed] dark:bg-[#3a3a3c]" />
          <div className="flex gap-2">
            {[0, 1, 2].map((k) => (
              <div key={k} className="h-2 w-8 rounded-full bg-[#f0f0f3] dark:bg-[#2c2c2e]" />
            ))}
          </div>
        </div>
        <div className="h-5 w-[70%] rounded-full bg-[#ececf0] dark:bg-[#2c2c2e]" />
        <div className="h-5 w-[48%] rounded-full bg-[#ececf0] dark:bg-[#2c2c2e]" />
        <div className="mb-3 h-2.5 w-[80%] rounded-full bg-[#f3f3f5] dark:bg-[#232325]" />
        {[0, 1].map((k) => (
          <div key={k} className="h-24 rounded-[18px] bg-[#f5f5f7] dark:bg-[#1c1c1e]" />
        ))}
        <div className="grid grid-cols-2 gap-3">
          {[0, 1].map((k) => (
            <div key={k} className="h-20 rounded-[18px] bg-[#f5f5f7] dark:bg-[#1c1c1e]" />
          ))}
        </div>
      </div>

      <span id={hintId} className="sr-only">
        Drag to move. Arrow keys move the head. Delete dismisses it.
      </span>
      <span className="sr-only" aria-live={live ? "polite" : "off"}>
        {peek && !open ? `${name}: ${peek}` : ""}
      </span>

      {/* the head */}
      <AnimatePresence>
        {!gone && (
          <motion.button
            ref={headRef}
            key="head"
            type="button"
            aria-label={open ? `Close chat with ${name}` : `Open chat with ${name}${unread ? `, ${unread} unread` : ""}`}
            aria-expanded={open}
            aria-controls={panelId}
            aria-describedby={hintId}
            className={cn("absolute left-0 top-0 z-30 touch-none rounded-full", FOCUS)}
            style={{ x, y, width: HEAD, height: HEAD, scale: bounce }}
            drag
            dragMomentum={false}
            dragElastic={0}
            onPointerDown={() => {
              moved.current = false;
            }}
            onDragStart={() => {
              moved.current = true;
              setDragging(true);
              setPeek(null);
            }}
            onDrag={() => setOverBin(nearBin())}
            onDragEnd={(_, info) => {
              setDragging(false);
              setOverBin(false);
              // The click that follows a drag arrives right after pointer up; clear the flag once it has passed.
              later(() => {
                moved.current = false;
              }, 60);
              if (nearBin()) {
                dismiss();
                return;
              }
              snap(info.velocity.x);
            }}
            onClick={toggle}
            onKeyDown={headKey}
            exit={still ? { opacity: 0, transition: INSTANT } : { scale: 0, opacity: 0, transition: { duration: 0.25 } }}
          >
            <span className="absolute inset-0 rounded-full bg-gradient-to-br from-[#ff9f0a] to-[#ff375f] shadow-[0_10px_24px_-8px_rgba(255,55,95,.7),inset_0_-3px_6px_rgba(0,0,0,.15)]" />
            <span className="absolute inset-0 flex items-center justify-center text-[22px] font-semibold text-white" aria-hidden="true">
              {name.charAt(0)}
            </span>
            <AnimatePresence>
              {unread > 0 && !open && (
                <motion.span
                  key={unread}
                  aria-hidden="true"
                  className="absolute -right-1 -top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-[#ff3b30] px-1.5 text-[12px] font-bold text-white ring-2 ring-white dark:bg-[#ff453a] dark:ring-black"
                  initial={still ? false : { scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={spring({ type: "spring", stiffness: 600, damping: 18 })}
                >
                  {unread}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        )}
      </AnimatePresence>

      {/* conversation panel springs out of the head */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="panel"
            id={panelId}
            role="region"
            aria-label={`Conversation with ${name}`}
            className="absolute inset-x-3 bottom-3 top-[84px] z-10 flex flex-col overflow-hidden rounded-[26px] bg-white shadow-[0_20px_50px_-20px_rgba(0,0,0,.45)] dark:bg-[#1c1c1e] dark:shadow-[0_0_0_1px_rgba(255,255,255,.1),0_20px_50px_-20px_rgba(0,0,0,.9)]"
            style={{ transformOrigin: panelOrigin }}
            initial={still ? { opacity: 0 } : { scale: 0.1, opacity: 0, borderRadius: 60 }}
            animate={still ? { opacity: 1 } : { scale: 1, opacity: 1, borderRadius: 26 }}
            exit={still ? { opacity: 0 } : { scale: 0.1, opacity: 0, borderRadius: 60 }}
            transition={spring({ type: "spring", stiffness: 320, damping: 28 })}
          >
            <div className="flex items-center gap-2.5 border-b border-black/5 px-4 py-3 dark:border-white/10">
              <span className="h-8 w-8 rounded-full bg-gradient-to-br from-[#ff9f0a] to-[#ff375f]" aria-hidden="true" />
              <span className="text-[15px] font-semibold">{name}</span>
            </div>
            <div role="log" aria-live="polite" className="flex flex-1 flex-col gap-2 overflow-y-auto p-4">
              {msgs.map((m, i) => (
                <motion.div
                  key={i}
                  className={cn(
                    "max-w-[78%] rounded-[18px] px-3.5 py-2 text-[14px]",
                    m.me ? "self-end bg-[#0071e3] text-white dark:bg-[#0a84ff]" : "self-start bg-[#f0f0f3] text-[#1d1d1f] dark:bg-[#2c2c2e] dark:text-[#f5f5f7]",
                  )}
                  initial={still ? false : { opacity: 0, y: 10, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={spring({ delay: 0.15 + i * 0.05, type: "spring", stiffness: 420, damping: 28 })}
                >
                  {m.t}
                </motion.div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2 border-t border-black/5 p-3 dark:border-white/10">
              {QUICK.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    play("whoosh");
                    setMsgs((m) => [...m, { me: true, t: q }]);
                    onReply?.(q);
                  }}
                  className={cn("h-8 rounded-full bg-[#f0f0f3] px-3 text-[12px] font-medium text-[#1d1d1f] dark:bg-[#2c2c2e] dark:text-[#f5f5f7]", FOCUS)}
                >
                  {q}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* dismiss target */}
      <AnimatePresence>
        {dragging && (
          <motion.div
            key="bin"
            aria-hidden="true"
            className="absolute bottom-10 left-1/2 z-0 -ml-8 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-black/55 dark:bg-white/20"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            style={{ scale: binScale }}
          >
            <motion.span className="absolute inset-0 bg-[#ff3b30] dark:bg-[#ff453a]" initial={false} animate={{ opacity: overBin ? 1 : 0 }} transition={{ duration: 0.15 }} />
            <svg className="relative" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </motion.div>
        )}
      </AnimatePresence>

      {/* preview that peeks out beside the head */}
      <AnimatePresence>
        {peek && !open && !gone && (
          <motion.div
            key={peek}
            aria-hidden="true"
            className={cn("pointer-events-none absolute z-20 flex w-[200px]", side === "r" ? "justify-end" : "justify-start")}
            style={{ top: y, left: 0, x: side === "r" ? peekXr : peekXl }}
            initial={still ? false : { opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={spring({ type: "spring", stiffness: 400, damping: 26 })}
          >
            <span className="max-w-full rounded-[16px] bg-white px-3.5 py-2 text-[13px] text-[#1d1d1f] shadow-[0_10px_30px_-12px_rgba(0,0,0,.4)] dark:bg-[#2c2c2e] dark:text-[#f5f5f7] dark:shadow-[0_0_0_1px_rgba(255,255,255,.08),0_10px_30px_-12px_rgba(0,0,0,.9)]">
              <span className="block text-[11px] font-semibold text-[#6e6e73] dark:text-[#a1a1a6]">{name}</span>
              {peek}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {gone && (
        <div className="absolute inset-x-0 bottom-8 z-30 flex justify-center">
          <button
            ref={backRef}
            type="button"
            onClick={() => {
              refocus.current = true;
              x.set(wRef.current - HEAD - M);
              y.set(120);
              setSide("r");
              setGone(false);
            }}
            className={cn("h-10 rounded-full bg-[#1d1d1f] px-4 text-[13px] font-medium text-white dark:bg-[#f5f5f7] dark:text-[#1d1d1f]", FOCUS)}
          >
            Bring {name} back
          </button>
        </div>
      )}
    </div>
  );
}
"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useTypedText } from "@/lib/typing-sound";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useSound } from "@/lib/ui-sounds";

export interface ChatMessage {
  /** Stable key for the message. */
  id: string;
  /** Who sent it. User bubbles sit on the right in blue, assistant bubbles on the left in grey. */
  sender: "user" | "assistant";
  /** Message text. */
  content: string;
  /** Optional time shown under the last bubble of a group, e.g. "9:41". */
  timestamp?: string;
}

export interface ChatMessagesProps {
  /** The conversation. With `autoplay` it plays out one message at a time; otherwise it shows in full. */
  messages?: ChatMessage[];
  /** Plays the conversation (typing dots, then each bubble) and loops it until someone touches the chat. */
  autoplay?: boolean;
  /** @deprecated Use `autoplay`. Kept so older code keeps working. */
  autoPlay?: boolean;
  /** Pause after each message during autoplay, in ms. */
  autoPlayDelay?: number;
  /** How long the assistant shows typing dots before a reply, in ms. */
  typingDuration?: number;
  /** Shows a replay button in the header. */
  showReplay?: boolean;
  /** Lets the visitor type and send their own messages. */
  interactive?: boolean;
  /** Produces the assistant's answer to a sent message. Defaults to a few canned replies. */
  reply?: (text: string) => string | Promise<string>;
  /** Called with the text whenever the visitor sends a message. */
  onSend?: (text: string) => void;
  /** Name in the header. */
  title?: string;
  /** Plays interface sounds on interaction. They follow the site-wide sound switch. Autoplay makes the same sounds once the visitor has used the page. */
  enableSound?: boolean;
  /** Shows the chat on an iPhone. Off for the chat on its own, as a card. */
  frame?: boolean;
  /** Extra classes for the root. Without the frame, give it a height (e.g. `h-[480px]`) to change the default. */
  className?: string;
}

const DEFAULT_MESSAGES: ChatMessage[] = [
  { id: "1", sender: "assistant", content: "Hi, I'm Nexus. What are we building today?" },
  { id: "2", sender: "user", content: "A landing page for my app." },
  { id: "3", sender: "assistant", content: "Nice. Start with a hero, three feature cards and a pricing table. Want me to lay it out?" },
  { id: "4", sender: "user", content: "Yes, and keep it light." },
  { id: "5", sender: "assistant", content: "Done. White cards, one blue accent, soft shadows. Take a look.", timestamp: "9:41" },
];

const CANNED = [
  "Good question. Give me a second and I'll sketch it out.",
  "Got it. I'd keep that to one screen and one clear action.",
  "Sure. Want the short version or the full plan?",
];

type Item = ChatMessage & { via: "static" | "typed" | "sent" };

/** Light and dark, written out in full so Tailwind sees every class. */
const THEME_VARS = "[--cm-bg:#ffffff] [--cm-ink:#000000] [--cm-sub:#8e8e93] [--cm-them:#e9e9eb] [--cm-themink:#000000] [--cm-me:#0a7cff] [--cm-dot:#8e8e93] [--cm-line:rgba(0,0,0,.08)] [--cm-bar:rgba(249,249,249,.86)] [--cm-field:#ffffff] [--cm-shadow:rgba(20,20,50,.35)] dark:[--cm-bg:#000000] dark:[--cm-ink:#ffffff] dark:[--cm-sub:#8d8d93] dark:[--cm-them:#262629] dark:[--cm-themink:#ffffff] dark:[--cm-me:#0a84ff] dark:[--cm-dot:#8d8d93] dark:[--cm-line:rgba(255,255,255,.1)] dark:[--cm-bar:rgba(22,22,24,.86)] dark:[--cm-field:#000000] dark:[--cm-shadow:rgba(0,0,0,.9)]";
const CARD = "flex h-[520px] w-full max-w-[390px] flex-col overflow-hidden rounded-[30px] bg-[var(--cm-bg)] text-[var(--cm-ink)] shadow-[0_0_0_1px_var(--cm-line),0_30px_60px_-34px_var(--cm-shadow)]";

/** Bubbles pop from their corner with a little overshoot. */
const POP = { type: "spring" as const, stiffness: 520, damping: 24, mass: 0.8 };
/** The typing bubble grows into the reply on this spring: the signature move. */
const MORPH = { type: "spring" as const, stiffness: 380, damping: 30 };

/** Nexus's profile picture: a small ink portrait on warm paper, drawn, so there is nothing to download. */
function Avatar({ size = 40 }: { size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden="true" className="shrink-0 rounded-full">
      <circle cx="32" cy="32" r="32" fill="#ece5d8" />
      <path d="M9 66c2-13 11.5-19.5 23-19.5S53 53 55 66Z" fill="#23304f" />
      <path d="M27 46.5l5 5.5 5-5.5" fill="none" stroke="#f4efe6" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M27.5 39.5h9v7a4.5 4.5 0 0 1-9 0Z" fill="#efc4a2" />
      <circle cx="20.6" cy="30.5" r="2.4" fill="#efc4a2" />
      <circle cx="43.4" cy="30.5" r="2.4" fill="#efc4a2" />
      <ellipse cx="32" cy="29.5" rx="11.2" ry="12.6" fill="#f3cdad" />
      <path d="M20.4 28.6c-1.2-9.6 4.8-15.6 12.2-15.6 7.3 0 12.4 5.3 11.6 13.4-2.6-4.4-6.3-6.4-11.3-6.9-4.2 2.4-8.4 4.3-12.5 9.1Z" fill="#1c1c20" />
      <circle cx="27.3" cy="31.4" r="4.3" fill="none" stroke="#1c1c20" strokeWidth="1.3" />
      <circle cx="36.7" cy="31.4" r="4.3" fill="none" stroke="#1c1c20" strokeWidth="1.3" />
      <path d="M31.6 31.2h.8" stroke="#1c1c20" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="27.3" cy="31.6" r="1.15" fill="#1c1c20" />
      <circle cx="36.7" cy="31.6" r="1.15" fill="#1c1c20" />
      <circle cx="24.2" cy="36.6" r="2" fill="#e8806b" opacity=".28" />
      <circle cx="39.8" cy="36.6" r="2" fill="#e8806b" opacity=".28" />
      <path d="M29.2 37.4c1.7 1.3 3.9 1.3 5.6 0" fill="none" stroke="#1c1c20" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

/** The typing bubble's three dots, lighting one after another. */
function Dots({ still }: { still: boolean }) {
  return (
    <span className="flex items-center gap-[4px]" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="size-[8px] rounded-full bg-[var(--cm-dot)]"
          animate={still ? undefined : { opacity: [0.35, 1, 0.35], scale: [0.92, 1, 0.92] }}
          transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.18, ease: "easeInOut" }}
        />
      ))}
    </span>
  );
}

// An iPhone 15 Pro at true proportions, in points: a 393 x 852 display with 55 pt corners, a thin black bezel and a natural titanium band.
const SCREEN_R = 55, BAND = 6, BEZEL = 10, BODY_W = 393 + 2 * (BAND + BEZEL), BODY_H = 852 + 2 * (BAND + BEZEL);
const TITANIUM = "linear-gradient(135deg,#dedcd7 0%,#b4b2ac 30%,#c9c7c1 52%,#9d9b95 78%,#b9b7b1 100%)";
/** The band: a dark outer edge, a bright polished ring, brushed metal, a dark inner edge. */
const RINGS = "inset 0 0 0 .8px #55544f, inset 0 0 0 1.9px #efeeea, inset 0 0 0 3.2px #b8b6b0, inset 0 0 0 4.6px #a19f99, inset 0 0 0 6px #63625d";
const KEY = "linear-gradient(90deg,#9a9893,#dad8d3 45%,#a8a6a0)";

/** The phone, laid out at its real size and scaled to the width it is given. Lit from the top left, its shadow falls down and to the right. */
function Phone({ width, children }: { width: number; children: ReactNode }) {
  const host = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const h = host.current;
    const b = body.current;
    if (!h || !b) return;
    const fit = () => {
      const k = h.clientWidth / BODY_W;
      b.style.transform = `scale(${k})`;
      h.style.height = `${BODY_H * k}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(h);
    return () => ro.disconnect();
  }, []);
  const outer = SCREEN_R + BEZEL + BAND;
  return (
    <div ref={host} className="relative mx-auto w-full" style={{ maxWidth: width, height: BODY_H * (width / BODY_W) }}>
      <div ref={body} className="absolute left-0 top-0" style={{ width: BODY_W, height: BODY_H, transformOrigin: "0 0" }}>
        {/* the shadow it throws, long and soft */}
        <span aria-hidden className="absolute inset-0" style={{ borderRadius: outer, boxShadow: "30px 44px 70px -14px rgba(0,0,0,.34), 70px 110px 150px -40px rgba(0,0,0,.3), 4px 6px 12px rgba(0,0,0,.22)" }} />
        {/* action button and volume on the left, side button on the right */}
        {[[168, 32], [232, 58], [304, 58]].map(([top, height]) => <span key={top} aria-hidden className="absolute left-[-2.5px] w-[4px] rounded-l-[2px]" style={{ top, height, background: KEY, boxShadow: "inset 0 0 0 .5px rgba(0,0,0,.3)" }} />)}
        <span aria-hidden className="absolute right-[-2.5px] w-[4px] rounded-r-[2px]" style={{ top: 250, height: 92, background: KEY, boxShadow: "inset 0 0 0 .5px rgba(0,0,0,.3)" }} />
        <div className="absolute inset-0" style={{ borderRadius: outer, padding: BAND, background: TITANIUM, boxShadow: RINGS }}>
          <div className="relative size-full bg-black" style={{ borderRadius: SCREEN_R + BEZEL, padding: BEZEL }}>
            <div className="relative size-full overflow-hidden" style={{ borderRadius: SCREEN_R }}>{children}</div>
          </div>
        </div>
        {/* antenna lines and the speaker slit */}
        {[["top", 70, "left"], ["top", 70, "right"], ["bottom", 70, "left"], ["bottom", 70, "right"]].map(([edge, at, side]) => (
          <span key={`${edge}${side}`} aria-hidden className="absolute h-[5.5px] w-[2.2px] bg-[#8d8b86]" style={{ [edge as string]: 0, [side as string]: at as number }} />
        ))}
        {[[92, "left"], [92, "right"]].map(([at, side]) => <span key={side as string} aria-hidden className="absolute h-[2.2px] w-[5.5px] bg-[#8d8b86]" style={{ top: at as number, [side as string]: 0 }} />)}
        <span aria-hidden className="absolute left-1/2 top-[2.2px] h-[1.6px] w-[86px] -translate-x-1/2 rounded-full bg-[#7c7a75]" />
      </div>
    </div>
  );
}

/** Time, signal, Wi-Fi and battery, and the Dynamic Island. */
function StatusBar({ ink }: { ink: string }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-40 flex h-[54px] items-center justify-between pl-[50px] pr-[34px] pt-[6px]" style={{ color: ink }}>
      <span className="text-[17px] font-semibold tracking-[-.01em] tabular-nums">9:41</span>
      <span className="flex items-center gap-[6px]" style={{ transform: "scale(1.18)", transformOrigin: "100% 50%" }}>
        <svg width="17" height="11" viewBox="0 0 17 11" fill="currentColor">{[0, 1, 2, 3].map((k) => <rect key={k} x={k * 4.4} y={8 - k * 2.4} width="3" height={3 + k * 2.4} rx=".8" />)}</svg>
        <svg width="15" height="11" viewBox="0 0 15 11" fill="currentColor"><path d="M7.5 10.2 5.4 8a3 3 0 0 1 4.2 0Z" /><path d="M3.3 5.9a6 6 0 0 1 8.4 0l-1.2 1.2a4.3 4.3 0 0 0-6 0ZM1.1 3.7a9.1 9.1 0 0 1 12.8 0l-1.1 1.2a7.5 7.5 0 0 0-10.6 0Z" /></svg>
        <svg width="25" height="12" viewBox="0 0 25 12"><rect x=".5" y=".5" width="21" height="11" rx="3.4" fill="none" stroke="currentColor" strokeOpacity=".4" /><rect x="2" y="2" width="16" height="8" rx="2" fill="currentColor" /><path d="M23 4v4c.8-.3 1.3-1.1 1.3-2S23.8 4.3 23 4Z" fill="currentColor" fillOpacity=".45" /></svg>
      </span>
      <span className="absolute left-1/2 top-[11px] h-[37px] w-[126px] -translate-x-1/2 rounded-full bg-black">
        <span className="absolute right-[13px] top-1/2 size-3 -translate-y-1/2 rounded-full bg-[#1a1c2a] shadow-[inset_0_0_0_2px_#23263a]" />
      </span>
    </div>
  );
}

/**
 * A chat thread in the style of a messaging app. With autoplay the
 * conversation plays itself: user lines type into the composer and pop out
 * as blue bubbles, and the assistant's typing dots grow into each reply.
 * Visitors can then send their own messages and get an answer.
 */
export function ChatMessages({
  messages = DEFAULT_MESSAGES,
  autoplay,
  autoPlay,
  autoPlayDelay = 900,
  typingDuration = 1300,
  showReplay = true,
  interactive = true,
  reply,
  onSend,
  title = "Nexus AI",
  enableSound = true,
  frame = true,
  className = "",
}: ChatMessagesProps) {
  const play = useSound(enableSound);
  const playRef = useRef(play);
  const uid = useId().replace(/:/g, "");
  const still = useReducedMotion() === true;
  const playing = autoplay ?? autoPlay ?? false;
  const [items, setItems] = useState<Item[]>(() => (playing ? [] : messages.map((m) => ({ ...m, via: "static" as const }))));
  const [typing, setTyping] = useState<string | null>(null);
  /** a message Nexus has put a heart on */
  const [loved, setLoved] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [demoDraft, setDemoDraft] = useState("");
  useTypedText(demoDraft, enableSound);
  useTypedText(draft, enableSound);
  const scroller = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const touched = useRef(false);
  const demo = useRef(false);
  const seq = useRef(0);
  const canned = useRef(0);

  const later = (f: () => void, ms: number) => {
    timers.current.push(window.setTimeout(f, ms));
  };
  const clearLater = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };

  useEffect(() => {
    playRef.current = play;
  }, [play]);

  useEffect(() => {
    const pending = timers;
    return () => pending.current.forEach((t) => window.clearTimeout(t));
  }, []);

  // Keep the newest bubble in view.
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const id = requestAnimationFrame(() => el.scrollTo({ top: el.scrollHeight, behavior: still ? "auto" : "smooth" }));
    return () => cancelAnimationFrame(id);
  }, [items.length, typing, still]);

  const playFrom = (list: ChatMessage[], i: number) => {
    if (i >= list.length) {
      // Loop the demo until someone joins in.
      later(() => {
        if (touched.current) return;
        setItems([]);
        setLoved(null);
        later(() => playFrom(list, 0), 500);
      }, 3200);
      return;
    }
    const m = list[i];
    if (m.sender === "assistant") {
      setTyping(m.id);
      // the last answer comes with a heart on the message it answers
      const prev = list[i - 1];
      if (i === list.length - 1 && prev?.sender === "user") later(() => setLoved(prev.id), 450);
      later(() => {
        setTyping(null);
        setItems((p) => [...p, { ...m, via: "typed" }]);
        playRef.current.auto("ping", 0.7);
        later(() => playFrom(list, i + 1), autoPlayDelay);
      }, typingDuration);
      return;
    }
    const step = still ? 0 : 24;
    for (let c = 1; c <= m.content.length; c++) later(() => setDemoDraft(m.content.slice(0, c)), c * step);
    later(() => {
      setDemoDraft("");
      setItems((p) => [...p, { ...m, via: "sent" }]);
      playRef.current.auto("whoosh");
      later(() => playFrom(list, i + 1), autoPlayDelay);
    }, m.content.length * step + 260);
  };

  const key = messages.map((m) => `${m.id}\u0001${m.sender}\u0001${m.content}`).join("\u0000");
  useEffect(() => {
    if (!playing) return;
    demo.current = true;
    const t = window.setTimeout(() => playFrom(messages, 0), 450);
    return () => {
      window.clearTimeout(t);
      demo.current = false;
    };
    // Restart only when the conversation itself changes, not on every new array literal.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, key]);

  /** First touch during the demo: stop it and show the whole conversation so the visitor can join in. */
  const takeOver = () => {
    if (touched.current) return;
    touched.current = true;
    if (!demo.current) return;
    demo.current = false;
    clearLater();
    setTyping(null);
    setDemoDraft("");
    setItems(messages.map((m) => ({ ...m, via: "static" as const })));
  };

  const replay = () => {
    touched.current = false;
    demo.current = true;
    clearLater();
    setTyping(null);
    setDemoDraft("");
    setItems([]);
    setLoved(null);
    later(() => playFrom(messages, 0), 350);
  };

  const send = (e: FormEvent) => {
    e.preventDefault();
    takeOver();
    const text = draft.trim();
    if (!text || !interactive) return;
    play("whoosh");
    const n = ++seq.current;
    const answerId = `${uid}-a${n}`;
    setDraft("");
    setItems((p) => [...p, { id: `${uid}-u${n}`, sender: "user", content: text, via: "sent" }]);
    onSend?.(text);
    later(() => setTyping(answerId), 350);
    const started = performance.now();
    const answer = reply ? Promise.resolve(reply(text)) : Promise.resolve(CANNED[canned.current++ % CANNED.length]);
    answer
      .then((content) => {
        const wait = Math.max(0, typingDuration + 350 - (performance.now() - started));
        later(() => {
          setTyping((t) => (t === answerId ? null : t));
          setItems((p) => [...p, { id: answerId, sender: "assistant", content, via: "typed" }]);
          play("ping", 0.7);
        }, wait);
      })
      .catch(() => setTyping(null));
  };

  const shownDraft = demoDraft || draft;
  const busy = typing !== null;
  // the receipt under your newest message: delivered, then read once Nexus starts answering
  const lastMine = [...items].reverse().find((m) => m.sender === "user");
  const answered = lastMine ? busy || items.indexOf(lastMine) < items.length - 1 : false;

  const app = (
    <div
      className={frame ? "flex size-full flex-col bg-[var(--cm-bg)] text-[var(--cm-ink)]" : cn(`${CARD} ${THEME_VARS}`, className)}
      onPointerDown={takeOver}
    >
      {/* the contact, as a messaging app heads a thread */}
      <div className="relative z-10 flex flex-col items-center border-b border-[var(--cm-line)] bg-[var(--cm-bar)] px-4 pb-2 pt-3 backdrop-blur-xl">
        <span aria-hidden="true" className="absolute left-3 top-[22px] text-[var(--cm-me)]">
          <svg viewBox="0 0 12 20" className="h-[18px] w-[11px]" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 2 2 10l8 8" />
          </svg>
        </span>
        <Avatar size={44} />
        <p className="mt-1 flex items-center gap-0.5 text-[11.5px] font-medium">
          {title}
          <svg viewBox="0 0 8 12" className="h-2 w-1.5 text-[var(--cm-sub)]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M2 2l4 4-4 4" />
          </svg>
        </p>
        {showReplay && (
          <motion.button
            type="button"
            onClick={replay}
            whileTap={{ scale: 0.9, rotate: -40 }}
            aria-label="Replay conversation"
            className="absolute right-3 top-[17px] grid size-8 place-items-center rounded-full text-[var(--cm-me)] outline-none focus-visible:ring-2 focus-visible:ring-[var(--cm-me)]/50"
          >
            <svg viewBox="0 0 16 16" className="h-[17px] w-[17px]" aria-hidden="true">
              <path d="M3 8a5 5 0 1 0 1.6-3.7M3 2.5v2.8h2.8" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </motion.button>
        )}
      </div>

      <div ref={scroller} role="log" aria-label="Conversation" aria-live="polite" className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3.5 pb-3 pt-3 [scrollbar-width:none]">
        <p className="mb-3 text-center text-[11px] leading-[1.35] text-[var(--cm-sub)]">
          <span className="font-semibold">Today</span> 9:40
        </p>
        <LayoutGroup id={uid}>
          <div className="flex flex-col">
            {items.map((m, i) => {
              const user = m.sender === "user";
              const next = items[i + 1];
              const last = !next || next.sender !== m.sender;
              const first = i === 0 || items[i - 1].sender !== m.sender;
              const receipt = user && m.id === lastMine?.id;
              return (
                <div key={m.id} className={`flex flex-col ${user ? "items-end" : "items-start"} ${first && i > 0 ? "mt-2.5" : "mt-[2px]"}`}>
                  <motion.div
                    layoutId={`${uid}-b-${m.id}`}
                    initial={m.via === "sent" && !still ? { opacity: 0, scale: 0.7, y: 16 } : false}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={m.via === "typed" ? MORPH : POP}
                    style={{ originX: user ? 1 : 0, originY: 1, borderRadius: 19 }}
                    className={`relative max-w-[76%] px-[13px] py-[7px] text-[15.5px] leading-[1.3] tracking-[-0.01em] ${user ? "bg-[var(--cm-me)] text-white" : "bg-[var(--cm-them)] text-[var(--cm-themink)]"} ${
                      last
                        ? user
                          ? "before:absolute before:bottom-0 before:right-[-7px] before:h-[20px] before:w-[20px] before:rounded-bl-[16px_14px] before:bg-[var(--cm-me)] before:content-[''] after:absolute after:bottom-0 after:right-[-26px] after:h-[20px] after:w-[26px] after:rounded-bl-[10px] after:bg-[var(--cm-bg)] after:content-['']"
                          : "before:absolute before:bottom-0 before:left-[-7px] before:h-[20px] before:w-[20px] before:rounded-br-[16px_14px] before:bg-[var(--cm-them)] before:content-[''] after:absolute after:bottom-0 after:left-[-26px] after:h-[20px] after:w-[26px] after:rounded-br-[10px] after:bg-[var(--cm-bg)] after:content-['']"
                        : ""
                    }`}
                  >
                    <motion.span
                      layout="position"
                      className="relative z-[1] block break-words"
                      initial={m.via === "typed" && !still ? { opacity: 0 } : false}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.22, delay: 0.1 }}
                    >
                      {m.content}
                    </motion.span>
                    {/* a tapback: Nexus loved this */}
                    <AnimatePresence>
                      {loved === m.id && (
                        <motion.span
                          aria-label={`${title} loved this`}
                          className="absolute -left-[14px] -top-[16px] z-[2] grid size-[28px] place-items-center rounded-full bg-[var(--cm-them)] ring-[2.5px] ring-[var(--cm-bg)]"
                          initial={still ? false : { scale: 0, rotate: -25 }}
                          animate={{ scale: 1, rotate: 0 }}
                          exit={{ scale: 0 }}
                          transition={{ type: "spring", stiffness: 520, damping: 15 }}
                        >
                          <svg viewBox="0 0 16 16" className="size-[13px] text-[var(--cm-me)]" aria-hidden="true">
                            <path d="M8 13.8S2 10.3 2 6.2A3.2 3.2 0 0 1 8 4.6a3.2 3.2 0 0 1 6 1.6c0 4.1-6 7.6-6 7.6Z" fill="currentColor" />
                          </svg>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.div>
                  {receipt && (
                    <span className="mt-[3px] px-1 text-[11px] text-[var(--cm-sub)]">
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.span key={answered ? "read" : "delivered"} className="inline-block" initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -3 }} transition={{ duration: 0.2 }}>
                          {answered ? (
                            <>
                              <span className="font-semibold">Read</span> {m.timestamp ?? "9:41"}
                            </>
                          ) : (
                            <span className="font-semibold">Delivered</span>
                          )}
                        </motion.span>
                      </AnimatePresence>
                    </span>
                  )}
                  {!user && last && m.timestamp && <span className="mt-[3px] px-1 text-[11px] tabular-nums text-[var(--cm-sub)]">{m.timestamp}</span>}
                </div>
              );
            })}
            {typing && (
              <div className={`relative flex ${items.length && items[items.length - 1].sender === "assistant" ? "mt-[2px]" : "mt-2.5"}`}>
                <motion.div
                  layoutId={`${uid}-b-${typing}`}
                  initial={still ? false : { opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={POP}
                  style={{ originX: 0, originY: 1, borderRadius: 19 }}
                  className="relative bg-[var(--cm-them)] px-[13px] py-[12px]"
                  role="status"
                  aria-label={`${title} is typing`}
                >
                  <Dots still={still} />
                  {/* the typing bubble's own little trail */}
                  <span aria-hidden="true" className="absolute -bottom-[2px] -left-[2px] size-[11px] rounded-full bg-[var(--cm-them)]" />
                  <span aria-hidden="true" className="absolute -bottom-[8px] -left-[8px] size-[5.5px] rounded-full bg-[var(--cm-them)]" />
                </motion.div>
              </div>
            )}
          </div>
        </LayoutGroup>
      </div>

      <form onSubmit={send} className="flex items-end gap-2 bg-[var(--cm-bg)] px-3 pb-3 pt-1.5">
        <span aria-hidden="true" className="mb-[1px] grid size-[33px] shrink-0 place-items-center rounded-full bg-[var(--cm-them)] text-[var(--cm-sub)]">
          <svg viewBox="0 0 16 16" className="size-[15px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M8 3v10M3 8h10" />
          </svg>
        </span>
        <div className="flex min-h-[35px] min-w-0 flex-1 items-center rounded-[18px] bg-[var(--cm-field)] pl-3.5 pr-[3px] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--cm-sub)_45%,transparent)]">
          <label htmlFor={`${uid}-in`} className="sr-only">
            Message
          </label>
          <input
            id={`${uid}-in`}
            value={shownDraft}
            onChange={(e) => {
              takeOver();
              setDraft(e.target.value);
            }}
            onFocus={takeOver}
            readOnly={!interactive}
            placeholder={interactive ? "Message" : "Replay to watch again"}
            autoComplete="off"
            className="h-[33px] min-w-0 flex-1 bg-transparent text-[15.5px] text-[var(--cm-ink)] outline-none placeholder:text-[var(--cm-sub)]"
          />
          <AnimatePresence mode="popLayout" initial={false}>
            {shownDraft.trim() ? (
              <motion.button
                key="send"
                type="submit"
                aria-label="Send"
                disabled={!interactive || !draft.trim()}
                initial={{ scale: 0.3, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.3, opacity: 0 }}
                whileTap={{ scale: 0.84 }}
                transition={POP}
                className="grid size-[29px] shrink-0 place-items-center rounded-full bg-[var(--cm-me)] text-white outline-none focus-visible:ring-2 focus-visible:ring-[var(--cm-me)]/50"
              >
                <svg viewBox="0 0 16 16" className="h-[15px] w-[15px]" aria-hidden="true">
                  <path d="M8 13V3.5M3.5 7.8 8 3.2l4.5 4.6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </motion.button>
            ) : (
              <motion.span key="mic" aria-hidden="true" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} className="grid size-[29px] shrink-0 place-items-center text-[var(--cm-sub)]">
                <svg viewBox="0 0 16 16" className="size-[16px]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                  <rect x="5.5" y="1.8" width="5" height="8.4" rx="2.5" />
                  <path d="M3.3 7.6a4.7 4.7 0 0 0 9.4 0M8 12.3v2" />
                </svg>
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </form>
    </div>
  );

  if (!frame) return app;
  // on the phone: laid out at the phone's own size in points, the status bar over the top, the home bar under it
  return (
    <div className={cn(`w-full max-w-[340px] ${THEME_VARS}`, className)}>
      <Phone width={340}>
        <div className="absolute inset-0" style={{ background: "linear-gradient(var(--cm-bar), var(--cm-bar)) top / 100% 130px no-repeat, var(--cm-bg)" }}>
          <StatusBar ink="var(--cm-ink)" />
          <div className="absolute left-0 top-0 origin-top-left" style={{ width: 393 / 1.1, height: 852 / 1.1, transform: "scale(1.1)", paddingTop: 44, paddingBottom: 22 }}>
            {app}
          </div>
          <span aria-hidden="true" className="absolute bottom-[8px] left-1/2 h-[5px] w-[134px] -translate-x-1/2 rounded-full bg-[var(--cm-ink)]" />
        </div>
      </Phone>
    </div>
  );
}
"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent, type RefObject } from "react";
import { useTypedText } from "@/lib/typing-sound";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useSound } from "@/lib/ui-sounds";

export interface ComposerMorphChatProps {
  /** Types two scripted questions into the composer and sends them, once, until someone touches the chat. */
  autoplay?: boolean;
  /** Called with the text whenever a message is sent. */
  onSend?: (text: string) => void;
  /** Plays interface sounds on interaction. They follow the site-wide sound switch. Autoplay makes the same sounds once the visitor has used the page. */
  enableSound?: boolean;
  /** Extra classes for the root. */
  className?: string;
}

type Msg = { id: number; me: boolean; text: string; hidden?: boolean; card?: boolean };

const SCRIPT = [
  { ask: "Make the hero feel less static", reply: "Try a slow drift on the background and let the headline settle in word by word. Here's a starting point:", card: true },
  { ask: "Nice. Shorter copy?", reply: "Ship interfaces that move. Six words, one idea, room for the visual to breathe.", card: false },
];
const REPLIES = ["Good call. I'd keep the spacing generous and let one accent colour do the work.", "Done. I tightened the type scale and gave the buttons a softer press."];
const SNIPPET = `<motion.h1\n  initial={{ opacity: 0, y: 12 }}\n  animate={{ opacity: 1, y: 0 }}\n/>`;
const FLIGHT = { type: "spring", stiffness: 260, damping: 26 } as const;
const MONO = "ui-monospace, 'SF Mono', Menlo, monospace";

/** A ref that reads true while the element is on screen and the tab is visible. Read it inside timers. */
function useOnScreen(ref: RefObject<HTMLElement | null>) {
  const on = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let inView = false;
    const update = () => {
      on.current = inView && !document.hidden;
    };
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    }, { threshold: 0.1 });
    io.observe(el);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, [ref]);
  return on;
}

/** Words arrive one at a time, each sharpening out of a blur. */
function Stream({ text, still }: { text: string; still: boolean }) {
  if (still) return <span>{text}</span>;
  const words = text.split(" ");
  return (
    <span>
      {words.map((w, i) => (
        <motion.span
          key={i}
          className="inline-block whitespace-pre"
          initial={{ opacity: 0, filter: "blur(6px)", y: 3 }}
          animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
          transition={{ delay: i * 0.055, duration: 0.35, filter: { duration: 0.35 } }}
        >
          {w}
          {i < words.length - 1 ? " " : ""}
        </motion.span>
      ))}
    </span>
  );
}

/** The code card that slides in under the first scripted reply. */
function CodeCard({ delay, still }: { delay: number; still: boolean }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = () => {
    // Clipboard access can be refused; the label only changes when it worked.
    navigator.clipboard
      ?.writeText(SNIPPET)
      .then(() => {
        setCopied(true);
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 1400);
      })
      .catch(() => {});
  };
  return (
    <motion.div
      className="mt-3 overflow-hidden rounded-[16px] border border-black/[.07] bg-[#f5f5f7] dark:border-white/10 dark:bg-[#2c2c2e]"
      initial={still ? false : { opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, type: "spring", stiffness: 300, damping: 26 }}
    >
      <div className="flex items-center justify-between border-b border-black/[.06] px-3 py-2 text-[11px] font-medium text-[#6e6e73] dark:border-white/10 dark:text-[#a1a1a6]">
        <span>hero.tsx</span>
        <button
          type="button"
          onClick={copy}
          className="rounded-full bg-white px-2 py-0.5 text-[#0071e3] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3] dark:bg-[#1c1c1e] dark:text-[#0a84ff] dark:focus-visible:outline-[#0a84ff]"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="m-0 overflow-hidden px-3 py-2.5 text-[11.5px] leading-[1.55] text-[#1d1d1f] dark:text-[#f5f5f7]" style={{ fontFamily: MONO }}>
        {SNIPPET}
      </pre>
    </motion.div>
  );
}

/**
 * An AI chat where your message doesn't just appear: the text in the composer
 * lifts out of the field and morphs into the sent bubble on its way up the
 * thread. The reply starts as a shimmering "thinking" pill, then streams in
 * word by word, sharpening out of a blur, sometimes with a card attached.
 * The replies are canned demo text; nothing leaves the page.
 */
export function ComposerMorphChat({ autoplay = false, onSend, enableSound = true, className }: ComposerMorphChatProps) {
  const still = useReducedMotion() === true;
  const play = useSound(enableSound);
  const playRef = useRef(play);
  const [msgs, setMsgs] = useState<Msg[]>(() => [{ id: 1, me: false, text: "Hi, I'm Nexus. Ask me anything about your interface." }]);
  const [draft, setDraft] = useState("");
  useTypedText(draft, enableSound);
  const [thinking, setThinking] = useState(false);
  const [flight, setFlight] = useState<{ id: number; text: string; from: DOMRect; to: DOMRect } | null>(null);
  const [live, setLive] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const pending = useRef<{ id: number; text: string; from: DOMRect } | null>(null);
  const nextId = useRef(2);
  const turn = useRef(0);
  const touched = useRef(false);
  const inFlight = useRef(false);
  /** Whether the message now in flight was sent by the visitor (the autoplay demo uses `play.auto`). */
  const flightByUser = useRef(false);
  const timers = useRef<number[]>([]);
  const demoTimers = useRef<number[]>([]);
  const onSendRef = useRef(onSend);
  const onScreen = useOnScreen(root);

  useEffect(() => {
    onSendRef.current = onSend;
    playRef.current = play;
  }, [onSend, play]);

  const later = useCallback((fn: () => void, ms: number, demo = false) => {
    (demo ? demoTimers : timers).current.push(window.setTimeout(fn, ms));
  }, []);

  useEffect(() => {
    const a = timers;
    const b = demoTimers;
    return () => {
      a.current.forEach((t) => window.clearTimeout(t));
      b.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  /** Any touch ends the autoplay demo for good. */
  const touch = () => {
    touched.current = true;
    setLive(true);
    demoTimers.current.forEach((t) => window.clearTimeout(t));
    demoTimers.current = [];
  };

  const startReply = useCallback((byUser: boolean) => {
    setThinking(true);
    const k = turn.current++;
    const s = SCRIPT[k % SCRIPT.length];
    later(() => {
      const scripted = k < SCRIPT.length;
      const id = nextId.current++;
      setThinking(false);
      setMsgs((m) => [...m, { id, me: false, text: scripted ? s.reply : REPLIES[k % REPLIES.length], card: scripted && s.card }]);
      if (byUser) playRef.current("ping", 0.7);
      else playRef.current.auto("ping", 0.7);
    }, 1400);
  }, [later]);

  const send = useCallback(
    (raw: string, byUser = false) => {
      const text = raw.trim();
      const rootEl = root.current;
      const fieldEl = field.current;
      if (!text || !rootEl || !fieldEl || inFlight.current) return;
      onSendRef.current?.(text);
      if (byUser) playRef.current("whoosh");
      else playRef.current.auto("whoosh");
      const id = nextId.current++;
      setDraft("");
      if (still) {
        setMsgs((m) => [...m, { id, me: true, text }]);
        startReply(byUser);
        return;
      }
      const rr = rootEl.getBoundingClientRect();
      const fr = fieldEl.getBoundingClientRect();
      pending.current = { id, text, from: new DOMRect(fr.left - rr.left, fr.top - rr.top, fr.width, fr.height) };
      inFlight.current = true;
      flightByUser.current = byUser;
      setMsgs((m) => [...m, { id, me: true, text, hidden: true }]);
    },
    [still, startReply],
  );

  // Once the hidden bubble is laid out, measure where it will sit and fly the composer text there.
  useLayoutEffect(() => {
    const p = pending.current;
    const listEl = list.current;
    const rootEl = root.current;
    if (!p || !listEl || !rootEl) return;
    pending.current = null;
    listEl.scrollTop = listEl.scrollHeight;
    const el = listEl.querySelector<HTMLElement>(`[data-id="${p.id}"]`);
    if (!el) {
      inFlight.current = false;
      setMsgs((m) => m.map((x) => (x.id === p.id ? { ...x, hidden: false } : x)));
      return;
    }
    const rr = rootEl.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    setFlight({ id: p.id, text: p.text, from: p.from, to: new DOMRect(er.left - rr.left, er.top - rr.top, er.width, er.height) });
  }, [msgs]);

  const landed = (id: number) => {
    if (!inFlight.current) return;
    inFlight.current = false;
    setMsgs((m) => m.map((x) => (x.id === id ? { ...x, hidden: false } : x)));
    setFlight(null);
    startReply(flightByUser.current);
  };

  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [msgs.length, thinking]);

  // Autoplay: wait until the chat is on screen, then type the scripted questions into the composer and send them.
  useEffect(() => {
    if (!autoplay || still) return;
    const typeAsk = (k: number) => {
      const text = SCRIPT[k % SCRIPT.length].ask;
      const step = (i: number) => {
        if (touched.current) return;
        if (i <= text.length) {
          setDraft(text.slice(0, i));
          later(() => step(i + 1), 45, true);
          return;
        }
        later(() => {
          if (!touched.current) send(text);
        }, 400, true);
      };
      step(1);
    };
    const begin = () => {
      if (touched.current) return;
      if (!onScreen.current) {
        later(begin, 400, true);
        return;
      }
      later(() => typeAsk(0), 900, true);
      later(() => typeAsk(1), 6200, true);
    };
    begin();
    const pendingDemo = demoTimers;
    return () => {
      pendingDemo.current.forEach((t) => window.clearTimeout(t));
      pendingDemo.current = [];
    };
  }, [autoplay, still, later, send, onScreen]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    touch();
    send(draft, true);
  };
  const filled = draft.trim().length > 0;

  return (
    <div
      ref={root}
      className={cn(
        "relative flex h-[520px] w-[380px] max-w-full flex-col overflow-hidden rounded-[28px] bg-white text-[#1d1d1f] shadow-[0_0_0_1px_rgba(0,0,0,.05),0_20px_40px_-26px_rgba(0,0,0,.35)] dark:bg-[#1c1c1e] dark:text-[#f5f5f7] dark:shadow-[0_0_0_1px_rgba(255,255,255,.08),0_20px_40px_-26px_rgba(0,0,0,.9)]",
        className,
      )}
      onPointerDown={touch}
      onFocusCapture={touch}
    >
      <style>{`@keyframes nx-cm-shine{from{background-position:100% 0}to{background-position:-100% 0}}.nx-cm-shine{background-image:linear-gradient(90deg,#6e6e73 0%,#6e6e73 35%,#1d1d1f 50%,#6e6e73 65%,#6e6e73 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:nx-cm-shine 1.4s linear infinite}.dark .nx-cm-shine{background-image:linear-gradient(90deg,#a1a1a6 0%,#a1a1a6 35%,#f5f5f7 50%,#a1a1a6 65%,#a1a1a6 100%)}@media (prefers-reduced-motion:reduce){.nx-cm-shine{animation:none}}`}</style>
      <div className="flex items-center gap-3 px-5 py-4">
        <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-[conic-gradient(from_200deg,#0a84ff,#bf5af2,#ff375f,#ff9f0a,#0a84ff)]" aria-hidden="true">
          <span className="h-3.5 w-3.5 rounded-full bg-white dark:bg-[#1c1c1e]" />
        </span>
        <div className="flex flex-col">
          <span className="text-[15px] font-semibold">Nexus</span>
          <span className="text-[12px] text-[#6e6e73] dark:text-[#a1a1a6]">Design assistant</span>
        </div>
      </div>
      <div ref={list} role="log" aria-label="Conversation" aria-live={live ? "polite" : "off"} className="flex flex-1 flex-col gap-3 overflow-y-auto px-4 pb-4">
        {msgs.map((m) => (
          <div
            key={m.id}
            data-id={m.id}
            className={cn(
              "max-w-[82%] text-[15px] leading-[1.45]",
              m.me ? "self-end rounded-[20px] rounded-br-[6px] bg-[#0071e3] px-4 py-2.5 text-white dark:bg-[#0a84ff]" : "self-start text-[#1d1d1f] dark:text-[#f5f5f7]",
            )}
            style={{ opacity: m.hidden ? 0 : 1 }}
          >
            {m.me ? m.text : <Stream text={m.text} still={still} />}
            {m.card && <CodeCard delay={m.text.split(" ").length * 0.055 + 0.1} still={still} />}
          </div>
        ))}
        <AnimatePresence>
          {thinking && (
            <motion.div
              key="t"
              role="status"
              aria-label="Nexus is thinking"
              className="self-start overflow-hidden rounded-full bg-[#f5f5f7] px-4 py-2 text-[13px] font-medium dark:bg-[#2c2c2e]"
              initial={still ? false : { opacity: 0, scale: 0.8, originX: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={still ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
            >
              <span className="nx-cm-shine" aria-hidden="true">
                Thinking
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <form onSubmit={submit} className="flex items-center gap-2 border-t border-black/[.05] p-3 dark:border-white/[.08]">
        <input
          ref={field}
          value={draft}
          onChange={(e) => {
            touch();
            setDraft(e.target.value);
          }}
          placeholder="Ask Nexus…"
          aria-label="Message"
          autoComplete="off"
          className="h-11 min-w-0 flex-1 rounded-full bg-[#f5f5f7] px-4 text-[15px] text-[#1d1d1f] outline-none placeholder:text-[#86868b] focus-visible:ring-2 focus-visible:ring-[#0071e3] dark:bg-[#2c2c2e] dark:text-[#f5f5f7] dark:placeholder:text-[#8e8e93] dark:focus-visible:ring-[#0a84ff]"
        />
        <motion.button
          type="submit"
          whileTap={still ? undefined : { scale: 0.9 }}
          aria-label="Send"
          aria-disabled={!filled}
          animate={{ scale: filled ? 1 : 0.85, opacity: filled ? 1 : 0.4 }}
          className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-[#0071e3] text-white outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0071e3] dark:bg-[#0a84ff] dark:focus-visible:outline-[#0a84ff]"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </motion.button>
      </form>

      {flight && (
        <motion.div
          key={flight.id}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-10 overflow-hidden text-[15px] leading-[1.45]"
          initial={{ x: flight.from.x, y: flight.from.y, width: flight.from.width, height: flight.from.height, borderRadius: 22 }}
          animate={{ x: flight.to.x, y: flight.to.y, width: flight.to.width, height: flight.to.height, borderRadius: 20 }}
          transition={FLIGHT}
          onAnimationComplete={() => landed(flight.id)}
        >
          {/* Two layers share the text: the sent look underneath, the composer look fading away on top. */}
          <span className="absolute inset-0 bg-[#0071e3] px-4 pt-2.5 text-white dark:bg-[#0a84ff]">{flight.text}</span>
          <motion.span
            className="absolute inset-0 bg-[#f5f5f7] px-4 pt-2.5 text-[#1d1d1f] dark:bg-[#2c2c2e] dark:text-[#f5f5f7]"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={FLIGHT}
          >
            {flight.text}
          </motion.span>
        </motion.div>
      )}
    </div>
  );
}
export { ChatMessages } from "./chat-messages";
export type { ChatMessagesProps, ChatMessage } from "./chat-messages";
export { ComposerMorphChat } from "./composer-morph-chat";
export type { ComposerMorphChatProps } from "./composer-morph-chat";
export { ChatHead } from "./chat-head";
export type { ChatHeadProps } from "./chat-head";
