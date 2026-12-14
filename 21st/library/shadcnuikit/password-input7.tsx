"use client";

import * as React from "react";
import {
  Field as FieldPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";
import { CheckIcon, CopyIcon } from "lucide-react";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { InputGroupAddon, InputGroupButton } from "@/components/ui/input-group";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@/components/ui/password-input";

const recoveryKey = "7HQ2-VX9P-LM4C-8RTD";

export default function PasswordInputReadOnly() {
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  return (
    <FieldPrimitive name="recovery-key" render={<Field className="w-full max-w-xs" />}>
      <FieldLabelPrimitive render={<FieldLabel />}>Recovery key</FieldLabelPrimitive>
      <PasswordInput readOnly defaultValue={recoveryKey} autoComplete="off">
        <PasswordInputControl className="font-mono" />
        <PasswordInputToggle aria-label="Show recovery key" />
        <InputGroupAddon align="inline-end" className="ps-0">
          <InputGroupButton
            size="icon-xs"
            aria-label={copied ? "Copied" : "Copy recovery key"}
            onClick={() => {
              navigator.clipboard.writeText(recoveryKey).then(() => setCopied(true));
            }}
          >
            {copied ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
          </InputGroupButton>
        </InputGroupAddon>
      </PasswordInput>
      <FieldDescriptionPrimitive render={<FieldDescription />}>
        Keep it somewhere safe. You can show it, but not change it.
      </FieldDescriptionPrimitive>
    </FieldPrimitive>
  );
}
