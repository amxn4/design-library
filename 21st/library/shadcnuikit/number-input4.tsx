import {
  Field as FieldPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "@/components/ui/number-input";

export default function NumberInputMinMaxStep() {
  return (
    <FieldPrimitive render={<Field className="w-64" />}>
      <FieldLabelPrimitive render={<FieldLabel />}>Session length (hours)</FieldLabelPrimitive>
      <NumberInput defaultValue={1.5} min={0.5} max={8} step={0.5} largeStep={2}>
        <NumberInputGroup>
          <NumberInputDecrement />
          <NumberInputControl className="text-center" />
          <NumberInputIncrement />
        </NumberInputGroup>
      </NumberInput>
      <FieldDescriptionPrimitive render={<FieldDescription />}>
        Between 0.5 and 8 in half hours. Hold Shift to move by 2.
      </FieldDescriptionPrimitive>
    </FieldPrimitive>
  );
}
