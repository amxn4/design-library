"use client";

import * as React from "react";
import {
  Field as FieldPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  PasswordInput,
  PasswordInputControl,
  PasswordInputToggle,
} from "@/components/ui/password-input";

export default function PasswordInputControlled() {
  const [visible, setVisible] = React.useState(false);
  const [reason, setReason] = React.useState<string | null>(null);

  return (
    <FieldPrimitive name="password" render={<Field className="w-full max-w-xs" />}>
      <FieldLabelPrimitive render={<FieldLabel />}>Password</FieldLabelPrimitive>
      <PasswordInput
        visible={visible}
        onVisibleChange={(next, details) => {
          setVisible(next);
          setReason(details.reason);
        }}
      >
        <PasswordInputControl placeholder="Enter your password" />
        <PasswordInputToggle size="xs" className="min-w-11 font-medium">
          {visible ? "Hide" : "Show"}
        </PasswordInputToggle>
      </PasswordInput>
      <FieldDescriptionPrimitive render={<FieldDescription />}>
        {reason
          ? `${visible ? "Shown" : "Hidden"} by ${reason.replace("-", " ")}.`
          : "Visibility is kept in React state."}
      </FieldDescriptionPrimitive>
    </FieldPrimitive>
  );
}
