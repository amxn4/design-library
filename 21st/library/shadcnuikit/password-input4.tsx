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

export default function PasswordInputDefaultVisible() {
  return (
    <FieldPrimitive name="wifi-password" render={<Field className="w-full max-w-xs" />}>
      <FieldLabelPrimitive render={<FieldLabel />}>Wi-Fi password</FieldLabelPrimitive>
      <PasswordInput defaultVisible defaultValue="maple-orbit-42" autoComplete="off">
        <PasswordInputControl />
        <PasswordInputToggle />
      </PasswordInput>
      <FieldDescriptionPrimitive render={<FieldDescription />}>
        Guests read it from here, so it starts shown.
      </FieldDescriptionPrimitive>
    </FieldPrimitive>
  );
}
