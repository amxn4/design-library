"use client";

import { Clipboard, ClipboardIndicator, ClipboardTrigger } from "@/components/ui/clipboard";

export default function ClipboardCopyButton() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Clipboard defaultValue="ORDER-48213-NX" aria-label="Order number" className="w-auto">
        <ClipboardTrigger size="default" className="data-copied:text-primary">
          {({ copied }) => (
            <>
              <ClipboardIndicator />
              {copied ? "Copied" : "Copy order number"}
            </>
          )}
        </ClipboardTrigger>
      </Clipboard>
      <Clipboard defaultValue="ORDER-48213-NX" aria-label="Order number icon" className="w-auto">
        <ClipboardTrigger aria-label="Copy order number">
          <ClipboardIndicator />
        </ClipboardTrigger>
      </Clipboard>
      <Clipboard defaultValue="ORDER-48213-NX" aria-label="Order number ghost" className="w-auto">
        <ClipboardTrigger variant="ghost" aria-label="Copy order number">
          <ClipboardIndicator />
        </ClipboardTrigger>
      </Clipboard>
    </div>
  );
}
