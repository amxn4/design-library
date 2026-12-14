"use client";

import { useState } from "react";

export interface CompareAnswersChoice {
  value: string;
  label: string;
}

export interface CompareAnswersProps {
  question?: string;
  answerALabel?: string;
  answerAText?: string;
  answerBLabel?: string;
  answerBText?: string;
  choices?: CompareAnswersChoice[];
  thanksText?: string;
  theme?: "light" | "dark";
  onChoose?: (value: string) => void;
}

const defaultChoices: CompareAnswersChoice[] = [
  { value: "A", label: "A is better" },
  { value: "B", label: "B is better" },
  { value: "tie", label: "Both are good" },
  { value: "bad", label: "Both are bad" },
];

export default function CompareAnswers({
  question = "Which answer is better?",
  answerALabel = "Answer A",
  answerAText = "Water boils at 100 degrees Celsius at sea level. On a high mountain the air pressure is lower, so it boils at a lower temperature, around 90 degrees at 3,000 metres.",
  answerBLabel = "Answer B",
  answerBText = "Water boils at 100 degrees Celsius.",
  choices = defaultChoices,
  thanksText = "Thanks. Your choice was saved.",
  theme,
  onChoose,
}: CompareAnswersProps) {
  const [choice, setChoice] = useState<string | null>(null);

  function handleClick(value: string) {
    setChoice(value);
    onChoose?.(value);
  }

  return (
    <div className="ca-root" data-theme={theme}>
      <div className="wrap">
        <p className="q">{question}</p>
        <div className="pair">
          <div
            className={`opt${choice === "A" ? " win" : choice === "B" ? " lose" : ""}`}
            id="A"
          >
            <b>{answerALabel}</b>
            {answerAText}
          </div>
          <div
            className={`opt${choice === "B" ? " win" : choice === "A" ? " lose" : ""}`}
            id="B"
          >
            <b>{answerBLabel}</b>
            {answerBText}
          </div>
        </div>
        <div className="choices" role="group" aria-label="Your choice">
          {choices.map((c) => (
            <button
              key={c.value}
              className="btn"
              type="button"
              data-v={c.value}
              aria-pressed={choice === c.value}
              onClick={() => handleClick(c.value)}
            >
              {c.label}
            </button>
          ))}
        </div>
        <p
          className="thanks"
          role="status"
          aria-live="polite"
          style={{ justifyContent: "center", minHeight: "1.4em", margin: 0 }}
        >
          {choice ? thanksText : ""}
        </p>
      </div>
    </div>
  );
}
