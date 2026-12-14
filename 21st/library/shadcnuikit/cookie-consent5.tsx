"use client";

import * as React from "react";
import { SlidersHorizontalIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  CookieConsent,
  CookieConsentPreferences,
} from "@/components/ui/cookie-consent";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

export default function CookieConsentPreferencesDrawer() {
  const [open, setOpen] = React.useState(false);

  return (
    <CookieConsent>
      <Drawer direction="right" open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          <Button variant="outline">
            <SlidersHorizontalIcon />
            Cookie settings
          </Button>
        </DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Cookie preferences</DrawerTitle>
            <DrawerDescription>
              Necessary cookies are always on. Everything else is up to you.
            </DrawerDescription>
          </DrawerHeader>
          <CookieConsentPreferences
            className="overflow-y-auto px-4 pb-4"
            onDone={() => setOpen(false)}
          />
        </DrawerContent>
      </Drawer>
    </CookieConsent>
  );
}
