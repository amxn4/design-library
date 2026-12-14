"use client";

import * as React from "react";
import { CreditCardIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroupAddon } from "@/components/ui/input-group";
import {
  MaskInput,
  MaskInputGroup,
  MaskInputGroupInput,
  type MaskPattern,
} from "@/components/ui/mask-input";

const cvc: MaskPattern = {
  pattern: "###",
  placeholder: "123",
  validate: (value) => value.length === 3,
};

export default function MaskInputCardInformation() {
  const [errors, setErrors] = React.useState<Record<string, boolean>>({});
  const track = (key: string) => (valid: boolean) =>
    setErrors((current) => ({ ...current, [key]: !valid }));

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Payment details</CardTitle>
        <CardDescription>Your card is charged when the trial ends.</CardDescription>
      </CardHeader>
      <form
        noValidate
        className="flex flex-col gap-6"
        onSubmit={(event) => event.preventDefault()}
      >
        <CardContent>
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="card-name">Name on card</FieldLabel>
              <Input id="card-name" placeholder="Jordan Avery" autoComplete="cc-name" />
            </Field>
            <Field data-invalid={errors.number}>
              <FieldLabel htmlFor="card-number">Card number</FieldLabel>
              <MaskInputGroup>
                <InputGroupAddon>
                  <CreditCardIcon />
                </InputGroupAddon>
                <MaskInputGroupInput
                  id="card-number"
                  mask="creditCard"
                  placeholder="1234 5678 9012 3456"
                  autoComplete="cc-number"
                  required
                  validationMode="onTouched"
                  onValidate={track("number")}
                />
              </MaskInputGroup>
              {errors.number && <FieldError>Enter a valid card number.</FieldError>}
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field data-invalid={errors.expiry}>
                <FieldLabel htmlFor="card-expiry">Expiry</FieldLabel>
                <MaskInput
                  id="card-expiry"
                  mask="creditCardExpiry"
                  placeholder="MM/YY"
                  autoComplete="cc-exp"
                  required
                  validationMode="onTouched"
                  onValidate={track("expiry")}
                />
                {errors.expiry && <FieldError>Invalid date.</FieldError>}
              </Field>
              <Field data-invalid={errors.cvc}>
                <FieldLabel htmlFor="card-cvc">CVC</FieldLabel>
                <MaskInput
                  id="card-cvc"
                  mask={cvc}
                  placeholder="CVC"
                  autoComplete="cc-csc"
                  required
                  validationMode="onTouched"
                  onValidate={track("cvc")}
                />
                {errors.cvc && <FieldError>Three digits.</FieldError>}
              </Field>
            </div>
          </FieldGroup>
        </CardContent>
        <CardFooter>
          <Button type="submit" className="w-full">
            Start subscription
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
