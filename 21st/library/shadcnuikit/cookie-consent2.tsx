"use client";

import { CookieIcon } from "lucide-react";

import {
  CookieConsent,
  CookieConsentAccept,
  CookieConsentBanner,
  CookieConsentCustomize,
  CookieConsentDialog,
  CookieConsentReject,
  CookieConsentTrigger,
} from "@/components/ui/cookie-consent";

export default function CookieConsentFloatingCard() {
  return (
    <div className="relative h-96 w-full max-w-2xl overflow-hidden rounded-xl border bg-background">
      <div className="flex items-center gap-1.5 border-b px-4 py-3">
        <span className="size-2 rounded-full bg-muted-foreground/20" />
        <span className="size-2 rounded-full bg-muted-foreground/20" />
        <span className="size-2 rounded-full bg-muted-foreground/20" />
      </div>
      <div className="grid grid-cols-3 gap-3 p-6">
        <div className="col-span-3 h-4 w-1/3 rounded bg-muted" />
        <div className="aspect-4/3 rounded-lg bg-muted" />
        <div className="aspect-4/3 rounded-lg bg-muted" />
        <div className="aspect-4/3 rounded-lg bg-muted" />
      </div>
      <CookieConsent inline>
        <CookieConsentBanner variant="card" className="flex flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-full bg-muted">
              <CookieIcon className="size-4" />
            </span>
            <h2 className="font-medium">We value your privacy</h2>
          </div>
          <p className="text-muted-foreground">
            Cookies help us remember your settings and understand how the site
            is used. Choose what you are comfortable with.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <CookieConsentReject size="sm" />
            <CookieConsentAccept size="sm" />
            <CookieConsentCustomize size="sm" className="col-span-2">
              Manage preferences
            </CookieConsentCustomize>
          </div>
        </CookieConsentBanner>
        <CookieConsentTrigger />
        <CookieConsentDialog />
      </CookieConsent>
    </div>
  );
}
