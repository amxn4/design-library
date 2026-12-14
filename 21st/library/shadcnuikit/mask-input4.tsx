"use client";

import * as React from "react";

import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { MaskInput, type MaskPattern } from "@/components/ui/mask-input";

const licensePlate: MaskPattern = {
  pattern: "###-####",
  placeholder: "ABC-1234",
  inputMode: "text",
  transform: (value) => value.replace(/[^a-z0-9]/gi, "").toUpperCase(),
  validate: (value) => /^[A-Z]{3}\d{4}$/.test(value),
};

const productCode: MaskPattern = {
  pattern: "SKU-####-##",
  placeholder: "SKU-0000-00",
  validate: (value) => value.length === 6,
};

const hexColor: MaskPattern = {
  inputMode: "text",
  placeholder: "#000000",
  transform: (value) => value.replace(/[^0-9a-f]/gi, "").toUpperCase().slice(0, 6),
  format: (value) => (value ? `#${value}` : ""),
  validate: (value) => value.length === 6,
};

export default function MaskInputCustomPattern() {
  const [invalid, setInvalid] = React.useState<Record<string, boolean>>({});
  const track = (key: string) => (valid: boolean) =>
    setInvalid((current) => ({ ...current, [key]: !valid }));

  return (
    <FieldGroup className="w-full max-w-xs">
      <Field data-invalid={invalid.plate}>
        <FieldLabel htmlFor="custom-plate">License plate</FieldLabel>
        <MaskInput
          id="custom-plate"
          mask={licensePlate}
          placeholder="Enter license plate"
          validationMode="onBlur"
          onValidate={track("plate")}
        />
        {invalid.plate ? (
          <FieldError>Use three letters followed by four digits.</FieldError>
        ) : (
          <FieldDescription>Letters are converted to uppercase.</FieldDescription>
        )}
      </Field>
      <Field data-invalid={invalid.sku}>
        <FieldLabel htmlFor="custom-sku">Product code</FieldLabel>
        <MaskInput
          id="custom-sku"
          mask={productCode}
          placeholder="Enter product code"
          validationMode="onBlur"
          onValidate={track("sku")}
        />
        {invalid.sku ? (
          <FieldError>Enter all six digits of the code.</FieldError>
        ) : (
          <FieldDescription>Fixed prefix with grouped digits.</FieldDescription>
        )}
      </Field>
      <Field data-invalid={invalid.hex}>
        <FieldLabel htmlFor="custom-hex">Brand color</FieldLabel>
        <MaskInput
          id="custom-hex"
          mask={hexColor}
          placeholder="Enter hex color"
          validationMode="onBlur"
          onValidate={track("hex")}
        />
        {invalid.hex ? (
          <FieldError>Enter a six character hex value.</FieldError>
        ) : (
          <FieldDescription>Custom format function with a prefix.</FieldDescription>
        )}
      </Field>
    </FieldGroup>
  );
}
