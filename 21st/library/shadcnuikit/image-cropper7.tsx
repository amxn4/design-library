"use client";

import * as React from "react";

import {
  ImageCropper,
  ImageCropperGrid,
  ImageCropperHandles,
  ImageCropperImage,
  ImageCropperSelection,
  ImageCropperViewport,
  cropImage,
  type ImageCrop,
} from "@/components/ui/image-cropper";
import { Skeleton } from "@/components/ui/skeleton";

const photo =
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&q=80&auto=format&fit=crop";

export default function ImageCropperLivePreview() {
  const [crop, setCrop] = React.useState<ImageCrop>();
  const [preview, setPreview] = React.useState<string>();

  React.useEffect(() => {
    if (!crop) return;
    let cancelled = false;
    const frame = requestAnimationFrame(async () => {
      const file = await cropImage(photo, crop, {
        width: 480,
        type: "image/jpeg",
        quality: 0.85,
      });
      if (cancelled) return;
      setPreview(URL.createObjectURL(file));
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
    };
  }, [crop]);

  React.useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ImageCropper
        aria-label="Article cover"
        src={photo}
        aspectRatio={3 / 2}
        minWidth={120}
        onCropChange={setCrop}
      >
        <ImageCropperViewport>
          <ImageCropperImage alt="Sunlight through a forest" />
          <ImageCropperSelection>
            <ImageCropperGrid />
          </ImageCropperSelection>
          <ImageCropperHandles positions={["nw", "ne", "se", "sw"]} />
        </ImageCropperViewport>
      </ImageCropper>
      <div className="flex items-center gap-3 rounded-lg border p-2">
        {preview ? (
          <img
            src={preview}
            alt="Cropped cover preview"
            className="aspect-3/2 w-32 shrink-0 rounded-md object-cover"
          />
        ) : (
          <Skeleton className="aspect-3/2 w-32 shrink-0 rounded-md" />
        )}
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-muted-foreground text-xs">Guides</span>
          <span className="text-sm leading-snug font-medium">
            A quiet walk through the old forest
          </span>
          <span className="text-muted-foreground text-xs tabular-nums">
            {crop
              ? `${Math.round(crop.width)} x ${Math.round(crop.height)} px`
              : "Loading..."}
          </span>
        </div>
      </div>
    </div>
  );
}
