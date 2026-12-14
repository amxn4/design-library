"use client";

import * as React from "react";
import { DownloadIcon, Loader2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  ImageCropper,
  ImageCropperGrid,
  ImageCropperHandles,
  ImageCropperImage,
  ImageCropperSelection,
  ImageCropperViewport,
  createImageCropperController,
  cropImage,
} from "@/components/ui/image-cropper";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const photo =
  "https://images.unsplash.com/photo-1472214103451-9374bd1c798e?w=1200&q=80&auto=format&fit=crop";

const formats = [
  { label: "PNG", value: "image/png", extension: "png" },
  { label: "JPEG", value: "image/jpeg", extension: "jpg" },
  { label: "WebP", value: "image/webp", extension: "webp" },
];

const widths = ["480", "800", "1200"];

type Result = {
  url: string;
  name: string;
  type: string;
  size: number;
  width: number;
  height: number;
};

function formatBytes(bytes: number) {
  return bytes > 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(2)} MB`
    : `${Math.round(bytes / 1024)} KB`;
}

export default function ImageCropperExport() {
  const [controller] = React.useState(() => createImageCropperController());
  const [type, setType] = React.useState("image/webp");
  const [width, setWidth] = React.useState("800");
  const [result, setResult] = React.useState<Result>();
  const [exporting, setExporting] = React.useState(false);

  React.useEffect(
    () => () => {
      if (result) URL.revokeObjectURL(result.url);
    },
    [result],
  );

  async function exportImage() {
    const crop = controller.getCrop();
    if (!crop) return;
    setExporting(true);
    const file = await cropImage(photo, crop, {
      type,
      quality: 0.9,
      width: Number(width),
      name: `meadow-crop.${formats.find((format) => format.value === type)?.extension}`,
    });
    const bitmap = await createImageBitmap(file);
    setResult({
      url: URL.createObjectURL(file),
      name: file.name,
      type: file.type,
      size: file.size,
      width: bitmap.width,
      height: bitmap.height,
    });
    bitmap.close();
    setExporting(false);
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <ImageCropper
        aria-label="Meadow photo"
        src={photo}
        aspectRatio={16 / 9}
        controller={controller}
      >
        <ImageCropperViewport>
          <ImageCropperImage alt="Green meadow at sunrise" />
          <ImageCropperSelection>
            <ImageCropperGrid />
          </ImageCropperSelection>
          <ImageCropperHandles />
        </ImageCropperViewport>
      </ImageCropper>
      <div className="flex flex-wrap items-center gap-2">
        <Select value={type} onValueChange={setType}>
          <SelectTrigger size="sm" className="w-24" aria-label="Format">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {formats.map((format) => (
              <SelectItem key={format.value} value={format.value}>
                {format.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={width} onValueChange={setWidth}>
          <SelectTrigger size="sm" className="w-28" aria-label="Width">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {widths.map((item) => (
              <SelectItem key={item} value={item}>
                {item} px
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          size="sm"
          className="ms-auto"
          onClick={exportImage}
          disabled={exporting}
        >
          {exporting && <Loader2Icon className="animate-spin" />}
          Export
        </Button>
      </div>
      {result && (
        <div className="flex items-center gap-3 rounded-lg border p-2">
          <img
            src={result.url}
            alt="Exported crop"
            className="h-12 w-20 rounded-md object-cover"
          />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium">{result.name}</span>
            <span className="text-muted-foreground text-xs tabular-nums">
              {result.width} x {result.height} px, {formatBytes(result.size)}
            </span>
          </div>
          <Button variant="outline" size="icon-sm" asChild>
            <a
              href={result.url}
              download={result.name}
              aria-label="Download image"
            >
              <DownloadIcon />
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}
