"use client"

import { PlayIcon } from "lucide-react"
import { useRef, useRef as useRefContainerScroll, type ReactNode, type RefObject } from "react"
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react"
import { cn } from "@/lib/utils"

// ---- inlined from registry/default/motion/container-scroll.tsx ----
export type ContainerScrollProps = {
  header?: ReactNode;
  children: ReactNode;
  /** rotateX in degrees, from entering the viewport to centred. */
  rotate?: [number, number];
  scale?: [number, number];
  /** Scrollable ancestor to track instead of the window. */
  containerRef?: RefObject<HTMLElement | null>;
  className?: string;
  cardClassName?: string;
};

export function ContainerScroll({
  header,
  children,
  rotate = [20, 0],
  scale = [1.05, 1],
  containerRef,
  className,
  cardClassName,
}: ContainerScrollProps) {
  const reduceMotion = useReducedMotion();
  const ref = useRefContainerScroll<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    container: containerRef,
    offset: ["start end", "center center"],
    target: ref,
  });

  const rotateX = useTransform(scrollYProgress, [0, 1], rotate);
  const cardScale = useTransform(scrollYProgress, [0, 1], scale);
  const headerY = useTransform(scrollYProgress, [0, 1], [40, 0]);

  return (
    <div
      className={cn(
        "perspective-[1000px] flex flex-col items-center",
        className,
      )}
      ref={ref}
    >
      {header ? (
        <motion.div
          className="mb-8 text-center"
          style={{ y: reduceMotion ? 0 : headerY }}
        >
          {header}
        </motion.div>
      ) : null}
      <motion.div
        className={cn(
          "w-full max-w-4xl overflow-hidden rounded-3xl border-4 border-border bg-card p-2 shadow-2xl md:p-4",
          cardClassName,
        )}
        style={{
          rotateX: reduceMotion ? rotate[1] : rotateX,
          scale: reduceMotion ? scale[1] : cardScale,
          transformOrigin: "50% 0%",
        }}
      >
        <div className="size-full overflow-hidden rounded-2xl bg-background">
          {children}
        </div>
      </motion.div>
    </div>
  );
}

export default function ContainerScrollVideo() {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div
      className="relative h-96 w-full overflow-y-auto px-4"
      ref={containerRef}
    >
      <div className="h-48" />
      <ContainerScroll
        containerRef={containerRef}
        header={
          <>
            <p className="text-muted-foreground text-sm">Keynote · 12 min</p>
            <h3 className="font-bold text-3xl text-foreground tracking-tight">
              Watch the launch
            </h3>
          </>
        }
        rotate={[25, 0]}
      >
        <div className="relative aspect-video">
          <img
            alt="Stage with mountains projected on the screen"
            className="size-full object-cover"
            src="https://cdn.21st.dev/assets/mirror/b3/b32128feadf64a7d2ce944aafb70da41b6d1693c4dc2f0e1c65e18692d0e43c9.jpg"
          />
          <button
            aria-label="Play keynote"
            className="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-full bg-background/90 text-foreground shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
            type="button"
          >
            <PlayIcon className="ml-1 size-6" />
          </button>
        </div>
      </ContainerScroll>
      <div className="h-48" />
    </div>
  );
}
