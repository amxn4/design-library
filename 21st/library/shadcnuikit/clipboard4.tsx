"use client";

import * as React from "react";
import { EyeIcon, EyeOffIcon, KeyRoundIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Clipboard,
  ClipboardControl,
  ClipboardIndicator,
  ClipboardInput,
  ClipboardInputTrigger,
  ClipboardLabel,
} from "@/components/ui/clipboard";
import { InputGroupAddon, InputGroupButton } from "@/components/ui/input-group";

export default function ClipboardApiKey() {
  const [revealed, setRevealed] = React.useState(false);

  return (
    <Clipboard defaultValue="sk_test_demo_51Hx8fQ2nP0vLz7Yc4" className="max-w-sm">
      <div className="flex items-center justify-between">
        <ClipboardLabel>Secret key</ClipboardLabel>
        <Badge variant="secondary">Test mode</Badge>
      </div>
      <ClipboardControl>
        <InputGroupAddon>
          <KeyRoundIcon aria-hidden="true" />
        </InputGroupAddon>
        <ClipboardInput type={revealed ? "text" : "password"} data-agent-secret="" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label={revealed ? "Hide secret key" : "Show secret key"}
            aria-pressed={revealed}
            onClick={() => setRevealed((value) => !value)}
          >
            {revealed ? <EyeOffIcon aria-hidden="true" /> : <EyeIcon aria-hidden="true" />}
          </InputGroupButton>
          <ClipboardInputTrigger aria-label="Copy secret key">
            <ClipboardIndicator />
          </ClipboardInputTrigger>
        </InputGroupAddon>
      </ClipboardControl>
      <p className="text-muted-foreground text-xs">
        Keep this key private. Rotate it from settings if it leaks.
      </p>
    </Clipboard>
  );
}
