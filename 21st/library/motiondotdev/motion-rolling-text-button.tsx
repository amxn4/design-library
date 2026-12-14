"use client"

import { useRef, useState, type ButtonHTMLAttributes } from "react"
import { motion, useReducedMotion } from "motion/react"
import "./motion-rolling-text-button-utils/index.css"

const outgoing = {
  rest: { transform: "translateY(0%)" },
  active: { transform: "translateY(100%)" },
}

const incoming = {
  rest: { transform: "translateY(-100%)" },
  active: { transform: "translateY(0%)" },
}

const roll = {
  duration: 0.3,
  ease: [0.338, 0.015, 0.395, 0.959] as const,
}

function Chevron() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  )
}

export function RollingTextButton({
  label = "Start free",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { label?: string }) {
  const reduceMotion = useReducedMotion()
  const [active, setActive] = useState(false)
  const activeRef = useRef(false)
  const animating = useRef(false)
  const queued = useRef<boolean | null>(null)
  const hovered = useRef(false)
  const focused = useRef(false)

  const setActiveState = (next: boolean) => {
    activeRef.current = next
    setActive(next)
  }

  const requestActive = (next: boolean) => {
    if (reduceMotion) return
    if (next === activeRef.current) {
      queued.current = null
      return
    }
    if (animating.current) {
      queued.current = next
      return
    }
    animating.current = true
    setActiveState(next)
  }

  const onAnimationComplete = () => {
    if (!animating.current) return
    animating.current = false
    if (queued.current !== null && queued.current !== activeRef.current) {
      const next = queued.current
      queued.current = null
      animating.current = true
      setActiveState(next)
    } else {
      queued.current = null
    }
  }

  return (
    <motion.button
      type="button"
      className={["fresh-primary-action", className].filter(Boolean).join(" ")}
      aria-label={label}
      onHoverStart={() => {
        hovered.current = true
        requestActive(true)
      }}
      onHoverEnd={() => {
        hovered.current = false
        requestActive(focused.current)
      }}
      onFocus={() => {
        focused.current = true
        requestActive(true)
      }}
      onBlur={() => {
        focused.current = false
        requestActive(hovered.current)
      }}
      {...props}
    >
      <span className="fresh-primary-action-content" aria-hidden="true">
        <span className="label-window">
          <motion.span
            className="label-copy"
            variants={outgoing}
            initial="rest"
            animate={active ? "active" : "rest"}
            onAnimationComplete={onAnimationComplete}
            transition={roll}
          >
            {label}
          </motion.span>
          <motion.span
            className="label-copy label-copy--incoming"
            variants={incoming}
            initial="rest"
            animate={active ? "active" : "rest"}
            transition={roll}
          >
            {label}
          </motion.span>
        </span>
        <span>
          <Chevron />
        </span>
      </span>
    </motion.button>
  )
}

export default RollingTextButton
