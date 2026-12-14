"use client";

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

/* Slider tone family: 5 semantically toned sliders (info / success / warning /
   danger / muted). A self-sufficient structure: a track div + a fill div + a thumb
   button. Pointer dragging (clientX within the track rect, with capture on the
   track) AND keyboard (arrows, Shift+arrow for a large step, Home/End). Color comes
   ONLY from tokens, via alpha color-mix. Every root carries data-tone; the invalid
   appearance uses the ai2 danger token. */

export type StyledSize = "sm" | "md" | "lg" | "xl";

type Tone = "info" | "success" | "warning" | "danger" | "muted";

const trackHeight: Record<StyledSize, string> = {
  sm: "h-1",
  md: "h-1.5",
  lg: "h-2.5",
  xl: "h-3.5",
};
const thumbSize: Record<StyledSize, string> = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
  xl: "size-6",
};

const rootBase =
  "relative flex w-56 max-w-full touch-none select-none items-center outline-none";
/* Basparmak 24px altinda: gorunmez dokunma alani genisletmesi zorunlu. */
const thumbBase =
  "absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background shadow-sm outline-none after:absolute after:-inset-1.5 after:content-[''] focus-visible:ring-[3px] focus-visible:ring-ring/50";

const toneFill: Record<Tone, string> = {
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  muted: "bg-muted-foreground",
};
const toneThumb: Record<Tone, string> = {
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  muted: "bg-muted-foreground",
};
/* The track is a very low-intensity form of the tone (alpha via color-mix only). */
const toneTrack: Record<Tone, string> = {
  info: "[background-color:color-mix(in_oklab,var(--info)_18%,transparent)]",
  success:
    "[background-color:color-mix(in_oklab,var(--success)_18%,transparent)]",
  warning:
    "[background-color:color-mix(in_oklab,var(--warning)_18%,transparent)]",
  danger:
    "[background-color:color-mix(in_oklab,var(--danger)_18%,transparent)]",
  muted: "bg-secondary",
};

export type ToneSliderProps = {
  className?: string;
  size?: StyledSize;
  min?: number;
  max?: number;
  step?: number;
  value?: number;
  defaultValue?: number;
  onValueChange?: (v: number) => void;
};

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

/* Shared horizontal slider behaviour: controlled/uncontrolled value, pointer,
   keyboard. */
function useSlider(props: ToneSliderProps) {
  const {
    value,
    defaultValue = 55,
    onValueChange,
    min = 0,
    max = 100,
    step = 1,
  } = props;
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [internal, setInternal] = React.useState(() =>
    clamp(defaultValue, min, max),
  );
  const [dragging, setDragging] = React.useState(false);
  const current = value !== undefined ? clamp(value, min, max) : internal;

  const commit = React.useCallback(
    (next: number) => {
      const c = clamp(Math.round(next / step) * step, min, max);
      if (value === undefined) setInternal(c);
      onValueChange?.(c);
    },
    [max, min, onValueChange, step, value],
  );

  const fromClientX = React.useCallback(
    (clientX: number) => {
      const el = trackRef.current;
      if (!el) return current;
      const rect = el.getBoundingClientRect();
      const ratio = rect.width > 0 ? (clientX - rect.left) / rect.width : 0;
      return min + clamp(ratio, 0, 1) * (max - min);
    },
    [current, max, min],
  );

  const onPointerDown = React.useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      trackRef.current?.setPointerCapture?.(e.pointerId);
      setDragging(true);
      commit(fromClientX(e.clientX));
    },
    [commit, fromClientX],
  );

  const onThumbPointerDown = React.useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    trackRef.current?.setPointerCapture?.(e.pointerId);
    setDragging(true);
  }, []);

  const onPointerMove = React.useCallback(
    (e: React.PointerEvent) => {
      if (!dragging) return;
      commit(fromClientX(e.clientX));
    },
    [commit, dragging, fromClientX],
  );

  const onPointerUp = React.useCallback((e: React.PointerEvent) => {
    trackRef.current?.releasePointerCapture?.(e.pointerId);
    setDragging(false);
  }, []);

  const onKeyDown = React.useCallback(
    (e: React.KeyboardEvent) => {
      const delta = e.shiftKey ? step * 10 : step;
      let next = current;
      if (e.key === "ArrowLeft" || e.key === "ArrowDown")
        next = current - delta;
      else if (e.key === "ArrowRight" || e.key === "ArrowUp")
        next = current + delta;
      else if (e.key === "Home") next = min;
      else if (e.key === "End") next = max;
      else return;
      e.preventDefault();
      commit(next);
    },
    [commit, current, max, min, step],
  );

  const pct = max > min ? ((current - min) / (max - min)) * 100 : 0;

  return {
    trackRef,
    current,
    pct,
    dragging,
    min,
    max,
    onPointerDown,
    onThumbPointerDown,
    onPointerMove,
    onPointerUp,
    onKeyDown,
  };
}

/* A single body: only the tone classes change. The state lives in this component and
   is never inside a conditional subtree. */
function SemanticSlider({
  tone,
  label,
  className,
  size = "md",
  ...rest
}: ToneSliderProps & { tone: Tone; label: string }) {
  const reduce = useReducedMotion();
  const s = useSlider(rest);
  return (
    <div
      data-slot="styled-slider"
      data-tone={tone}
      className={cn(rootBase, className)}
    >
      <div
        ref={s.trackRef}
        onPointerDown={s.onPointerDown}
        onPointerMove={s.onPointerMove}
        onPointerUp={s.onPointerUp}
        className={cn(
          "relative w-full cursor-pointer rounded-full",
          toneTrack[tone],
          trackHeight[size],
        )}
      >
        <div
          className={cn(
            "absolute inset-y-0 left-0 rounded-full",
            toneFill[tone],
          )}
          style={{ width: `${s.pct}%` }}
        />
        <motion.button
          type="button"
          data-slot="styled-slider-thumb"
          role="slider"
          aria-label={label}
          aria-valuenow={Math.round(s.current)}
          aria-valuemin={s.min}
          aria-valuemax={s.max}
          aria-orientation="horizontal"
          tabIndex={0}
          onPointerDown={s.onThumbPointerDown}
          onKeyDown={s.onKeyDown}
          className={cn(thumbBase, thumbSize[size], toneThumb[tone])}
          style={{ left: `${s.pct}%` }}
          animate={{ scale: !reduce && s.dragging ? 1.18 : 1 }}
          transition={
            reduce
              ? { duration: 0 }
              : {
                  type: "spring" as const,
                  stiffness: 500,
                  damping: 30,
                  mass: 0.6,
                }
          }
        />
      </div>
    </div>
  );
}

/* Info: bilgilendirici mavi ton. */
export function InfoSlider(props: ToneSliderProps) {
  return <SemanticSlider tone="info" label="Info value" {...props} />;
}

/* Success: olumlu yesil ton. */
export function SuccessSlider(props: ToneSliderProps) {
  return <SemanticSlider tone="success" label="Success value" {...props} />;
}

/* Warning: uyari tonu. */
export function WarningSlider(props: ToneSliderProps) {
  return <SemanticSlider tone="warning" label="Warning value" {...props} />;
}

/* Danger: only the ai2 danger token is used. */
export function DangerSlider(props: ToneSliderProps) {
  return <SemanticSlider tone="danger" label="Danger value" {...props} />;
}

/* Muted: notr, dusuk vurgulu ton. */
export function MutedSlider(props: ToneSliderProps) {
  return <SemanticSlider tone="muted" label="Value" {...props} />;
}

export default InfoSlider;
