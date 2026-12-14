"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpIcon } from "lucide-react";

import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
  type PromptInputMessage,
} from "@/components/ui/prompt-input";
import { Shimmer } from "@/components/ui/shimmer";

type Status = "ready" | "submitted" | "streaming";

const reply =
  "Start with a two sentence summary, then list the three biggest risks with an owner for each, and close with one clear next step for the team.";

const statusLabels: Record<Status, string> = {
  ready: "Ready",
  submitted: "Thinking",
  streaming: "Writing, press stop to cancel",
};

export default function PromptInputDemo() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState<Status>("ready");
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined);
  const interval = useRef<ReturnType<typeof setInterval>>(undefined);

  const stop = () => {
    clearTimeout(timeout.current);
    clearInterval(interval.current);
    setStatus("ready");
  };

  useEffect(
    () => () => {
      clearTimeout(timeout.current);
      clearInterval(interval.current);
    },
    [],
  );

  const handleSubmit = (message: PromptInputMessage) => {
    if (status !== "ready") return;
    if (!message.text.trim()) return;
    setText("");
    setPrompt(message.text);
    setAnswer("");
    setStatus("submitted");

    const words = reply.split(" ");
    timeout.current = setTimeout(() => {
      setStatus("streaming");
      let count = 0;
      interval.current = setInterval(() => {
        count += 1;
        setAnswer(words.slice(0, count).join(" "));
        if (count === words.length) {
          clearInterval(interval.current);
          setStatus("ready");
        }
      }, 120);
    }, 1200);
  };

  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      {prompt && (
        <div className="space-y-1.5 px-1 text-sm">
          <p className="text-muted-foreground truncate">{prompt}</p>
          {status === "submitted" ? (
            <Shimmer as="p">Thinking...</Shimmer>
          ) : (
            <p className="leading-relaxed">{answer}</p>
          )}
        </div>
      )}
      <PromptInput
        onSubmit={handleSubmit}
        className="dark:*:data-[slot=input-group]:has-disabled:bg-input/30 *:data-[slot=input-group]:rounded-xl *:data-[slot=input-group]:has-disabled:bg-transparent *:data-[slot=input-group]:has-disabled:opacity-100"
      >
        <PromptInputBody>
          <PromptInputTextarea
            value={text}
            onChange={(event) => setText(event.currentTarget.value)}
            placeholder="How should I structure the weekly update?"
            className="px-3 pt-3"
          />
        </PromptInputBody>
        <PromptInputFooter>
          <span className="text-muted-foreground px-1 text-xs font-normal">
            {statusLabels[status]}
          </span>
          <PromptInputSubmit
            status={status}
            onStop={stop}
            disabled={status === "ready" && !text.trim()}
            className="rounded-full"
          >
            {status === "ready" ? <ArrowUpIcon /> : undefined}
          </PromptInputSubmit>
        </PromptInputFooter>
      </PromptInput>
    </div>
  );
}
