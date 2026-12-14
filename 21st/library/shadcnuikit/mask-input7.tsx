"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { MaskInput, unmask } from "@/components/ui/mask-input";

const formSchema = z.object({
  phone: z
    .string()
    .refine((value) => unmask(value, "phone").length === 10, "Enter a 10 digit phone number."),
  ssn: z
    .string()
    .refine((value) => unmask(value, "ssn").length === 9, "Enter a 9 digit SSN."),
  birthday: z
    .string()
    .refine((value) => unmask(value, "date").length === 8, "Enter a date as MM/DD/YYYY."),
  income: z
    .string()
    .refine((value) => Number(unmask(value, "currency")) > 0, "Enter your annual income."),
});

type FormValues = z.infer<typeof formSchema>;

const fields = [
  { name: "phone", label: "Phone number", mask: "phone", placeholder: "(555) 123-4567" },
  { name: "ssn", label: "Social Security number", mask: "ssn", placeholder: "123-45-6789" },
  { name: "birthday", label: "Date of birth", mask: "date", placeholder: "MM/DD/YYYY" },
  { name: "income", label: "Annual income", mask: "currency", placeholder: "$0.00" },
] as const;

export default function MaskInputForm() {
  const [submitted, setSubmitted] = React.useState<FormValues | null>(null);
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { phone: "", ssn: "", birthday: "", income: "" },
  });

  return (
    <form
      noValidate
      className="flex w-full max-w-sm flex-col gap-6"
      onSubmit={form.handleSubmit(setSubmitted)}
    >
      <FieldGroup>
        {fields.map((item) => (
          <Controller
            key={item.name}
            control={form.control}
            name={item.name}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={`form-${item.name}`}>{item.label}</FieldLabel>
                <MaskInput
                  id={`form-${item.name}`}
                  name={field.name}
                  mask={item.mask}
                  placeholder={item.placeholder}
                  value={field.value}
                  onValueChange={(value) => field.onChange(value)}
                  onBlur={field.onBlur}
                  ref={field.ref}
                  invalid={fieldState.invalid}
                />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        ))}
      </FieldGroup>
      <div className="flex gap-2">
        <Button type="submit">Submit</Button>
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
        <pre className="bg-muted text-muted-foreground overflow-x-auto rounded-lg p-3 font-mono text-xs">
          {JSON.stringify(submitted, null, 2)}
        </pre>
      )}
    </form>
  );
}
