"use client";

import * as React from "react";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { MaskInput } from "@/components/ui/mask-input";

export default function MaskInputDemo() {
  const [value, setValue] = React.useState("");
  const [unmasked, setUnmasked] = React.useState("");

  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="phone">Phone number</FieldLabel>
      <MaskInput
        id="phone"
        mask="phone"
        placeholder="Enter phone number"
        value={value}
        onValueChange={(next, details) => {
          setValue(next);
          setUnmasked(details.unmasked);
        }}
      />
      <FieldDescription className="tabular-nums">
        Masked: {value || "None"} · Raw: {unmasked || "None"}
      </FieldDescription>
    </Field>
  );
}
