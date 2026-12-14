"use client";

import { ShieldCheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  CookieConsent,
  CookieConsentAccept,
  CookieConsentBanner,
  CookieConsentCustomize,
  CookieConsentDialog,
  CookieConsentReject,
  CookieConsentTrigger,
} from "@/components/ui/cookie-consent";

const links = ["Product", "Pricing", "Customers", "Docs"];

export default function CookieConsentLandingPage() {
  return (
    <div className="@container relative h-[30rem] w-full overflow-hidden rounded-xl border bg-background">
      <header className="flex items-center justify-between border-b px-5 py-3">
        <span className="text-sm font-semibold">Acme</span>
        <nav className="hidden gap-5 text-sm text-muted-foreground @xl:flex">
          {links.map((link) => (
            <span key={link}>{link}</span>
          ))}
        </nav>
        <Button size="sm">Get started</Button>
      </header>
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-6 pt-14 text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-balance @xl:text-3xl">
          Plan, ship and measure in one place
        </h2>
        <p className="text-sm text-muted-foreground">
          A calm workspace for product teams that want fewer tools and clearer
          weeks.
        </p>
        <div className="flex gap-2">
          <Button>Start free trial</Button>
          <Button variant="outline">Book a demo</Button>
        </div>
      </div>
      <CookieConsent inline>
        <CookieConsentBanner
          variant="bar"
          className="flex flex-col gap-4 bg-background/95 py-4 backdrop-blur-sm @2xl:flex-row @2xl:items-center @2xl:gap-8"
        >
          <div className="flex flex-1 items-start gap-3">
            <ShieldCheckIcon className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
            <div className="grid gap-1">
              <p className="font-medium">Your privacy, your choice</p>
              <p className="text-muted-foreground">
                We use necessary cookies to run this site. With your consent we
                also use analytics and marketing cookies. Read our{" "}
                <a
                  href="#"
                  className="text-foreground underline underline-offset-4"
                >
                  cookie policy
                </a>
                .
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 @md:flex">
            <CookieConsentCustomize
              variant="ghost"
              className="col-span-2 @md:order-first"
            >
              Customize
            </CookieConsentCustomize>
            <CookieConsentReject />
            <CookieConsentAccept />
          </div>
        </CookieConsentBanner>
        <CookieConsentTrigger />
        <CookieConsentDialog />
      </CookieConsent>
    </div>
  );
}
