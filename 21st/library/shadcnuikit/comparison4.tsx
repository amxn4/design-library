"use client";

import * as React from "react";

import {
  Comparison,
  ComparisonHandle,
  ComparisonItem,
  type ComparisonHandleVariant,
} from "@/components/ui/comparison";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const src =
  "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&q=80";

const variants: { value: ComparisonHandleVariant; label: string }[] = [
  { value: "circle", label: "Circle" },
  { value: "pill", label: "Pill" },
  { value: "line", label: "Line" },
];

export default function ComparisonHandleStyles() {
  const [variant, setVariant] = React.useState<ComparisonHandleVariant>("circle");

  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-4">
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        value={variant}
        onValueChange={(next) => next && setVariant(next as ComparisonHandleVariant)}
        aria-label="Handle style"
      >
        {variants.map((item) => (
          <ToggleGroupItem key={item.value} value={item.value}>
            {item.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <Comparison aria-label="Foggy and clear forest">
        <ComparisonItem position="after">
          <img src={src} alt="Forest hills with fog removed" className="size-full object-cover contrast-125 saturate-125" />
        </ComparisonItem>
        <ComparisonItem position="before">
          <img src={src} alt="Forest hills covered in fog" className="size-full object-cover brightness-110 contrast-75" />
        </ComparisonItem>
        <ComparisonHandle variant={variant} />
      </Comparison>
    </div>
  );
}
