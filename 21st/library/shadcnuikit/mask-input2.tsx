"use client";

import * as React from "react";

import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { MaskInput, type MaskPatternKey } from "@/components/ui/mask-input";

const patterns: { mask: MaskPatternKey; label: string; example: string }[] = [
  { mask: "phone", label: "Phone", example: "(555) 123-4567" },
  { mask: "ssn", label: "SSN", example: "123-45-6789" },
  { mask: "date", label: "Date", example: "12/25/2026" },
  { mask: "time", label: "Time", example: "14:30" },
  { mask: "creditCard", label: "Credit card", example: "4242 4242 4242 4242" },
  { mask: "creditCardExpiry", label: "Card expiry", example: "08/29" },
  { mask: "zipCode", label: "ZIP code", example: "94103" },
  { mask: "zipCodeExtended", label: "ZIP+4", example: "94103-1234" },
  { mask: "currency", label: "Currency", example: "$1,234.56" },
  { mask: "percentage", label: "Percentage", example: "12.5%" },
  { mask: "licensePlate", label: "License plate", example: "ABC-123" },
  { mask: "ipv4", label: "IPv4 address", example: "192.168.1.1" },
  { mask: "macAddress", label: "MAC address", example: "00:1B:44:11:3A:B7" },
  { mask: "isbn", label: "ISBN", example: "978-0-306-40615-7" },
  { mask: "ein", label: "EIN", example: "12-3456789" },
];

export default function MaskInputPatterns() {
  return (
    <FieldGroup className="grid w-full max-w-3xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {patterns.map((pattern) => (
        <Field key={pattern.mask} className="gap-2">
          <FieldLabel htmlFor={`pattern-${pattern.mask}`}>{pattern.label}</FieldLabel>
          <MaskInput id={`pattern-${pattern.mask}`} mask={pattern.mask} placeholder={pattern.example} />
          <FieldDescription className="font-mono text-xs">{pattern.mask}</FieldDescription>
        </Field>
      ))}
    </FieldGroup>
  );
}
