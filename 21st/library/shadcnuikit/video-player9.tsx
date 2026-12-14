"use client";

import * as React from "react";
import { ArrowRightIcon, PauseIcon, PlayIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  VideoPlayer,
  VideoPlayerMuteButton,
  VideoPlayerOverlay,
  VideoPlayerVideo,
  createVideoPlayerController,
} from "@/components/ui/video-player";

export default function VideoPlayerHero() {
  const [controller] = React.useState(createVideoPlayerController);
  const [playing, setPlaying] = React.useState(false);

  React.useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!reduce.matches) controller.play();
  }, [controller]);

  return (
    <VideoPlayer
      label="Product film"
      controller={controller}
      defaultMuted
      keyboard={false}
      autoHide={0}
      onPlayingChange={setPlaying}
      className="aspect-auto min-h-96 w-full max-w-5xl rounded-2xl md:aspect-21/9"
    >
      <VideoPlayerVideo
        src="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
        loop
        preload="auto"
        className="pointer-events-none object-cover"
      />
      <VideoPlayerOverlay className="bg-linear-to-r from-black/75 via-black/40 to-transparent p-6 md:p-10">
        <div className="my-auto max-w-md space-y-4">
          <Badge variant="secondary" className="pointer-events-auto">
            New in spring
          </Badge>
          <h2 className="text-3xl font-semibold tracking-tight text-balance md:text-4xl">
            Grow a garden that tells you what it needs
          </h2>
          <p className="text-sm text-white/80 md:text-base">
            Bloomline sensors track light, water and soil in every bed, then send a short daily plan to your phone.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="lg" className="bg-white text-black hover:bg-white/90">
              Start free trial
              <ArrowRightIcon aria-hidden="true" />
            </Button>
            <Button size="lg" variant="ghost" className="text-white hover:bg-white/15 hover:text-white">
              See pricing
            </Button>
          </div>
        </div>
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={playing ? "Pause background video" : "Play background video"}
            onClick={() => controller.toggle()}
            className="rounded-full bg-black/30 text-white backdrop-blur-sm hover:bg-black/50 hover:text-white"
          >
            {playing ? <PauseIcon aria-hidden="true" className="fill-current" /> : <PlayIcon aria-hidden="true" className="fill-current" />}
          </Button>
          <VideoPlayerMuteButton tooltip={false} className="rounded-full bg-black/30 backdrop-blur-sm hover:bg-black/50" />
        </div>
      </VideoPlayerOverlay>
    </VideoPlayer>
  );
}
