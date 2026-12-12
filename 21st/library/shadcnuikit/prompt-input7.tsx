"use client";

import { useId, useState } from "react";
import { ArrowUpIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  type PromptInputMessage,
} from "@/components/ui/prompt-input";

const limit = 280;

export default function PromptInputDemo() {
  const counterId = useId();
  const [text, setText] = useState(
    "Write a friendly reminder for the team that the design review moved to Thursday at 3 PM.",
  );

  const remaining = limit - text.length;
  const overLimit = remaining < 0;

  const handleSubmit = (message: PromptInputMessage) => {
    if (!message.text.trim() || message.text.length > limit) return;
    setText("");
  };

  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      <PromptInput
        onSubmit={handleSubmit}
        className="dark:*:data-[slot=input-group]:has-disabled:bg-input/30 *:data-[slot=input-group]:rounded-xl *:data-[slot=input-group]:has-disabled:bg-transparent *:data-[slot=input-group]:has-disabled:opacity-100"
      >
        <PromptInputBody>
          <PromptInputTextarea
            value={text}
            onChange={(event) => setText(event.currentTarget.value)}
            placeholder="Write a short prompt..."
            aria-invalid={overLimit}
            aria-describedby={counterId}
            className="px-3 pt-3"
          />
        </PromptInputBody>
        <PromptInputFooter className="justify-end gap-3">
          <span
            id={counterId}
            className={cn(
              "text-xs font-normal tabular-nums",
              overLimit ? "text-destructive" : "text-muted-foreground",
            )}
          >
            {text.length} / {limit}
          </span>
          <PromptInputSubmit
            disabled={!text.trim() || overLimit}
            aria-label="Send"
            className="rounded-full"
          >
            <ArrowUpIcon />
          </PromptInputSubmit>
        </PromptInputFooter>
      </PromptInput>
      {overLimit && (
        <p className="text-destructive px-1 text-xs">
          Your prompt is {Math.abs(remaining)} characters over the limit.
        </p>
      )}
    </div>
  );
}
