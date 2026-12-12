"use client";

import {
  VideoPlayer,
  VideoPlayerControlBar,
  VideoPlayerControls,
  VideoPlayerDefaultOverlays,
  VideoPlayerFullscreenButton,
  VideoPlayerPlayButton,
  VideoPlayerSeek,
  VideoPlayerTimeDisplay,
  VideoPlayerSpacer,
  VideoPlayerVideo,
  VideoPlayerVolume,
} from "@/components/ui/video-player";

export default function VideoPlayerErrorState() {
  return (
    <VideoPlayer label="Unavailable recording" className="max-w-2xl">
      <VideoPlayerVideo src="/media/video-player/missing-recording.mp4" />
      <VideoPlayerDefaultOverlays />
      <VideoPlayerControls>
        <VideoPlayerSeek />
        <VideoPlayerControlBar>
          <VideoPlayerPlayButton />
          <VideoPlayerVolume />
          <VideoPlayerTimeDisplay />
          <VideoPlayerSpacer />
          <VideoPlayerFullscreenButton />
        </VideoPlayerControlBar>
      </VideoPlayerControls>
    </VideoPlayer>
  );
}
