"use client";

import { useEffect, useRef, useState } from "react";

import { IconPlaceholder } from "@/registry/icons/icon-placeholder";
import {
  TopNavigation3,
  type TopNavigation3Props,
} from "@/components/shadcncraft/pro-marketing/top-navigation/top-navigation-3";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  PageHeading,
  PageHeadingActions,
  PageHeadingBody,
  PageHeadingTitle,
} from "@/components/shadcncraft/pro-marketing/page-heading";

export type Hero48Props = {
  /** Section id for in-page links. */
  anchor?: string;
  /** Content for the embedded TopNavigation3; false hides it. */
  navigation?: TopNavigation3Props | false;
  heading?: string;
  description?: string;
  /** Primary button; "" hides it. */
  primaryLabel?: string;
  primaryHref?: string;
  /** Outline button; "" hides it. */
  secondaryLabel?: string;
  secondaryHref?: string;
  /** A short, silent-friendly loop. It starts muted; the visitor turns the sound on. */
  videoSrc?: string;
  /** Still shown before the film loads and when motion is reduced. */
  posterSrc?: string;
  /** Seconds into the film to rest on when motion is reduced and there is no poster. */
  stillAt?: number;
  /** What the film shows, for screen readers. */
  videoLabel?: string;
};

export function Hero48({
  anchor,
  navigation,
  heading = "See the whole product in sixty seconds",
  description = "Acme turns a rough brief into a finished page. Watch one get built, start to publish.",
  primaryLabel = "Start free",
  primaryHref = "#",
  secondaryLabel = "Book a demo",
  secondaryHref = "#",
  videoSrc = "https://assets.shadcncraft.com/videos/shadcncraft-hero-2026-12-01.mp4",
  posterSrc,
  stillAt = 12,
  videoLabel = "A page being designed and published in Acme",
}: Hero48Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);

  // The film plays on its own unless the visitor prefers reduced motion; then it rests on a
  // frame from inside the film, never a blank opening frame, and waits for the play button.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.play().catch(() => setPlaying(false));
      return;
    }
    if (posterSrc) return;
    const rest = () => {
      video.currentTime = Math.min(stillAt, video.duration || stillAt);
      // The loop line rests where the film does; it only follows while playing.
      if (barRef.current && video.duration) {
        barRef.current.style.transform = `scaleX(${video.currentTime / video.duration})`;
      }
    };
    if (video.readyState >= 1) rest();
    else video.addEventListener("loadedmetadata", rest, { once: true });
    return () => video.removeEventListener("loadedmetadata", rest);
  }, [posterSrc, stillAt]);

  // The thin line along the bottom edge follows the loop while the film plays.
  useEffect(() => {
    if (!playing) return;
    let frame = requestAnimationFrame(function tick() {
      const video = videoRef.current;
      if (barRef.current && video?.duration) {
        barRef.current.style.transform = `scaleX(${video.currentTime / video.duration})`;
      }
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
    if (video.paused) video.play().catch(() => undefined);
  };

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => undefined);
    else video.pause();
  };

  return (
    // The film is dark under its scrim, so the whole hero takes the dark tokens.
    <div
      id={anchor}
      className="dark relative isolate flex min-h-svh flex-col overflow-hidden bg-black text-foreground"
    >
      <video
        ref={videoRef}
        src={videoSrc}
        poster={posterSrc}
        aria-label={videoLabel}
        muted
        loop
        playsInline
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="absolute inset-0 -z-20 size-full object-cover"
      />
      {/* Scrim: enough shade at the top for the navigation and at the foot for the copy. On a
          phone the copy fills more of the screen, so the shade rises further. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_bottom,rgb(0_0_0/0.7),rgb(0_0_0/0.3)_16%,rgb(0_0_0/0.6)_34%,rgb(0_0_0/0.92)_55%)] md:bg-[linear-gradient(to_bottom,rgb(0_0_0/0.78),rgb(0_0_0/0.5)_20%,rgb(0_0_0/0.55)_42%,rgb(0_0_0/0.92)_76%)]"
      />

      {navigation !== false && <TopNavigation3 {...navigation} />}

      <section className="flex flex-1 flex-col justify-end pt-16 pb-10 lg:pb-16">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-5 lg:flex-row lg:items-end lg:justify-between lg:px-8">
          <PageHeading className="max-w-3xl">
            <PageHeadingTitle className="font-medium lg:text-7xl max-md:text-4xl">
              {heading}
            </PageHeadingTitle>
            {description && (
              <PageHeadingBody className="text-foreground/80">
                {description}
              </PageHeadingBody>
            )}
            <PageHeadingActions>
              {primaryLabel && (
                <Button size="lg" asChild>
                  <a href={primaryHref}>{primaryLabel}</a>
                </Button>
              )}
              {secondaryLabel && (
                <Button
                  size="lg"
                  variant="outline"
                  className="bg-white/10 backdrop-blur-md"
                  asChild
                >
                  <a href={secondaryHref}>{secondaryLabel}</a>
                </Button>
              )}
            </PageHeadingActions>
          </PageHeading>

          {/* Film controls: sound first, since the film starts silent. */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={!muted}
              aria-label="Sound"
              className="flex h-11 items-center gap-2.5 rounded-full bg-white/10 ps-4 pe-5 text-sm font-medium ring-1 ring-white/20 backdrop-blur-md transition-colors outline-none hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white"
            >
              {muted ? (
                <IconPlaceholder
                  lucide="VolumeX"
                  tabler="IconVolumeOff"
                  hugeicons="VolumeMute01Icon"
                  phosphor="SpeakerXIcon"
                  remixicon="RiVolumeMuteLine"
                  className="size-4"
                  aria-hidden
                />
              ) : (
                // Three bars that move while the sound is on.
                <span aria-hidden className="flex h-4 w-4 items-end justify-between">
                  {[0, 1, 2].map((bar) => (
                    <span
                      key={bar}
                      className={cn(
                        "w-1 origin-bottom rounded-full bg-current",
                        playing
                          ? "h-full animate-[hero-48-bar_0.9s_ease-in-out_infinite] motion-reduce:animate-none"
                          : "h-1.5"
                      )}
                      style={{ animationDelay: `${bar * -0.3}s` }}
                    />
                  ))}
                </span>
              )}
              {muted ? "Turn sound on" : "Sound on"}
            </button>
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "Pause the film" : "Play the film"}
              className="flex size-11 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/20 backdrop-blur-md transition-colors outline-none hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white"
            >
              {playing ? (
                <IconPlaceholder
                  lucide="Pause"
                  tabler="IconPlayerPause"
                  hugeicons="PauseIcon"
                  phosphor="PauseIcon"
                  remixicon="RiPauseLine"
                  className="size-4"
                  aria-hidden
                />
              ) : (
                <IconPlaceholder
                  lucide="Play"
                  tabler="IconPlayerPlay"
                  hugeicons="PlayIcon"
                  phosphor="PlayIcon"
                  remixicon="RiPlayLine"
                  className="size-4"
                  aria-hidden
                />
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Where the loop is. */}
      <div aria-hidden className="h-0.5 w-full bg-white/15" dir="ltr">
        <span ref={barRef} className="block h-full origin-left scale-x-0 bg-white/80" />
      </div>

      <style>{`@keyframes hero-48-bar { 0%, 100% { transform: scaleY(0.35); } 50% { transform: scaleY(1); } }`}</style>
    </div>
  );
}
