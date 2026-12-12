"use client";

import { useReducedMotion } from "motion/react";
import { type ComponentRef, useEffect, useId, useRef } from "react";

import { cn } from "cn";

export interface RevealMaskProps {
  /** The image shown underneath. */
  src: string;
  alt: string;
  /** The image painted inside the blob. Defaults to `src`, so the reveal shows the colour version. */
  revealSrc?: string;
  /** Classes for the base image. Defaults to `grayscale`. */
  baseClassName?: string;
  /** Number of circles in the trail. More circles make a longer tail. */
  trail?: number;
  /** Size of the leading circle as a share of the frame width, 0 to 1. */
  size?: number;
  /** Wander around the frame when the pointer has been away for a moment. */
  idle?: boolean;
  /** Merge the circles into one liquid blob (true) or keep them as soft dots. */
  goo?: boolean;
  className?: string;
}

const VB_W = 1200;
const VB_H = 900;

/**
 * A photo whose second version shows through a liquid blob that trails the
 * pointer. When the pointer leaves, the blob drifts on its own. Under reduced
 * motion the blob holds still in the middle of the frame.
 */
export const RevealMask = ({
  src,
  alt,
  revealSrc,
  baseClassName = "grayscale",
  trail = 14,
  size = 0.32,
  idle = true,
  goo = true,
  className,
}: RevealMaskProps) => {
  const reduce = useReducedMotion() ?? false;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const frameRef = useRef<HTMLDivElement>(null);
  const circleRefs = useRef<(ComponentRef<"circle"> | null)[]>([]);
  const lead = size * VB_W;
  const shrink = lead / (trail + 6);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const pts = Array.from({ length: trail }, () => ({
      x: VB_W * 0.5,
      y: VB_H * 0.5,
    }));
    const pointer = { x: VB_W * 0.5, y: VB_H * 0.5, last: -10000 };

    const draw = (now: number) => {
      pts.forEach((p, i) => {
        const c = circleRefs.current[i];
        if (!c) return;
        const breathe = reduce ? 0 : Math.sin(now / 600 + i * 0.5) * 8;
        const wob = i === 0 || reduce ? 0 : 24 + i * 3;
        const a = now / 900 + i * 1.7;
        c.setAttribute("cx", (p.x + Math.cos(a) * wob).toFixed(1));
        c.setAttribute("cy", (p.y + Math.sin(a * 1.3) * wob).toFixed(1));
        c.setAttribute("r", Math.max(10, lead - i * shrink + breathe).toFixed(1));
      });
    };

    if (reduce) {
      draw(0);
      return;
    }

    const onMove = (e: PointerEvent) => {
      const rect = frame.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * VB_W;
      pointer.y = ((e.clientY - rect.top) / rect.height) * VB_H;
      pointer.last = performance.now();
    };
    frame.addEventListener("pointermove", onMove);

    let raf = 0;
    const step = (now: number) => {
      let tx = pointer.x;
      let ty = pointer.y;
      if (idle && now - pointer.last > 1500) {
        const t = now / 1000;
        tx = VB_W * (0.5 + Math.sin(t * 0.7) * 0.32);
        ty = VB_H * (0.5 + Math.sin(t * 1.15 + 0.5) * 0.28);
      }
      pts[0].x += (tx - pts[0].x) * 0.16;
      pts[0].y += (ty - pts[0].y) * 0.16;
      for (let i = 1; i < pts.length; i++) {
        pts[i].x += (pts[i - 1].x - pts[i].x) * 0.32;
        pts[i].y += (pts[i - 1].y - pts[i].y) * 0.32;
      }
      draw(now);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      frame.removeEventListener("pointermove", onMove);
    };
  }, [reduce, trail, lead, shrink, idle]);

  return (
    <div
      ref={frameRef}
      className={cn(
        "relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-muted",
        className,
      )}
    >
      <img
        src={src}
        alt={alt}
        className={cn("absolute inset-0 size-full object-cover", baseClassName)}
      />
      <svg
        aria-hidden="true"
        viewBox={`0 0 ${VB_W} ${VB_H}`}
        preserveAspectRatio="xMidYMid slice"
        className="pointer-events-none absolute inset-0 size-full"
      >
        <defs>
          <filter id={`goo-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="22" />
            <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 28 -11" />
          </filter>
          <filter id={`soft-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" />
          </filter>
          <mask
            id={`mask-${uid}`}
            maskUnits="userSpaceOnUse"
            x="0"
            y="0"
            width={VB_W}
            height={VB_H}
          >
            <g filter={`url(#${goo ? "goo" : "soft"}-${uid})`}>
              {Array.from({ length: trail }, (_, i) => (
                <circle
                  key={i}
                  ref={(el) => {
                    circleRefs.current[i] = el;
                  }}
                  cx={VB_W * 0.5}
                  cy={VB_H * 0.5}
                  r={Math.max(10, lead - i * shrink)}
                  fill="white"
                />
              ))}
            </g>
          </mask>
        </defs>
        <image
          href={revealSrc ?? src}
          width={VB_W}
          height={VB_H}
          preserveAspectRatio="xMidYMid slice"
          mask={`url(#mask-${uid})`}
        />
      </svg>
    </div>
  );
};
