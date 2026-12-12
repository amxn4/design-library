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

export default function NumberInputSideButtons() {
  return (
    <FieldPrimitive render={<Field className="w-44" />}>
      <FieldLabelPrimitive render={<FieldLabel />}>Tickets</FieldLabelPrimitive>
      <NumberInput defaultValue={2} min={1} max={10}>
        <NumberInputGroup>
          <NumberInputDecrement />
          <NumberInputControl className="text-center" />
          <NumberInputIncrement />
        </NumberInputGroup>
      </NumberInput>
      <FieldDescriptionPrimitive render={<FieldDescription />}>
        Up to 10 per order.
      </FieldDescriptionPrimitive>
    </FieldPrimitive>
  );
}
