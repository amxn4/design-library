"use client";

import * as React from "react";
import { Loader2Icon, ZoomInIcon, ZoomOutIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  ImageCropper,
  ImageCropperImage,
  ImageCropperRotate,
  ImageCropperSelection,
  ImageCropperViewport,
  createImageCropperController,
  cropImage,
} from "@/components/ui/image-cropper";
import { Slider } from "@/components/ui/slider";

const photo =
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=900&q=80&auto=format&fit=crop";

const maxZoom = 4;

export default function ImageCropperDialog() {
  const [controller] = React.useState(() => createImageCropperController());
  const [open, setOpen] = React.useState(false);
  const [avatar, setAvatar] = React.useState<string>();
  const [saving, setSaving] = React.useState(false);

  React.useEffect(
    () => () => {
      if (avatar) URL.revokeObjectURL(avatar);
    },
    [avatar],
  );

  async function save() {
    const crop = controller.getCrop();
    if (!crop) return;
    setSaving(true);
    const file = await cropImage(photo, crop, { width: 256, shape: "circle" });
    setAvatar(URL.createObjectURL(file));
    setSaving(false);
    setOpen(false);
  }

  return (
    <div className="flex w-full max-w-sm items-center gap-4 rounded-xl border p-4">
      <Avatar className="size-14">
        <AvatarImage
          src={avatar ?? photo}
          alt="Daniel Brooks"
          className="object-cover"
        />
        <AvatarFallback>DB</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="text-sm font-medium">Daniel Brooks</span>
        <span className="text-muted-foreground truncate text-xs">
          Product designer
        </span>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            Edit photo
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Edit profile photo</DialogTitle>
            <DialogDescription>
              Drag to reposition and use the slider to zoom.
            </DialogDescription>
          </DialogHeader>
          <ImageCropper
            aria-label="Profile photo"
            src={photo}
            mode="frame"
            shape="circle"
            aspectRatio={1}
            maxZoom={maxZoom}
            controller={controller}
          >
            {({ zoom }) => (
              <>
                <ImageCropperViewport className="p-8">
                  <ImageCropperImage alt="Portrait of Daniel Brooks" />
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
                  <ImageCropperRotate variant="ghost" size="icon-sm" />
                </div>
              </>
            )}
          </ImageCropper>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button onClick={save} disabled={saving}>
              {saving && <Loader2Icon className="animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
