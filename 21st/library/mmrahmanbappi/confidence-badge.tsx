"use client";
import { useId } from "react";

type ConfidenceLevel = "high" | "medium" | "low";

interface ConfidenceBadgeProps {
  /** The AI reply bubble text */
  message: string;
  /** How sure the AI is about this answer */
  level: ConfidenceLevel;
  /** Override the badge label (defaults to "High/Medium/Low confidence") */
  label?: string;
  /** Override the tooltip explanation shown on hover/focus */
  tooltip?: string;
  className?: string;
}

const defaultLabels: Record<ConfidenceLevel, string> = {
  high: "High confidence",
  medium: "Medium confidence",
  low: "Low confidence",
};

const defaultTooltips: Record<ConfidenceLevel, string> = {
  high: "This is a well known fact that many trusted sources agree on.",
  medium: "Several causes are possible. A photo or more details would help.",
  low: "This could be out of date. Please check the shop's website before you go.",
};

const levelClass: Record<ConfidenceLevel, string> = {
  high: "hi",
  medium: "md",
  low: "lo",
};

export default function ConfidenceBadge({
  message,
  level,
  label,
  tooltip,
  className,
}: ConfidenceBadgeProps) {
  const tooltipId = useId();
  const resolvedLabel = label ?? defaultLabels[level];
  const resolvedTooltip = tooltip ?? defaultTooltips[level];

  return (
    <div className={`ai${className ? ` ${className}` : ""}`}>
      <div className="av" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          width={16}
          height={16}
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8z" />
        </svg>
      </div>
      <div className="col">
        <div className="bubble">{message}</div>
        <div className="badges">
          <button
            className={`bd ${levelClass[level]}`}
            type="button"
            aria-describedby={tooltipId}
          >
            <i></i>
            {resolvedLabel}
            <span className="tip" role="tooltip" id={tooltipId}>
              {resolvedTooltip}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
