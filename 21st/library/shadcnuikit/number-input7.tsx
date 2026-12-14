import { Field as FieldPrimitive, FieldLabel as FieldLabelPrimitive } from "@ui-sdk/react/field";

import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { InputGroupAddon, InputGroupText } from "@/components/ui/input-group";
import {
  NumberInput,
  NumberInputControl,
  NumberInputGroup,
  NumberInputStepper,
} from "@/components/ui/number-input";

const fields = [
  { id: "weight", label: "Package weight", unit: "kg", value: 2.4, step: 0.1, min: 0.1, max: 30 },
  { id: "width", label: "Width", unit: "px", value: 320, step: 1, min: 0, max: 1920 },
  { id: "height", label: "Height", unit: "px", value: 240, step: 1, min: 0, max: 1080 },
];

export default function NumberInputUnits() {
  return (
    <FieldGroup className="grid w-72 grid-cols-2 gap-4">
      {fields.map(({ id, label, unit, value, ...options }, index) => (
        <FieldPrimitive key={id} render={<Field className={index === 0 ? "col-span-2" : undefined} />}>
          <FieldLabelPrimitive render={<FieldLabel />}>{label}</FieldLabelPrimitive>
          <NumberInput defaultValue={value} {...options}>
            <NumberInputGroup>
              <NumberInputControl />
              <InputGroupAddon align="inline-end" className="order-none">
                <InputGroupText>{unit}</InputGroupText>
              </InputGroupAddon>
              <NumberInputStepper />
            </NumberInputGroup>
          </NumberInput>
        </FieldPrimitive>
      ))}
    </FieldGroup>
  );
}
