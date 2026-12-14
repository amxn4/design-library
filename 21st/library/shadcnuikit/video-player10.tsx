"use client";

import * as React from "react";
import { PauseIcon, PlayIcon, RotateCcwIcon, RotateCwIcon, Volume2Icon, VolumeXIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  VideoPlayer,
  VideoPlayerDefaultOverlays,
  VideoPlayerVideo,
  createVideoPlayerController,
  formatTime,
} from "@/components/ui/video-player";

export default function VideoPlayerControlled() {
  const [controller] = React.useState(createVideoPlayerController);
  const [playing, setPlaying] = React.useState(false);
  const [time, setTime] = React.useState(0);
  const [duration, setDuration] = React.useState(0);
  const [volume, setVolume] = React.useState(0.8);
  const [muted, setMuted] = React.useState(false);
  const [rate, setRate] = React.useState(1);

  return (
    <div className="w-full max-w-md space-y-4">
      <VideoPlayer
        label="Sintel trailer"
        controller={controller}
        volume={volume}
        onVolumeChange={setVolume}
        muted={muted}
        onMutedChange={setMuted}
        playbackRate={rate}
        onPlaybackRateChange={setRate}
        onPlayingChange={setPlaying}
        onTimeUpdate={(current, total) => {
          setTime(current);
          setDuration(total);
        }}
      >
        <VideoPlayerVideo
          src="https://media.w3.org/2010/05/sintel/trailer.mp4"
          poster="https://media.w3.org/2010/05/sintel/poster.png"
        />
        <VideoPlayerDefaultOverlays />
      </VideoPlayer>
      <div className="bg-card space-y-4 rounded-xl border p-4">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon" aria-label="Back 10 seconds" onClick={() => controller.seekBy(-10)}>
            <RotateCcwIcon aria-hidden="true" />
          </Button>
          <Button className="min-w-24" onClick={() => controller.toggle()}>
            {playing ? <PauseIcon aria-hidden="true" /> : <PlayIcon aria-hidden="true" />}
            {playing ? "Pause" : "Play"}
          </Button>
          <Button variant="outline" size="icon" aria-label="Forward 10 seconds" onClick={() => controller.seekBy(10)}>
            <RotateCwIcon aria-hidden="true" />
          </Button>
          <span className="text-muted-foreground ms-auto text-sm tabular-nums">
            {formatTime(time)} / {formatTime(duration)}
          </span>
        </div>
        <div className="flex items-center gap-3">
          {muted ? (
            <VolumeXIcon aria-hidden="true" className="text-muted-foreground size-4" />
          ) : (
            <Volume2Icon aria-hidden="true" className="text-muted-foreground size-4" />
          )}
          <Slider
            aria-label="Volume"
            value={[Math.round((muted ? 0 : volume) * 100)]}
            onValueChange={([value]) => {
              setVolume(value / 100);
              setMuted(value === 0);
            }}
            max={100}
            step={5}
            className="flex-1"
          />
          <div className="flex items-center gap-2">
            <Switch id="controlled-mute" checked={muted} onCheckedChange={setMuted} />
            <Label htmlFor="controlled-mute">Mute</Label>
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span id="controlled-speed" className="text-sm font-medium">
            Speed
          </span>
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            aria-labelledby="controlled-speed"
            value={String(rate)}
            onValueChange={(value) => value && setRate(Number(value))}
          >
            {[0.5, 1, 1.5, 2].map((speed) => (
              <ToggleGroupItem key={speed} value={String(speed)} className="tabular-nums">
                {speed}x
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>
    </div>
  );
}
