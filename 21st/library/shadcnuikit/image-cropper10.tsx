"use client";

import * as React from "react";

import {
  ImageCropper,
  ImageCropperFlip,
  ImageCropperGrid,
  ImageCropperHandles,
  ImageCropperImage,
  ImageCropperRotate,
  ImageCropperSelection,
  ImageCropperViewport,
  createImageCropperController,
} from "@/components/ui/image-cropper";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";

const photo =
  "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80&auto=format&fit=crop";

export default function ImageCropperDisabled() {
  const [controller] = React.useState(() => createImageCropperController());
  const [locked, setLocked] = React.useState(true);

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label htmlFor="crop-locked">Lock crop</Label>
        <Switch id="crop-locked" checked={locked} onCheckedChange={setLocked} />
      </div>
      <ImageCropper
        aria-label="Approved banner"
        src={photo}
        aspectRatio={2}
        defaultCrop={{ x: 120, y: 180, width: 900, height: 450 }}
        maxZoom={3}
        disabled={locked}
        controller={controller}
      >
        {({ zoom }) => (
          <>
            <ImageCropperViewport>
              <ImageCropperImage alt="Mountain peak at dawn" />
              <ImageCropperSelection>
                <ImageCropperGrid />
              </ImageCropperSelection>
              <ImageCropperHandles />
            </ImageCropperViewport>
            <div className="flex items-center gap-3">
              <Slider
                aria-label="Zoom"
                min={1}
                max={3}
                step={0.01}
                value={[zoom]}
                disabled={locked}
                onValueChange={([next]) => controller.setZoom(next)}
              />
              <ImageCropperRotate />
              <ImageCropperFlip />
            </div>
          </>
        )}
      </ImageCropper>
      <p className="text-muted-foreground text-sm">
        {locked
          ? "This crop was approved and is read-only."
          : "Editing is unlocked."}
      </p>
    </div>
  );
}
