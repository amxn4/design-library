"use client";

import * as React from "react";
import { ListVideoIcon, PlayIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  VideoPlayer,
  VideoPlayerControlBar,
  VideoPlayerControls,
  VideoPlayerDefaultOverlays,
  VideoPlayerFullscreenButton,
  VideoPlayerPlayButton,
  VideoPlayerSeek,
  VideoPlayerSettings,
  VideoPlayerSpacer,
  VideoPlayerTimeDisplay,
  VideoPlayerVideo,
  VideoPlayerVolume,
  createVideoPlayerController,
  formatTime,
  type VideoPlayerChapter,
} from "@/components/ui/video-player";
import { cn } from "@/lib/utils";

type Episode = {
  id: string;
  title: string;
  studio: string;
  duration: number;
  src: string;
  poster?: string;
  chapters?: VideoPlayerChapter[];
};

const episodes: Episode[] = [
  {
    id: "big-buck-bunny",
    title: "Big Buck Bunny (trailer)",
    studio: "Blender Foundation",
    duration: 33,
    src: "https://upload.wikimedia.org/wikipedia/commons/transcoded/1/18/Big_Buck_Bunny_Trailer_1080p.ogv/Big_Buck_Bunny_Trailer_1080p.ogv.720p.vp9.webm",
    poster: "https://media.w3.org/2010/05/bunny/poster.png",
    chapters: [
      { start: 0, title: "Opening titles" },
      { start: 4, title: "The meadow" },
      { start: 12, title: "Three rodents" },
      { start: 18, title: "The payback" },
      { start: 26, title: "Title card" },
    ],
  },
  {
    id: "sintel",
    title: "Sintel (trailer)",
    studio: "Blender Foundation",
    duration: 52,
    src: "https://media.w3.org/2010/05/sintel/trailer.mp4",
    poster: "https://media.w3.org/2010/05/sintel/poster.png",
    chapters: [
      { start: 0, title: "Snowy pass" },
      { start: 12, title: "The village" },
      { start: 24, title: "Dragon hunt" },
      { start: 36, title: "The desert" },
      { start: 40, title: "Title and credits" },
    ],
  },
  {
    id: "bloom",
    title: "Bloom (macro clip)",
    studio: "MDN sample media",
    duration: 5,
    src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
  },
  {
    id: "friday",
    title: "Friday (street clip)",
    studio: "MDN sample media",
    duration: 6,
    src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/friday.mp4",
  },
];

export default function VideoPlayerPlaylist() {
  const [controller] = React.useState(createVideoPlayerController);
  const [active, setActive] = React.useState(episodes[0]);
  const [time, setTime] = React.useState(0);
  const autoplay = React.useRef(false);

  React.useEffect(() => {
    if (!autoplay.current) return;
    autoplay.current = false;
    controller.play();
  }, [active, controller]);

  const select = (episode: Episode) => {
    if (episode.id === active.id) return;
    autoplay.current = true;
    setTime(0);
    setActive(episode);
  };

  const currentChapter = active.chapters?.reduce<VideoPlayerChapter | undefined>(
    (found, chapter) => (chapter.start <= time ? chapter : found),
    undefined,
  );

  const next = episodes[episodes.findIndex((episode) => episode.id === active.id) + 1];

  return (
    <div className="grid w-full max-w-5xl gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="min-w-0 space-y-3">
        <VideoPlayer
          label={active.title}
          controller={controller}
          onTimeUpdate={(current) => setTime(current)}
          onEnded={() => next && select(next)}
        >
          <VideoPlayerVideo src={active.src} poster={active.poster} />
          <VideoPlayerDefaultOverlays />
          <VideoPlayerControls>
            <VideoPlayerSeek chapters={active.chapters} />
            <VideoPlayerControlBar>
              <VideoPlayerPlayButton />
              <VideoPlayerVolume />
              <VideoPlayerTimeDisplay />
              {currentChapter ? (
                <span className="hidden truncate text-sm text-white/80 @lg:inline">
                  <span aria-hidden="true" className="px-1.5 text-white/50">
                    ·
                  </span>
                  {currentChapter.title}
                </span>
              ) : null}
              <VideoPlayerSpacer />
              <VideoPlayerSettings />
              <VideoPlayerFullscreenButton />
            </VideoPlayerControlBar>
          </VideoPlayerControls>
        </VideoPlayer>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold">{active.title}</h3>
            <p className="text-muted-foreground text-sm">{active.studio}</p>
          </div>
          {next ? (
            <Button variant="outline" size="sm" onClick={() => select(next)}>
              Up next: {next.title}
            </Button>
          ) : null}
        </div>
        {active.chapters ? (
          <ScrollArea className="w-full">
            <ul aria-label="Chapters" className="flex gap-2 pb-3">
              {active.chapters.map((chapter, index) => {
                const current = chapter === currentChapter;
                return (
                  <li key={chapter.start} className="shrink-0">
                    <Button
                      variant={current ? "secondary" : "ghost"}
                      size="sm"
                      aria-current={current ? "true" : undefined}
                      onClick={() => {
                        controller.seek(chapter.start);
                        controller.play();
                      }}
                      className="h-auto flex-col items-start gap-0 px-3 py-1.5"
                    >
                      <span className="text-muted-foreground text-xs tabular-nums">
                        {index + 1}. {formatTime(chapter.start)}
                      </span>
                      <span>{chapter.title}</span>
                    </Button>
                  </li>
                );
              })}
            </ul>
          </ScrollArea>
        ) : null}
      </div>
      <section aria-labelledby="playlist-title" className="bg-card rounded-xl border">
        <header className="flex items-center justify-between border-b px-4 py-3">
          <h3 id="playlist-title" className="flex items-center gap-2 text-sm font-semibold">
            <ListVideoIcon aria-hidden="true" className="text-muted-foreground size-4" />
            Short clips
          </h3>
          <Badge variant="secondary">{episodes.length} videos</Badge>
        </header>
        <ol className="space-y-1 p-2">
          {episodes.map((episode, index) => {
            const current = episode.id === active.id;
            return (
              <li key={episode.id}>
                <Button
                  variant="ghost"
                  aria-current={current ? "true" : undefined}
                  onClick={() => select(episode)}
                  className={cn(
                    "h-auto w-full justify-start gap-3 p-2 text-start font-normal whitespace-normal",
                    current && "bg-muted",
                  )}
                >
                  <span className="text-muted-foreground w-4 text-center text-xs tabular-nums">
                    {current ? <PlayIcon aria-hidden="true" className="fill-foreground text-foreground size-3" /> : index + 1}
                  </span>
                  <span className="relative aspect-video w-24 shrink-0 overflow-hidden rounded-md bg-black">
                    {episode.poster ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={episode.poster} alt="" className="size-full object-cover" />
                    ) : (
                      <video
                        src={`${episode.src}#t=1`}
                        muted
                        playsInline
                        preload="metadata"
                        aria-hidden="true"
                        tabIndex={-1}
                        className="pointer-events-none size-full object-cover"
                      />
                    )}
                    <span className="absolute end-1 bottom-1 rounded bg-black/75 px-1 text-[10px] font-medium text-white tabular-nums">
                      {formatTime(episode.duration)}
                    </span>
                  </span>
                  <span className="min-w-0 space-y-0.5">
                    <span className="line-clamp-2 text-sm leading-tight font-medium">{episode.title}</span>
                    <span className="text-muted-foreground block text-xs">{episode.studio}</span>
                  </span>
                </Button>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
