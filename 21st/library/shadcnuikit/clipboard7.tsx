"use client";

import { toast } from "sonner";

import {
  Clipboard,
  ClipboardControl,
  ClipboardIndicator,
  ClipboardInput,
  ClipboardLabel,
  ClipboardTrigger,
} from "@/components/ui/clipboard";
import { InputGroupAddon, InputGroupText } from "@/components/ui/input-group";

export default function ClipboardToastFeedback() {
  return (
    <Clipboard
      defaultValue="WELCOME-25"
      onCopy={(value) => toast.success("Coupon copied", { description: `${value} is ready to paste at checkout.` })}
      onStatusChange={(status) => {
        if (status.error) toast.error("Could not copy", { description: status.error.message });
      }}
      className="max-w-xs"
    >
      <ClipboardLabel>Coupon code</ClipboardLabel>
      <div className="flex gap-2">
        <ClipboardControl>
          <ClipboardInput className="text-foreground text-sm font-semibold tracking-widest" />
          <InputGroupAddon align="inline-end">
            <InputGroupText className="text-xs">25% off</InputGroupText>
          </InputGroupAddon>
        </ClipboardControl>
        <ClipboardTrigger size="default">
          <ClipboardIndicator />
          Copy
        </ClipboardTrigger>
      </div>
    </Clipboard>
  );
}
