import { Field as FieldPrimitive, FieldLabel as FieldLabelPrimitive } from "@ui-sdk/react/field";

import { Field, FieldLabel } from "@/components/ui/field";
import {
  NumberInput,
  NumberInputControl,
  NumberInputGroup,
  NumberInputStepper,
} from "@/components/ui/number-input";

export default function NumberInputStacked() {
  return (
    <FieldPrimitive render={<Field className="w-56" />}>
      <FieldLabelPrimitive render={<FieldLabel />}>Line height</FieldLabelPrimitive>
      <NumberInput defaultValue={1.5} min={1} max={3} step={0.1}>
        <NumberInputGroup>
          <NumberInputControl />
          <NumberInputStepper />
        </NumberInputGroup>
      </NumberInput>
    </FieldPrimitive>
  );
}
