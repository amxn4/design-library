"use client";

import * as React from "react";

import {
  ScrollShadow,
  type ScrollShadowVisibility,
} from "@/components/ui/scroll-shadow";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const options: ScrollShadowVisibility[] = ["auto", "always", "top", "bottom", "never"];

const paragraphs = [
  "Auto shows a fade only on the edges that still have content to scroll toward.",
  "Always keeps both fades in place, even when you reach the top or the bottom.",
  "Top and bottom limit the fade to a single edge, which suits feeds and chats.",
  "Never turns the fade off while keeping the same scroll container and scrollbar.",
  "Fades use a CSS mask, so they blend into any background, image or gradient.",
  "Scrolling with the wheel, touch, keyboard or the scrollbar all update the edges.",
  "Resizing the container or its content updates the edges without any extra code.",
];

export default function ScrollShadowVisibilityDemo() {
  const [visibility, setVisibility] = React.useState<ScrollShadowVisibility>("auto");

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        value={visibility}
        onValueChange={(value) => value && setVisibility(value as ScrollShadowVisibility)}
        aria-label="Fade visibility"
        className="flex-wrap"
      >
        {options.map((option) => (
          <ToggleGroupItem key={option} value={option} className="capitalize">
            {option}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <ScrollShadow
        visibility={visibility}
        aria-label="Visibility explained"
        className="h-56 rounded-xl border bg-card"
      >
        <div className="flex flex-col gap-3 p-4 text-sm text-muted-foreground">
          {paragraphs.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
      </ScrollShadow>
    </div>
  );
}
