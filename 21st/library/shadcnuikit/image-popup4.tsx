"use client";

import * as React from "react";
import { ExpandIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ImagePopup,
  ImagePopupContent,
  ImagePopupTrigger,
} from "@/components/ui/image-popup";
import { cn } from "@/lib/utils";

const images = [
  {
    src: "/images/products/01.jpeg",
    alt: "Lounge chair, front view",
    width: 1080,
    height: 1080,
    caption: "Front view",
  },
  {
    src: "/images/products/02.jpeg",
    alt: "Lounge chair, side view",
    width: 1080,
    height: 1080,
    caption: "Side view",
  },
  {
    src: "/images/products/03.jpeg",
    alt: "Lounge chair, fabric detail",
    width: 1080,
    height: 1080,
    caption: "Fabric detail",
  },
  {
    src: "/images/products/04.jpeg",
    alt: "Lounge chair in a living room",
    width: 1080,
    height: 1080,
    caption: "In the living room",
  },
];

export default function ImagePopupProduct() {
  const [selected, setSelected] = React.useState(0);

  return (
    <ImagePopup images={images}>
      <div className="flex w-full max-w-sm flex-col gap-3">
        <div className="relative">
          <ImagePopupTrigger
            index={selected}
            className="aspect-square w-full rounded-xl"
          />
          <Badge variant="secondary" className="absolute top-3 left-3">
            New
          </Badge>
          <span className="pointer-events-none absolute right-3 bottom-3 inline-flex size-8 items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur-md">
            <ExpandIcon className="size-4" />
          </span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {images.map((image, index) => (
            <Button
              key={image.src}
              variant="outline"
              aria-label={`Show ${image.caption}`}
              aria-pressed={selected === index}
              onClick={() => setSelected(index)}
              className={cn(
                "h-auto overflow-hidden rounded-lg p-0 aspect-square",
                selected === index && "ring-2 ring-ring ring-offset-2 ring-offset-background",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.src} alt="" className="size-full object-cover" />
            </Button>
          ))}
        </div>
        <div className="flex items-start justify-between gap-4 pt-1">
          <div>
            <p className="font-medium">Arlo Lounge Chair</p>
            <p className="text-sm text-muted-foreground">Oak frame, wool blend</p>
          </div>
          <p className="font-medium tabular-nums">$649</p>
        </div>
      </div>
      <ImagePopupContent />
    </ImagePopup>
  );
}
