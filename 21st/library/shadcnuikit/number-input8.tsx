import {
  Field as FieldPrimitive,
  FieldDescription as FieldDescriptionPrimitive,
  FieldLabel as FieldLabelPrimitive,
} from "@ui-sdk/react/field";

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { InputGroupAddon } from "@/components/ui/input-group";
import {
  NumberInput,
  NumberInputControl,
  NumberInputGroup,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor,
} from "@/components/ui/number-input";

const frame = [
  { id: "x", label: "X position", handle: "X", value: 120 },
  { id: "y", label: "Y position", handle: "Y", value: 48 },
  { id: "w", label: "Width", handle: "W", value: 320, min: 0 },
  { id: "h", label: "Height", handle: "H", value: 240, min: 0 },
];

export default function NumberInputScrubber() {
  return (
    <div className="flex w-64 flex-col gap-5">
      <FieldPrimitive render={<Field />}>
        <NumberInput defaultValue={0.8} min={0} max={1} step={0.01} format={{ style: "percent" }}>
          <NumberInputScrubArea pixelsPerStep={2}>
            <FieldLabelPrimitive render={<FieldLabel />}>Opacity</FieldLabelPrimitive>
            <NumberInputScrubAreaCursor />
          </NumberInputScrubArea>
          <NumberInputGroup>
            <NumberInputControl />
          </NumberInputGroup>
        </NumberInput>
        <FieldDescriptionPrimitive render={<FieldDescription />}>
          Drag the label, or a letter below, sideways to scrub.
        </FieldDescriptionPrimitive>
      </FieldPrimitive>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">Frame</p>
        <div className="grid grid-cols-2 gap-2">
          {frame.map(({ id, label, handle, value, ...options }) => (
            <NumberInput key={id} defaultValue={value} {...options}>
              <NumberInputGroup>
                <InputGroupAddon className="p-0">
                  <NumberInputScrubArea pixelsPerStep={1} className="h-8 justify-center ps-2.5 pe-1 text-xs">
                    <span aria-hidden="true">{handle}</span>
                    <NumberInputScrubAreaCursor />
                  </NumberInputScrubArea>
                </InputGroupAddon>
                <NumberInputControl aria-label={label} />
              </NumberInputGroup>
            </NumberInput>
          ))}
        </div>
      </div>
    </div>
  );
}
