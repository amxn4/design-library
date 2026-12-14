import { Field as FieldPrimitive, FieldLabel as FieldLabelPrimitive } from "@ui-sdk/react/field";

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroupAddon, InputGroupText } from "@/components/ui/input-group";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
  NumberInputStepper,
} from "@/components/ui/number-input";

export default function NumberInputRtl() {
  return (
    <FieldGroup dir="rtl" className="w-60 gap-5">
      <FieldPrimitive render={<Field />}>
        <FieldLabelPrimitive render={<FieldLabel />}>Nights</FieldLabelPrimitive>
        <NumberInput defaultValue={3} min={1} max={30}>
          <NumberInputGroup>
            <NumberInputDecrement />
            <NumberInputControl className="text-center" />
            <NumberInputIncrement />
          </NumberInputGroup>
        </NumberInput>
      </FieldPrimitive>
      <FieldPrimitive render={<Field />}>
        <FieldLabelPrimitive render={<FieldLabel />}>Room size</FieldLabelPrimitive>
        <NumberInput defaultValue={32} min={10} max={200}>
          <NumberInputGroup>
            <NumberInputControl />
            <InputGroupAddon align="inline-end" className="order-none">
              <InputGroupText>m²</InputGroupText>
            </InputGroupAddon>
            <NumberInputStepper />
          </NumberInputGroup>
        </NumberInput>
      </FieldPrimitive>
    </FieldGroup>
  );
}
