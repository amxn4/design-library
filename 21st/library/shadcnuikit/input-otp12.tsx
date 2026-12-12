"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { OTPInput, OTPInputGroup, OTPInputSlot } from "@/components/ui/otp-input";

const formSchema = z.object({
  code: z.string().length(6, "Your code must be 6 digits."),
});

type FormValues = z.infer<typeof formSchema>;

export default function OTPInputForm() {
  const [submitted, setSubmitted] = React.useState<FormValues | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { code: "" },
  });

  return (
    <form
      noValidate
      className="flex w-fit flex-col gap-6"
      onSubmit={form.handleSubmit(setSubmitted)}
    >
      <Controller
        control={form.control}
        name="code"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="form-otp-code">One-time code</FieldLabel>
            <OTPInput
              id="form-otp-code"
              name={field.name}
              maxLength={6}
              value={field.value}
              onValueChange={(value) => field.onChange(value)}
              onBlur={field.onBlur}
              invalid={fieldState.invalid}
            >
              <OTPInputGroup>
                {[0, 1, 2, 3, 4, 5].map((index) => (
                  <OTPInputSlot key={index} index={index} />
                ))}
              </OTPInputGroup>
            </OTPInput>
            {fieldState.error ? (
              <FieldError errors={[fieldState.error]} />
            ) : (
              <FieldDescription>Validated with zod on submit.</FieldDescription>
            )}
          </Field>
        )}
      />
      <div className="flex gap-2">
        <Button type="submit">Verify</Button>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            form.reset();
            setSubmitted(null);
          }}
        >
          Reset
        </Button>
      </div>
      {submitted && (
        <pre className="rounded-lg bg-muted p-3 font-mono text-xs text-muted-foreground">
          {JSON.stringify(submitted, null, 2)}
        </pre>
      )}
    </form>
  );
}
