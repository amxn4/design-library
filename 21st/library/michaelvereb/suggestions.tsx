import * as React from "react";

export interface SuggestionItem {
  label: string;
  description?: string;
}

export interface SuggestionsProps {
  suggestions: SuggestionItem[];
  className?: string;
}

declare global {
  interface Window {
    aiToast?: (opts: {
      title: string;
      description?: string;
      variant?: string;
    }) => void;
  }
}

export default function Suggestions({
  suggestions = [],
  className = "",
}: SuggestionsProps) {
  const handleClick = (label: string) => {
    const promptInput = document.querySelector<HTMLTextAreaElement>(
      ".ai-prompt-textarea",
    );
    if (promptInput) {
      promptInput.value = label;
      promptInput.focus();
    }
    if (typeof window !== "undefined" && typeof window.aiToast === "function") {
      window.aiToast({
        title: "Suggestion loaded",
        description: label,
        variant: "default",
      });
    }
  };

  return (
    <div className={`ai-suggestions-grid ${className}`} data-suggestions>
      {suggestions.map((item) => (
        <button
          key={item.label}
          type="button"
          className="ai-suggestion-card"
          data-suggestion-label={item.label}
          onClick={() => handleClick(item.label)}
        >
          <span className="ai-suggestion-label">{item.label}</span>
          {item.description && (
            <span className="ai-suggestion-desc">{item.description}</span>
          )}
        </button>
      ))}
    </div>
  );
}
