"use client"

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react"

import {
  type MotionValue,
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react"

import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

export interface ExperienceStep {
  id: string
  logo: string
  company: string
  role: string
  period: string
  status?: { text: string; tone: "positive" | "accent" }
  stack: string[]
  achievement: string
  description: string
}

export interface TimelineComponent07Props {
  /** Steps shown on the timeline, from top to bottom. */
  data: ExperienceStep[]
  /** Small italic label shown above the heading. */
  eyebrow?: string
  heading?: string
  className?: string
}

/* -------------------------------------------------------------------------- */
/*  Local UI primitives (kept in this file so the block is fully standalone)  */
/* -------------------------------------------------------------------------- */

const Badge = ({ className, ...props }: ComponentProps<"span">) => (
  <span
    data-slot="badge"
    className={cn(
      "inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-4xl border border-transparent bg-secondary px-2 py-0.5 text-xs font-medium whitespace-nowrap text-secondary-foreground",
      className
    )}
    {...props}
  />
)

const ICONS = {
  calendar:
    "https://cdn.21st.dev/assets/mirror/5d/5d627b2be605614ee3610dd6ba4384f0d6c693cdfe19873ed6fd6993e3746594.png",
  medal:
    "https://cdn.21st.dev/assets/mirror/fd/fd10840332a419a46c1c4d97fc8c945cf4419bb737a191834dac9bbce21ffdd9.png",
  speaker:
    "https://cdn.21st.dev/assets/mirror/33/33f4db7d0eb7646a2d45cb72bf21a55db8a82965ca3e45fa7e2d83d888c7b607.png",
}

/* -------------------------------------------------------------------------- */
/*  Scroll-animated timeline                                                  */
/* -------------------------------------------------------------------------- */

interface TimelineAnimateEntry {
  index: string
  content: ReactNode
}

// How much higher the content sits compared to its index marker, in pixels
const CONTENT_LIFT = 10
const LINE_GAP = 28

type Segment = { start: number; end: number }

type TimelineAnimateRowProps = TimelineAnimateEntry & {
  isLast: boolean
  rowRef: (node: HTMLLIElement | null) => void
  indexRef: (node: HTMLDivElement | null) => void
}

const TimelineAnimateRow = ({
  index,
  content,
  isLast,
  rowRef,
  indexRef,
}: TimelineAnimateRowProps) => {
  const localRowRef = useRef<HTMLLIElement>(null)

  const { scrollYProgress } = useScroll({
    target: localRowRef,
    offset: ["start 70%", "start 45%"],
  })

  const progress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 20,
    mass: 0.5,
  })
  const opacity = useTransform(progress, [0, 1], [0, 1])
  const y = useTransform(progress, [0, 1], [32, 0])
  const contentY = useTransform(
    progress,
    [0, 1],
    [32 - CONTENT_LIFT, -CONTENT_LIFT]
  )

  return (
    <li
      ref={(node) => {
        localRowRef.current = node
        rowRef(node)
      }}
      className={cn("relative", !isLast && "pb-10 sm:pb-16")}
    >
      <motion.div
        ref={indexRef}
        style={{ opacity, y }}
        aria-hidden="true"
        className="absolute left-7 w-fit -translate-x-1/2 px-1 text-center text-lg font-semibold text-muted-foreground sm:left-9 sm:text-xl"
      >
        {index}
      </motion.div>
      <motion.div
        style={{ opacity, y: contentY }}
        className="min-w-0 pl-16 sm:pl-20"
      >
        {content}
      </motion.div>
    </li>
  )
}

const TimelineAnimateSegment = ({
  start,
  end,
  revealed,
}: {
  start: number
  end: number
  revealed: MotionValue<number>
}) => {
  const height = useTransform(revealed, (value) =>
    Math.min(Math.max(value - start, 0), end - start)
  )

  return (
    <div
      aria-hidden="true"
      style={{ top: start, height: end - start }}
      className="absolute left-7 w-0.5 -translate-x-1/2 overflow-hidden bg-transparent sm:left-9"
    >
      <motion.div
        style={{ height }}
        className="absolute inset-x-0 top-0 w-0.5 rounded-full bg-border"
      />
    </div>
  )
}

const TimelineAnimate = ({
  data,
  className,
}: {
  data: TimelineAnimateEntry[]
  className?: string
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLOListElement>(null)
  const rowNodes = useRef<Array<HTMLLIElement | null>>([])
  const indexNodes = useRef<Array<HTMLDivElement | null>>([])
  const [segments, setSegments] = useState<Segment[]>([])

  useEffect(() => {
    const contentNode = contentRef.current

    if (!contentNode) return

    const measure = () => {
      const containerTop = contentNode.getBoundingClientRect().top

      const bounds = rowNodes.current
        .map((rowNode, nodeIndex) =>
          rowNode ? { rowNode, indexNode: indexNodes.current[nodeIndex] } : null
        )
        .filter(
          (
            entry
          ): entry is { rowNode: HTMLLIElement; indexNode: HTMLDivElement } =>
            !!entry?.indexNode
        )
        .map(({ rowNode, indexNode }) => {
          const top = rowNode.getBoundingClientRect().top - containerTop
          const height = indexNode.getBoundingClientRect().height

          return { top, bottom: top + height }
        })

      if (!bounds.length) return

      let cursor = 0
      const nextSegments: Segment[] = []

      bounds.forEach((bound) => {
        nextSegments.push({
          start: cursor,
          end: Math.max(cursor, bound.top - LINE_GAP),
        })
        cursor = bound.bottom + LINE_GAP
      })

      setSegments(nextSegments)
    }

    measure()

    const observer = new ResizeObserver(measure)

    observer.observe(contentNode)

    return () => observer.disconnect()
  }, [data.length])

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 80%", "end 60%"],
  })

  const totalHeight = segments.at(-1)?.end ?? 0
  const revealed = useTransform(scrollYProgress, [0, 1], [0, totalHeight])

  return (
    <div ref={containerRef} className={cn("relative w-full", className)}>
      <ol ref={contentRef} className="relative list-none">
        <li aria-hidden="true" className="h-16 sm:h-30" />

        {data.map((item, itemIndex) => (
          <TimelineAnimateRow
            key={item.index}
            {...item}
            isLast={itemIndex === data.length - 1}
            rowRef={(node) => (rowNodes.current[itemIndex] = node)}
            indexRef={(node) => (indexNodes.current[itemIndex] = node)}
          />
        ))}

        {segments.map((segment, segmentIndex) => (
          <TimelineAnimateSegment
            key={segmentIndex}
            start={segment.start}
            end={segment.end}
            revealed={revealed}
          />
        ))}
      </ol>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*  Experience card                                                           */
/* -------------------------------------------------------------------------- */

const ExperienceCard = ({
  logo,
  company,
  role,
  period,
  status,
  stack,
  achievement,
  description,
}: Omit<ExperienceStep, "id">) => {
  return (
    <div className="space-y-4">
      <div className="mb-2 flex gap-3 sm:items-center">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-md bg-muted sm:size-13.5">
          <img
            src={logo}
            alt={`${company} logo`}
            loading="lazy"
            className="size-8 sm:size-9"
          />
        </div>
        <div>
          <p className="text-sm text-muted-foreground">{company}</p>
          <h3 className="text-lg font-semibold sm:text-2xl">{role}</h3>
        </div>
      </div>

      <div className="space-y-3 text-sm sm:text-base">
        <p className="flex items-center gap-2">
          <img
            src={ICONS.calendar}
            alt=""
            aria-hidden="true"
            className="size-6"
          />
          <span>
            {period}
            {status && (
              <span
                className={cn(
                  "ml-1 font-medium",
                  status.tone === "positive"
                    ? "text-primary"
                    : "text-muted-foreground"
                )}
              >
                {status.text}
              </span>
            )}
          </span>
        </p>

        <div className="flex gap-2 sm:items-center">
          <img src={ICONS.medal} alt="" aria-hidden="true" className="size-6" />
          <ul aria-label="Stack" className="flex flex-wrap items-center gap-2">
            {stack.map((tech) => (
              <li key={tech}>
                <Badge className="h-5.5 rounded-full bg-muted text-foreground">
                  {tech}
                </Badge>
              </li>
            ))}
          </ul>
        </div>

        <p className="flex items-start gap-2 font-medium">
          <img
            src={ICONS.speaker}
            alt=""
            aria-hidden="true"
            className="size-6"
          />
          <span className="text-base font-medium">{achievement}</span>
        </p>
      </div>

      <p className="max-w-145 text-muted-foreground">{description}</p>
    </div>
  )
}

const TimelineComponent07 = ({
  data,
  eyebrow = "// Stacks & Experience",
  heading = "Where I’m good and where I learned from",
  className,
}: TimelineComponent07Props) => {
  return (
    <section className={cn("bg-background py-8 sm:py-16 lg:py-24", className)}>
      <div className="mx-auto max-w-3xl space-y-8 px-4 sm:px-6 lg:space-y-8 lg:px-8">
        <div className="space-y-2">
          <p className="text-lg font-medium text-primary italic sm:text-xl">
            {eyebrow}
          </p>
          <h2 className="text-2xl font-semibold sm:text-3xl lg:text-4xl">
            {heading}
          </h2>
        </div>
        <TimelineAnimate
          data={data.map(({ id, ...step }) => ({
            index: id,
            content: <ExperienceCard {...step} />,
          }))}
        />
      </div>
    </section>
  )
}

export default TimelineComponent07
