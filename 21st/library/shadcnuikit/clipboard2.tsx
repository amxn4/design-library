"use client";

import {
  Clipboard,
  ClipboardControl,
  ClipboardIndicator,
  ClipboardInput,
  ClipboardInputTrigger,
  ClipboardLabel,
} from "@/components/ui/clipboard";
import { InputGroupAddon } from "@/components/ui/input-group";

export default function ClipboardInputCopy() {
  return (
    <Clipboard defaultValue="https://api.northwind.dev/hooks/7f3a91c2" className="max-w-sm">
      <ClipboardLabel>Webhook URL</ClipboardLabel>
      <ClipboardControl>
        <ClipboardInput />
        <InputGroupAddon align="inline-end">
          <ClipboardInputTrigger aria-label="Copy webhook URL">
            <ClipboardIndicator />
          </ClipboardInputTrigger>
        </InputGroupAddon>
      </ClipboardControl>
      <p className="text-muted-foreground text-xs">
        Paste this URL into your provider to receive delivery events.
      </p>
    </Clipboard>
  );
}
