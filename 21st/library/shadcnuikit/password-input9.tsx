"use client";

import * as React from "react";
import {
  Field as FieldPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";
import { CheckIcon, CopyIcon, RefreshCwIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
  createPasswordInputController,
} from "@/components/ui/password-input";

const alphabet = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%&*?";

function generatePassword(length = 16) {
  const values = crypto.getRandomValues(new Uint32Array(length));
  return Array.from(values, (value) => alphabet[value % alphabet.length]).join("");
}

export default function PasswordInputGenerate() {
  const [password] = React.useState(createPasswordInputController);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  return (
    <FieldPrimitive name="new-password" render={<Field className="w-full max-w-sm" />}>
      <FieldLabelPrimitive render={<FieldLabel />}>New password</FieldLabelPrimitive>
      <PasswordInput controller={password} autoComplete="new-password">
        <PasswordInputControl placeholder="Type or generate one" className="font-mono" />
        <PasswordInputToggle />
      </PasswordInput>
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            password.setValue(generatePassword());
            password.setVisible(true);
          }}
        >
          <RefreshCwIcon aria-hidden="true" />
          Generate
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            const value = password.getValue();
            if (!value) return password.focus();
            navigator.clipboard.writeText(value).then(() => setCopied(true));
          }}
        >
          {copied ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            password.clear();
            password.setVisible(false);
            password.focus();
          }}
        >
          <XIcon aria-hidden="true" />
          Clear
        </Button>
      </div>
      <FieldDescriptionPrimitive render={<FieldDescription />}>
        Generated passwords are 16 characters long.
      </FieldDescriptionPrimitive>
    </FieldPrimitive>
  );
}
