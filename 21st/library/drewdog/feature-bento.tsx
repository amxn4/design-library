"use client"

import * as React from "react"
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion"
import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*                                    Types                                   */
/* -------------------------------------------------------------------------- */

export type BentoTone =
  | "primary"
  | "primary-soft"
  | "accent"
  | "accent-soft"
  | "surface"

export type BentoArea =
  | "one"
  | "two"
  | "three"
  | "four"
  | "five"
  | "six"
  | "seven"
  | "eight"

export interface BentoItem {
  id: string
  /** Which slot of the bento layout this card fills. */
  area: BentoArea
  tone?: BentoTone
  /** Heading content. Wrap words in <BentoHighlight> to accent them. */
  title: React.ReactNode
  /** Render the heading as an h1 (use once, for the hero card). */
  headingLevel?: "h1" | "h2"
  description?: React.ReactNode
  image?: { src: string; alt?: string }
  /** Extra classes for the card, image wrapper, heading, or highlight. */
  className?: string
  imageClassName?: string
  titleClassName?: string
  highlightClassName?: string
  /** Place the image before the copy. */
  imageFirst?: boolean
  href?: string
}

export interface BentoGridProps extends React.HTMLAttributes<HTMLElement> {
  items?: BentoItem[]
  /** Cursor-following spotlight + subtle 3D tilt on each card. */
  interactive?: boolean
}

/* -------------------------------------------------------------------------- */
/*                                   Tokens                                   */
/* -------------------------------------------------------------------------- */

// Original palette, exposed as CSS variables so consumers can re-theme.
const paletteVars = {
  "--bento-primary": "hsl(256 67% 59%)",
  "--bento-primary-soft": "hsl(254 88% 90%)",
  "--bento-accent": "hsl(39 100% 71%)",
  "--bento-accent-soft": "hsl(31 66% 93%)",
  "--bento-ink": "hsl(0 0% 7%)",
} as React.CSSProperties

const toneStyles: Record<
  BentoTone,
  { card: string; highlight: string; glow: string; ring: string }
> = {
  primary: {
    card: "bg-[var(--bento-primary)] text-white",
    highlight: "text-[var(--bento-accent)]",
    glow: "rgba(255,255,255,0.22)",
    ring: "ring-white/15",
  },
  "primary-soft": {
    card: "bg-[var(--bento-primary-soft)] text-[var(--bento-ink)]",
    highlight: "text-[var(--bento-primary)]",
    glow: "rgba(255,255,255,0.55)",
    ring: "ring-black/5",
  },
  accent: {
    card: "bg-[var(--bento-accent)] text-[var(--bento-ink)]",
    highlight: "text-[var(--bento-primary)]",
    glow: "rgba(255,255,255,0.5)",
    ring: "ring-black/5",
  },
  "accent-soft": {
    card: "bg-[var(--bento-accent-soft)] text-[var(--bento-ink)]",
    highlight: "text-[var(--bento-primary)]",
    glow: "rgba(255,255,255,0.7)",
    ring: "ring-black/5",
  },
  surface: {
    card: "bg-white text-[var(--bento-ink)] dark:bg-neutral-900 dark:text-white",
    highlight: "text-[var(--bento-primary)]",
    glow: "rgba(124,92,224,0.14)",
    ring: "ring-black/5 dark:ring-white/10",
  },
}

/* -------------------------------------------------------------------------- */
/*                                Default data                                */
/* -------------------------------------------------------------------------- */

const ASSETS = "https://assets.codepen.io/308367"

export const defaultBentoItems: BentoItem[] = [
  {
    id: "hero",
    area: "one",
    tone: "primary",
    headingLevel: "h1",
    title: (
      <>
        Connect AI Agents to <BentoHighlight>Everything</BentoHighlight>
      </>
    ),
    description: "Discover, authenticate, and execute across hundreds of apps.",
    image: { src: `${ASSETS}/illustration-five-stars.webp`, alt: "" },
    className:
      "items-center justify-items-center text-center gap-4 p-10 md:p-12",
    titleClassName: "text-4xl sm:text-5xl lg:text-6xl",
    imageClassName: "w-[70%] lg:w-[45%]",
  },
  {
    id: "discover",
    area: "two",
    tone: "surface",
    imageFirst: true,
    title: "Discover tools across platforms instantly.",
    image: { src: `${ASSETS}/illustration-multiple-platforms.webp`, alt: "" },
    imageClassName:
      "w-full lg:w-[150%] lg:max-w-none [&>img]:rounded-full [&>img]:drop-shadow-[0_0_1rem_rgba(0,0,0,0.25)]",
  },
  {
    id: "authenticate",
    area: "three",
    tone: "accent",
    title: "Authenticate with any service in seconds.",
    image: { src: `${ASSETS}/illustration-consistent-schedule.webp`, alt: "" },
    imageClassName: "w-3/4 -mb-14 lg:w-full lg:-mb-32",
  },
  {
    id: "execute",
    area: "four",
    tone: "primary-soft",
    title: "Execute actions across apps.",
    description:
      "Trigger workflows across GitHub, Slack, Gmail, and more from a single agent.",
    image: { src: `${ASSETS}/illustration-consistent-schedule.webp`, alt: "" },
    className:
      "justify-items-center text-center lg:content-center lg:items-center lg:justify-items-start lg:text-left",
    imageClassName: "w-full lg:w-[180%] lg:max-w-none",
  },
  {
    id: "automate",
    area: "five",
    tone: "primary",
    imageFirst: true,
    title: "Automate workflows end-to-end.",
    image: { src: `${ASSETS}/illustration-grow-followers.webp`, alt: "" },
    className:
      "justify-items-center text-center lg:grid-cols-2 lg:gap-4 lg:content-center lg:items-center lg:justify-items-start lg:text-left",
    imageClassName: "w-3/4 lg:w-full",
  },
  {
    id: "integrations",
    area: "six",
    tone: "surface",
    title: (
      <>
        100+ <BentoHighlight className="block text-xl font-normal">integrations</BentoHighlight>
      </>
    ),
    image: { src: `${ASSETS}/illustration-audience-growth.webp`, alt: "" },
    titleClassName: "text-5xl sm:text-6xl tabular-nums",
    highlightClassName: "text-current",
    imageClassName: "w-3/5 lg:w-4/5",
  },
  {
    id: "control",
    area: "seven",
    tone: "accent-soft",
    title: (
      <>
        Control everything with <BentoHighlight className="italic">one agent.</BentoHighlight>
      </>
    ),
    image: { src: `${ASSETS}/illustration-create-post.webp`, alt: "" },
    className: "lg:content-center lg:items-center",
    imageClassName: "w-3/5 lg:w-full",
  },
  {
    id: "extend",
    area: "eight",
    tone: "accent",
    title: "Extend agents with meta tools.",
    image: { src: `${ASSETS}/illustration-ai-content.webp`, alt: "" },
    className: "lg:content-center lg:items-center",
    imageClassName: "w-3/5 lg:w-[105%] lg:max-w-none",
  },
]

/* -------------------------------------------------------------------------- */
/*                                 Components                                 */
/* -------------------------------------------------------------------------- */

const HighlightContext = React.createContext<string>("")

export function BentoHighlight({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  const toneClass = React.useContext(HighlightContext)
  return <span className={cn(toneClass, className)} {...props} />
}

const containerVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } },
}

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 24, scale: 0.98, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: "blur(0px)",
    transition: { type: "spring", stiffness: 120, damping: 20, mass: 0.8 },
  },
}

function BentoCard({
  item,
  interactive,
}: {
  item: BentoItem
  interactive: boolean
}) {
  const reduceMotion = useReducedMotion()
  const enableFx = interactive && !reduceMotion
  const tone = toneStyles[item.tone ?? "surface"]
  const Heading = item.headingLevel ?? "h2"

  // Pointer position, normalised 0..1 within the card.
  const px = useMotionValue(0.5)
  const py = useMotionValue(0.5)
  const springCfg = { stiffness: 160, damping: 18, mass: 0.6 }
  const rotateX = useSpring(useTransform(py, [0, 1], [3.5, -3.5]), springCfg)
  const rotateY = useSpring(useTransform(px, [0, 1], [-3.5, 3.5]), springCfg)
  const imgX = useSpring(useTransform(px, [0, 1], [-8, 8]), springCfg)
  const imgY = useSpring(useTransform(py, [0, 1], [-8, 8]), springCfg)
  const spotX = useTransform(px, (v) => `${v * 100}%`)
  const spotY = useTransform(py, (v) => `${v * 100}%`)
  const spotlight = useMotionTemplate`radial-gradient(420px circle at ${spotX} ${spotY}, ${tone.glow}, transparent 65%)`

  const handleMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!enableFx || e.pointerType === "touch") return
    const rect = e.currentTarget.getBoundingClientRect()
    px.set((e.clientX - rect.left) / rect.width)
    py.set((e.clientY - rect.top) / rect.height)
  }
  const handleLeave = () => {
    px.set(0.5)
    py.set(0.5)
  }

  const image = item.image ? (
    <motion.div
      className={cn(
        "relative z-10 w-full max-w-full",
        item.imageFirst && "order-first",
        item.imageClassName
      )}
      style={enableFx ? { x: imgX, y: imgY } : undefined}
    >
      <img
        src={item.image.src}
        alt={item.image.alt ?? ""}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="block h-auto w-full select-none transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
      />
    </motion.div>
  ) : null

  const body = (
    <>
      {/* Spotlight that follows the cursor */}
      {enableFx && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: spotlight }}
        />
      )}
      {/* Top sheen + film grain for depth */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-white/[0.14] via-transparent to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 opacity-[0.06] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />

      <HighlightContext.Provider value={cn(tone.highlight, item.highlightClassName)}>
        <Heading
            className={cn(
              "relative z-10 text-balance text-3xl font-medium leading-[1.05] tracking-[-0.02em] sm:text-4xl",
              item.titleClassName
            )}
          >
            {item.title}
          </Heading>
        {image}
        {item.description && (
          <p className="relative z-10 max-w-[42ch] text-pretty text-lg leading-snug opacity-80 sm:text-xl">
            {item.description}
          </p>
        )}
      </HighlightContext.Provider>
    </>
  )

  const cardClass = cn(
    "group relative isolate grid content-start items-start justify-items-start gap-8 overflow-clip rounded-[21px] p-8 text-left",
    "ring-1 ring-inset shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.12)]",
    "transition-shadow duration-500 hover:shadow-[0_1px_2px_rgba(0,0,0,0.04),0_24px_48px_-16px_rgba(0,0,0,0.22)]",
    "[transform-style:preserve-3d] will-change-transform",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bento-primary)] focus-visible:ring-offset-2",
    tone.card,
    tone.ring,
    item.className
  )

  const motionProps = {
    variants: cardVariants,
    onPointerMove: handleMove,
    onPointerLeave: handleLeave,
    whileTap: enableFx ? { scale: 0.99 } : undefined,
    style: {
      gridArea: item.area,
      ...(enableFx ? { rotateX, rotateY, transformPerspective: 1200 } : {}),
    },
    className: cardClass,
  }

  return item.href ? (
    <motion.a href={item.href} {...motionProps}>
      {body}
    </motion.a>
  ) : (
    <motion.article {...motionProps}>{body}</motion.article>
  )
}

export function BentoGrid({
  items = defaultBentoItems,
  interactive = true,
  className,
  style,
  ...props
}: BentoGridProps) {
  const reduceMotion = useReducedMotion()

  return (
    <section
      className={cn("w-full", className)}
      style={{ ...paletteVars, ...style }}
      {...props}
    >
      <motion.div
        variants={containerVariants}
        initial={reduceMotion ? false : "hidden"}
        whileInView="show"
        viewport={{ once: true, amount: 0.15 }}
        className={cn(
          "mx-auto grid max-w-[1200px] gap-4 sm:gap-6",
          "[grid-template-areas:'one''two''three''four''five''six''seven''eight']",
          "md:[grid-template-areas:'one_one''two_three''four_six''four_seven''five_eight']",
          "lg:[grid-template-areas:'seven_one_one_four''seven_two_three_four''eight_two_three_four''eight_six_five_five']",
          "md:grid-cols-2 lg:grid-cols-4"
        )}
      >
        {items.map((item) => (
          <BentoCard key={item.id} item={item} interactive={interactive} />
        ))}
      </motion.div>
    </section>
  )
}

export default BentoGrid
