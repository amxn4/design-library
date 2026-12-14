import {
  Field as FieldPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";

import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  NumberInput,
  NumberInputControl,
  NumberInputGroup,
  NumberInputStepper,
} from "@/components/ui/number-input";

const fields = [
  { id: "rate", label: "Interest rate", value: 3.25, step: 0.05, digits: 2, hint: "Two fraction digits." },
  { id: "thickness", label: "Thickness (mm)", value: 0.125, step: 0.005, digits: 3, hint: "Three fraction digits." },
];

export default function NumberInputPrecision() {
  return (
    <FieldGroup className="w-60 gap-5">
      {fields.map((field) => (
        <FieldPrimitive key={field.id} render={<Field />}>
          <FieldLabelPrimitive render={<FieldLabel />}>{field.label}</FieldLabelPrimitive>
          <NumberInput
            defaultValue={field.value}
            min={0}
            step={field.step}
            format={{ minimumFractionDigits: field.digits, maximumFractionDigits: field.digits }}
          >
            <NumberInputGroup>
              <NumberInputControl />
              <NumberInputStepper />
            </NumberInputGroup>
          </NumberInput>
          <FieldDescriptionPrimitive render={<FieldDescription />}>
            {field.hint}
          </FieldDescriptionPrimitive>
        </FieldPrimitive>
      ))}
    </FieldGroup>
  );
}
