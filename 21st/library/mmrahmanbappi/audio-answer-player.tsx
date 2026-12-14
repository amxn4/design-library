"use client";

import * as React from "react";

export interface AudioAnswerPlayerProps {
  /** Card title */
  title?: string;
  /** Helper text under the title */
  description?: string;
  /** Transcript sentences highlighted in sync with playback */
  sentences?: string[];
  /** Total duration in seconds of the simulated/real timeline */
  duration?: number;
  className?: string;
}

function fmt(s: number) {
  const sec = Math.floor(s);
  return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
}

export default function AudioAnswerPlayer({
  title = "Listen to the answer",
  description = "Connect this to the audio file from your speech service.",
  sentences = [
    "Water boils at 100 degrees Celsius at sea level.",
    "At higher places the air pressure is lower,",
    "so water boils at a lower temperature.",
    "In a city at 3,000 metres it boils near 90 degrees.",
  ],
  duration = 18,
  className,
}: AudioAnswerPlayerProps) {
  const [pos, setPos] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [rate, setRate] = React.useState(1);

  const rateRef = React.useRef(rate);
  React.useEffect(() => {
    rateRef.current = rate;
  }, [rate]);

  const durationRef = React.useRef(duration);
  React.useEffect(() => {
    durationRef.current = duration;
  }, [duration]);

  const lastRef = React.useRef(0);
  const rafRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    if (!playing) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    lastRef.current = 0;
    function loop(ts: number) {
      if (lastRef.current) {
        setPos((p) => {
          const dur = durationRef.current;
          const next = p + ((ts - lastRef.current) / 1000) * rateRef.current;
          if (next >= dur) {
            setPlaying(false);
            return dur;
          }
          return next;
        });
      }
      lastRef.current = ts;
      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [playing]);

  function togglePlay() {
    setPlaying((prev) => {
      const next = !prev;
      if (next) {
        setPos((p) => (p >= duration ? 0 : p));
      }
      return next;
    });
  }

  function onSeek(e: React.ChangeEvent<HTMLInputElement>) {
    const v = Number(e.target.value);
    setPos((v / 1000) * duration);
  }

  function cycleRate() {
    setRate((r) => (r === 1 ? 1.5 : r === 1.5 ? 2 : 1));
  }

  const seekValue = Math.round((pos / duration) * 1000);
  const timeText = fmt(pos) + " / " + fmt(duration);
  const k = Math.min(
    sentences.length - 1,
    Math.floor((pos / duration) * sentences.length),
  );

  return (
    <div className={"wrap" + (className ? " " + className : "")}>
      <div className="card">
        <h2>{title}</h2>
        <p className="muted" style={{ margin: 0 }}>
          {description}
        </p>
        <div className="pl">
          <button
            className="pp"
            type="button"
            aria-label={playing ? "Pause" : "Play"}
            onClick={togglePlay}
          >
            {playing ? (
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="currentColor"
                aria-hidden="true"
              >
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>
          <label className="sr" htmlFor="audio-answer-player-seek">
            Position
          </label>
          <input
            className="seek"
            id="audio-answer-player-seek"
            type="range"
            min={0}
            max={1000}
            value={seekValue}
            onChange={onSeek}
            aria-valuetext={fmt(pos) + " of " + fmt(duration)}
          />
          <span className="muted num">{timeText}</span>
          <button
            className="sp"
            type="button"
            aria-label={"Playback speed " + rate + " times"}
            onClick={cycleRate}
          >
            {rate}x
          </button>
        </div>
        <p className="txt">
          {sentences.map((s, i) => (
            <span
              key={i}
              className={
                (playing && i === k) || (!playing && pos > 0 && i === k)
                  ? "on"
                  : undefined
              }
            >
              {s + " "}
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
