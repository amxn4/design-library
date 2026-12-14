"use client";

import { useState } from "react";

export interface ThumbsFeedbackProps {
  /** The AI answer text shown in the chat bubble above the rating buttons. */
  answer?: string;
  /** Called with 'up' | 'down' | null (null when the user un-votes). */
  onFeedback?: (value: "up" | "down" | null) => void;
  className?: string;
}

export default function ThumbsFeedback({
  answer = "To remove a red wine stain, blot it right away, then cover it with salt or baking soda for 10 minutes. Rinse with cold water, not hot, and wash as usual.",
  onFeedback,
  className,
}: ThumbsFeedbackProps) {
  const [value, setValue] = useState<"up" | "down" | null>(null);

  const message =
    value === "up"
      ? "Thanks, glad it helped."
      : value === "down"
        ? "Thanks. We will use this to improve."
        : "";

  function handleClick(v: "up" | "down") {
    const next = value === v ? null : v;
    setValue(next);
    onFeedback?.(next);
  }

  return (
    <>
      <style>{`
.tf-wrap{--accent:#5b5bd6;--accent-ink:#fff;--accent-soft:#ececfc;--surface:#fff;--surface-2:#f1f1f4;--ink:#17171c;--text:#3a3a44;--muted:#6c6c78;--line:#e3e3e8;--good:#15803d;--shadow:0 1px 2px rgba(20,20,30,.06),0 8px 24px -12px rgba(20,20,30,.18);--font:system-ui,-apple-system,"Segoe UI",Roboto,Ubuntu,sans-serif;width:min(100%,640px);display:flex;flex-direction:column;gap:14px;font:15px/1.5 var(--font);color:var(--text)}
@media (prefers-color-scheme:dark){.tf-wrap:not([data-theme=light]){--accent:#8b8bff;--accent-ink:#0f0f16;--accent-soft:#25254a;--surface:#18181f;--surface-2:#212129;--ink:#f3f3f6;--text:#d4d4dc;--muted:#9a9aa8;--line:#2c2c36;--good:#4ade80;--shadow:0 1px 2px rgba(0,0,0,.4),0 10px 30px -12px rgba(0,0,0,.6)}}
.tf-wrap[data-theme=dark],.dark .tf-wrap:not([data-theme=light]){--accent:#8b8bff;--accent-ink:#0f0f16;--accent-soft:#25254a;--surface:#18181f;--surface-2:#212129;--ink:#f3f3f6;--text:#d4d4dc;--muted:#9a9aa8;--line:#2c2c36;--good:#4ade80;--shadow:0 1px 2px rgba(0,0,0,.4),0 10px 30px -12px rgba(0,0,0,.6)}
.tf-wrap *{box-sizing:border-box}
.tf-wrap button{font:inherit;color:inherit}
.tf-wrap :focus-visible{outline:2px solid var(--accent);outline-offset:2px}
@media (prefers-reduced-motion:reduce){.tf-wrap *,.tf-wrap *::before,.tf-wrap *::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition:none!important}}
.tf-wrap .ai{display:flex;gap:12px;align-items:flex-start}
.tf-wrap .av{width:32px;height:32px;border-radius:50%;background:var(--accent);color:var(--accent-ink);display:grid;place-items:center;flex:none}
.tf-wrap .col{display:flex;flex-direction:column;gap:8px;min-width:0;flex:1}
.tf-wrap .bubble{background:var(--surface);border:1px solid var(--line);border-radius:4px 16px 16px 16px;padding:11px 15px;box-shadow:var(--shadow);color:var(--text);overflow-wrap:anywhere}
.tf-wrap .ib{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:0;background:none;color:var(--muted);height:32px;min-width:32px;padding:0 8px;border-radius:8px;cursor:pointer;font-size:13px}
.tf-wrap .ib:hover{background:var(--surface-2);color:var(--ink)}
.tf-wrap .ib[aria-pressed=true]{color:var(--accent);background:var(--accent-soft)}
.tf-wrap .tb{display:flex;align-items:center;gap:2px;margin-left:-6px}
.tf-wrap .msg{font-size:13px;color:var(--muted);margin-left:8px}
      `}</style>
      <div className={"tf-wrap wrap" + (className ? " " + className : "")}>
        <div className="ai">
          <div className="av" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z" />
            </svg>
          </div>
          <div className="col">
            <div className="bubble">{answer}</div>
            <div className="tb" role="group" aria-label="Rate this answer">
              <button
                className="ib"
                type="button"
                aria-pressed={value === "up"}
                aria-label="Good answer"
                onClick={() => handleClick("up")}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="17"
                  height="17"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M7 10v11H3V10z" />
                  <path d="M7 10l4-7a2.5 2.5 0 012.9 3L13 10h6.2a2 2 0 012 2.3l-1.3 7A2 2 0 0117.9 21H7" />
                </svg>
              </button>
              <button
                className="ib"
                type="button"
                aria-pressed={value === "down"}
                aria-label="Bad answer"
                onClick={() => handleClick("down")}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="17"
                  height="17"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M17 14V3h4v11z" />
                  <path d="M17 14l-4 7a2.5 2.5 0 01-2.9-3L11 14H4.8a2 2 0 01-2-2.3l1.3-7A2 2 0 016.1 3H17" />
                </svg>
              </button>
              <span className="msg" role="status" aria-live="polite">
                {message}
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
