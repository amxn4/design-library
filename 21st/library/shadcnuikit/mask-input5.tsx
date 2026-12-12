"use client";

import * as React from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { MaskInput, type MaskValidationMode } from "@/components/ui/mask-input";

const modes: { mode: MaskValidationMode; description: string }[] = [
  { mode: "onChange", description: "Validates on every keystroke." },
  { mode: "onBlur", description: "Validates when the field loses focus." },
  { mode: "onTouched", description: "Validates on first blur, then on every change." },
  { mode: "onSubmit", description: "Validates when the form is submitted, then on change." },
  { mode: "all", description: "Validates on both change and blur." },
];

export default function MaskInputValidationModes() {
  const [results, setResults] = React.useState<Record<string, boolean | undefined>>({});

  return (
    <form
      className="w-full max-w-sm"
      noValidate
      onSubmit={(event) => event.preventDefault()}
    >
      <FieldGroup>
        {modes.map(({ mode, description }) => {
          const valid = results[mode];
          return (
            <Field key={mode} data-invalid={valid === false}>
              <div className="flex items-center justify-between gap-2">
                <FieldLabel htmlFor={`mode-${mode}`}>Date of birth</FieldLabel>
                <Badge variant="secondary" className="font-mono">
                  {mode}
                </Badge>
              </div>
              <MaskInput
                id={`mode-${mode}`}
                mask="date"
                placeholder="Enter a date"
                validationMode={mode}
                onValidate={(next) => setResults((current) => ({ ...current, [mode]: next }))}
              />
              {valid === false ? (
                <FieldError>Enter a real date as MM/DD/YYYY.</FieldError>
              ) : (
                <FieldDescription>{description}</FieldDescription>
              )}
            </Field>
          );
        })}
        <Button type="submit" variant="outline">
          Submit
        </Button>
      </FieldGroup>
    </form>
  );
}
