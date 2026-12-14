"use client"

import { motion, useInView, useReducedMotion } from "motion/react"
import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react"
import { cn } from "@/lib/utils"

// ---- inlined from registry/default/motion/scroll-snap-sections.tsx ----
export type ScrollSnapSection = {
  id: string;
  /** Used for the dot's accessible name. */
  label: string;
  content: ReactNode;
  className?: string;
};

export type ScrollSnapSectionsProps = {
  sections: ScrollSnapSection[];
  direction?: "vertical" | "horizontal";
  showDots?: boolean;
  className?: string;
};

function Section({
  section,
  rootRef,
  reduceMotion,
  horizontal,
  onActive,
}: {
  section: ScrollSnapSection;
  rootRef: RefObject<HTMLDivElement | null>;
  reduceMotion: boolean | null;
  horizontal: boolean;
  onActive: () => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.6, root: rootRef });

  useEffect(() => {
    if (inView) onActive();
  }, [inView, onActive]);

  return (
    <section
      aria-label={section.label}
      className={cn(
        "flex size-full shrink-0 snap-start snap-always items-center justify-center",
        section.className,
      )}
      id={section.id}
      ref={ref}
    >
      <motion.div
        animate={inView ? { opacity: 1, x: 0, y: 0 } : undefined}
        className="w-full"
        initial={{ opacity: 0, [horizontal ? "x" : "y"]: 32 }}
        transition={reduceMotion ? { duration: 0 } : { duration: 0.5 }}
      >
        {section.content}
      </motion.div>
    </section>
  );
}

export function ScrollSnapSections({
  sections,
  direction = "vertical",
  showDots = true,
  className,
}: ScrollSnapSectionsProps) {
  const reduceMotion = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const horizontal = direction === "horizontal";

  const goTo = (index: number) => {
    const target = rootRef.current?.children[index] as HTMLElement | undefined;
    target?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "nearest",
      inline: "nearest",
    });
  };

  return (
    <div className={cn("relative h-svh", className)}>
      <div
        className={cn(
          "flex size-full overscroll-contain",
          horizontal
            ? "snap-x snap-mandatory overflow-x-auto"
            : "snap-y snap-mandatory flex-col overflow-y-auto",
        )}
        ref={rootRef}
      >
        {sections.map((section, i) => (
          <Section
            horizontal={horizontal}
            key={section.id}
            onActive={() => setActive(i)}
            reduceMotion={reduceMotion}
            rootRef={rootRef}
            section={section}
          />
        ))}
      </div>
      {showDots ? (
        <nav
          aria-label="Sections"
          className={cn(
            "absolute flex gap-2",
            horizontal
              ? "bottom-4 left-1/2 -translate-x-1/2"
              : "top-1/2 right-4 -translate-y-1/2 flex-col",
          )}
        >
          {sections.map((section, i) => (
            <button
              aria-current={active === i ? "true" : undefined}
              aria-label={`Go to ${section.label}`}
              className="flex size-6 items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring"
              key={section.id}
              onClick={() => goTo(i)}
              type="button"
            >
              <span
                className={cn(
                  "block size-2 rounded-full transition-colors",
                  active === i ? "bg-foreground" : "bg-foreground/25",
                )}
              />
            </button>
          ))}
        </nav>
      ) : null}
    </div>
  );
}

const quotes = [
  {
    author: "Maya Chen, CTO at Tidewater",
    id: "q-maya",
    quote: "We cut our release cycle from two weeks to two days.",
  },
  {
    author: "Leo Park, founder of Grove",
    id: "q-leo",
    quote: "The only tool our designers and engineers both love.",
  },
  {
    author: "Ana Ruiz, PM at Nightline",
    id: "q-ana",
    quote: "Onboarding a new hire now takes an afternoon.",
  },
];

export default function ScrollSnapSectionsTestimonials() {
  return (
    <ScrollSnapSections
      className="h-80 w-full"
      sections={quotes.map((q) => ({
        content: (
          <figure className="mx-auto max-w-lg px-8 text-center">
            <blockquote className="font-medium text-2xl text-foreground tracking-tight">
              “{q.quote}”
            </blockquote>
            <figcaption className="mt-4 text-muted-foreground text-sm">
              {q.author}
            </figcaption>
          </figure>
        ),
        id: q.id,
        label: q.author,
      }))}
    />
  );
}
