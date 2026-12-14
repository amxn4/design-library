"use client";
import * as React from "react";

export interface HelpfulBarProps {
  question?: string;
  yesLabel?: string;
  noLabel?: string;
  thanksYes?: string;
  thanksNo?: string;
  onFeedback?: (value: "yes" | "no") => void;
  className?: string;
}

export default function HelpfulBar({
  question = "Was this answer helpful?",
  yesLabel = "Yes",
  noLabel = "No",
  thanksYes = "Great, thanks for telling us.",
  thanksNo = "Sorry about that. Thanks for telling us.",
  onFeedback,
  className,
}: HelpfulBarProps) {
  const [answer, setAnswer] = React.useState<"yes" | "no" | null>(null);

  function handleClick(value: "yes" | "no") {
    setAnswer(value);
    onFeedback?.(value);
  }

  return (
    <div
      className={["hb", className].filter(Boolean).join(" ")}
      aria-live="polite"
    >
      {answer === null ? (
        <>
          <span>{question}</span>
          <button
            className="btn"
            type="button"
            onClick={() => handleClick("yes")}
          >
            {yesLabel}
          </button>
          <button
            className="btn"
            type="button"
            onClick={() => handleClick("no")}
          >
            {noLabel}
          </button>
        </>
      ) : (
        <span className="thanks">
          {answer === "yes" ? thanksYes : thanksNo}
        </span>
      )}
    </div>
  );
}
