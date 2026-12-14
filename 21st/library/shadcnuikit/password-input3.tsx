"use client";

import * as React from "react";
import {
  Field as FieldPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";

import { Field, FieldLabel } from "@/components/ui/field";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
  PasswordStrength,
  getPasswordStrength,
  strengthLabels,
} from "@/components/ui/password-input";

export default function PasswordInputStrength() {
  const [password, setPassword] = React.useState("");
  const score = getPasswordStrength(password);

  return (
    <FieldPrimitive name="new-password" render={<Field className="w-full max-w-xs" />}>
      <FieldLabelPrimitive render={<FieldLabel />}>New password</FieldLabelPrimitive>
      <PasswordInput
        value={password}
        autoComplete="new-password"
        onValueChange={(value) => setPassword(value)}
      >
        <PasswordInputControl placeholder="Try demo-Pass-42!" />
        <PasswordInputToggle />
      </PasswordInput>
      <PasswordStrength score={score} />
      <p className="text-muted-foreground flex items-center justify-between text-xs">
        <span>Strength</span>
        <span className="text-foreground font-medium">
          {password ? strengthLabels[score] : "Not set"}
        </span>
      </p>
    </FieldPrimitive>
  );
}
