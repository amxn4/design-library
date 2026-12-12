"use client";

import {
  VideoPlayer,
  VideoPlayerControlBar,
  VideoPlayerControls,
  VideoPlayerDefaultOverlays,
  VideoPlayerFullscreenButton,
  VideoPlayerPlayButton,
  VideoPlayerSeek,
  VideoPlayerTime,
  VideoPlayerVideo,
} from "@/components/ui/video-player";

export default function VideoPlayerMinimal() {
  return (
    <VideoPlayer label="Sintel trailer" autoHide={1500} className="max-w-2xl">
      <VideoPlayerVideo
        src="https://media.w3.org/2010/05/sintel/trailer.mp4"
        poster="https://media.w3.org/2010/05/sintel/poster.png"
      />
      <VideoPlayerDefaultOverlays />
      <VideoPlayerControls>
        <VideoPlayerControlBar className="gap-2">
          <VideoPlayerPlayButton size="icon-sm" />
          <VideoPlayerSeek className="flex-1" />
          <VideoPlayerTime kind="remaining" className="min-w-12 text-end" />
          <VideoPlayerFullscreenButton size="icon-sm" />
        </VideoPlayerControlBar>
      </VideoPlayerControls>
    </VideoPlayer>
  );
}
