"use client";

/**
 * Typing Dots
 * Ported to React from the original HTML/CSS/JS component "Typing Dots"
 * by MM Rahman Bappi, part of "100 Free AI UI Components"
 * (https://mmrahmanbappi.github.io/100-free-ai-ui-components/), MIT License.
 *
 * Three bouncing dots inside an answer bubble — the classic sign that the
 * AI is writing a reply — which then resolves into the finished message.
 */

import { useEffect, useRef, useState } from "react";

export interface TypingDotsProps {
  /** Text shown once the "typing" period finishes. */
  doneMessage?: string;
  /** How long (ms) the bouncing dots show before the reply appears. */
  typingDuration?: number;
  className?: string;
}

export default function TypingDots({
  doneMessage = "Sure. Here is a short plan you can follow this week.",
  typingDuration = 2600,
  className = "",
}: TypingDotsProps) {
  const [done, setDone] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const run = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setDone(false);
    timeoutRef.current = setTimeout(() => setDone(true), typingDuration);
  };

  useEffect(() => {
    run();
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`wrap ${className}`}>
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
        <div className="bubble" role="status" aria-live="polite">
          {!done && <span className="sr">The assistant is typing</span>}
          {done ? (
            <div className="done">{doneMessage}</div>
          ) : (
            <div className="dots" aria-hidden="true">
              <i></i>
              <i></i>
              <i></i>
            </div>
          )}
        </div>
      </div>
      <button className="replay" type="button" onClick={run}>
        Run again
      </button>
    </div>
  );
}
