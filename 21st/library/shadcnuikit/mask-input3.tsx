"use client";

import * as React from "react";

import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { MaskInput } from "@/components/ui/mask-input";

const currencies = [
  { currency: "USD", locale: "en-US", label: "US dollar", defaultValue: "1234.56" },
  { currency: "EUR", locale: "de-DE", label: "Euro", defaultValue: "2499.9" },
  { currency: "JPY", locale: "ja-JP", label: "Japanese yen", defaultValue: "150000" },
  { currency: "GBP", locale: "en-GB", label: "British pound", defaultValue: "89.5" },
];

export default function MaskInputCurrency() {
  const [values, setValues] = React.useState<Record<string, string>>(() =>
    Object.fromEntries(currencies.map((item) => [item.currency, item.defaultValue])),
  );

  return (
    <FieldGroup className="grid w-full max-w-xl gap-4 sm:grid-cols-2">
      {currencies.map((item) => (
        <Field key={item.currency} className="gap-2">
          <FieldLabel htmlFor={`currency-${item.currency}`}>
            {item.label} ({item.currency})
          </FieldLabel>
          <MaskInput
            id={`currency-${item.currency}`}
            mask="currency"
            currency={item.currency}
            locale={item.locale}
            defaultValue={item.defaultValue}
            placeholder="Enter amount"
            onValueChange={(_, details) =>
              setValues((current) => ({ ...current, [item.currency]: details.unmasked }))
            }
          />
          <FieldDescription className="font-mono text-xs">
            {item.locale} · {values[item.currency] || "0"}
          </FieldDescription>
        </Field>
      ))}
    </FieldGroup>
  );
}
