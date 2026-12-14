"use client";

import * as React from "react";

import {
  Clipboard,
  ClipboardControl,
  ClipboardIndicator,
  ClipboardInput,
  ClipboardInputTrigger,
  ClipboardLabel,
} from "@/components/ui/clipboard";
import { InputGroupAddon } from "@/components/ui/input-group";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const timeouts = ["1000", "3000", "5000"];

export default function ClipboardCustomTimeout() {
  const [timeout, setTimeoutValue] = React.useState("3000");
  const [copied, setCopied] = React.useState(false);

  return (
    <Clipboard
      defaultValue="a7f3c91e2b"
      timeout={Number(timeout)}
      onStatusChange={(status) => setCopied(status.copied)}
      className="max-w-xs"
    >
      <ClipboardLabel>Commit hash</ClipboardLabel>
      <ClipboardControl>
        <ClipboardInput />
        <InputGroupAddon align="inline-end">
          <ClipboardInputTrigger aria-label="Copy commit hash">
            <ClipboardIndicator />
          </ClipboardInputTrigger>
        </InputGroupAddon>
      </ClipboardControl>
      <div className="flex items-center justify-between gap-3">
        <span className="text-muted-foreground text-xs">
          {copied ? `Resets in ${Number(timeout) / 1000}s` : "Reset after"}
        </span>
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={timeout}
          onValueChange={(next) => next && setTimeoutValue(next)}
          aria-label="Reset timeout"
        >
          {timeouts.map((value) => (
            <ToggleGroupItem key={value} value={value} className="px-2.5 text-xs">
              {Number(value) / 1000}s
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
    </Clipboard>
  );
}
