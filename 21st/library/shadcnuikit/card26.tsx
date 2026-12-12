"use client";

import * as React from "react";
import { XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

const steps = [
  {
    id: "profile",
    title: "Complete your profile",
    description: "Add a photo and your role.",
  },
  {
    id: "invite",
    title: "Invite your team",
    description: "Notes are better with a few teammates.",
  },
  {
    id: "connect",
    title: "Connect your calendar",
    description: "Auto-create notes for every meeting.",
  },
  {
    id: "template",
    title: "Pick a template",
    description: "Start from standups, retros or 1:1s.",
  },
  {
    id: "share",
    title: "Share your first note",
    description: "Send a recap to a channel or email.",
  },
];

export default function CardOnboardingChecklist() {
  const [done, setDone] = React.useState<string[]>(["profile", "invite"]);
  const [dismissed, setDismissed] = React.useState(false);
  const percent = Math.round((done.length / steps.length) * 100);

  function toggle(id: string, checked: boolean) {
    setDone((current) =>
      checked ? [...current, id] : current.filter((step) => step !== id),
    );
  }

  if (dismissed) {
    return (
      <Button variant="outline" onClick={() => setDismissed(false)}>
        Show setup checklist
      </Button>
    );
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Set up Fieldnote</CardTitle>
        <CardDescription>
          {done.length === steps.length
            ? "All done, you are ready to go"
            : `${done.length} of ${steps.length} steps complete`}
        </CardDescription>
        <CardAction>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Dismiss checklist"
            onClick={() => setDismissed(true)}
          >
            <XIcon />
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <Progress value={percent} aria-label="Setup progress" />
          <span className="text-muted-foreground text-xs tabular-nums">
            {percent}%
          </span>
        </div>
        <FieldGroup className="gap-4">
          {steps.map((step) => {
            const checked = done.includes(step.id);
            return (
              <Field key={step.id} orientation="horizontal">
                <Checkbox
                  id={`card-step-${step.id}`}
                  checked={checked}
                  onCheckedChange={(value) => toggle(step.id, value === true)}
                  className="rounded-full"
                />
                <FieldContent>
                  <FieldLabel
                    htmlFor={`card-step-${step.id}`}
                    className={cn(
                      checked && "text-muted-foreground line-through",
                    )}
                  >
                    {step.title}
                  </FieldLabel>
                  <FieldDescription>{step.description}</FieldDescription>
                </FieldContent>
              </Field>
            );
          })}
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
