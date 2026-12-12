"use client";

import { useState } from "react";
import { AtSignIcon, CheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperNext,
  StepperPanel,
  StepperPrevious,
  StepperSeparator,
  StepperTitle,
  StepperTrigger,
} from "@/components/ui/stepper";

const steps = [
  { step: 1, title: "Profile" },
  { step: 2, title: "Handle" },
  { step: 3, title: "Review" },
];

export default function StepperDemo() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState(false);

  const validate = (current: number) => {
    if (current === 1 && name.trim().length < 2) return "Enter your full name.";
    if (current === 2 && !/^[a-z0-9_]{3,}$/.test(handle))
      return "Use at least 3 lowercase letters, numbers or underscores.";
    return null;
  };

  return (
    <Stepper
      linear
      value={step}
      onValueChange={(next, details) => {
        if (next > step) {
          const message = validate(step);
          setError(message);
          if (message) return details.cancel();
        }
        setError(null);
        setStep(next);
      }}
      indicators={{ completed: <CheckIcon className="size-3.5" /> }}
      className="flex w-full max-w-md flex-col gap-8"
    >
      <StepperNav aria-label="Create your profile">
        {steps.map((item) => (
          <StepperItem key={item.step} step={item.step} invalid={!!error && item.step === step}>
            <StepperTrigger className="gap-2 rounded-md">
              <StepperIndicator>{item.step}</StepperIndicator>
              <StepperTitle className="group-data-[state=inactive]/step:text-muted-foreground">
                {item.title}
              </StepperTitle>
            </StepperTrigger>
            {item.step < steps.length && (
              <StepperSeparator className="mx-3 group-data-[state=completed]/step:bg-primary" />
            )}
          </StepperItem>
        ))}
      </StepperNav>

      <StepperPanel>
        <StepperContent value={1}>
          <FieldGroup>
            <Field data-invalid={!!error || undefined}>
              <FieldLabel htmlFor="stepper-15-name">Full name</FieldLabel>
              <Input
                id="stepper-15-name"
                value={name}
                placeholder="Jordan Lee"
                aria-invalid={!!error || undefined}
                onChange={(event) => setName(event.target.value)}
              />
              {error ? <FieldError>{error}</FieldError> : (
                <FieldDescription>Shown on your public profile.</FieldDescription>
              )}
            </Field>
          </FieldGroup>
        </StepperContent>
        <StepperContent value={2}>
          <FieldGroup>
            <Field data-invalid={!!error || undefined}>
              <FieldLabel htmlFor="stepper-15-handle">Username</FieldLabel>
              <InputGroup>
                <InputGroupAddon>
                  <AtSignIcon />
                </InputGroupAddon>
                <InputGroupInput
                  id="stepper-15-handle"
                  value={handle}
                  placeholder="jordan_lee"
                  aria-invalid={!!error || undefined}
                  onChange={(event) => setHandle(event.target.value.toLowerCase())}
                />
              </InputGroup>
              {error ? <FieldError>{error}</FieldError> : (
                <FieldDescription>You can change it later in settings.</FieldDescription>
              )}
            </Field>
          </FieldGroup>
        </StepperContent>
        <StepperContent value={3} className="rounded-lg border p-4 text-sm">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
            <dt className="text-muted-foreground">Name</dt>
            <dd className="font-medium">{name}</dd>
            <dt className="text-muted-foreground">Username</dt>
            <dd className="font-medium">@{handle}</dd>
          </dl>
        </StepperContent>
      </StepperPanel>

      <div className="flex items-center justify-between gap-2">
        <StepperPrevious />
        {step === steps.length ? (
          <Button disabled={created} onClick={() => setCreated(true)}>
            {created ? "Profile created" : "Create profile"}
          </Button>
        ) : (
          <StepperNext>Continue</StepperNext>
        )}
      </div>
    </Stepper>
  );
}
