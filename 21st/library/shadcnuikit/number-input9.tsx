import {
  Field as FieldPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { InputGroupAddon, InputGroupText } from "@/components/ui/input-group";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "@/components/ui/number-input";

export default function NumberInputWheel() {
  return (
    <FieldPrimitive render={<Field className="w-56" />}>
      <FieldLabelPrimitive render={<FieldLabel />}>Font size</FieldLabelPrimitive>
      <NumberInput defaultValue={16} min={8} max={72} wheel>
        <NumberInputGroup>
          <NumberInputControl />
          <InputGroupAddon align="inline-end" className="order-none">
            <InputGroupText>px</InputGroupText>
          </InputGroupAddon>
          <NumberInputDecrement />
          <NumberInputIncrement />
        </NumberInputGroup>
      </NumberInput>
      <FieldDescriptionPrimitive render={<FieldDescription />}>
        Focus the input, then scroll over it.
      </FieldDescriptionPrimitive>
    </FieldPrimitive>
  );
}
