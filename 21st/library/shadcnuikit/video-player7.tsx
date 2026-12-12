"use client";

import * as React from "react";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  HeartIcon,
  MessageCircleIcon,
  Share2Icon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  VideoPlayer,
  VideoPlayerBigPlayButton,
  VideoPlayerControls,
  VideoPlayerError,
  VideoPlayerFeedback,
  VideoPlayerLoading,
  VideoPlayerMuteButton,
  VideoPlayerOverlay,
  VideoPlayerSeek,
  VideoPlayerVideo,
  createVideoPlayerController,
} from "@/components/ui/video-player";
import { cn } from "@/lib/utils";

const shorts = [
  {
    id: "bloom",
    src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
    author: "Studio Fern",
    initials: "SF",
    caption: "Morning bloom in slow motion. Shot handheld in the greenhouse.",
    likes: 4821,
    comments: 132,
  },
  {
    id: "bunny",
    src: "https://upload.wikimedia.org/wikipedia/commons/transcoded/1/18/Big_Buck_Bunny_Trailer_1080p.ogv/Big_Buck_Bunny_Trailer_1080p.ogv.720p.vp9.webm",
    author: "Open Movie Club",
    initials: "OM",
    caption: "Big Buck Bunny trailer, 33 seconds of pure cartoon energy.",
    likes: 12940,
    comments: 418,
  },
  {
    id: "sintel",
    src: "https://media.w3.org/2010/05/sintel/trailer.mp4",
    author: "Frame by Frame",
    initials: "FF",
    caption: "Lighting breakdown of the Sintel trailer, part one.",
    likes: 2310,
    comments: 57,
  },
];

const compact = new Intl.NumberFormat("en-US", { notation: "compact" });

export default function VideoPlayerShorts() {
  const [controller] = React.useState(createVideoPlayerController);
  const [index, setIndex] = React.useState(0);
  const [liked, setLiked] = React.useState<Record<string, boolean>>({});
  const autoplay = React.useRef(false);
  const short = shorts[index];

  React.useEffect(() => {
    if (!autoplay.current) return;
    autoplay.current = false;
    controller.play();
  }, [index, controller]);

  const go = (next: number) => {
    autoplay.current = true;
    setIndex((next + shorts.length) % shorts.length);
  };

  return (
    <div className="flex w-full max-w-sm items-center justify-center gap-3">
      <VideoPlayer
        label={`Short by ${short.author}`}
        controller={controller}
        defaultMuted
        autoHide={2000}
        className="aspect-9/16 w-full max-w-72 min-w-0 rounded-2xl"
      >
        <VideoPlayerVideo src={short.src} loop className="object-cover" />
        <VideoPlayerLoading />
        <VideoPlayerBigPlayButton />
        <VideoPlayerFeedback />
        <VideoPlayerError />
        <VideoPlayerOverlay className="justify-between bg-linear-to-t from-black/70 via-transparent to-black/40 opacity-100! group-data-controls-hidden/video-player:opacity-100!">
          <div className="flex justify-end">
            <VideoPlayerMuteButton tooltip={false} className="bg-black/30 backdrop-blur-sm" />
          </div>
          <div className="flex items-end gap-3 pb-4">
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <Avatar className="size-8 ring-2 ring-white/80">
                  <AvatarFallback className="bg-white/20 text-xs text-white">{short.initials}</AvatarFallback>
                </Avatar>
                <span className="text-sm font-semibold">{short.author}</span>
              </div>
              <p className="line-clamp-2 text-sm text-white/90">{short.caption}</p>
            </div>
            <div className="flex flex-col items-center gap-3">
              <div className="flex flex-col items-center gap-0.5 text-xs font-medium">
                <Button
                  variant="ghost"
                  size="icon-lg"
                  aria-pressed={!!liked[short.id]}
                  aria-label="Like"
                  onClick={() => setLiked((current) => ({ ...current, [short.id]: !current[short.id] }))}
                  className="rounded-full bg-black/30 text-white backdrop-blur-sm hover:bg-black/50 hover:text-white aria-pressed:bg-black/30"
                >
                  <HeartIcon aria-hidden="true" className={cn(liked[short.id] && "fill-current")} />
                </Button>
                {compact.format(short.likes + (liked[short.id] ? 1 : 0))}
              </div>
              <div className="flex flex-col items-center gap-0.5 text-xs font-medium">
                <Button
                  variant="ghost"
                  size="icon-lg"
                  aria-label="Comments"
                  className="rounded-full bg-black/30 text-white backdrop-blur-sm hover:bg-black/50 hover:text-white"
                >
                  <MessageCircleIcon aria-hidden="true" />
                </Button>
                {compact.format(short.comments)}
              </div>
              <Button
                variant="ghost"
                size="icon-lg"
                aria-label="Share"
                className="rounded-full bg-black/30 text-white backdrop-blur-sm hover:bg-black/50 hover:text-white"
              >
                <Share2Icon aria-hidden="true" />
              </Button>
            </div>
          </div>
        </VideoPlayerOverlay>
        <VideoPlayerControls className="bg-none px-2 pt-0 pb-0 @md:px-2 @md:pb-0 data-hidden:opacity-100">
          <VideoPlayerSeek className="[&_[data-slot=slider-control]]:h-3" />
        </VideoPlayerControls>
      </VideoPlayer>
      <div className="flex flex-col gap-2">
        <Button variant="outline" size="icon" aria-label="Previous short" onClick={() => go(index - 1)}>
          <ChevronUpIcon aria-hidden="true" />
        </Button>
        <Button variant="outline" size="icon" aria-label="Next short" onClick={() => go(index + 1)}>
          <ChevronDownIcon aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
