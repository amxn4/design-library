"use client";

import * as React from "react";
import { ImageUpIcon, XIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  ImageCropper,
  ImageCropperGrid,
  ImageCropperHandles,
  ImageCropperImage,
  ImageCropperSelection,
  ImageCropperViewport,
} from "@/components/ui/image-cropper";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const sample =
  "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&q=80&auto=format&fit=crop";

export default function ImageCropperUpload() {
  const inputId = React.useId();
  const [image, setImage] = React.useState<{ src: string; name: string }>();
  const [dragging, setDragging] = React.useState(false);

  React.useEffect(
    () => () => {
      if (image?.src.startsWith("blob:")) URL.revokeObjectURL(image.src);
    },
    [image],
  );

  function pick(file?: File) {
    if (!file || !file.type.startsWith("image/")) return;
    setImage({ src: URL.createObjectURL(file), name: file.name });
  }

  if (!image) {
    return (
      <div className="flex w-full max-w-md flex-col gap-3">
        <label
          htmlFor={inputId}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            pick(event.dataTransfer.files[0]);
          }}
          className={cn(
            "hover:bg-muted/50 has-focus-visible:border-ring has-focus-visible:ring-ring/50 flex aspect-4/3 cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-6 text-center transition-colors has-focus-visible:ring-[3px]",
            dragging && "border-primary bg-muted/50",
          )}
        >
          <div className="bg-muted flex size-10 items-center justify-center rounded-full">
            <ImageUpIcon className="text-muted-foreground size-5" />
          </div>
          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium">
              Drop an image here or click to browse
            </span>
            <span className="text-muted-foreground text-xs">
              PNG, JPG or WebP
            </span>
          </div>
          <Input
            id={inputId}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(event) => pick(event.target.files?.[0])}
          />
        </label>
        <Button
          variant="link"
          size="sm"
          className="self-center"
          onClick={() => setImage({ src: sample, name: "sample-forest.jpg" })}
        >
          Use a sample image
        </Button>
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ImageCropper aria-label="Uploaded image" src={image.src}>
        <ImageCropperViewport>
          <ImageCropperImage alt={image.name} />
          <ImageCropperSelection>
            <ImageCropperGrid />
          </ImageCropperSelection>
          <ImageCropperHandles />
        </ImageCropperViewport>
      </ImageCropper>
      <div className="flex items-center justify-between gap-2">
        <span className="text-muted-foreground truncate text-sm">
          {image.name}
        </span>
        <Button variant="outline" size="sm" onClick={() => setImage(undefined)}>
          <XIcon />
          Remove
        </Button>
      </div>
    </div>
  );
}
