"use client";

import { useEffect, useRef, useState } from "react";

export interface ErrorRetryProps {
  /** Initials shown in the user's avatar bubble. */
  userInitials?: string;
  /** The user message that triggered the AI response. */
  userMessage?: string;
  /** Headline shown inside the error bubble. */
  errorTitle?: string;
  /** Supporting text shown under the error headline. */
  errorDescription?: string;
  /** Label on the retry button before it is pressed. */
  retryLabel?: string;
  /** Label shown on the button while retrying. */
  retryingLabel?: string;
  /** The successful answer rendered once the retry "succeeds". */
  successMessage?: string;
  /** How long the simulated retry takes, in ms. */
  retryDelay?: number;
  /** Label for the bottom button that resets the demo back to the error state. */
  replayLabel?: string;
  /** Show the bottom button that resets back to the error state. */
  allowReplay?: boolean;
  /** Force a theme instead of following the system preference. */
  theme?: "light" | "dark";
  /** Called when the user presses Retry. */
  onRetry?: () => void;
  /** Called when the retry succeeds. */
  onResolved?: () => void;
}

type Status = "error" | "retrying" | "success";

export default function ErrorRetry({
  userInitials = "JL",
  userMessage = "Summarize the attached meeting notes.",
  errorTitle = "Something went wrong while writing this answer.",
  errorDescription = "The service is busy right now. Your message was not lost.",
  retryLabel = "Retry",
  retryingLabel = "Retrying",
  successMessage = "The meeting agreed on three things: launch moves to May 12, Sara owns the pricing page, and the team meets again on Friday.",
  retryDelay = 1200,
  replayLabel = "Show the error again",
  allowReplay = true,
  theme,
  onRetry,
  onResolved,
}: ErrorRetryProps) {
  const [status, setStatus] = useState<Status>("error");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  function handleRetry() {
    setStatus("retrying");
    onRetry?.();
    timeoutRef.current = setTimeout(() => {
      setStatus("success");
      onResolved?.();
    }, retryDelay);
  }

  function handleReplay() {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setStatus("error");
  }

  return (
    <div className="error-retry-widget" data-theme={theme}>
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
          <div className="col" aria-live="polite">
            {(status === "error" || status === "retrying") && (
              <div className="err" role="alert">
                <svg
                  viewBox="0 0 24 24"
                  width="18"
                  height="18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 8v5M12 16.5v.5" />
                </svg>
                <div>
                  <p>{errorTitle}</p>
                  <small>{errorDescription}</small>
                  <button
                    className="btn"
                    type="button"
                    onClick={handleRetry}
                    disabled={status === "retrying"}
                  >
                    {status === "retrying" ? (
                      <>
                        <span className="spin" aria-hidden="true"></span>
                        <span>{retryingLabel}</span>
                      </>
                    ) : (
                      <>
                        <svg
                          viewBox="0 0 24 24"
                          width="16"
                          height="16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={2}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M21 12a9 9 0 11-3-6.7L21 8" />
                          <path d="M21 3v5h-5" />
                        </svg>
                        <span>{retryLabel}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
            {status === "success" && (
              <div className="bubble">{successMessage}</div>
            )}
          </div>
        </div>
        {allowReplay && (
          <button
            className="btn"
            type="button"
            style={{ alignSelf: "center" }}
            onClick={handleReplay}
          >
            {replayLabel}
          </button>
        )}
      </div>
    </div>
  );
}
