"use client";

import * as React from "react";

import {
  ImageCropper,
  ImageCropperGrid,
  ImageCropperHandles,
  ImageCropperImage,
  ImageCropperSelection,
  ImageCropperViewport,
  type ImageCrop,
} from "@/components/ui/image-cropper";
import { Kbd, KbdGroup } from "@/components/ui/kbd";

const photo =
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80&auto=format&fit=crop";

const shortcuts = [
  { keys: ["←", "→", "↑", "↓"], label: "Move selection or edge" },
  { keys: ["Shift", "Arrow"], label: "Move 10x further" },
  { keys: ["+", "-"], label: "Zoom in or out" },
  { keys: ["R"], label: "Rotate, Shift to reverse" },
  { keys: ["Esc"], label: "Cancel a drag" },
];

export default function ImageCropperKeyboard() {
  const [crop, setCrop] = React.useState<ImageCrop>();

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ImageCropper
        aria-label="Beach photo"
        src={photo}
        aspectRatio={1}
        onCropChange={setCrop}
      >
        <ImageCropperViewport>
          <ImageCropperImage alt="Turquoise sea meeting a sandy beach" />
          <ImageCropperSelection>
            <ImageCropperGrid />
          </ImageCropperSelection>
          <ImageCropperHandles positions={["nw", "ne", "se", "sw"]} />
        </ImageCropperViewport>
      </ImageCropper>
      <div className="flex flex-col gap-3 rounded-lg border p-3">
        <p className="text-muted-foreground text-sm">
          Press <Kbd>Tab</Kbd> to focus the selection, then use the keys below.
        </p>
        <ul className="flex flex-col gap-2">
          {shortcuts.map((shortcut) => (
            <li
              key={shortcut.label}
              className="flex items-center justify-between gap-3 text-sm"
            >
              <span>{shortcut.label}</span>
              <KbdGroup>
                {shortcut.keys.map((key) => (
                  <Kbd key={key}>{key}</Kbd>
                ))}
              </KbdGroup>
            </li>
          ))}
        </ul>
        <div className="bg-muted/50 text-muted-foreground rounded-md px-3 py-2 font-mono text-xs tabular-nums">
          {crop
            ? `x ${Math.round(crop.x)}  y ${Math.round(crop.y)}  ${Math.round(crop.width)}x${Math.round(crop.height)}  ${crop.rotation}°`
            : "Loading..."}
        </div>
      </div>
    </div>
  );
}
