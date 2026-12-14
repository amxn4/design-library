"use client";
import * as React from "react";

export interface TranscriptLine {
  speaker: string;
  text: string;
}

export interface LiveTranscriptProps {
  title?: string;
  subtitle?: string;
  lines?: TranscriptLine[];
  intervalMs?: number;
  className?: string;
}

const DEFAULT_LINES: TranscriptLine[] = [
  { speaker: "Maya", text: "Okay, let us start with the launch date." },
  {
    speaker: "Ben",
    text: "Design is ready, but we still need the pricing page.",
  },
  { speaker: "Maya", text: "Can we have it by Thursday?" },
  { speaker: "Ben", text: "Yes, if copy is final by Tuesday." },
  {
    speaker: "Assistant",
    text: "Summary so far: launch depends on the pricing page, due Thursday. Copy is needed by Tuesday.",
  },
  { speaker: "Maya", text: "Great, let us lock that in." },
];

function stamp(s: number) {
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

export default function LiveTranscript({
  title = "Meeting transcript",
  subtitle = "Weekly planning",
  lines = DEFAULT_LINES,
  intervalMs = 1500,
  className,
}: LiveTranscriptProps) {
  const [items, setItems] = React.useState<
    { speaker: string; text: string; time: string }[]
  >([]);
  const [ended, setEnded] = React.useState(false);
  const [copyLabel, setCopyLabel] = React.useState("Copy transcript");
  const indexRef = React.useRef(0);
  const secRef = React.useRef(0);
  const listRef = React.useRef<HTMLOListElement>(null);
  const timerRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  React.useEffect(() => {
    function end() {
      if (timerRef.current) clearInterval(timerRef.current);
      setEnded(true);
    }
    function next() {
      if (indexRef.current >= lines.length) {
        end();
        return;
      }
      const l = lines[indexRef.current++];
      secRef.current += 4 + Math.floor(Math.random() * 5);
      const time = stamp(secRef.current);
      setItems((prev) => [...prev, { speaker: l.speaker, text: l.text, time }]);
    }
    next();
    timerRef.current = setInterval(next, intervalMs);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  React.useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [items]);

  function handleStop() {
    if (timerRef.current) clearInterval(timerRef.current);
    setEnded(true);
  }

  function handleCopy() {
    const text = items
      .map((it) => `${it.time} ${it.speaker}: ${it.text}`)
      .join("\n");
    function ok() {
      setCopyLabel("Copied");
      setTimeout(() => setCopyLabel("Copy transcript"), 1500);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(ok, ok);
    } else {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
      } catch (e) {}
      ta.remove();
      ok();
    }
  }

  return (
    <div className={"wrap" + (className ? " " + className : "")}>
      <div className="card">
        <div className="hd">
          <div>
            <h2>{title}</h2>
            <p className="muted" style={{ margin: 0 }}>
              {subtitle}
            </p>
          </div>
          <span className={"live" + (ended ? " off" : "")}>
            <i aria-hidden="true" />
            <span>{ended ? "Ended" : "Live"}</span>
          </span>
        </div>
        <ol
          className="tr"
          ref={listRef}
          aria-live="polite"
          aria-label="Transcript"
        >
          {items.map((it, idx) => (
            <li
              key={idx}
              className={idx === items.length - 1 ? "now" : undefined}
            >
              <b>{it.speaker}</b>
              <time>{it.time}</time>
              <p>{it.text}</p>
            </li>
          ))}
        </ol>
        <div className="ft">
          <button className="btn sm" type="button" onClick={handleCopy}>
            {copyLabel}
          </button>
          <button
            className="btn sm"
            type="button"
            onClick={handleStop}
            disabled={ended}
          >
            Stop
          </button>
        </div>
      </div>
    </div>
  );
}
