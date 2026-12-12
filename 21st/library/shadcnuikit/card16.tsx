"use client";

import { useEffect, useState } from "react";
import { Pause, Play, Repeat, Shuffle, SkipBack, SkipForward } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Toggle } from "@/components/ui/toggle";

const DURATION = 214;

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function CardMediaPlayer() {
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(72);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setPosition((p) => (p + 1 >= DURATION ? 0 : p + 1));
    }, 1000);
    return () => clearInterval(id);
  }, [playing]);

  return (
    <Card className="w-full max-w-xs">
      <CardContent>
        <img
          src="https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=600&h=600&fit=crop&q=80"
          alt="Album cover for Night Signals"
          width={600}
          height={600}
          className="aspect-square w-full rounded-lg object-cover"
        />
      </CardContent>
      <CardHeader>
        <CardTitle>Night Signals</CardTitle>
        <CardDescription>Harbor Lights · Low Tide Sessions</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <Slider
          value={[position]}
          max={DURATION}
          step={1}
          onValueChange={([value]) => setPosition(value)}
          aria-label="Playback position"
        />
        <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
          <span>{formatTime(position)}</span>
          <span>-{formatTime(DURATION - position)}</span>
        </div>
      </CardContent>
      <CardContent className="flex items-center justify-between">
        <Toggle size="sm" aria-label="Shuffle">
          <Shuffle />
        </Toggle>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Previous track"
            onClick={() => setPosition(0)}
          >
            <SkipBack className="fill-current" />
          </Button>
          <Button
            size="icon-lg"
            className="rounded-full"
            aria-label={playing ? "Pause" : "Play"}
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? (
              <Pause className="fill-current" />
            ) : (
              <Play className="fill-current" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Next track"
            onClick={() => setPosition(0)}
          >
            <SkipForward className="fill-current" />
          </Button>
        </div>
        <Toggle size="sm" aria-label="Repeat">
          <Repeat />
        </Toggle>
      </CardContent>
    </Card>
  );
}
