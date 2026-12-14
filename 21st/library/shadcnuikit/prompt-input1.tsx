"use client";

import { useState } from "react";
import { ArrowUpIcon } from "lucide-react";

import { Kbd } from "@/components/ui/kbd";
import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ui/prompt-input";

export default function PromptInputDemo() {
  const [text, setText] = useState("");

  return (
    <PromptInput
      onSubmit={() => setText("")}
      className="dark:*:data-[slot=input-group]:has-disabled:bg-input/30 max-w-lg *:data-[slot=input-group]:rounded-xl *:data-[slot=input-group]:has-disabled:bg-transparent *:data-[slot=input-group]:has-disabled:opacity-100"
    >
      <PromptInputBody>
        <PromptInputTextarea
          value={text}
          onChange={(event) => setText(event.currentTarget.value)}
          placeholder="Ask anything..."
          className="px-3 pt-3"
        />
      </PromptInputBody>
      <PromptInputFooter>
        <span className="text-muted-foreground flex items-center gap-1.5 px-1 text-xs font-normal">
          <Kbd>Enter</Kbd> to send, <Kbd>Shift + Enter</Kbd> for a new line
        </span>
        <PromptInputSubmit
          disabled={!text.trim()}
          aria-label="Send message"
          className="rounded-full"
        >
          <ArrowUpIcon />
        </PromptInputSubmit>
      </PromptInputFooter>
    </PromptInput>
  );
}
