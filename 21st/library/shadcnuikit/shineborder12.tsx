"use client";

import { useEffect, useState } from "react";
import { DownloadIcon, RefreshCwIcon, SparklesIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ShineBorder } from "@/components/ui/shine-border";
import { Skeleton } from "@/components/ui/skeleton";

const IMAGE =
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80";

export default function ShineBorderAiImage() {
  const [progress, setProgress] = useState(0);
  const done = progress >= 100;

  // Üretim süreci taklidi: gerçek uygulamada ilerleme API'den gelir.
  useEffect(() => {
    if (done) return;
    const timer = setTimeout(
      () => setProgress((value) => Math.min(100, value + 4)),
      160,
    );
    return () => clearTimeout(timer);
  }, [progress, done]);

  return (
    <div className="w-full max-w-sm space-y-3">
      <div className="relative isolate aspect-square overflow-visible rounded-xl">
        {!done && (
          <ShineBorder
            variant="aurora"
            borderWidth={2}
            duration={4}
            glow
            color={[
              "var(--color-violet-500)",
              "var(--color-sky-400)",
              "var(--color-pink-500)",
            ]}
          />
        )}
        {done ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={IMAGE}
            alt="Misty mountain range at sunrise"
            className="size-full rounded-xl object-cover"
          />
        ) : (
          <Skeleton className="flex size-full flex-col items-center justify-center gap-3 rounded-xl">
            <SparklesIcon className="text-muted-foreground size-6" />
            <span className="text-muted-foreground text-sm">
              Generating image
            </span>
            <span className="text-2xl font-semibold tabular-nums">
              {progress}%
            </span>
          </Skeleton>
        )}
      </div>
      <p className="text-muted-foreground text-sm">
        Misty mountain range at sunrise, soft golden light, wide angle
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={!done}
          onClick={() => setProgress(0)}
        >
          <RefreshCwIcon />
          Regenerate
        </Button>
        <Button size="sm" disabled={!done}>
          <DownloadIcon />
          Download
        </Button>
      </div>
    </div>
  );
}
