"use client";

import * as React from "react";

import {
  ImageCropper,
  ImageCropperGrid,
  ImageCropperHandles,
  ImageCropperImage,
  ImageCropperSelection,
  ImageCropperViewport,
} from "@/components/ui/image-cropper";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const photo =
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&q=80&auto=format&fit=crop";

const ratios = [
  { label: "Free", value: "free", ratio: undefined },
  { label: "1:1", value: "1:1", ratio: 1 },
  { label: "4:3", value: "4:3", ratio: 4 / 3 },
  { label: "16:9", value: "16:9", ratio: 16 / 9 },
];

export default function ImageCropperAspectRatio() {
  const [value, setValue] = React.useState("16:9");
  const aspectRatio = ratios.find((item) => item.value === value)?.ratio;

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        value={value}
        onValueChange={(next) => next && setValue(next)}
        aria-label="Aspect ratio"
      >
        {ratios.map((item) => (
          <ToggleGroupItem key={item.value} value={item.value} className="px-3">
            {item.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <ImageCropper
        aria-label="Landscape photo"
        src={photo}
        aspectRatio={aspectRatio}
        minWidth={80}
        minHeight={80}
      >
        <ImageCropperViewport>
          <ImageCropperImage alt="Lake surrounded by mountains" />
          <ImageCropperSelection>
            <ImageCropperGrid />
          </ImageCropperSelection>
          <ImageCropperHandles />
        </ImageCropperViewport>
      </ImageCropper>
      <p className="text-muted-foreground text-sm">
        {aspectRatio
          ? "Handles keep the ratio while resizing."
          : "Hold Shift on a handle to keep the current ratio."}
      </p>
    </div>
  );
}
