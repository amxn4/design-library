"use client";

import * as React from "react";
import { RotateCcwIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CookieConsent,
  CookieConsentAccept,
  CookieConsentBanner,
  CookieConsentCustomize,
  CookieConsentDialog,
  CookieConsentReject,
  CookieConsentTrigger,
  defaultCookieCategories,
  useCookieConsent,
  type CookieConsentValue,
} from "@/components/ui/cookie-consent";
import { cn } from "@/lib/utils";

function ConsentStatus({ lastChange }: { lastChange: string | null }) {
  const { consent, decided, reset } = useCookieConsent();

  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-background p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="grid gap-0.5">
          <p className="text-sm font-medium">Stored consent</p>
          <p className="text-xs text-muted-foreground">
            {decided
              ? `Saved in localStorage${lastChange ? ` at ${lastChange}` : ""}`
              : "No choice saved yet"}
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          disabled={!decided}
          onClick={reset}
        >
          <RotateCcwIcon />
          Reset
        </Button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {defaultCookieCategories.map((category) => (
          <Badge
            key={category.id}
            variant={decided && consent[category.id] ? "default" : "outline"}
            className={cn(!decided && "text-muted-foreground")}
          >
            {category.title}
          </Badge>
        ))}
      </div>
    </div>
  );
}

export default function CookieConsentPersisted() {
  const [lastChange, setLastChange] = React.useState<string | null>(null);

  const handleChange = (consent: CookieConsentValue) => {
    const allowed = defaultCookieCategories.filter(
      (category) => consent[category.id],
    ).length;
    setLastChange(
      `${new Date().toLocaleTimeString([], { timeStyle: "short" })}, ${allowed} of ${defaultCookieCategories.length} allowed`,
    );
  };

  return (
    <CookieConsent
      inline
      storageKey="cookie-consent-example-6"
      onChange={handleChange}
    >
      <div className="flex w-full max-w-2xl flex-col gap-4">
        <div className="relative h-72 overflow-hidden rounded-xl border bg-background">
          <div className="flex items-center gap-1.5 border-b px-4 py-3">
            <span className="size-2 rounded-full bg-muted-foreground/20" />
            <span className="size-2 rounded-full bg-muted-foreground/20" />
            <span className="size-2 rounded-full bg-muted-foreground/20" />
          </div>
          <div className="space-y-3 p-6">
            <div className="h-4 w-1/3 rounded bg-muted" />
            <div className="h-3 w-2/3 rounded bg-muted" />
          </div>
          <CookieConsentBanner
            variant="card"
            className="right-4 left-auto flex flex-col gap-3"
          >
            <p className="text-muted-foreground">
              Your choice is saved on this device, so this notice only shows
              once. Reload the page to check.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <CookieConsentReject size="sm" variant="outline" />
              <CookieConsentAccept size="sm" variant="outline" />
              <CookieConsentCustomize size="sm" className="col-span-2" />
            </div>
          </CookieConsentBanner>
          <CookieConsentTrigger className="right-4 left-auto" />
          <CookieConsentDialog />
        </div>
        <ConsentStatus lastChange={lastChange} />
      </div>
    </CookieConsent>
  );
}
