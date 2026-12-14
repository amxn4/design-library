"use client";

import * as React from "react";
import { CalendarIcon, CheckIcon, ClockIcon, UserPlusIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import {
  Tour,
  TourArrow,
  TourClose,
  TourContent,
  TourDescription,
  TourFooter,
  TourHeader,
  TourNext,
  TourOverlay,
  TourProgress,
  TourTitle,
  createTourController,
  type TourStep,
} from "@/components/ui/tour";
import { cn } from "@/lib/utils";

const steps: TourStep[] = [
  {
    id: "calendar",
    target: "[data-tour=calendar]",
    title: "Connect your calendar",
    description: "Sync Google or Outlook so meetings never collide with focus time.",
  },
  {
    id: "invite",
    target: "[data-tour=invite]",
    title: "Invite a teammate",
    description: "Share availability with your team and book time together in one click.",
  },
  {
    id: "hours",
    target: "[data-tour=hours]",
    side: "top",
    title: "Set working hours",
    description: "Tell us when you are available and we will protect the rest of your day.",
  },
];

const icons = { calendar: CalendarIcon, invite: UserPlusIcon, hours: ClockIcon };

export default function TourChecklistOnboarding() {
  const [tour] = React.useState(createTourController);
  const [done, setDone] = React.useState<string[]>([]);
  const [step, setStep] = React.useState<string | null>(steps[0].id);
  const [open, setOpen] = React.useState(false);

  const complete = (id: string | null) => {
    if (id) setDone((list) => (list.includes(id) ? list : [...list, id]));
  };

  return (
    <Tour
      steps={steps}
      controller={tour}
      open={open}
      onOpenChange={setOpen}
      step={step}
      onStepChange={(next) => {
        const from = steps.findIndex((item) => item.id === step);
        const to = steps.findIndex((item) => item.id === next);
        if (open && to > from) complete(step);
        setStep(next);
      }}
      onStatusChange={(status) => {
        if (status === "completed") complete(steps[steps.length - 1].id);
      }}
      className="grid w-full max-w-2xl gap-4 sm:grid-cols-[1fr_16rem]"
    >
      <div className="bg-background flex flex-col gap-4 rounded-xl border p-4 shadow-xs">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium">Calendar</p>
            <p className="text-muted-foreground text-xs">Week 48</p>
          </div>
          <Button data-tour="calendar" variant="outline" size="sm">
            <CalendarIcon aria-hidden="true" />
            Connect
          </Button>
        </div>
        <div className="grid grid-cols-5 gap-1.5" aria-hidden="true">
          {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day, index) => (
            <div key={day} className="flex flex-col gap-1.5">
              <span className="text-muted-foreground text-center text-xs">{day}</span>
              <div className={cn("bg-muted h-16 rounded-md", index % 2 === 1 && "bg-primary/15")} />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between gap-2">
          <Button data-tour="invite" variant="ghost" aria-label="Invite teammates" className="h-auto rounded-full p-0.5">
            <AvatarGroup>
              {["AK", "MR", "+"].map((initials) => (
                <Avatar key={initials} className="size-7">
                  <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                </Avatar>
              ))}
            </AvatarGroup>
          </Button>
          <Button data-tour="hours" variant="secondary" size="sm">
            <ClockIcon aria-hidden="true" />
            9:00 to 17:00
          </Button>
        </div>
      </div>
      <Card className="gap-4 py-4">
        <CardHeader className="px-4">
          <CardTitle>Get started</CardTitle>
          <CardDescription>
            {done.length} of {steps.length} complete
          </CardDescription>
          <Progress value={(done.length / steps.length) * 100} aria-label="Setup progress" className="mt-2" />
        </CardHeader>
        <CardContent className="flex flex-col gap-1 px-2">
          {steps.map((step) => {
            const Icon = icons[step.id as keyof typeof icons];
            const checked = done.includes(step.id);
            return (
              <Button
                key={step.id}
                variant="ghost"
                className="h-auto justify-start gap-3 px-2 py-2 font-normal"
                onClick={() => tour.start(step.id)}
              >
                <span
                  className={cn(
                    "flex size-6 shrink-0 items-center justify-center rounded-full border",
                    checked && "bg-primary border-primary text-primary-foreground",
                  )}
                >
                  {checked ? <CheckIcon className="size-3.5" aria-hidden="true" /> : <Icon className="size-3.5" aria-hidden="true" />}
                </span>
                <span className={cn("truncate", checked && "text-muted-foreground line-through")}>{step.title}</span>
              </Button>
            );
          })}
        </CardContent>
      </Card>
      <TourOverlay />
      <TourContent>
        <TourArrow />
        <TourHeader>
          <TourTitle />
          <TourClose />
        </TourHeader>
        <TourDescription />
        <TourFooter>
          <TourProgress />
          <TourNext className="ms-auto">
            {({ isLast }) => (isLast ? "Done" : "Next task")}
          </TourNext>
        </TourFooter>
      </TourContent>
    </Tour>
  );
}
