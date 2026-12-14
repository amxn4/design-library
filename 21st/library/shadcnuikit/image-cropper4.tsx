"use client";

import * as React from "react";
import { RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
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

const photo =
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&q=80&auto=format&fit=crop";

const maxZoom = 3;

export default function ImageCropperTransform() {
  const [controller] = React.useState(() => createImageCropperController());
  const [version, setVersion] = React.useState(0);

  return (
    <ImageCropper
      key={version}
      aria-label="Night sky photo"
      src={photo}
      aspectRatio={4 / 3}
      maxZoom={maxZoom}
      controller={controller}
      className="max-w-md"
    >
      {({ zoom, crop }) => (
        <>
          <ImageCropperViewport className="data-[mode=box]:aspect-4/3">
            <ImageCropperImage alt="Snowy mountains under a starry sky" />
            <ImageCropperSelection>
              <ImageCropperGrid />
            </ImageCropperSelection>
            <ImageCropperHandles positions={["nw", "ne", "se", "sw"]} />
          </ImageCropperViewport>
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <Label id="transform-zoom">Zoom</Label>
              <span className="text-muted-foreground text-sm tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
            </div>
            <Slider
              aria-labelledby="transform-zoom"
              min={1}
              max={maxZoom}
              step={0.01}
              value={[zoom]}
              onValueChange={([next]) => controller.setZoom(next)}
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <ButtonGroup>
              <ImageCropperRotate />
              <ImageCropperFlip />
              <ImageCropperFlip direction="vertical" />
            </ButtonGroup>
            <span className="text-muted-foreground text-sm tabular-nums">
              {crop?.rotation ?? 0}°{crop?.flipX ? ", flipped" : ""}
              {crop?.flipY ? ", upside down" : ""}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setVersion((v) => v + 1)}
            >
              <RotateCcwIcon />
              Reset
            </Button>
          </div>
        </>
      )}
    </ImageCropper>
  );
}
