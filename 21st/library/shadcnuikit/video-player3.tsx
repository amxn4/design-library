"use client";

import {
  VideoPlayer,
  VideoPlayerCaptionsButton,
  VideoPlayerControlBar,
  VideoPlayerControls,
  VideoPlayerDefaultOverlays,
  VideoPlayerFullscreenButton,
  VideoPlayerPlayButton,
  VideoPlayerSeek,
  VideoPlayerSeekButton,
  VideoPlayerSettings,
  VideoPlayerSpacer,
  VideoPlayerTimeDisplay,
  VideoPlayerVideo,
  VideoPlayerVolume,
} from "@/components/ui/video-player";

export default function VideoPlayerWithCaptions() {
  return (
    <VideoPlayer label="Big Buck Bunny trailer" defaultCaptions className="max-w-2xl">
      <VideoPlayerVideo
        src="https://upload.wikimedia.org/wikipedia/commons/transcoded/1/18/Big_Buck_Bunny_Trailer_1080p.ogv/Big_Buck_Bunny_Trailer_1080p.ogv.720p.vp9.webm"
        poster="https://media.w3.org/2010/05/bunny/poster.png"
      >
        <track
          kind="subtitles"
          src="/media/video-player/big-buck-bunny-trailer.en.vtt"
          srcLang="en"
          label="English (CC)"
        />
        <track
          kind="subtitles"
          src="/media/video-player/big-buck-bunny-trailer.titles.vtt"
          srcLang="en"
          label="On-screen text"
        />
      </VideoPlayerVideo>
      <VideoPlayerDefaultOverlays />
      <VideoPlayerControls>
        <VideoPlayerSeek />
        <VideoPlayerControlBar>
          <VideoPlayerPlayButton />
          <VideoPlayerSeekButton seconds={-5} className="hidden @md:inline-flex" />
          <VideoPlayerSeekButton seconds={5} className="hidden @md:inline-flex" />
          <VideoPlayerVolume />
          <VideoPlayerTimeDisplay />
          <VideoPlayerSpacer />
          <VideoPlayerCaptionsButton />
          <VideoPlayerSettings />
          <VideoPlayerFullscreenButton />
        </VideoPlayerControlBar>
      </VideoPlayerControls>
    </VideoPlayer>
  );
}
