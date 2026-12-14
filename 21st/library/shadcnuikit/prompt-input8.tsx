"use client";

import { useRef, useState } from "react";
import { ArrowUpIcon } from "lucide-react";

import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  type PromptInputMessage,
} from "@/components/ui/prompt-input";
import { Suggestion, Suggestions } from "@/components/ui/suggestion";

const suggestions = [
  {
    label: "Explain a concept simply",
    prompt:
      "Explain how a vector database works as if I were new to programming.",
  },
  {
    label: "Draft a polite follow up",
    prompt:
      "Draft a polite follow up email to a client who has not replied in a week.",
  },
  {
    label: "Plan my week",
    prompt: "Plan my week around three deep work blocks and two team meetings.",
  },
  {
    label: "Brainstorm product names",
    prompt: "Brainstorm ten short names for a budgeting app for students.",
  },
];

export default function PromptInputDemo() {
  const [text, setText] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSuggestion = (prompt: string) => {
    setText(prompt);
    textareaRef.current?.focus();
  };

  const handleSubmit = (message: PromptInputMessage) => {
    if (!message.text.trim()) return;
    setText("");
  };

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <Suggestions>
        {suggestions.map((item) => (
          <Suggestion
            key={item.label}
            suggestion={item.prompt}
            onClick={handleSuggestion}
            className="text-muted-foreground hover:text-foreground h-7 px-3 text-xs font-normal"
          >
            {item.label}
          </Suggestion>
        ))}
      </Suggestions>
      <PromptInput
        onSubmit={handleSubmit}
        className="dark:*:data-[slot=input-group]:has-disabled:bg-input/30 *:data-[slot=input-group]:rounded-xl *:data-[slot=input-group]:has-disabled:bg-transparent *:data-[slot=input-group]:has-disabled:opacity-100"
      >
        <PromptInputBody>
          <PromptInputTextarea
            ref={textareaRef}
            value={text}
            onChange={(event) => setText(event.currentTarget.value)}
            placeholder="Pick a suggestion or type your own..."
            className="px-3 pt-3"
          />
        </PromptInputBody>
        <PromptInputFooter className="justify-end">
          <PromptInputSubmit
            disabled={!text.trim()}
            aria-label="Send"
            className="rounded-full"
          >
            <ArrowUpIcon />
          </PromptInputSubmit>
        </PromptInputFooter>
      </PromptInput>
    </div>
  );
}
