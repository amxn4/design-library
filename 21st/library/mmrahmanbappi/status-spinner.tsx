"use client";

import * as React from "react";

/**
 * Status Spinner
 * React port of "Spinner with Status Text" from
 * 100 Free AI UI Components by MM Rahman Bappi — MIT License.
 * https://mmrahmanbappi.github.io/100-free-ai-ui-components/
 *
 * MIT License
 * Copyright (c) MM Rahman Bappi
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files, to deal in the Software
 * without restriction, including without limitation the rights to use, copy,
 * modify, merge, publish, distribute, sublicense, and/or sell copies of the
 * Software, subject to the inclusion of the above copyright notice.
 */

export interface StatusSpinnerProps {
  /** Sequence of status messages shown while the task runs. The last message marks completion. */
  messages?: string[];
  /** Milliseconds between each status message. */
  intervalMs?: number;
  /** Start the run automatically on mount. */
  autoPlay?: boolean;
  /** Label for the replay button. */
  replayLabel?: string;
  /** Force a theme instead of following the system preference. */
  theme?: "light" | "dark";
  className?: string;
}

const DEFAULT_MSGS = [
  "Reading your document",
  "Finding the main ideas",
  "Checking the numbers",
  "Writing the summary",
  "Done",
];

export default function StatusSpinner({
  messages = DEFAULT_MSGS,
  intervalMs = 1300,
  autoPlay = true,
  replayLabel = "Run again",
  theme,
  className,
}: StatusSpinnerProps) {
  const [status, setStatus] = React.useState(messages[0] ?? "");
  const [fadingOut, setFadingOut] = React.useState(false);
  const [elapsed, setElapsed] = React.useState(0);
  const [done, setDone] = React.useState(false);

  const timersRef = React.useRef<ReturnType<typeof setTimeout>[]>([]);
  const tickRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

  const say = React.useCallback((m: string) => {
    setFadingOut(true);
    setTimeout(() => {
      setStatus(m);
      setFadingOut(false);
    }, 250);
  }, []);

  const run = React.useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    if (tickRef.current) clearInterval(tickRef.current);
    timersRef.current = [];
    setDone(false);
    setStatus(messages[0] ?? "");
    setElapsed(0);
    const start = Date.now();
    tickRef.current = setInterval(() => {
      setElapsed(Math.floor((Date.now() - start) / 1000));
    }, 250);
    const last = messages[messages.length - 1];
    messages.slice(1).forEach((m, i) => {
      const t = setTimeout(
        () => {
          say(m);
          if (m === last) {
            setDone(true);
            if (tickRef.current) clearInterval(tickRef.current);
          }
        },
        intervalMs * (i + 1),
      );
      timersRef.current.push(t);
    });
  }, [messages, intervalMs, say]);

  React.useEffect(() => {
    if (autoPlay) run();
    return () => {
      timersRef.current.forEach(clearTimeout);
      if (tickRef.current) clearInterval(tickRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={["ss-wrap", className].filter(Boolean).join(" ")}
      data-ss-theme={theme}
    >
      <style>{STATUS_SPINNER_CSS}</style>
      <div className={`ss-stat${done ? " ss-ok" : ""}`}>
        <span className="ss-sp" aria-hidden="true" />
        <span
          className={`ss-st${fadingOut ? " ss-out" : ""}`}
          role="status"
          aria-live="polite"
        >
          {status}
        </span>
        <span className="ss-el">{elapsed}s</span>
      </div>
      <button className="ss-replay" type="button" onClick={run}>
        {replayLabel}
      </button>
    </div>
  );
}

// Scoped, self-contained CSS translated 1:1 from the original component's
// <style> block. Class names are namespaced (ss-*) so the component is safe
// to drop into any app without leaking generic selectors like ".wrap".
const STATUS_SPINNER_CSS = `
.ss-wrap{
  --ss-accent:#5b5bd6; --ss-accent-ink:#fff; --ss-accent-soft:#ececfc;
  --ss-surface:#fff; --ss-ink:#17171c; --ss-muted:#6c6c78;
  --ss-line:#e3e3e8; --ss-good:#15803d;
  --ss-shadow:0 1px 2px rgba(20,20,30,.06),0 8px 24px -12px rgba(20,20,30,.18);
  display:inline-flex;flex-direction:column;align-items:flex-start;gap:14px;
  font:15px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,Ubuntu,sans-serif;
  color:var(--ss-ink);
  -webkit-font-smoothing:antialiased;
}
@media (prefers-color-scheme:dark){
  .ss-wrap:not([data-ss-theme="light"]){
    --ss-accent:#8b8bff; --ss-accent-ink:#0f0f16; --ss-accent-soft:#25254a;
    --ss-surface:#18181f; --ss-ink:#f3f3f6; --ss-muted:#9a9aa8;
    --ss-line:#2c2c36; --ss-good:#4ade80;
    --ss-shadow:0 1px 2px rgba(0,0,0,.4),0 10px 30px -12px rgba(0,0,0,.6);
  }
}
.ss-wrap[data-ss-theme="dark"]{
  --ss-accent:#8b8bff; --ss-accent-ink:#0f0f16; --ss-accent-soft:#25254a;
  --ss-surface:#18181f; --ss-ink:#f3f3f6; --ss-muted:#9a9aa8;
  --ss-line:#2c2c36; --ss-good:#4ade80;
  --ss-shadow:0 1px 2px rgba(0,0,0,.4),0 10px 30px -12px rgba(0,0,0,.6);
}
.ss-stat{
  display:flex;align-items:center;gap:12px;background:var(--ss-surface);
  border:1px solid var(--ss-line);border-radius:999px;
  padding:10px 18px 10px 12px;box-shadow:var(--ss-shadow);max-width:100%;
}
.ss-sp{
  width:22px;height:22px;border-radius:50%;
  border:3px solid var(--ss-accent-soft);border-top-color:var(--ss-accent);
  animation:ss-spin .75s linear infinite;flex:none;
}
@keyframes ss-spin{to{transform:rotate(360deg)}}
.ss-st{font-size:14px;color:var(--ss-ink);transition:opacity .25s;white-space:nowrap;}
.ss-st.ss-out{opacity:0}
.ss-stat.ss-ok .ss-sp{animation:none;border-color:var(--ss-good);background:var(--ss-good);}
.ss-el{font-size:12px;color:var(--ss-muted);font-variant-numeric:tabular-nums;margin-left:4px;}
.ss-replay{
  align-self:center;border:1px solid var(--ss-line);background:var(--ss-surface);
  color:var(--ss-ink);border-radius:999px;padding:6px 14px;font-size:13px;cursor:pointer;
}
.ss-replay:hover{border-color:var(--ss-accent);color:var(--ss-ink);}
@media (prefers-reduced-motion:reduce){
  .ss-sp{animation-duration:.01ms!important;animation-iteration-count:1!important;}
}
`;
