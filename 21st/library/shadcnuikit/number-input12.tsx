import {
  Field as FieldPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";

import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "@/components/ui/number-input";

export default function NumberInputStates() {
  return (
    <FieldGroup className="w-56 gap-5">
      <FieldPrimitive render={<Field />}>
        <FieldLabelPrimitive render={<FieldLabel />}>Quantity</FieldLabelPrimitive>
        <NumberInput defaultValue={3} disabled>
          <NumberInputGroup>
            <NumberInputControl />
            <NumberInputDecrement />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
        <FieldDescriptionPrimitive render={<FieldDescription />}>
          Sold out. The quantity is locked.
        </FieldDescriptionPrimitive>
      </FieldPrimitive>
      <FieldPrimitive render={<Field />}>
        <FieldLabelPrimitive render={<FieldLabel />}>Seats included</FieldLabelPrimitive>
        <NumberInput defaultValue={5} readOnly>
          <NumberInputGroup>
            <NumberInputControl />
            <NumberInputDecrement />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
        <FieldDescriptionPrimitive render={<FieldDescription />}>
          Set by your plan. Read-only values still submit.
        </FieldDescriptionPrimitive>
      </FieldPrimitive>
    </FieldGroup>
  );
}
