"use client";

import * as React from "react";

interface AnswerVersionsProps {
  /** The preceding user message bubble shown above the AI answer. */
  userMessage?: string;
  /** Initials shown in the user's avatar. */
  userInitials?: string;
  /** Pool of answer variations the "Regenerate" action cycles through. */
  pool?: string[];
  /** Simulated delay (ms) before a regenerated version appears. */
  regenerateDelayMs?: number;
  /** Force light or dark theme; omit to follow the system preference. */
  theme?: "light" | "dark";
  className?: string;
}

/**
 * Answer Versions
 * Ported from "100 Free AI UI Components" by MM Rahman Bappi (MIT license).
 * https://mmrahmanbappi.github.io/100-free-ai-ui-components/messages/answer-versions/
 *
 * Regenerate an AI answer and move between versions with small arrows
 * showing "1 of 3", like popular chat apps do.
 */
export default function AnswerVersions({
  userMessage = "Give me a name for a small coffee shop by the sea.",
  userInitials = "JL",
  pool = [
    'How about "Salt and Crema"? It is short and hints at the sea.',
    'Try "Tide Pool Coffee". It sounds friendly and easy to remember.',
    '"The Harbour Cup" feels warm and local.',
    '"Driftwood Beans" has a relaxed beach feel.',
  ],
  regenerateDelayMs = 700,
  theme,
  className,
}: AnswerVersionsProps) {
  const [versions, setVersions] = React.useState<string[]>([pool[0]]);
  const [cur, setCur] = React.useState(0);
  const [fading, setFading] = React.useState(false);
  const [regenerating, setRegenerating] = React.useState(false);

  const prev = () => setCur((c) => (c > 0 ? c - 1 : c));
  const next = () => setCur((c) => (c < versions.length - 1 ? c + 1 : c));

  const regenerate = () => {
    setRegenerating(true);
    setFading(true);
    setTimeout(() => {
      setVersions((v) => {
        const nv = [...v, pool[v.length % pool.length]];
        setCur(nv.length - 1);
        return nv;
      });
      setFading(false);
      setRegenerating(false);
    }, regenerateDelayMs);
  };

  return (
    <div
      className={["answer-versions", className].filter(Boolean).join(" ")}
      data-theme={theme}
    >
      <div className="wrap">
        <div className="me">
          <div className="av" aria-hidden="true">
            {userInitials}
          </div>
          <div className="col">
            <div className="bubble">{userMessage}</div>
          </div>
        </div>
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
            <div
              className={["bubble", fading ? "fade" : ""]
                .filter(Boolean)
                .join(" ")}
              aria-live="polite"
            >
              {versions[cur]}
            </div>
            <div className="tb">
              <div className="nav" role="group" aria-label="Answer versions">
                <button
                  type="button"
                  aria-label="Previous version"
                  onClick={prev}
                  disabled={cur === 0}
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M15 18l-6-6 6-6" />
                  </svg>
                </button>
                <span>
                  {cur + 1} / {versions.length}
                </span>
                <button
                  type="button"
                  aria-label="Next version"
                  onClick={next}
                  disabled={cur === versions.length - 1}
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="16"
                    height="16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M9 18l6-6-6-6" />
                  </svg>
                </button>
              </div>
              <button
                type="button"
                onClick={regenerate}
                disabled={regenerating}
              >
                <svg
                  viewBox="0 0 24 24"
                  width="16"
                  height="16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M21 12a9 9 0 11-3-6.7L21 8" />
                  <path d="M21 3v5h-5" />
                </svg>
                <span>Regenerate</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
