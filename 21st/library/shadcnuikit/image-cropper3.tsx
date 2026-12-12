"use client";

import * as React from "react";
import { ZoomInIcon, ZoomOutIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  ImageCropper,
  ImageCropperImage,
  ImageCropperSelection,
  ImageCropperViewport,
  createImageCropperController,
  cropImage,
  type ImageCrop,
} from "@/components/ui/image-cropper";
import { Slider } from "@/components/ui/slider";

const photo =
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=900&q=80&auto=format&fit=crop";

const maxZoom = 4;

export default function ImageCropperAvatar() {
  const [controller] = React.useState(() => createImageCropperController());
  const [crop, setCrop] = React.useState<ImageCrop>();
  const [avatar, setAvatar] = React.useState<string>();

  React.useEffect(
    () => () => {
      if (avatar) URL.revokeObjectURL(avatar);
    },
    [avatar],
  );

  async function save() {
    if (!crop) return;
    const file = await cropImage(photo, crop, { width: 256, shape: "circle" });
    setAvatar(URL.createObjectURL(file));
  }

  return (
    <ImageCropper
      aria-label="Profile photo"
      src={photo}
      mode="frame"
      shape="circle"
      aspectRatio={1}
      maxZoom={maxZoom}
      controller={controller}
      crop={crop}
      onCropChange={setCrop}
      className="max-w-xs"
    >
      {({ zoom }) => (
        <>
          <ImageCropperViewport className="p-6">
            <ImageCropperImage alt="Portrait of a smiling woman" />
            <ImageCropperSelection />
          </ImageCropperViewport>
          <div className="flex items-center gap-3">
            <ZoomOutIcon className="text-muted-foreground size-4 shrink-0" />
            <Slider
              aria-label="Zoom"
              min={1}
              max={maxZoom}
              step={0.01}
              value={[zoom]}
              onValueChange={([next]) => controller.setZoom(next)}
            />
            <ZoomInIcon className="text-muted-foreground size-4 shrink-0" />
          </div>
          <div className="flex items-center justify-between gap-3 border-t pt-3">
            <div className="flex items-center gap-3">
              <Avatar className="size-12">
                {avatar && <AvatarImage src={avatar} alt="Your new avatar" />}
                <AvatarFallback>AL</AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <span className="text-sm font-medium">Amelia Lane</span>
                <span className="text-muted-foreground text-xs">
                  {avatar ? "Avatar updated" : "Drag to reposition"}
                </span>
              </div>
            </div>
            <Button size="sm" onClick={save} disabled={!crop}>
              Save avatar
            </Button>
          </div>
        </>
      )}
    </ImageCropper>
  );
}
