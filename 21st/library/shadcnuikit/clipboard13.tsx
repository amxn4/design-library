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
import { cn } from "@/lib/utils";

const blockedWrite = () =>
  Promise.reject(new Error("Clipboard access is blocked on this page"));

export default function ClipboardErrorState() {
  const [error, setError] = React.useState<string | null>(null);

  return (
    <Clipboard
      defaultValue="https://files.acme.dev/s/report-q3.pdf"
      write={blockedWrite}
      timeout={4000}
      onStatusChange={(status) => setError(status.error?.message ?? null)}
      className="max-w-sm"
    >
      <ClipboardLabel>Download link</ClipboardLabel>
      <ClipboardControl>
        <ClipboardInput />
        <InputGroupAddon align="inline-end">
          <ClipboardInputTrigger aria-label="Copy download link" className="data-error:text-destructive">
            <ClipboardIndicator />
          </ClipboardInputTrigger>
        </InputGroupAddon>
      </ClipboardControl>
      <p className={cn("text-xs", error ? "text-destructive" : "text-muted-foreground")}>
        {error ? `${error}. Select the link and copy it manually.` : "Press copy to see how a failed copy looks."}
      </p>
    </Clipboard>
  );
}
