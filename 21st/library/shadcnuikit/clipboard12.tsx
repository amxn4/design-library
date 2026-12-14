"use client";

import { LockIcon } from "lucide-react";

import {
  Clipboard,
  ClipboardControl,
  ClipboardIndicator,
  ClipboardInput,
  ClipboardInputTrigger,
  ClipboardLabel,
} from "@/components/ui/clipboard";
import { InputGroupAddon } from "@/components/ui/input-group";

export default function ClipboardDisabled() {
  return (
    <Clipboard defaultValue="rk_test_demo_restricted_8842" disabled className="max-w-sm">
      <ClipboardLabel>Restricted key</ClipboardLabel>
      <ClipboardControl>
        <InputGroupAddon>
          <LockIcon aria-hidden="true" />
        </InputGroupAddon>
        <ClipboardInput />
        <InputGroupAddon align="inline-end">
          <ClipboardInputTrigger aria-label="Copy restricted key">
            <ClipboardIndicator />
          </ClipboardInputTrigger>
        </InputGroupAddon>
      </ClipboardControl>
      <p className="text-muted-foreground text-xs">Only workspace owners can copy this key.</p>
    </Clipboard>
  );
}
