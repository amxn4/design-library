"use client";

import * as React from "react";
import {
  Field as FieldPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldError as FieldErrorPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";
import { CheckIcon } from "lucide-react";

import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@/components/ui/password-input";

export default function PasswordInputConfirm() {
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const mismatch = confirm.length > 0 && confirm !== password;
  const matches = confirm.length > 0 && confirm === password;

  return (
    <FieldGroup className="w-full max-w-xs">
      <FieldPrimitive name="new-password" render={<Field />}>
        <FieldLabelPrimitive render={<FieldLabel />}>New password</FieldLabelPrimitive>
        <PasswordInput
          value={password}
          autoComplete="new-password"
          onValueChange={(value) => setPassword(value)}
        >
          <PasswordInputControl placeholder="Choose a password" />
          <PasswordInputToggle />
        </PasswordInput>
      </FieldPrimitive>
      <FieldPrimitive
        name="confirm-password"
        invalid={mismatch ? true : undefined}
        render={<Field />}
      >
        <FieldLabelPrimitive render={<FieldLabel />}>Confirm password</FieldLabelPrimitive>
        <PasswordInput
          value={confirm}
          autoComplete="new-password"
          onValueChange={(value) => setConfirm(value)}
        >
          <PasswordInputControl placeholder="Repeat the password" />
          <PasswordInputToggle />
        </PasswordInput>
        {mismatch && (
          <FieldErrorPrimitive match render={<FieldError />}>
            Passwords do not match.
          </FieldErrorPrimitive>
        )}
        {matches && (
          <FieldDescriptionPrimitive
            render={<FieldDescription className="text-success flex items-center gap-1.5" />}
          >
            <CheckIcon aria-hidden="true" className="size-4" />
            Passwords match.
          </FieldDescriptionPrimitive>
        )}
      </FieldPrimitive>
    </FieldGroup>
  );
}
