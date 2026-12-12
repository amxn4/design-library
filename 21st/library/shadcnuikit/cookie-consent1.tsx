"use client";

import {
  CookieConsent,
  CookieConsentAccept,
  CookieConsentBanner,
  CookieConsentCustomize,
  CookieConsentDialog,
  CookieConsentReject,
  CookieConsentTrigger,
} from "@/components/ui/cookie-consent";

export default function CookieConsentBottomBar() {
  return (
    <div className="@container relative h-96 w-full max-w-2xl overflow-hidden rounded-xl border bg-background">
      <div className="flex items-center gap-1.5 border-b px-4 py-3">
        <span className="size-2 rounded-full bg-muted-foreground/20" />
        <span className="size-2 rounded-full bg-muted-foreground/20" />
        <span className="size-2 rounded-full bg-muted-foreground/20" />
      </div>
      <div className="space-y-3 p-6">
        <div className="h-4 w-1/3 rounded bg-muted" />
        <div className="h-3 w-2/3 rounded bg-muted" />
        <div className="h-3 w-1/2 rounded bg-muted" />
      </div>
      <CookieConsent inline>
        <CookieConsentBanner
          variant="bar"
          className="flex flex-col gap-3 @lg:flex-row @lg:items-center @lg:gap-6"
        >
          <p className="flex-1 text-muted-foreground">
            We use cookies to keep the site running and, with your permission,
            to measure traffic and personalize content.
          </p>
          <div className="flex flex-wrap gap-2 @lg:flex-nowrap">
            <CookieConsentCustomize size="sm" />
            <CookieConsentReject size="sm" variant="outline" />
            <CookieConsentAccept size="sm" variant="outline" />
          </div>
        </CookieConsentBanner>
        <CookieConsentTrigger />
        <CookieConsentDialog />
      </CookieConsent>
    </div>
  );
}
