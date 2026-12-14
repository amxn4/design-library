"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Bot,
  Check,
  Copy,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  User,
} from "lucide-react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};

function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? reduce : false;
}

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

type ChatStatus = "idle" | "thinking" | "streaming";

export type StreamingChatProps = React.ComponentProps<"div"> & {
  /** Name shown in the header. @default "Assistant" */
  assistantName?: string;
  /** Conversation shown on first render. */
  messages?: ChatMessage[];
  /** Prompt chips shown before the first user message. */
  suggestions?: string[];
  /** Composer placeholder. @default "Write a message…" */
  placeholder?: string;
  /** Produce the assistant reply. */
  reply?: (message: string, history: ChatMessage[]) => string;
  /** Words appended per tick while streaming. @default 2 */
  wordsPerTick?: number;
  /** Called with each message the visitor sends. */
  onSend?: (message: string) => void;
  /** Called when an in-flight reply is stopped. */
  onStop?: () => void;
  /** Called when the conversation is reset. */
  onReset?: () => void;
};

function defaultReply(message: string) {
  const text = message.toLowerCase();
  if (text.includes("week") || text.includes("plan")) {
    return "Here is a simple way to plan the week:\n\n1. Pick the one outcome that matters most.\n2. Block two deep-work sessions before adding meetings.\n3. Leave Friday for review and loose ends.\n\nWant me to turn that into a checklist?";
  }
  if (text.includes("risk") || text.includes("launch")) {
    return "The three risks I would watch before launch:\n\n• Unclear ownership of the final review.\n• Copy that has not been tested with real users.\n• A rollback path that only one person understands.\n\nEach one can be reduced to a single owner and a deadline.";
  }
  if (text.includes("update") || text.includes("draft")) {
    return "Here is a short update you can adapt:\n\n“This week we finished the upload flow and the new pricing table. Next we are tightening the booking calendar and the empty states. One decision is still open: the launch date.”";
  }
  return "I can help with that. To keep it concrete, tell me the outcome you want and the deadline, and I will suggest the next three steps.";
}

function TypingDots({ reduce }: { reduce: boolean }) {
  return (
    <span className="flex items-center gap-1 py-0.5" aria-hidden="true">
      {[0, 1, 2].map((dot) => (
        <motion.span
          key={dot}
          className="size-1.5 rounded-full bg-muted-foreground/70"
          animate={
            reduce
              ? undefined
              : { y: [0, -3, 0], opacity: [0.4, 1, 0.4] }
          }
          transition={
            reduce
              ? undefined
              : {
                  duration: 0.9,
                  repeat: Number.POSITIVE_INFINITY,
                  delay: dot * 0.12,
                  ease: "easeInOut",
                }
          }
        />
      ))}
    </span>
  );
}

/**
 * A chat surface with an assistant header, animated message bubbles, prompt
 * suggestions, a typing indicator, token-by-token streaming, a stop action, a
 * regenerate action, per-reply copy and a reset. The transcript follows new
 * tokens only while the visitor is near the bottom, so reading older messages
 * is not interrupted. Enter sends, Shift+Enter adds a line and Escape stops a
 * reply. Streaming is skipped when the visitor prefers reduced motion.
 *
 * @requires react, motion/react, lucide-react
 */
export function StreamingChat({
  assistantName = "Assistant",
  messages = [],
  suggestions = [],
  placeholder = "Write a message…",
  reply,
  wordsPerTick = 2,
  onSend,
  onStop,
  onReset,
  className,
  ...props
}: StreamingChatProps) {
  const reduce = useHydratedReducedMotion();
  const uid = React.useId().replace(/[^a-zA-Z0-9-]/g, "");
  const initialMessages = React.useRef<ChatMessage[]>(
    messages.map((message) => ({ ...message })),
  );
  const [items, setItems] = React.useState<ChatMessage[]>(initialMessages.current);
  const [input, setInput] = React.useState("");
  const [status, setStatus] = React.useState<ChatStatus>("idle");
  const [streamingId, setStreamingId] = React.useState<string | null>(null);
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [notice, setNotice] = React.useState("");
  const sequence = React.useRef(0);
  const generation = React.useRef(0);
  const thinkingTimer = React.useRef<number | null>(null);
  const streamTimer = React.useRef<number | null>(null);
  const copyTimer = React.useRef<number | null>(null);
  const pinned = React.useRef(true);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  const nextId = (role: ChatRole) => {
    sequence.current += 1;
    return `${uid}-${role}-${sequence.current}`;
  };

  const clearTimers = () => {
    if (thinkingTimer.current !== null) {
      window.clearTimeout(thinkingTimer.current);
      thinkingTimer.current = null;
    }
    if (streamTimer.current !== null) {
      window.clearInterval(streamTimer.current);
      streamTimer.current = null;
    }
    if (copyTimer.current !== null) {
      window.clearTimeout(copyTimer.current);
      copyTimer.current = null;
    }
  };

  React.useEffect(
    () => () => {
      clearTimers();
    },
    [],
  );

  React.useEffect(() => {
    const node = scrollRef.current;
    if (node && pinned.current) node.scrollTop = node.scrollHeight;
  }, [items, status]);

  const handleScroll = () => {
    const node = scrollRef.current;
    if (!node) return;
    pinned.current =
      node.scrollHeight - node.scrollTop - node.clientHeight < 48;
  };

  const runAssistant = (history: ChatMessage[], userText: string) => {
    const text = reply ? reply(userText, history) : defaultReply(userText);
    const id = nextId("assistant");
    setItems([...history, { id, role: "assistant", content: "" }]);
    setStreamingId(id);
    setStatus("thinking");
    generation.current += 1;
    const current = generation.current;

    thinkingTimer.current = window.setTimeout(() => {
      if (current !== generation.current) return;
      if (reduce) {
        setItems((previous) =>
          previous.map((message) =>
            message.id === id ? { ...message, content: text } : message,
          ),
        );
        setStatus("idle");
        setStreamingId(null);
        return;
      }

      setStatus("streaming");
      const tokens = text.match(/\S+\s*/g) ?? [text];
      let index = 0;
      let built = "";

      streamTimer.current = window.setInterval(() => {
        if (current !== generation.current) return;
        const chunk = tokens
          .slice(index, index + Math.max(1, wordsPerTick))
          .join("");
        index += Math.max(1, wordsPerTick);
        built += chunk;
        setItems((previous) =>
          previous.map((message) =>
            message.id === id ? { ...message, content: built } : message,
          ),
        );
        if (index >= tokens.length) {
          if (streamTimer.current !== null) {
            window.clearInterval(streamTimer.current);
            streamTimer.current = null;
          }
          setStatus("idle");
          setStreamingId(null);
        }
      }, 45);
    }, 620);
  };

  const send = (text: string) => {
    const value = text.trim();
    if (!value || status !== "idle") return;
    const userMessage: ChatMessage = {
      id: nextId("user"),
      role: "user",
      content: value,
    };
    const history = [...items, userMessage];
    setItems(history);
    setInput("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    pinned.current = true;
    onSend?.(value);
    runAssistant(history, value);
  };

  const stop = () => {
    if (status === "idle") return;
    generation.current += 1;
    clearTimers();
    if (status === "thinking" && streamingId) {
      setItems((previous) =>
        previous.map((message) =>
          message.id === streamingId
            ? { ...message, content: "Stopped." }
            : message,
        ),
      );
    }
    setStatus("idle");
    setStreamingId(null);
    onStop?.();
  };

  const regenerate = () => {
    if (status !== "idle") return;
    let index = -1;
    for (let cursor = items.length - 1; cursor >= 0; cursor--) {
      if (items[cursor]?.role === "assistant") {
        index = cursor;
        break;
      }
    }
    if (index === -1) return;
    const history = items.slice(0, index);
    let lastUser: ChatMessage | undefined;
    for (let cursor = history.length - 1; cursor >= 0; cursor--) {
      if (history[cursor]?.role === "user") {
        lastUser = history[cursor];
        break;
      }
    }
    if (!lastUser) return;
    clearTimers();
    setItems(history);
    pinned.current = true;
    runAssistant(history, lastUser.content);
  };

  const reset = () => {
    generation.current += 1;
    clearTimers();
    setItems(initialMessages.current.map((message) => ({ ...message })));
    setInput("");
    setStatus("idle");
    setStreamingId(null);
    setCopiedId(null);
    setNotice("");
    pinned.current = true;
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    onReset?.();
  };

  const resize = () => {
    const node = textareaRef.current;
    if (!node) return;
    node.style.height = "auto";
    node.style.height = `${Math.min(120, node.scrollHeight)}px`;
  };

  const copyMessage = async (message: ChatMessage) => {
    const text = message.content.trim();
    if (!text) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(area);
        if (!ok) throw new Error("Copy failed");
      }
      setCopiedId(message.id);
      setNotice("Reply copied to the clipboard.");
      if (copyTimer.current !== null) window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => {
        setCopiedId(null);
        setNotice("");
        copyTimer.current = null;
      }, 1800);
    } catch {
      setNotice("Copy is not available in this browser.");
    }
  };

  const hasUserMessage = items.some((message) => message.role === "user");
  const lastAssistantId =
    [...items].reverse().find((message) => message.role === "assistant")?.id ??
    null;

  return (
    <div
      data-slot="streaming-chat"
      data-status={status}
      className={cn(
        "flex w-full max-w-xl flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm",
        className,
      )}
      {...props}
    >
      <div className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="relative flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Bot className="size-4" aria-hidden="true" />
            <span
              className={cn(
                "absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full border-2 border-card",
                status === "idle" ? "bg-emerald-500" : "bg-amber-500",
              )}
              aria-hidden="true"
            />
          </span>
          <div className="flex min-w-0 flex-col">
            <p className="truncate text-sm font-semibold">{assistantName}</p>
            <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              {status === "thinking" ? (
                <TypingDots reduce={reduce} />
              ) : (
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    status === "streaming"
                      ? "bg-amber-500"
                      : "bg-emerald-500",
                  )}
                  aria-hidden="true"
                />
              )}
              {status === "thinking"
                ? "Thinking"
                : status === "streaming"
                  ? "Writing a reply"
                  : "Online"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={reset}
          aria-label="Reset conversation"
          title="Reset conversation"
          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div
        ref={scrollRef}
        role="log"
        aria-label="Conversation"
        aria-busy={status !== "idle"}
        onScroll={handleScroll}
        className="flex max-h-[22rem] min-h-64 flex-col gap-3 overflow-y-auto px-4 py-4"
      >
        {items.map((message) => {
          const isStreaming = message.id === streamingId && status === "streaming";
          const isThinking = message.id === streamingId && status === "thinking";
          const isUser = message.role === "user";
          return (
            <motion.div
              key={message.id}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
              className={cn(
                "flex items-end gap-2",
                isUser ? "flex-row-reverse" : "flex-row",
              )}
            >
              <span
                className={cn(
                  "flex size-7 shrink-0 items-center justify-center rounded-full",
                  isUser
                    ? "bg-foreground/10 text-foreground"
                    : "bg-primary/10 text-primary",
                )}
                aria-hidden="true"
              >
                {isUser ? (
                  <User className="size-3.5" />
                ) : (
                  <Bot className="size-3.5" />
                )}
              </span>
              <div
                className={cn(
                  "max-w-[82%] rounded-2xl px-3.5 py-2 text-sm leading-6",
                  isUser
                    ? "rounded-br-sm bg-primary text-primary-foreground"
                    : "rounded-bl-sm bg-muted text-foreground",
                )}
              >
                <span className="sr-only">
                  {isUser ? "You said: " : `${assistantName} said: `}
                </span>
                {isThinking ? (
                  <TypingDots reduce={reduce} />
                ) : (
                  <span className="whitespace-pre-wrap break-words">
                    {message.content}
                    {isStreaming ? (
                      <motion.span
                        className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 rounded-sm bg-foreground/50"
                        animate={
                          reduce ? undefined : { opacity: [1, 0.2, 1] }
                        }
                        transition={
                          reduce
                            ? undefined
                            : {
                                duration: 0.9,
                                repeat: Number.POSITIVE_INFINITY,
                                ease: "linear",
                              }
                        }
                        aria-hidden="true"
                      />
                    ) : null}
                  </span>
                )}
              </div>
              {!isUser && !isThinking && !isStreaming ? (
                <button
                  type="button"
                  onClick={() => copyMessage(message)}
                  aria-label={
                    copiedId === message.id ? "Reply copied" : "Copy reply"
                  }
                  title={copiedId === message.id ? "Copied" : "Copy reply"}
                  className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground opacity-60 transition hover:bg-muted hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {copiedId === message.id ? (
                    <Check
                      className="size-3.5 text-emerald-600 dark:text-emerald-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <Copy className="size-3.5" aria-hidden="true" />
                  )}
                </button>
              ) : null}
            </motion.div>
          );
        })}

        {items.length === 0 && !hasUserMessage ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 py-6 text-center">
            <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <p className="text-sm font-medium">Ask anything to get started</p>
            <p className="max-w-xs text-xs text-muted-foreground">
              Draft an update, plan the week or ask for a second opinion.
            </p>
          </div>
        ) : null}

        {suggestions.length > 0 && !hasUserMessage && status === "idle" ? (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => send(suggestion)}
                className="inline-flex items-center gap-1.5 rounded-full border bg-background px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Sparkles className="size-3" aria-hidden="true" />
                {suggestion}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-2 border-t px-3 py-3">
        <div className="flex items-end gap-2 rounded-xl border bg-background px-2.5 py-1.5 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-1 focus-within:ring-offset-card">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              resize();
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                send(input);
              } else if (event.key === "Escape") {
                event.preventDefault();
                stop();
              }
            }}
            rows={1}
            placeholder={placeholder}
            aria-label="Message"
            className="max-h-28 min-h-8 w-full resize-none bg-transparent py-1 text-sm text-foreground outline-none placeholder:text-muted-foreground/70"
          />
          {status === "idle" ? (
            <button
              type="button"
              onClick={() => send(input)}
              disabled={input.trim().length === 0}
              aria-label="Send message"
              className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
            >
              <Send className="size-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              onClick={stop}
              aria-label="Stop generating"
              className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-foreground text-background transition-colors hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Square className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
          <p className="text-[11px] text-muted-foreground">
            Enter sends · Shift+Enter adds a line
          </p>
          <div className="flex items-center gap-2">
            <AnimatePresence>
              {status === "idle" &&
              hasUserMessage &&
              lastAssistantId !== null ? (
                <motion.button
                  key="regenerate"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  type="button"
                  onClick={regenerate}
                  className="inline-flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <RotateCcw className="size-3" aria-hidden="true" />
                  Regenerate
                </motion.button>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {notice ||
          (status === "thinking"
            ? `${assistantName} is thinking.`
            : status === "streaming"
              ? `${assistantName} is writing a reply.`
              : "")}
      </p>
    </div>
  );
}

export default StreamingChat;
