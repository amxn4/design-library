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

const photo =
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80&auto=format&fit=crop";

export default function ImageCropperBasic() {
  const [crop, setCrop] = React.useState<ImageCrop>();

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <ImageCropper aria-label="Cover photo" src={photo} onCropChange={setCrop}>
        <ImageCropperViewport>
          <ImageCropperImage alt="Mountain range above the clouds" />
          <ImageCropperSelection>
            <ImageCropperGrid />
          </ImageCropperSelection>
          <ImageCropperHandles />
        </ImageCropperViewport>
      </ImageCropper>
      <p className="text-muted-foreground text-sm tabular-nums">
        {crop
          ? `${Math.round(crop.width)} x ${Math.round(crop.height)} px at ${Math.round(crop.x)}, ${Math.round(crop.y)}`
          : "Loading image..."}
      </p>
    </div>
  );
}
