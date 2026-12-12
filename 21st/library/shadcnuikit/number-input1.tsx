import { Field as FieldPrimitive, FieldLabel as FieldLabelPrimitive } from "@ui-sdk/react/field";

import { Field, FieldLabel } from "@/components/ui/field";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "@/components/ui/number-input";

export default function NumberInputBasic() {
  return (
    <FieldPrimitive render={<Field className="w-56" />}>
      <FieldLabelPrimitive render={<FieldLabel />}>Quantity</FieldLabelPrimitive>
      <NumberInput defaultValue={4} min={0}>
        <NumberInputGroup>
          <NumberInputControl />
          <NumberInputDecrement />
          <NumberInputIncrement />
        </NumberInputGroup>
      </NumberInput>
    </FieldPrimitive>
  );
}
