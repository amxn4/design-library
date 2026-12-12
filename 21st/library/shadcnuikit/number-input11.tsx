"use client";

import * as React from "react";
import { Field as FieldPrimitive, FieldLabel as FieldLabelPrimitive } from "@ui-sdk/react/field";
import { Volume1Icon, Volume2Icon, VolumeXIcon } from "lucide-react";

import { Field, FieldLabel } from "@/components/ui/field";
import {
  NumberInput,
  NumberInputControl,
  NumberInputDecrement,
  NumberInputGroup,
  NumberInputIncrement,
} from "@/components/ui/number-input";
import { Progress } from "@/components/ui/progress";

export default function NumberInputLongPress() {
  const [volume, setVolume] = React.useState<number | null>(35);
  const level = volume ?? 0;
  const Icon = level === 0 ? VolumeXIcon : level < 50 ? Volume1Icon : Volume2Icon;

  return (
    <FieldPrimitive render={<Field className="w-60" />}>
      <FieldLabelPrimitive render={<FieldLabel />}>Volume</FieldLabelPrimitive>
      <NumberInput value={volume} onValueChange={setVolume} min={0} max={100}>
        <NumberInputGroup>
          <NumberInputDecrement />
          <NumberInputControl className="text-center" />
          <NumberInputIncrement />
        </NumberInputGroup>
      </NumberInput>
      <div className="flex items-center gap-3">
        <Icon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        <Progress value={level} aria-label="Volume level" />
      </div>
      <p className="text-sm text-muted-foreground">Press and hold a button to keep stepping.</p>
    </FieldPrimitive>
  );
}
