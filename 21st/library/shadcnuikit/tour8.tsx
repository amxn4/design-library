"use client";

import * as React from "react";
import { BellIcon, CreditCardIcon, RotateCcwIcon, ShieldCheckIcon, UserIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Tour,
  TourArrow,
  TourClose,
  TourContent,
  TourDescription,
  TourDots,
  TourFooter,
  TourHeader,
  TourNext,
  TourOverlay,
  TourPrev,
  TourTitle,
  TourTrigger,
  createTourController,
  type TourStep,
} from "@/components/ui/tour";

const steps: TourStep[] = [
  {
    id: "profile",
    target: "[data-tour=profile]",
    side: "right",
    title: "Your profile",
    description: "Update your name, photo and the email we use to reach you.",
  },
  {
    id: "notifications",
    target: "[data-tour=notifications]",
    side: "right",
    title: "Notifications",
    description: "Choose what reaches your inbox. Close the tour anytime, we will pick up right here.",
  },
  {
    id: "billing",
    target: "[data-tour=billing]",
    side: "right",
    title: "Billing",
    description: "Manage your plan, invoices and payment methods.",
  },
  {
    id: "security",
    target: "[data-tour=security]",
    side: "right",
    title: "Security",
    description: "Turn on two-step verification to keep your account safe.",
  },
];

const sections = [
  { id: "profile", icon: UserIcon, label: "Profile", hint: "Name, photo, email" },
  { id: "notifications", icon: BellIcon, label: "Notifications", hint: "Email and push" },
  { id: "billing", icon: CreditCardIcon, label: "Billing", hint: "Pro plan, monthly" },
  { id: "security", icon: ShieldCheckIcon, label: "Security", hint: "Two-step is off" },
];

function statusLabel(persisted: string | null) {
  if (persisted === "completed") return "Completed";
  if (persisted === "skipped") return "Hidden for good";
  if (persisted?.startsWith("step:")) {
    const index = steps.findIndex((step) => `step:${step.id}` === persisted);
    return `Paused at step ${index + 1} of ${steps.length}`;
  }
  return "Not started";
}

export default function TourResumeProgress() {
  const [tour] = React.useState(createTourController);
  const [hide, setHide] = React.useState(false);

  return (
    <Tour
      steps={steps}
      controller={tour}
      storageKey="shadcnuikit-tour-settings"
      className="flex w-full max-w-md flex-col items-center gap-3"
    >
      {({ persisted, open }) => (
        <>
          <div className="bg-background flex w-full flex-col rounded-xl border p-2 shadow-xs">
            {sections.map(({ id, icon: Icon, label, hint }) => (
              <div key={id} data-tour={id} className="flex items-center gap-3 rounded-lg px-2 py-2.5">
                <span className="bg-muted flex size-8 items-center justify-center rounded-md">
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <div className="flex-1">
                  <p className="text-sm font-medium">{label}</p>
                  <p className="text-muted-foreground text-xs">{hint}</p>
                </div>
                {id === "notifications" ? <Switch aria-label="Email notifications" defaultChecked /> : null}
              </div>
            ))}
          </div>
          <Badge variant="outline">{statusLabel(persisted)}</Badge>
          <div className="flex gap-2">
            <TourTrigger disabled={persisted === "skipped" || persisted === "completed"}>
              {persisted?.startsWith("step:") && !open ? "Resume tour" : "Start tour"}
            </TourTrigger>
            <Button
              variant="ghost"
              onClick={() => {
                setHide(false);
                tour.reset();
              }}
            >
              <RotateCcwIcon aria-hidden="true" />
              Reset
            </Button>
          </div>
          <TourOverlay />
          <TourContent>
            <TourArrow />
            <TourHeader>
              <TourTitle />
              <TourClose
                onClick={(event) => {
                  if (!hide) return;
                  event.preventDefault();
                  tour.skip();
                }}
              />
            </TourHeader>
            <TourDescription />
            <Label className="text-muted-foreground font-normal">
              <Checkbox checked={hide} onCheckedChange={(value) => setHide(value === true)} />
              Don&apos;t show this again
            </Label>
            <TourFooter>
              <TourDots />
              <div className="ms-auto flex gap-1">
                <TourPrev />
                <TourNext />
              </div>
            </TourFooter>
          </TourContent>
        </>
      )}
    </Tour>
  );
}
