"use client";

import * as React from "react";
import { Field as FieldPrimitive, FieldLabel as FieldLabelPrimitive } from "@ui-sdk/react/field";

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "@/components/ui/number-input";
import { Separator } from "@/components/ui/separator";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function NumberInputFormatting() {
  const [price, setPrice] = React.useState<number | null>(129);
  const [discount, setDiscount] = React.useState<number | null>(0.15);
  const total = (price ?? 0) * (1 - (discount ?? 0));

  return (
    <FieldGroup className="w-64 gap-5">
      <FieldPrimitive render={<Field />}>
        <FieldLabelPrimitive render={<FieldLabel />}>Price</FieldLabelPrimitive>
        <NumberInput
          value={price}
          onValueChange={setPrice}
          min={0}
          step={0.01}
          largeStep={10}
          locale="en-US"
          format={{ style: "currency", currency: "USD" }}
        >
          <NumberInputGroup>
            <NumberInputControl />
            <NumberInputDecrement />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
      </FieldPrimitive>
      <FieldPrimitive render={<Field />}>
        <FieldLabelPrimitive render={<FieldLabel />}>Discount</FieldLabelPrimitive>
        <NumberInput
          value={discount}
          onValueChange={setDiscount}
          min={0}
          max={1}
          step={0.05}
          locale="en-US"
          format={{ style: "percent" }}
        >
          <NumberInputGroup>
            <NumberInputControl />
            <NumberInputDecrement />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
      </FieldPrimitive>
      <Separator />
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">Final price</span>
        <span className="font-medium tabular-nums">{usd.format(total)}</span>
      </div>
    </FieldGroup>
  );
}
