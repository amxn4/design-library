"use client";

import {
  VideoPlayer,
  VideoPlayerControlBar,
  VideoPlayerControls,
  VideoPlayerDefaultOverlays,
  VideoPlayerFullscreenButton,
  VideoPlayerPipButton,
  VideoPlayerPlayButton,
  VideoPlayerSeek,
  VideoPlayerSettings,
  VideoPlayerSpacer,
  VideoPlayerTimeDisplay,
  VideoPlayerVideo,
  VideoPlayerVolume,
} from "@/components/ui/video-player";

export default function VideoPlayerBasic() {
  return (
    <VideoPlayer label="Big Buck Bunny trailer" className="max-w-2xl">
      <VideoPlayerVideo
        src="https://upload.wikimedia.org/wikipedia/commons/transcoded/1/18/Big_Buck_Bunny_Trailer_1080p.ogv/Big_Buck_Bunny_Trailer_1080p.ogv.720p.vp9.webm"
        poster="https://media.w3.org/2010/05/bunny/poster.png"
      />
      <VideoPlayerDefaultOverlays />
      <VideoPlayerControls>
        <VideoPlayerSeek />
        <VideoPlayerControlBar>
          <VideoPlayerPlayButton />
          <VideoPlayerVolume />
          <VideoPlayerTimeDisplay />
          <VideoPlayerSpacer />
          <VideoPlayerSettings />
          <VideoPlayerPipButton />
          <VideoPlayerFullscreenButton />
        </VideoPlayerControlBar>
      </VideoPlayerControls>
    </VideoPlayer>
  );
}
