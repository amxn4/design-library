"use client";
import { useEffect, useId, useRef, useState } from "react";

interface Message {
  id: number;
  text: string;
}

export interface SendShortcutPromptProps {
  placeholder?: string;
  defaultEnterSends?: boolean;
  onSend?: (text: string) => void;
  className?: string;
}

export default function SendShortcutPrompt({
  placeholder = "Write a message",
  defaultEnterSends = true,
  onSend,
  className,
}: SendShortcutPromptProps) {
  const [value, setValue] = useState("");
  const [enterSends, setEnterSends] = useState(defaultEnterSends);
  const [messages, setMessages] = useState<Message[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const idRef = useRef(0);
  const [mod, setMod] = useState("Ctrl");
  const qId = useId();

  useEffect(() => {
    if (
      typeof navigator !== "undefined" &&
      /Mac|iPhone|iPad/.test(navigator.platform)
    ) {
      setMod("Cmd");
    }
  }, []);

  useEffect(() => {
    const t = textareaRef.current;
    if (!t) return;
    t.style.height = "auto";
    t.style.height = Math.min(t.scrollHeight, 200) + "px";
  }, [value]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = value.trim();
    if (!text) return;
    setMessages((m) => [...m, { id: idRef.current++, text }]);
    onSend?.(text);
    setValue("");
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
    const modKey = e.metaKey || e.ctrlKey;
    if ((enterSends && !e.shiftKey && !modKey) || (!enterSends && modKey)) {
      e.preventDefault();
      (e.currentTarget.form as HTMLFormElement | null)?.requestSubmit();
    }
  }

  return (
    <div className={`ssp wrap${className ? ` ${className}` : ""}`}>
      <div className="log" aria-live="polite">
        {messages.map((m) => (
          <div key={m.id} className="msg">
            {m.text}
          </div>
        ))}
      </div>
      <form className="pb" onSubmit={handleSubmit}>
        <label className="sr" htmlFor={qId}>
          Message
        </label>
        <textarea
          id={qId}
          ref={textareaRef}
          rows={1}
          placeholder={placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <div className="row">
          <span className="hint">
            {enterSends ? (
              <>
                <kbd>Enter</kbd> to send, <kbd>Shift</kbd> + <kbd>Enter</kbd>{" "}
                for a new line
              </>
            ) : (
              <>
                <kbd>{mod}</kbd> + <kbd>Enter</kbd> to send
              </>
            )}
          </span>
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
      <div className="opt">
        <button
          className="tg"
          type="button"
          role="switch"
          aria-checked={enterSends}
          aria-labelledby={`${qId}-tgl`}
          onClick={() => {
            setEnterSends((v) => !v);
            textareaRef.current?.focus();
          }}
        />
        <span id={`${qId}-tgl`}>Press Enter to send</span>
      </div>
    </div>
  );
}
