"use client";

import { CookieIcon } from "lucide-react";

import {
  CookieConsent,
  CookieConsentAccept,
  CookieConsentBanner,
  CookieConsentDialog,
  CookieConsentReject,
  CookieConsentTrigger,
} from "@/components/ui/cookie-consent";

export default function CookieConsentCompactPill() {
  return (
    <div className="@container relative h-80 w-full max-w-2xl overflow-hidden rounded-xl border bg-background">
      <div className="flex items-center gap-1.5 border-b px-4 py-3">
        <span className="size-2 rounded-full bg-muted-foreground/20" />
        <span className="size-2 rounded-full bg-muted-foreground/20" />
        <span className="size-2 rounded-full bg-muted-foreground/20" />
      </div>
      <div className="space-y-3 p-6">
        <div className="h-4 w-1/3 rounded bg-muted" />
        <div className="h-3 w-2/3 rounded bg-muted" />
      </div>
      <CookieConsent inline>
        <CookieConsentBanner variant="pill" className="flex items-center gap-3">
          <CookieIcon className="hidden size-4 shrink-0 text-muted-foreground @sm:block" />
          <p className="truncate">Allow cookies?</p>
          <div className="flex gap-1.5">
            <CookieConsentReject
              size="sm"
              variant="secondary"
              className="rounded-full"
            >
              Reject
            </CookieConsentReject>
            <CookieConsentAccept
              size="sm"
              variant="secondary"
              className="rounded-full"
            >
              Accept
            </CookieConsentAccept>
          </div>
        </CookieConsentBanner>
        <CookieConsentTrigger className="right-4 left-auto" />
        <CookieConsentDialog />
      </CookieConsent>
    </div>
  );
}
