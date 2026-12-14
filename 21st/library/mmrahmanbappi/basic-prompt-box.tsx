"use client";

import * as React from "react";

export interface BasicPromptBoxProps {
  placeholder?: string;
  theme?: "light" | "dark";
  onSend?: (message: string) => void;
  className?: string;
}

interface LogMessage {
  id: number;
  text: string;
}

export default function BasicPromptBox({
  placeholder = "Ask anything",
  theme,
  onSend,
  className,
}: BasicPromptBoxProps) {
  const [value, setValue] = React.useState("");
  const [messages, setMessages] = React.useState<LogMessage[]>([]);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const formRef = React.useRef<HTMLFormElement>(null);
  const idRef = React.useRef(0);

  const grow = React.useCallback(() => {
    const t = textareaRef.current;
    if (!t) return;
    t.style.height = "auto";
    t.style.height = Math.min(t.scrollHeight, 200) + "px";
  }, []);

  React.useEffect(() => {
    grow();
  }, [grow]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = value.trim();
    if (!text) return;
    setMessages((prev) => [...prev, { id: idRef.current++, text }]);
    onSend?.(text);
    setValue("");
    requestAnimationFrame(grow);
    textareaRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      formRef.current?.requestSubmit();
    }
  };

  return (
    <div className={`bpb-root wrap ${className ?? ""}`} data-theme={theme}>
      <div className="log" aria-live="polite">
        {messages.map((m) => (
          <div className="msg" key={m.id}>
            {m.text}
          </div>
        ))}
      </div>
      <form className="pb" ref={formRef} onSubmit={handleSubmit}>
        <label className="sr" htmlFor="bpb-q">
          Message
        </label>
        <textarea
          id="bpb-q"
          ref={textareaRef}
          rows={1}
          placeholder={placeholder}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            grow();
          }}
          onKeyDown={handleKeyDown}
        />
        <div className="row">
          <span className="sp" />
          <button
            className="send"
            type="submit"
            aria-label="Send message"
            disabled={!value.trim()}
          >
            <svg
              viewBox="0 0 24 24"
              width={18}
              height={18}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 19V5M5 12l7-7 7 7" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
