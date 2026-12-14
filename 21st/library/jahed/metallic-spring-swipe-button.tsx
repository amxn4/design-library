import * as React from "react";
import { ArrowRight, Check } from "lucide-react";

/**
 * Portable `cn` utility (maps directly to `@/lib/utils` when copied into 21st.dev `src/components/ui/component.tsx`).
 */
function cn(...classes: Array<string | undefined | null | false>) {
  return classes.filter(Boolean).join(" ");
}

/**
 * Local 21st.dev shadcn / Tailwind v4 CSS Variable Tokens.
 * Uses `color-mix(in oklch, var(--primary) ..., var(--primary-foreground) ...)` so the button
 * renders as the exact 1:1 deep charcoal + brushed metallic capsule in light mode (`--primary: oklch(0.205 0 0)`)
 * AND auto-inverts cleanly in `.dark` mode (`--primary: oklch(0.985 0 0)`).
 */
const SWIPE_BUTTON_TOKENS = {
  "--sb-track-top":
    "color-mix(in oklch, var(--primary, #1b1b1d) 97%, var(--primary-foreground, #ffffff) 3%)",
  "--sb-track-bottom": "var(--primary, #171719)",
  "--sb-thumb-left":
    "color-mix(in oklch, var(--primary, #19191b) 47%, var(--primary-foreground, #ffffff) 53%)",
  "--sb-thumb-mid":
    "color-mix(in oklch, var(--primary, #19191b) 59%, var(--primary-foreground, #ffffff) 41%)",
  "--sb-thumb-right":
    "color-mix(in oklch, var(--primary, #19191b) 71%, var(--primary-foreground, #ffffff) 29%)",
  "--sb-rim-top":
    "color-mix(in oklch, var(--primary-foreground, #ffffff) 44%, transparent)",
  "--sb-rim-all":
    "color-mix(in oklch, var(--primary-foreground, #ffffff) 20%, transparent)",
  "--sb-shimmer-dim":
    "color-mix(in oklch, var(--primary-foreground, #ffffff) 52%, transparent)",
  "--sb-shimmer-bright":
    "color-mix(in oklch, var(--primary-foreground, #ffffff) 98%, transparent)",
  "--sb-icon": "var(--primary-foreground, #ffffff)",
} as React.CSSProperties;

export interface SwipeButtonProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** Centered label text inside the pill track */
  label?: string;
  /** Fired when the swipe reaches 100% and begins the completion sequence */
  onComplete?: () => void;
  /** Fired with normalized [0..1] progress during drag or spring motion */
  onProgressChange?: (progress: number) => void;
  /** Automatically restore the pill to idle after completion blur (ms). Pass `null` or `0` to stay dissolved. */
  autoResetDelay?: number | null;
  /** Disable pointer & keyboard interaction */
  disabled?: boolean;
}

const INSET_PX = 4;
const BASE_THUMB_PX = 48;
const MIN_SQUISH_PX = 27.5; // ~57% of 48px -> narrow vertical stadium oval on left-wall impact

// Dual-regime spring constants:
// 1) Positive domain (x >= 0): brisk return velocity toward left wall
const RETURN_STIFFNESS = 540;
const RETURN_DAMPING = 24;
// 2) Negative wall-compression domain (x < 0): critically damped (zeta = 64 / (2 * sqrt(1024)) = 1.0)
//    so the capsule squishes smoothly into ~28px and rebounds monotonically to 48px with ZERO rightward bounce.
const WALL_STIFFNESS = 1024;
const WALL_DAMPING = 64;

const clamp = (v: number, min: number, max: number) =>
  v < min ? min : v > max ? max : v;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

type InteractionMode =
  | "idle"
  | "dragging"
  | "springing"
  | "auto-swiping"
  | "completing"
  | "completed"
  | "restoring";

/**
 * `SwipeButton` — 21st.dev Library-Ready Component (`src/components/ui/component.tsx`)
 */
const SwipeButton = React.forwardRef<HTMLDivElement, SwipeButtonProps>(
  (
    {
      className,
      style,
      label = "Swipe to send",
      onComplete,
      onProgressChange,
      autoResetDelay = 1600,
      disabled = false,
      ...props
    },
    forwardedRef
  ) => {
    const trackRef = React.useRef<HTMLDivElement | null>(null);
    const thumbRef = React.useRef<HTMLDivElement | null>(null);
    const darkMergeRef = React.useRef<HTMLDivElement | null>(null);
    const labelRef = React.useRef<HTMLSpanElement | null>(null);
    const arrowWrapRef = React.useRef<HTMLSpanElement | null>(null);
    const checkWrapRef = React.useRef<HTMLSpanElement | null>(null);

    // Combine forwardedRef + internal trackRef
    const setTrackRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        trackRef.current = node;
        if (typeof forwardedRef === "function") {
          forwardedRef(node);
        } else if (forwardedRef) {
          (
            forwardedRef as React.MutableRefObject<HTMLDivElement | null>
          ).current = node;
        }
      },
      [forwardedRef]
    );

    // Mutable physics state stored in refs for zero-allocation 120Hz rAF updates
    const stateRef = React.useRef({
      mode: "idle" as InteractionMode,
      pos: 0, // Normalized travel: [0..1] across maxTravel, dips negative (~ -0.072) during left-wall squish
      vel: 0, // Normalized velocity (units / sec)
      maxTravel: 286, // Dynamically measured: innerWidth (334) - BASE_THUMB_PX (48) = 286
      pointerId: null as number | null,
      dragStartX: 0,
      dragStartPos: 0,
      phaseStartTime: 0,
      snapFromPos: 1,
      rafId: 0 as number,
      lastTime: 0,
      resetTimer: 0 as number,
    });

    // Latest callback refs so rAF loop never captures stale closures
    const callbacksRef = React.useRef({
      onComplete,
      onProgressChange,
      autoResetDelay,
    });
    callbacksRef.current = { onComplete, onProgressChange, autoResetDelay };

    // Measure logical maxTravel whenever container resizes
    const measureTrack = React.useCallback(() => {
      const el = trackRef.current;
      if (!el) return 286;
      const logicalWidth = el.offsetWidth || 342;
      const innerMax = Math.max(
        BASE_THUMB_PX,
        logicalWidth - INSET_PX * 2
      );
      const travel = Math.max(1, innerMax - BASE_THUMB_PX);
      stateRef.current.maxTravel = travel;
      return travel;
    }, []);

    // Direct DOM painter for zero-React-re-render 120fps smoothness
    const applyVisuals = React.useCallback((pos: number) => {
      const s = stateRef.current;
      const thumb = thumbRef.current;
      const labelEl = labelRef.current;
      const track = trackRef.current;
      if (!thumb || !track) return;

      const maxThumbWidth = BASE_THUMB_PX + s.maxTravel;
      const rawWidth = BASE_THUMB_PX + pos * s.maxTravel;
      const clampedWidth = clamp(rawWidth, MIN_SQUISH_PX, maxThumbWidth);

      thumb.style.width = `${clampedWidth.toFixed(2)}px`;

      const normProgress = clamp(pos, 0, 1);
      track.setAttribute(
        "aria-valuenow",
        String(Math.round(normProgress * 100))
      );

      // Fade label smoothly from 1 down to 0 by 58% drag progress
      if (labelEl) {
        const labelOpacity = clamp(
          1 - Math.max(0, normProgress - 0.06) / 0.52,
          0,
          1
        );
        labelEl.style.opacity = labelOpacity.toFixed(3);
      }

      callbacksRef.current.onProgressChange?.(normProgress);
    }, []);

    // Reset internal completion layers cleanly before fading back in
    const resetInnerLayers = React.useCallback(() => {
      if (darkMergeRef.current) {
        darkMergeRef.current.style.opacity = "0";
      }
      if (thumbRef.current) {
        thumbRef.current.style.boxShadow =
          "inset 0 1px 0.75px var(--sb-rim-top), inset 0 0 0 1px var(--sb-rim-all), 0 2px 6px rgba(0, 0, 0, 0.36)";
      }
      if (arrowWrapRef.current) {
        arrowWrapRef.current.style.opacity = "1";
        arrowWrapRef.current.style.transform = "translateX(0px) scale(1)";
      }
      if (checkWrapRef.current) {
        checkWrapRef.current.style.opacity = "0";
        checkWrapRef.current.style.transform = "scale(0.72)";
      }
    }, []);

    // Start or continue the 120Hz rAF physics & timeline loop
    const ensureLoop = React.useCallback(() => {
      const s = stateRef.current;
      if (s.rafId) return;

      s.lastTime = performance.now();

      const tick = (now: number) => {
        const rawDt = (now - s.lastTime) * 0.001;
        s.lastTime = now;
        const dt = Math.min(rawDt, 0.032);

        if (s.mode === "springing") {
          // 4x sub-stepping for exact continuous boundary handoff at pos === 0
          const steps = 4;
          const subDt = dt / steps;
          for (let i = 0; i < steps; i++) {
            const k = s.pos >= 0 ? RETURN_STIFFNESS : WALL_STIFFNESS;
            const c = s.pos >= 0 ? RETURN_DAMPING : WALL_DAMPING;
            const accel = -k * s.pos - c * s.vel;
            s.vel += accel * subDt;
            s.pos += s.vel * subDt;
          }

          applyVisuals(s.pos);

          if (Math.abs(s.pos) < 0.00045 && Math.abs(s.vel) < 0.0035) {
            s.pos = 0;
            s.vel = 0;
            s.mode = "idle";
            applyVisuals(0);
            s.rafId = 0;
            return;
          }
        } else if (s.mode === "auto-swiping") {
          // Smooth keyboard-triggered full swipe (Enter / Space)
          const elapsed = now - s.phaseStartTime;
          const t = clamp(elapsed / 420, 0, 1);
          s.pos = lerp(s.snapFromPos, 1, easeInOutCubic(t));
          applyVisuals(s.pos);

          if (t >= 1) {
            beginCompletion(now);
          }
        } else if (s.mode === "completing") {
          const elapsed = now - s.phaseStartTime;

          // Snap capsule cleanly to 100% inner width in first 45ms
          s.pos = lerp(s.snapFromPos, 1, clamp(elapsed / 45, 0, 1));
          applyVisuals(s.pos);

          // Stage 1 (0 - 150ms): Right-cap ArrowRight morphs into subtle Check (peak opacity 0.45)
          // while metallic capsule gradient & rim merge into unified solid charcoal pill
          const arrowOut = smoothstep(0, 95, elapsed);
          if (arrowWrapRef.current) {
            arrowWrapRef.current.style.opacity = (1 - arrowOut).toFixed(3);
            arrowWrapRef.current.style.transform = `translateX(${(
              arrowOut * 3.5
            ).toFixed(2)}px) scale(${(1 - arrowOut * 0.24).toFixed(3)})`;
          }

          const checkIn = smoothstep(15, 100, elapsed);
          const checkOut = 1 - smoothstep(110, 175, elapsed);
          if (checkWrapRef.current) {
            checkWrapRef.current.style.opacity = (
              0.48 *
              checkIn *
              checkOut
            ).toFixed(3);
            checkWrapRef.current.style.transform = `scale(${lerp(
              0.72,
              1,
              checkIn
            ).toFixed(3)})`;
          }

          const mergeT = smoothstep(30, 150, elapsed);
          if (darkMergeRef.current) {
            darkMergeRef.current.style.opacity = mergeT.toFixed(3);
          }
          if (thumbRef.current) {
            const rimFade = 1 - mergeT;
            thumbRef.current.style.boxShadow =
              rimFade <= 0.01
                ? "none"
                : `inset 0 1px 0.75px color-mix(in oklch, var(--primary-foreground, #ffffff) ${(
                    44 * rimFade
                  ).toFixed(
                    1
                  )}%, transparent), inset 0 0 0 1px color-mix(in oklch, var(--primary-foreground, #ffffff) ${(
                    20 * rimFade
                  ).toFixed(1)}%, transparent), 0 2px 6px rgba(0, 0, 0, ${(
                    0.36 * rimFade
                  ).toFixed(3)})`;
          }

          // Stage 2 (140 - 520ms): Entire unified dark pill dissolves into atmospheric smoke via Gaussian blur
          const track = trackRef.current;
          if (track && elapsed >= 140) {
            const blurT = smoothstep(140, 520, elapsed);
            const blurPx = blurT * 26;
            const opacity = 1 - easeInOutCubic(blurT);
            const scale = lerp(1, 0.985, blurT);
            track.style.filter = `blur(${blurPx.toFixed(2)}px)`;
            track.style.opacity = opacity.toFixed(3);
            track.style.transform = `scale(${scale.toFixed(4)})`;
          }

          if (elapsed >= 530) {
            s.mode = "completed";
            s.rafId = 0;

            const delay = callbacksRef.current.autoResetDelay;
            if (typeof delay === "number" && delay > 0) {
              window.clearTimeout(s.resetTimer);
              s.resetTimer = window.setTimeout(() => {
                startRestore();
              }, Math.max(0, delay - 530));
            }
            return;
          }
        } else if (s.mode === "restoring") {
          const elapsed = now - s.phaseStartTime;
          const t = clamp(elapsed / 460, 0, 1);
          const ease = easeOutCubic(t);
          const track = trackRef.current;

          if (track) {
            const blurPx = (1 - ease) * 10;
            track.style.filter =
              blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : "none";
            track.style.opacity = ease.toFixed(3);
            track.style.transform = `scale(${lerp(0.985, 1, ease).toFixed(4)})`;
          }

          if (t >= 1) {
            if (track) {
              track.style.filter = "none";
              track.style.opacity = "1";
              track.style.transform = "none";
              track.style.pointerEvents = "";
            }
            s.mode = "idle";
            s.rafId = 0;
            return;
          }
        } else {
          // 'idle' or 'dragging' -> no autonomous rAF needed
          s.rafId = 0;
          return;
        }

        s.rafId = window.requestAnimationFrame(tick);
      };

      s.rafId = window.requestAnimationFrame(tick);
    }, [applyVisuals]);

    const beginCompletion = React.useCallback(
      (now = performance.now()) => {
        const s = stateRef.current;
        if (s.mode === "completing" || s.mode === "completed") return;

        s.pointerId = null;
        s.vel = 0;
        s.snapFromPos = clamp(s.pos, 0, 1);
        s.phaseStartTime = now;
        s.mode = "completing";

        if (trackRef.current) {
          trackRef.current.style.pointerEvents = "none";
        }

        callbacksRef.current.onComplete?.();
        ensureLoop();
      },
      [ensureLoop]
    );

    const startRestore = React.useCallback(() => {
      const s = stateRef.current;
      window.clearTimeout(s.resetTimer);
      s.pos = 0;
      s.vel = 0;
      resetInnerLayers();
      applyVisuals(0);
      s.phaseStartTime = performance.now();
      s.mode = "restoring";
      ensureLoop();
    }, [applyVisuals, ensureLoop, resetInnerLayers]);

    // Observe width changes and clean up timers/rAF on unmount
    React.useEffect(() => {
      measureTrack();
      applyVisuals(0);

      const el = trackRef.current;
      let ro: ResizeObserver | null = null;
      if (el && typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(() => {
          measureTrack();
          applyVisuals(stateRef.current.pos);
        });
        ro.observe(el);
      }

      return () => {
        ro?.disconnect();
        const s = stateRef.current;
        if (s.rafId) window.cancelAnimationFrame(s.rafId);
        window.clearTimeout(s.resetTimer);
      };
    }, [applyVisuals, measureTrack]);

    // Pointer Events (1:1 zoom-invariant tracking + mid-spring interruption)
    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      if (disabled) return;
      const s = stateRef.current;
      if (
        s.mode === "completing" ||
        s.mode === "completed" ||
        s.mode === "restoring"
      ) {
        return;
      }
      if (e.button !== undefined && e.button !== 0) return;

      const track = trackRef.current;
      if (!track) return;

      measureTrack();
      const rect = track.getBoundingClientRect();
      const scale = rect.width / (track.offsetWidth || 342) || 1;
      const clickLogicalX = (e.clientX - rect.left) / scale;
      const currentThumbRight =
        INSET_PX +
        clamp(
          BASE_THUMB_PX + s.pos * s.maxTravel,
          MIN_SQUISH_PX,
          BASE_THUMB_PX + s.maxTravel
        );

      // If user clicks far right on the empty track while idle, play a tactile spring nudge hint
      if (clickLogicalX > currentThumbRight + 44 && s.pos < 0.05) {
        s.mode = "springing";
        s.vel = 2.45;
        ensureLoop();
        return;
      }

      // Interrupt any ongoing spring or auto-swipe and hand over 1:1 pointer control
      if (s.rafId) {
        window.cancelAnimationFrame(s.rafId);
        s.rafId = 0;
      }

      s.mode = "dragging";
      s.pointerId = e.pointerId;
      s.dragStartX = e.clientX;
      s.dragStartPos = clamp(s.pos, 0, 1);
      s.vel = 0;

      try {
        track.setPointerCapture(e.pointerId);
      } catch {
        // Ignore capture errors on synthetic events
      }
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      const s = stateRef.current;
      if (s.mode !== "dragging" || e.pointerId !== s.pointerId) return;

      const track = trackRef.current;
      if (!track) return;

      const rect = track.getBoundingClientRect();
      const scale = rect.width / (track.offsetWidth || 342) || 1;
      const deltaLogicalX = (e.clientX - s.dragStartX) / scale;

      s.pos = clamp(s.dragStartPos + deltaLogicalX / s.maxTravel, 0, 1);
      applyVisuals(s.pos);

      if (s.pos >= 0.985) {
        try {
          track.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
        beginCompletion();
      }
    };

    const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
      const s = stateRef.current;
      if (s.mode !== "dragging" || e.pointerId !== s.pointerId) return;

      try {
        trackRef.current?.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }

      s.pointerId = null;

      if (s.pos >= 0.92) {
        beginCompletion();
      } else {
        s.mode = "springing";
        ensureLoop();
      }
    };

    // Full Keyboard Accessibility (Enter / Space -> full swipe; ArrowRight / ArrowLeft / Escape -> step & squish)
    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return;
      const s = stateRef.current;
      if (
        s.mode === "completing" ||
        s.mode === "completed" ||
        s.mode === "restoring"
      ) {
        return;
      }

      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        if (s.rafId) {
          window.cancelAnimationFrame(s.rafId);
          s.rafId = 0;
        }
        s.snapFromPos = clamp(s.pos, 0, 1);
        s.phaseStartTime = performance.now();
        s.mode = "auto-swiping";
        ensureLoop();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        if (s.rafId) {
          window.cancelAnimationFrame(s.rafId);
          s.rafId = 0;
        }
        s.mode = "idle";
        s.pos = clamp(s.pos + 0.18, 0, 1);
        applyVisuals(s.pos);
        if (s.pos >= 0.985) {
          beginCompletion();
        }
      } else if (e.key === "ArrowLeft" || e.key === "Escape") {
        e.preventDefault();
        if (s.pos > 0) {
          s.mode = "springing";
          ensureLoop();
        }
      }
    };

    return (
      <div
        ref={setTrackRef}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        aria-disabled={disabled}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        onKeyDown={handleKeyDown}
        className={cn(
          "group relative h-14 w-full max-w-[342px] select-none overflow-hidden rounded-full p-1",
          "cursor-grab active:cursor-grabbing touch-none",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          disabled && "pointer-events-none opacity-50",
          className
        )}
        style={{
          ...SWIPE_BUTTON_TOKENS,
          background:
            "linear-gradient(180deg, var(--sb-track-top) 0%, var(--sb-track-bottom) 100%)",
          boxShadow:
            "inset 0 1px 2.5px rgba(0, 0, 0, 0.48), 0 1px 2px rgba(0, 0, 0, 0.06)",
          willChange: "filter, opacity, transform",
          ...style,
        }}
        {...props}
      >
        {/* Portable self-contained keyframe for left-to-right iOS specular text shimmer */}
        <style>{`
          @keyframes sb-shimmer-sweep {
            0% { background-position: 100% 0; }
            34% { background-position: 0% 0; }
            100% { background-position: 0% 0; }
          }
        `}</style>

        {/* Centered Shimmering Label ("Swipe to send") — progressively occluded beneath thumb & faded out */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center"
        >
          <span
            ref={labelRef}
            className="pl-1.5 text-[15.5px] font-medium tracking-[-0.015em]"
            style={{
              backgroundImage:
                "linear-gradient(105deg, var(--sb-shimmer-dim) 0%, var(--sb-shimmer-dim) 38%, var(--sb-shimmer-bright) 50%, var(--sb-shimmer-dim) 62%, var(--sb-shimmer-dim) 100%)",
              backgroundSize: "250% 100%",
              backgroundPosition: "100% 0",
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              animation:
                "sb-shimmer-sweep 2.55s cubic-bezier(0.35, 0, 0.25, 1) infinite",
              willChange: "opacity, background-position",
            }}
          >
            {label}
          </span>
        </div>

        {/* Expanding Metallic Capsule Thumb (Pinned Left at 4px inset, stretching horizontally in width) */}
        <div
          ref={thumbRef}
          aria-hidden="true"
          className="pointer-events-none relative z-[2] flex h-12 overflow-hidden rounded-full"
          style={{
            width: `${BASE_THUMB_PX}px`,
            background:
              "linear-gradient(180deg, rgba(255, 255, 255, 0.11) 0%, rgba(255, 255, 255, 0.02) 48%, rgba(0, 0, 0, 0.12) 100%), linear-gradient(90deg, var(--sb-thumb-left) 0%, var(--sb-thumb-mid) 48%, var(--sb-thumb-right) 100%)",
            boxShadow:
              "inset 0 1px 0.75px var(--sb-rim-top), inset 0 0 0 1px var(--sb-rim-all), 0 2px 6px rgba(0, 0, 0, 0.36)",
            willChange: "width, box-shadow",
          }}
        >
          {/* Unified Charcoal Pill Merge Overlay (fades in during 0–150ms completion Stage 1) */}
          <div
            ref={darkMergeRef}
            className="pointer-events-none absolute inset-0 z-[1] rounded-full opacity-0"
            style={{
              background:
                "linear-gradient(180deg, var(--sb-track-top) 0%, var(--sb-track-bottom) 100%)",
              willChange: "opacity",
            }}
          />

          {/* Right-Cap Icon Anchor (`ml-auto max-w-12` stays pinned to right cap when stretched AND stays centered during <48px squish) */}
          <div className="relative z-[2] ml-auto flex h-full w-full max-w-12 items-center justify-center">
            <span
              ref={arrowWrapRef}
              className="absolute flex items-center justify-center"
              style={{
                color: "var(--sb-icon)",
                willChange: "transform, opacity",
              }}
            >
              <ArrowRight className="h-[19px] w-[19px]" strokeWidth={2.15} />
            </span>

            <span
              ref={checkWrapRef}
              className="absolute flex items-center justify-center opacity-0"
              style={{
                color: "var(--sb-icon)",
                transform: "scale(0.72)",
                willChange: "transform, opacity",
              }}
            >
              <Check className="h-[19px] w-[19px]" strokeWidth={2.25} />
            </span>
          </div>
        </div>
      </div>
    );
  }
);
SwipeButton.displayName = "SwipeButton";

export { SwipeButton };

/**
 * 21st.dev Minimal Centered Demo (`src/demos/default.tsx`)
 * Only renders the centered `SwipeButton` on a clean theme-aware `bg-background` canvas.
 */
export function SwipeButtonDemo() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background p-6 text-foreground antialiased">
      <SwipeButton label="Swipe to send" />
    </div>
  );
}

export default SwipeButtonDemo;