"use client";

import { useState } from "react";
import { BookmarkIcon, HeartIcon, Share2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Ripple } from "@/components/ui/ripple";
import { cn } from "@/lib/utils";

export default function RippleIconButtons() {
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="ghost"
        size="icon-lg"
        aria-pressed={liked}
        aria-label="Like"
        onClick={() => setLiked((value) => !value)}
        className="relative overflow-hidden rounded-full"
      >
        <Ripple centered color="var(--color-rose-500)" opacity={0.3} />
        <HeartIcon className={cn(liked && "fill-rose-500 text-rose-500")} />
      </Button>
      <Button
        variant="ghost"
        size="icon-lg"
        aria-pressed={saved}
        aria-label="Save"
        onClick={() => setSaved((value) => !value)}
        className="relative overflow-hidden rounded-full"
      >
        <Ripple centered />
        <BookmarkIcon className={cn(saved && "fill-current")} />
      </Button>
      <Button
        variant="ghost"
        size="icon-lg"
        aria-label="Share"
        className="relative overflow-hidden rounded-full"
      >
        <Ripple centered />
        <Share2Icon />
      </Button>
    </div>
  );
}
