"use client";

import { useState } from "react";
import {
  ArrowUpIcon,
  GlobeIcon,
  LightbulbIcon,
  TelescopeIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
  type PromptInputMessage,
} from "@/components/ui/prompt-input";
import { Toggle } from "@/components/ui/toggle";

const tools = [
  {
    value: "search",
    label: "Search",
    icon: GlobeIcon,
    placeholder: "Search the web for anything...",
  },
  {
    value: "research",
    label: "Deep research",
    icon: TelescopeIcon,
    placeholder: "What should I research in depth?",
  },
  {
    value: "think",
    label: "Think",
    icon: LightbulbIcon,
    placeholder: "Give me a hard problem to think through...",
  },
];

export default function PromptInputDemo() {
  const [text, setText] = useState("");
  const [active, setActive] = useState("search");

  const current = tools.find((tool) => tool.value === active);

  const handleSubmit = (message: PromptInputMessage) => {
    if (!message.text.trim()) return;
    setText("");
  };

  return (
    <PromptInput
      onSubmit={handleSubmit}
      className="dark:*:data-[slot=input-group]:has-disabled:bg-input/30 max-w-lg *:data-[slot=input-group]:rounded-xl *:data-[slot=input-group]:has-disabled:bg-transparent *:data-[slot=input-group]:has-disabled:opacity-100"
    >
      <PromptInputBody>
        <PromptInputTextarea
          value={text}
          onChange={(event) => setText(event.currentTarget.value)}
          placeholder={current?.placeholder ?? "Ask anything..."}
          className="px-3 pt-3"
        />
      </PromptInputBody>
      <PromptInputFooter>
        <PromptInputTools>
          {tools.map((tool) => (
            <Toggle
              key={tool.value}
              size="sm"
              variant="outline"
              pressed={active === tool.value}
              onPressedChange={(pressed) =>
                setActive(pressed ? tool.value : "")
              }
              aria-label={tool.label}
              className="text-muted-foreground aria-pressed:text-foreground rounded-full"
            >
              <tool.icon />
              <span className={cn(active !== tool.value && "hidden sm:inline")}>
                {tool.label}
              </span>
            </Toggle>
          ))}
        </PromptInputTools>
        <PromptInputSubmit
          disabled={!text.trim()}
          aria-label="Send"
          className="rounded-full"
        >
          <ArrowUpIcon />
        </PromptInputSubmit>
      </PromptInputFooter>
    </PromptInput>
  );
}
