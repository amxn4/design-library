"use client";

import * as React from "react";
import { MailIcon } from "lucide-react";

import { Clipboard, ClipboardIndicator, ClipboardTrigger } from "@/components/ui/clipboard";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export default function ClipboardTooltipFeedback() {
  const [hovered, setHovered] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  return (
    <div className="bg-card flex w-full max-w-sm items-center gap-3 rounded-xl border p-3 shadow-xs">
      <div className="bg-muted text-muted-foreground flex size-9 shrink-0 items-center justify-center rounded-full">
        <MailIcon className="size-4" aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium">Support inbox</p>
        <p className="text-muted-foreground truncate text-xs">help@northwind.dev</p>
      </div>
      <Clipboard
        defaultValue="help@northwind.dev"
        aria-label="Support email"
        timeout={1500}
        onStatusChange={(status) => setCopied(status.copied)}
        className="w-auto"
      >
        <Tooltip open={hovered || copied} onOpenChange={setHovered}>
          <TooltipTrigger asChild>
            <ClipboardTrigger variant="ghost" aria-label="Copy email address">
              <ClipboardIndicator />
            </ClipboardTrigger>
          </TooltipTrigger>
          <TooltipContent>{copied ? "Copied!" : "Copy email"}</TooltipContent>
        </Tooltip>
      </Clipboard>
    </div>
  );
}
