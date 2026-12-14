"use client";

import { useEffect, useRef, useState } from "react";

export interface MatteLikeProps {
  /** Initial pressed state (uncontrolled, read once on mount). */
  defaultPressed?: boolean;
  /** Accessible label for the button element itself. */
  ariaLabel?: string;
  /** Text shown when not liked. */
  likeLabel?: string;
  /** Text shown when liked. */
  likedLabel?: string;
  /** Render the live-region status paragraph below the button, like the original demo. */
  showFeedback?: boolean;
  /** Called whenever the pressed state changes from a user click (mirrors the original `likechange` event). */
  onLikeChange?: (pressed: boolean) => void;
  /** Visual scale multiplier, maps to the --like-unit CSS variable. */
  scale?: number;
  className?: string;
}

export default function MatteLike({
  defaultPressed = false,
  ariaLabel = "Like",
  likeLabel = "Like",
  likedLabel = "Liked",
  showFeedback = false,
  onLikeChange,
  scale = 1,
  className,
}: MatteLikeProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const heartRef = useRef<SVGSVGElement>(null);
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const button = buttonRef.current;
    const label = labelRef.current;
    const heart = heartRef.current;
    if (!button || !label || !heart) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let pressed = button.getAttribute("aria-pressed") === "true";
    let targetLabel = pressed ? likedLabel : likeLabel;
    let labelAnimation: Animation | null = null;
    let heartbeat: Animation | null = null;
    let revision = 0;
    let destroyed = false;

    function settle() {
      revision++;
      labelAnimation?.cancel();
      heartbeat?.cancel();
      labelAnimation = heartbeat = null;
      label!.textContent = targetLabel;
      label!.style.removeProperty("opacity");
    }

    async function changeLabel(text: string, opacity = 1) {
      if (text === targetLabel) return;
      targetLabel = text;
      const id = ++revision;
      labelAnimation?.cancel();
      if (motion.matches || !label!.animate) {
        settle();
        return;
      }
      try {
        labelAnimation = label!.animate([{ opacity }, { opacity: 0 }], {
          duration: 180,
          easing: "cubic-bezier(.4,0,.2,1)",
          fill: "forwards",
        });
        await labelAnimation.finished;
        if (id !== revision || destroyed) return;
        label!.style.opacity = "0";
        labelAnimation.cancel();
        label!.textContent = text;
        labelAnimation = label!.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 300,
          easing: "cubic-bezier(.4,0,.2,1)",
          fill: "forwards",
        });
        await labelAnimation.finished;
        if (id !== revision || destroyed) return;
        label!.style.removeProperty("opacity");
        labelAnimation.cancel();
        labelAnimation = null;
      } catch (error) {
        if ((error as Error).name !== "AbortError" && id === revision) settle();
      }
    }

    function pulse(next: boolean, from = "none") {
      heartbeat?.cancel();
      if (motion.matches || !heart!.animate) return;
      const frames = next
        ? [
            { transform: from },
            { transform: "scale(.9)", offset: 0.18 },
            { transform: "scale(1.14)", offset: 0.5 },
            { transform: "scale(.985)", offset: 0.8 },
            { transform: "scale(1)" },
          ]
        : [
            { transform: from },
            { transform: "scale(.94)", offset: 0.4 },
            { transform: "scale(1)" },
          ];
      heartbeat = heart!.animate(frames, {
        duration: next ? 620 : 420,
        easing: "cubic-bezier(.4,0,.2,1)",
      });
      const active = heartbeat;
      active.onfinish = () => {
        if (heartbeat === active) heartbeat = null;
        active.cancel();
      };
    }

    function setPressed(next: boolean, notify = false) {
      if (destroyed || pressed === Boolean(next)) return;
      const opacity = labelAnimation ? getComputedStyle(label!).opacity : "1";
      const transform = heartbeat ? getComputedStyle(heart!).transform : "none";
      pressed = Boolean(next);
      button!.setAttribute("aria-pressed", String(pressed));
      changeLabel(pressed ? likedLabel : likeLabel, Number(opacity));
      pulse(pressed, transform);
      if (feedbackRef.current) {
        feedbackRef.current.textContent = pressed
          ? "Liked. Click again to undo."
          : "Like removed.";
      }
      if (notify) onLikeChange?.(pressed);
    }

    function toggle() {
      if (
        !button!.disabled &&
        button!.getAttribute("aria-disabled") !== "true"
      ) {
        setPressed(!pressed, true);
      }
    }

    function onMotionChange() {
      if (motion.matches) settle();
    }

    label.textContent = targetLabel;
    setMounted(true);
    button.addEventListener("click", toggle);
    motion.addEventListener("change", onMotionChange);

    return () => {
      destroyed = true;
      labelAnimation?.cancel();
      heartbeat?.cancel();
      button.removeEventListener("click", toggle);
      motion.removeEventListener("change", onMotionChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <button
        ref={buttonRef}
        className={["sl-like", className].filter(Boolean).join(" ")}
        type="button"
        aria-label={ariaLabel}
        aria-pressed={defaultPressed ? "true" : "false"}
        disabled={!mounted}
        style={
          { "--like-unit": `${scale}px` } as unknown as React.CSSProperties
        }
      >
        <span className="sl-like__surface" aria-hidden="true">
          <span className="sl-like__wash" />
          <span className="sl-like__icon">
            <svg
              ref={heartRef}
              className="sl-like__heart"
              viewBox="0 0 24 24"
              fill="none"
              focusable="false"
            >
              <path
                className="sl-like__outline"
                d="M12 20S3 14.5 3 8.5a4.6 4.6 0 0 1 9-1.4 4.6 4.6 0 0 1 9 1.4C21 14.5 12 20 12 20Z"
              />
              <path
                className="sl-like__fill"
                d="M12 20S3 14.5 3 8.5a4.6 4.6 0 0 1 9-1.4 4.6 4.6 0 0 1 9 1.4C21 14.5 12 20 12 20Z"
              />
            </svg>
          </span>
          <span ref={labelRef} className="sl-like__label">
            {likeLabel}
          </span>
        </span>
      </button>
      {showFeedback && (
        <p
          ref={feedbackRef}
          className="like-feedback"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        />
      )}
    </>
  );
}
