import React, { useEffect, useId, useRef, useState } from "react";

export interface ThumbsDownReasonsProps {
  message?: string;
  reasons?: string[];
  heading?: string;
  description?: string;
  placeholder?: string;
  onFeedback?: (data: {
    type: "up" | "down";
    reasons?: string[];
    comment?: string;
  }) => void;
}

const DEFAULT_REASONS = [
  "Not correct",
  "Not helpful",
  "Too long",
  "Did not follow my request",
  "Unsafe or harmful",
  "Something else",
];

export default function ThumbsDownReasons({
  message = "To remove a red wine stain, blot it right away, then cover it with salt or baking soda for 10 minutes. Rinse with cold water, not hot, and wash as usual.",
  reasons = DEFAULT_REASONS,
  heading = "What was wrong with this answer?",
  description = "Pick any that apply. This helps us improve.",
  placeholder = "Tell us more (optional)",
  onFeedback,
}: ThumbsDownReasonsProps) {
  const uid = useId();
  const [up, setUp] = useState(false);
  const [down, setDown] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [chipsPressed, setChipsPressed] = useState<boolean[]>(() =>
    reasons.map(() => false),
  );
  const [comment, setComment] = useState("");
  const [slot, setSlot] = useState<string>("");

  const chipRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const dnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (panelOpen) {
      chipRefs.current[0]?.focus();
    }
  }, [panelOpen]);

  function reset() {
    setChipsPressed(reasons.map(() => false));
    setComment("");
  }

  function openPanel(v: boolean) {
    setPanelOpen(v);
    if (v) reset();
  }

  const sendDisabled = !chipsPressed.some(Boolean) && !comment.trim();

  function handleUp() {
    const on = !up;
    setUp(on);
    setDown(false);
    openPanel(false);
    setSlot(on ? "Thanks for letting us know." : "");
  }

  function handleDown() {
    const on = !down;
    setDown(on);
    setUp(false);
    setSlot("");
    openPanel(on);
  }

  function handleChip(i: number) {
    setChipsPressed((prev) => prev.map((v, idx) => (idx === i ? !v : v)));
  }

  function handleCancel() {
    setDown(false);
    openPanel(false);
    dnRef.current?.focus();
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const picked = reasons.filter((_, i) => chipsPressed[i]);
    onFeedback?.({ type: "down", reasons: picked, comment });
    openPanel(false);
    setSlot("Thanks. Your feedback was sent.");
    dnRef.current?.focus();
  }

  const panelId = `panel-${uid}`;
  const phId = `ph-${uid}`;
  const cmId = `cm-${uid}`;

  return (
    <div className="wrap">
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
          <div className="bubble">{message}</div>
          <div className="tb" role="group" aria-label="Rate this answer">
            <button
              className="ib"
              type="button"
              aria-pressed={up ? "true" : "false"}
              aria-label="Good answer"
              onClick={handleUp}
            >
              <svg
                viewBox="0 0 24 24"
                width="17"
                height="17"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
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
              ref={dnRef}
              aria-pressed={down ? "true" : "false"}
              aria-label="Bad answer"
              aria-expanded={panelOpen}
              aria-controls={panelId}
              onClick={handleDown}
            >
              <svg
                viewBox="0 0 24 24"
                width="17"
                height="17"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M17 14V3h4v11z" />
                <path d="M17 14l-4 7a2.5 2.5 0 01-2.9-3L11 14H4.8a2 2 0 01-2-2.3l1.3-7A2 2 0 016.1 3H17" />
              </svg>
            </button>
          </div>
          <div aria-live="polite">
            {slot ? <div className="thanks">{slot}</div> : null}
          </div>
          <form
            className="card panel"
            id={panelId}
            hidden={!panelOpen}
            onSubmit={handleSubmit}
          >
            <h2 id={phId}>{heading}</h2>
            <p>{description}</p>
            <div className="chips" role="group" aria-labelledby={phId}>
              {reasons.map((r, i) => (
                <button
                  key={r}
                  ref={(el) => {
                    chipRefs.current[i] = el;
                  }}
                  className="chip"
                  type="button"
                  aria-pressed={chipsPressed[i] ? "true" : "false"}
                  onClick={() => handleChip(i)}
                >
                  {r}
                </button>
              ))}
            </div>
            <label className="sr" htmlFor={cmId}>
              More details
            </label>
            <textarea
              id={cmId}
              placeholder={placeholder}
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
              }}
            />
            <div className="row">
              <button className="btn" type="button" onClick={handleCancel}>
                Cancel
              </button>
              <button className="btn pri" type="submit" disabled={sendDisabled}>
                Send feedback
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
