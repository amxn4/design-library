"use client";

import * as React from "react";
import {
  Field as FieldPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";
import { CheckIcon, XIcon } from "lucide-react";

import { Field, FieldLabel } from "@/components/ui/field";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@/components/ui/password-input";
import { cn } from "@/lib/utils";

const rules = [
  { label: "At least 8 characters", test: (value: string) => value.length >= 8 },
  { label: "One number", test: (value: string) => /\d/.test(value) },
  {
    label: "An uppercase and a lowercase letter",
    test: (value: string) => /[a-z]/.test(value) && /[A-Z]/.test(value),
  },
  { label: "One symbol", test: (value: string) => /[^A-Za-z0-9]/.test(value) },
];

export default function PasswordInputRequirements() {
  const [password, setPassword] = React.useState("");

  return (
    <FieldPrimitive name="new-password" render={<Field className="w-full max-w-xs" />}>
      <FieldLabelPrimitive render={<FieldLabel />}>Create a password</FieldLabelPrimitive>
      <PasswordInput
        value={password}
        autoComplete="new-password"
        onValueChange={(value) => setPassword(value)}
      >
        <PasswordInputControl placeholder="Choose a password" />
        <PasswordInputToggle />
      </PasswordInput>
      <ul aria-label="Password requirements" className="flex flex-col gap-1.5">
        {rules.map((rule) => {
          const done = rule.test(password);
          const Icon = done ? CheckIcon : XIcon;
          return (
            <li
              key={rule.label}
              className={cn(
                "text-muted-foreground flex items-center gap-2 text-sm transition-colors",
                done && "text-foreground",
              )}
            >
              <Icon
                aria-hidden="true"
                className={cn("size-3.5 shrink-0", done ? "text-success" : "text-muted-foreground/70")}
              />
              <span className="sr-only">{done ? "Done:" : "To do:"}</span>
              {rule.label}
            </li>
          );
        })}
      </ul>
    </FieldPrimitive>
  );
}
