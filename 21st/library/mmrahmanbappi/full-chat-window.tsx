"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Full Chat Window
 * Ported to React from the original static HTML/CSS/JS component.
 * Original: "Full Chat Window" from 100 Free AI UI Components by MM Rahman Bappi (MIT License)
 * https://mmrahmanbappi.github.io/100-free-ai-ui-components/chat-layout/full-chat-window/
 */

type Message = { role: "u" | "a"; text: string };

export interface FullChatWindowProps {
  /** Set to "dark" or "light" to force a theme; otherwise follows the system setting. */
  theme?: "dark" | "light";
}

const REPLIES = [
  "Good question. Here is a short answer you can use right away.",
  "Sure. I would start with the simplest option and adjust from there.",
  "Here is a quick plan: first list what you need, then pick one small step for today.",
];

const SEED: Message[] = [
  { role: "u", text: "Can you help me plan a small birthday party?" },
  {
    role: "a",
    text: "Of course. How many guests, and is it indoors or outdoors?",
  },
  { role: "u", text: "About 12 people, in my apartment." },
  {
    role: "a",
    text: "Nice. Plan finger food, one simple game and a playlist. Want a shopping list?",
  },
];

export default function FullChatWindow({ theme }: FullChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>(SEED);
  const [value, setValue] = useState("");
  const [busy, setBusy] = useState(false);
  const replyIndexRef = useRef(0);
  const msgsRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = msgsRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  function grow() {
    const q = textareaRef.current;
    if (!q) return;
    q.style.height = "auto";
    q.style.height = Math.min(q.scrollHeight, 120) + "px";
  }

  function handleChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setValue(e.target.value);
    grow();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      submit();
    }
  }

  function submit() {
    const t = value.trim();
    if (!t || busy) return;
    setMessages((m) => [...m, { role: "u", text: t }]);
    setValue("");
    setBusy(true);
    requestAnimationFrame(grow);

    const words = REPLIES[replyIndexRef.current++ % REPLIES.length].split(" ");
    let i = 0;
    setMessages((m) => [...m, { role: "a", text: "" }]);

    function tick() {
      if (i < words.length) {
        const word = words[i];
        const first = i === 0;
        setMessages((m) => {
          const next = [...m];
          const last = next[next.length - 1];
          next[next.length - 1] = {
            ...last,
            text: last.text + (first ? "" : " ") + word,
          };
          return next;
        });
        i++;
        setTimeout(tick, 60);
      } else {
        setBusy(false);
      }
    }
    tick();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submit();
  }

  const canSend = !!value.trim() && !busy;

  return (
    <div className="fcw-root" data-theme={theme}>
      <main className="win" id="w">
        <header className="hd">
          <div>
            <h1>Party planning</h1>
            <span>Balanced model</span>
          </div>
          <span className="sp" />
          <button className="ib" type="button" aria-label="New chat">
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </header>
        <div
          className="msgs"
          id="msgs"
          role="log"
          aria-live="polite"
          aria-label="Messages"
          ref={msgsRef}
        >
          {messages.map((m, idx) => (
            <div className={`m ${m.role}`} key={idx}>
              {m.text}
            </div>
          ))}
        </div>
        <form className="pb" id="pf" onSubmit={handleSubmit}>
          <label className="sr" htmlFor="pq">
            Message
          </label>
          <textarea
            id="pq"
            rows={1}
            placeholder="Message the assistant"
            ref={textareaRef}
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
          />
          <button
            className="send"
            id="ps"
            type="submit"
            aria-label="Send message"
            disabled={!canSend}
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          </button>
        </form>
      </main>
    </div>
  );
}
