"use client";

import {
  VideoPlayer,
  VideoPlayerBigPlayButton,
  VideoPlayerCaptions,
  VideoPlayerControlBar,
  VideoPlayerControls,
  VideoPlayerError,
  VideoPlayerFeedback,
  VideoPlayerFullscreenButton,
  VideoPlayerLoading,
  VideoPlayerMuteButton,
  VideoPlayerPlayButton,
  VideoPlayerSeek,
  VideoPlayerSettings,
  VideoPlayerSpacer,
  VideoPlayerTimeDisplay,
  VideoPlayerVideo,
} from "@/components/ui/video-player";

export default function VideoPlayerThemed() {
  return (
    <VideoPlayer
      label="Sintel trailer"
      autoHide={0}
      className="bg-card text-card-foreground aspect-auto max-w-2xl rounded-2xl border p-2 shadow-sm [--video-player-accent:var(--primary)] [--video-player-fg:var(--foreground)]"
    >
      <div className="relative aspect-video overflow-hidden rounded-xl bg-black [--video-player-fg:var(--color-white)] group-data-fullscreen/video-player:aspect-auto group-data-fullscreen/video-player:flex-1">
        <VideoPlayerVideo
          src="https://media.w3.org/2010/05/sintel/trailer.mp4"
          poster="https://media.w3.org/2010/05/sintel/poster.png"
        />
        <VideoPlayerLoading />
        <VideoPlayerBigPlayButton className="bg-primary text-primary-foreground hover:bg-primary/90" />
        <VideoPlayerCaptions className="bottom-4 @md:bottom-6" />
        <VideoPlayerFeedback />
        <VideoPlayerError />
      </div>
      <VideoPlayerControls className="static gap-0 bg-none px-1 pt-2 pb-0 @md:px-2 @md:pb-0">
        <VideoPlayerSeek />
        <VideoPlayerControlBar>
          <VideoPlayerPlayButton />
          <VideoPlayerMuteButton />
          <VideoPlayerTimeDisplay />
          <VideoPlayerSpacer />
          <VideoPlayerSettings />
          <VideoPlayerFullscreenButton />
        </VideoPlayerControlBar>
      </VideoPlayerControls>
    </VideoPlayer>
  );
}
