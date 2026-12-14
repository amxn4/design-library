"use client"

import { useRef, type CSSProperties, type RefObject } from "react"
import { motion, type Variants } from "motion/react"
import "./motion-scroll-triggered-utils/index.css"

export function ScrollTriggered() {
  const scrollerRef = useRef<HTMLDivElement>(null)

  return (
    <div ref={scrollerRef} className="scroll-triggered-scroller">
      <div style={container}>
        {food.map(([emoji, hueA, hueB], i) => (
          <Card
            key={emoji}
            i={i}
            emoji={emoji}
            hueA={hueA}
            hueB={hueB}
            scrollerRef={scrollerRef}
          />
        ))}
      </div>
    </div>
  )
}

function Card({
  emoji,
  hueA,
  hueB,
  i,
  scrollerRef,
}: {
  emoji: string
  hueA: number
  hueB: number
  i: number
  scrollerRef: RefObject<HTMLDivElement | null>
}) {
  const background = `linear-gradient(306deg, ${hue(hueA)}, ${hue(hueB)})`

  return (
    <div className="scroll-triggered-card-wrap">
      <motion.div
        className={`card-container-${i}`}
        style={cardContainer}
        initial="offscreen"
        whileInView="onscreen"
        viewport={{ amount: 0.8, root: scrollerRef }}
      >
        <div style={{ ...splash, background }} />
        <motion.div style={card} variants={cardVariants} className="card">
          {emoji}
        </motion.div>
      </motion.div>
    </div>
  )
}

const cardVariants: Variants = {
  offscreen: {
    y: 300,
  },
  onscreen: {
    y: 50,
    rotate: -10,
    transition: {
      type: "spring",
      bounce: 0.4,
      duration: 0.8,
    },
  },
}

const hue = (h: number) => `hsl(${h}, 100%, 50%)`

const container: CSSProperties = {
  margin: "16px auto",
  maxWidth: 500,
  paddingBottom: 40,
  width: "100%",
}

const cardContainer: CSSProperties = {
  overflow: "hidden",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  position: "relative",
  paddingTop: 20,
  marginBottom: -120,
}

const splash: CSSProperties = {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  clipPath:
    'path("M 0 303.5 C 0 292.454 8.995 285.101 20 283.5 L 460 219.5 C 470.085 218.033 480 228.454 480 239.5 L 500 430 C 500 441.046 491.046 450 480 450 L 20 450 C 8.954 450 0 441.046 0 430 Z")',
}

const card: CSSProperties = {
  fontSize: 164,
  width: 300,
  height: 430,
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  borderRadius: 20,
  background: "var(--white)",
  boxShadow:
    "0 0 1px hsl(0deg 0% 0% / 0.075), 0 0 2px hsl(0deg 0% 0% / 0.075), 0 0 4px hsl(0deg 0% 0% / 0.075), 0 0 8px hsl(0deg 0% 0% / 0.075), 0 0 16px hsl(0deg 0% 0% / 0.075)",
  transformOrigin: "10% 60%",
}

const food: [string, number, number][] = [
  ["🍅", 340, 10],
  ["🍊", 20, 40],
  ["🍋", 60, 90],
  ["🍐", 80, 120],
  ["🍏", 100, 140],
  ["🫐", 205, 245],
  ["🍆", 260, 290],
  ["🍇", 290, 320],
]

export default ScrollTriggered
