"use client"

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

const messages = [
  { from: "them", text: "Is the 8:30 table still free?" },
  { from: "me", text: "Yes! Booked for two." },
  { from: "them", text: "Perfect, see you there 🎉" },
];

export default function ContainerScrollMobileApp() {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <div
      className="relative h-96 w-full overflow-y-auto px-4"
      ref={containerRef}
    >
      <div className="h-48" />
      <ContainerScroll
        cardClassName="max-w-[260px] rounded-[2.5rem] p-2"
        containerRef={containerRef}
        header={
          <h3 className="font-bold text-2xl text-foreground tracking-tight">
            Bookings, right in your pocket
          </h3>
        }
        rotate={[35, 0]}
        scale={[0.9, 1]}
      >
        <div className="flex h-[420px] flex-col gap-2 rounded-[2rem] p-4 pt-10">
          {messages.map((m) => (
            <p
              className={
                m.from === "me"
                  ? "ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-foreground px-3 py-2 text-background text-sm"
                  : "max-w-[80%] rounded-2xl rounded-bl-sm bg-muted px-3 py-2 text-foreground text-sm"
              }
              key={m.text}
            >
              {m.text}
            </p>
          ))}
        </div>
      </ContainerScroll>
      <div className="h-48" />
    </div>
  );
}
