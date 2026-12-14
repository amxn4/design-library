"use client";

import * as React from "react";
import { DialogDescription, DialogTitle } from "@ui-sdk/react/dialog";
import { ArrowLeftIcon, CookieIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  CookieConsent,
  CookieConsentAccept,
  CookieConsentDialog,
  CookieConsentModal,
  CookieConsentPreferences,
  CookieConsentReject,
  CookieConsentTrigger,
} from "@/components/ui/cookie-consent";

export default function CookieConsentCenteredModal() {
  const [customizing, setCustomizing] = React.useState(false);

  return (
    <div className="relative h-[34rem] w-full max-w-2xl overflow-hidden rounded-xl border bg-background">
      <div className="flex items-center gap-1.5 border-b px-4 py-3">
        <span className="size-2 rounded-full bg-muted-foreground/20" />
        <span className="size-2 rounded-full bg-muted-foreground/20" />
        <span className="size-2 rounded-full bg-muted-foreground/20" />
      </div>
      <div className="space-y-3 p-6">
        <div className="h-4 w-1/3 rounded bg-muted" />
        <div className="h-3 w-2/3 rounded bg-muted" />
        <div className="h-3 w-1/2 rounded bg-muted" />
        <div className="h-32 rounded-lg bg-muted" />
      </div>
      <CookieConsent inline>
        <CookieConsentModal>
          {customizing ? (
            <>
              <div className="flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Back"
                  className="-ml-1"
                  onClick={() => setCustomizing(false)}
                >
                  <ArrowLeftIcon className="rtl:rotate-180" />
                </Button>
                <DialogTitle className="text-base font-medium">
                  Cookie preferences
                </DialogTitle>
              </div>
              <DialogDescription className="sr-only">
                Choose which cookies you allow.
              </DialogDescription>
              <CookieConsentPreferences />
            </>
          ) : (
            <>
              <div className="flex flex-col items-center gap-3 pt-2 text-center">
                <span className="flex size-11 items-center justify-center rounded-full bg-muted">
                  <CookieIcon className="size-5" />
                </span>
                <DialogTitle className="text-base font-medium">
                  Before you continue
                </DialogTitle>
                <DialogDescription className="text-balance text-muted-foreground">
                  We use cookies for essential features and, if you agree, for
                  analytics and marketing. You can change your mind at any
                  time.
                </DialogDescription>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <CookieConsentReject />
                <CookieConsentAccept />
              </div>
              <Button
                variant="link"
                size="sm"
                className="self-center text-muted-foreground"
                onClick={() => setCustomizing(true)}
              >
                Customize choices
              </Button>
            </>
          )}
        </CookieConsentModal>
        <CookieConsentTrigger />
        <CookieConsentDialog />
      </CookieConsent>
    </div>
  );
}
