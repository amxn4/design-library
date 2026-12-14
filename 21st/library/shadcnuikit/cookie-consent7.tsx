"use client";

import { toast } from "sonner";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  CookieConsent,
  CookieConsentPreferences,
} from "@/components/ui/cookie-consent";

export default function CookieConsentPrivacySettings() {
  return (
    <CookieConsent
      onChange={() => toast.success("Your cookie preferences were updated")}
    >
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle>Privacy and cookies</CardTitle>
          <CardDescription>
            Decide how we use cookies on this account. Changes apply on every
            device you sign in to.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CookieConsentPreferences />
        </CardContent>
      </Card>
    </CookieConsent>
  );
}
