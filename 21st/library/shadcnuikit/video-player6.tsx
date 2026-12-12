"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  VideoPlayer,
  VideoPlayerBigPlayButton,
  VideoPlayerControlBar,
  VideoPlayerControls,
  VideoPlayerError,
  VideoPlayerFeedback,
  VideoPlayerFullscreenButton,
  VideoPlayerLoading,
  VideoPlayerMuteButton,
  VideoPlayerPlayButton,
  VideoPlayerSeek,
  VideoPlayerTime,
  VideoPlayerVideo,
} from "@/components/ui/video-player";

export default function VideoPlayerCompact() {
  return (
    <div className="bg-card w-full max-w-sm space-y-3 rounded-2xl border p-3 shadow-xs">
      <div className="flex items-center gap-2.5">
        <Avatar className="size-8">
          <AvatarFallback className="text-xs">LM</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 text-sm leading-tight">
          <p className="font-medium">Lena Moreau</p>
          <p className="text-muted-foreground text-xs">Shared a 52 second clip</p>
        </div>
      </div>
      <p className="text-sm">Here is the trailer cut for review. Thoughts on the pacing around the dragon reveal?</p>
      <VideoPlayer label="Trailer cut for review" className="rounded-lg">
        <VideoPlayerVideo
          src="https://media.w3.org/2010/05/sintel/trailer.mp4"
          poster="https://media.w3.org/2010/05/sintel/poster.png"
        />
        <VideoPlayerLoading />
        <VideoPlayerBigPlayButton className="size-11 [&_svg]:size-5" />
        <VideoPlayerFeedback />
        <VideoPlayerError />
        <VideoPlayerControls className="px-1.5 pt-8 pb-1">
          <VideoPlayerControlBar className="gap-1">
            <VideoPlayerPlayButton size="icon-sm" tooltip={false} className="[&_svg:not([class*='size-'])]:size-4" />
            <VideoPlayerSeek className="flex-1" />
            <VideoPlayerTime kind="remaining" className="min-w-10 px-0 text-end text-xs" />
            <VideoPlayerMuteButton size="icon-sm" tooltip={false} className="[&_svg:not([class*='size-'])]:size-4" />
            <VideoPlayerFullscreenButton size="icon-sm" tooltip={false} className="[&_svg:not([class*='size-'])]:size-4" />
          </VideoPlayerControlBar>
        </VideoPlayerControls>
      </VideoPlayer>
    </div>
  );
}
