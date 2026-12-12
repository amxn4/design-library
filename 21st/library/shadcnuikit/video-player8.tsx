"use client";

import * as React from "react";
import { CheckCircle2Icon, CircleIcon, PlayCircleIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  VideoPlayer,
  VideoPlayerCaptionsButton,
  VideoPlayerControlBar,
  VideoPlayerControls,
  VideoPlayerDefaultOverlays,
  VideoPlayerFullscreenButton,
  VideoPlayerPipButton,
  VideoPlayerPlayButton,
  VideoPlayerSeek,
  VideoPlayerSeekButton,
  VideoPlayerSettings,
  VideoPlayerSpacer,
  VideoPlayerTimeDisplay,
  VideoPlayerVideo,
  VideoPlayerVolume,
  createVideoPlayerController,
  formatTime,
} from "@/components/ui/video-player";
import { cn } from "@/lib/utils";

type Lesson = {
  id: string;
  title: string;
  summary: string;
  duration: number;
  src: string;
  poster?: string;
  captions?: boolean;
};

const lessons: Lesson[] = [
  {
    id: "staging",
    title: "Staging a character entrance",
    summary: "How a 33 second trailer introduces its hero with title cards and three quick shots. Turn on captions to follow the beats.",
    duration: 33,
    src: "https://upload.wikimedia.org/wikipedia/commons/transcoded/1/18/Big_Buck_Bunny_Trailer_1080p.ogv/Big_Buck_Bunny_Trailer_1080p.ogv.720p.vp9.webm",
    poster: "https://media.w3.org/2010/05/bunny/poster.png",
    captions: true,
  },
  {
    id: "mood",
    title: "Building mood with light",
    summary: "Cold key lights, warm fills and the moment the palette flips. Pause on each shot and note the contrast.",
    duration: 52,
    src: "https://media.w3.org/2010/05/sintel/trailer.mp4",
    poster: "https://media.w3.org/2010/05/sintel/poster.png",
  },
  {
    id: "macro",
    title: "Shooting macro b-roll",
    summary: "A five second insert shot can carry a whole scene. Watch how shallow focus keeps the eye on one petal.",
    duration: 5,
    src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
  },
  {
    id: "cutaways",
    title: "Handheld cutaways",
    summary: "Short handheld clips give an edit breathing room. Notice how the slight camera shake reads as presence.",
    duration: 6,
    src: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/friday.mp4",
  },
];

export default function VideoPlayerCourseLesson() {
  const [controller] = React.useState(createVideoPlayerController);
  const [activeId, setActiveId] = React.useState("mood");
  const [watched, setWatched] = React.useState<Record<string, number>>({ staging: 1 });
  const autoplay = React.useRef(false);

  const index = lessons.findIndex((lesson) => lesson.id === activeId);
  const lesson = lessons[index];
  const next = lessons[index + 1];
  const done = lessons.filter((item) => (watched[item.id] ?? 0) >= 0.95).length;

  React.useEffect(() => {
    if (!autoplay.current) return;
    autoplay.current = false;
    controller.play();
  }, [activeId, controller]);

  const open = (id: string) => {
    if (id === activeId) return;
    autoplay.current = true;
    setActiveId(id);
  };

  const complete = () => setWatched((current) => ({ ...current, [lesson.id]: 1 }));

  return (
    <div className="grid w-full max-w-5xl gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <article className="min-w-0 space-y-4">
        <VideoPlayer
          label={`Lesson ${index + 1}: ${lesson.title}`}
          controller={controller}
          defaultCaptions
          onTimeUpdate={(time, duration) => {
            if (!duration) return;
            setWatched((current) =>
              (current[lesson.id] ?? 0) >= time / duration ? current : { ...current, [lesson.id]: time / duration },
            );
          }}
          onEnded={complete}
        >
          <VideoPlayerVideo src={lesson.src} poster={lesson.poster}>
            {lesson.captions ? (
              <track kind="subtitles" src="/media/video-player/big-buck-bunny-trailer.en.vtt" srcLang="en" label="English (CC)" />
            ) : null}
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
              <VideoPlayerPipButton className="hidden @md:inline-flex" />
              <VideoPlayerFullscreenButton />
            </VideoPlayerControlBar>
          </VideoPlayerControls>
        </VideoPlayer>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
              Lesson {index + 1} of {lessons.length}
            </p>
            <h3 className="text-lg font-semibold">{lesson.title}</h3>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={complete} disabled={(watched[lesson.id] ?? 0) >= 0.95}>
              <CheckCircle2Icon aria-hidden="true" />
              {(watched[lesson.id] ?? 0) >= 0.95 ? "Completed" : "Mark complete"}
            </Button>
            {next ? (
              <Button size="sm" onClick={() => open(next.id)}>
                Next lesson
              </Button>
            ) : null}
          </div>
        </div>
        <p className="text-muted-foreground max-w-prose text-sm">{lesson.summary}</p>
      </article>
      <aside aria-labelledby="course-outline" className="bg-card h-fit rounded-xl border">
        <div className="space-y-3 border-b p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 id="course-outline" className="text-sm font-semibold">
              Story and Animation Basics
            </h3>
            <Badge variant="secondary">
              {done}/{lessons.length}
            </Badge>
          </div>
          <Progress value={(done / lessons.length) * 100} aria-label="Course progress" />
        </div>
        <ol className="space-y-1 p-2">
          {lessons.map((item, position) => {
            const progress = watched[item.id] ?? 0;
            const current = item.id === activeId;
            const finished = progress >= 0.95;
            return (
              <li key={item.id}>
                <Button
                  variant="ghost"
                  aria-current={current ? "step" : undefined}
                  onClick={() => open(item.id)}
                  className={cn(
                    "h-auto w-full items-start justify-start gap-3 p-2.5 text-start font-normal whitespace-normal",
                    current && "bg-muted",
                  )}
                >
                  {finished ? (
                    <CheckCircle2Icon aria-hidden="true" className="text-foreground mt-0.5" />
                  ) : current ? (
                    <PlayCircleIcon aria-hidden="true" className="text-foreground mt-0.5" />
                  ) : (
                    <CircleIcon aria-hidden="true" className="text-muted-foreground mt-0.5" />
                  )}
                  <span className="min-w-0 flex-1 space-y-1.5">
                    <span className="block text-sm leading-tight font-medium">
                      {position + 1}. {item.title}
                    </span>
                    <span className="text-muted-foreground flex items-center gap-2 text-xs tabular-nums">
                      {formatTime(item.duration)}
                      {finished ? <span className="sr-only">Completed</span> : null}
                      {!finished && progress > 0 ? (
                        <Progress value={progress * 100} aria-label={`${item.title} progress`} className="h-1 flex-1" />
                      ) : null}
                    </span>
                  </span>
                </Button>
              </li>
            );
          })}
        </ol>
      </aside>
    </div>
  );
}
