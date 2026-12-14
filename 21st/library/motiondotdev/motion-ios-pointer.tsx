"use client"

import { useEffect, useRef, useState, type RefObject } from "react"
import {
  animate,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
} from "motion/react"
import "./motion-ios-pointer-utils/index.css"

function usePointerPosition() {
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      x.set(event.clientX)
      y.set(event.clientY)
    }
    window.addEventListener("pointerdown", onMove)
    window.addEventListener("pointermove", onMove)
    return () => {
      window.removeEventListener("pointerdown", onMove)
      window.removeEventListener("pointermove", onMove)
    }
  }, [x, y])

  return { x, y }
}

function mix(from: number, to: number, progress: number) {
  return from + (to - from) * progress
}

function useMagneticAxis(
  pointer: ReturnType<typeof useMotionValue<number>>,
  strength: number,
  center: number | undefined,
) {
  const rest = useMotionValue(0)
  const pulled = useMotionValue(0)
  const amount = useMotionValue(0)

  useEffect(() => {
    if (typeof center === "number") {
      animate(amount, 1)
      const update = () => {
        pulled.set(strength * (pointer.get() - center))
      }
      update()
      return pointer.on("change", update)
    }
    animate(amount, 0)
  }, [amount, center, pointer, pulled, strength])

  return useTransform(() => mix(rest.get(), pulled.get(), amount.get()))
}

function useMagneticOffset(ref: RefObject<HTMLButtonElement | null>, strength = 0.1) {
  const pointer = usePointerPosition()
  const [hovered, setHovered] = useState(false)
  const [box, setBox] = useState<DOMRect | null>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const enter = () => {
      setHovered(true)
      setBox(node.getBoundingClientRect())
    }
    const leave = () => setHovered(false)
    node.addEventListener("pointerenter", enter)
    node.addEventListener("pointerleave", leave)
    return () => {
      node.removeEventListener("pointerenter", enter)
      node.removeEventListener("pointerleave", leave)
    }
  }, [ref])

  const centerX = hovered && box ? box.left + box.width / 2 : undefined
  const centerY = hovered && box ? box.top + box.height / 2 : undefined
  const x = useMagneticAxis(pointer.x, strength, centerX)
  const y = useMagneticAxis(pointer.y, strength, centerY)
  return { x, y, pointer, hovered }
}

function BackChevron() {
  return (
    <svg
      width="12"
      height="20"
      viewBox="0 0 12 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M10 2L2 10L10 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function IosPointer() {
  const buttonRef = useRef<HTMLButtonElement>(null)
  const stageRef = useRef<HTMLDivElement>(null)
  const { x, y, pointer, hovered } = useMagneticOffset(buttonRef, 0.1)
  const cursorX = useSpring(useTransform(pointer.x, (value) => {
    const stage = stageRef.current?.getBoundingClientRect()
    return stage ? value - stage.left : value
  }), { stiffness: 500, damping: 40 })
  const cursorY = useSpring(useTransform(pointer.y, (value) => {
    const stage = stageRef.current?.getBoundingClientRect()
    return stage ? value - stage.top : value
  }), { stiffness: 500, damping: 40 })

  return (
    <div ref={stageRef} className="ios-pointer-stage">
      <div className="container">
        <motion.button
          ref={buttonRef}
          className="button"
          whileTap="pressed"
        >
          <motion.span
            variants={{ pressed: { scale: 0.95 } }}
            style={{ x, y }}
          >
            <BackChevron />
            Appearance
          </motion.span>
        </motion.button>
        <motion.div
          className="cursor"
          style={{
            x: cursorX,
            y: cursorY,
            borderRadius: 10,
            mixBlendMode: hovered ? "difference" : "multiply",
            backgroundColor: hovered ? "#fff" : "#7e7e7e",
          }}
        />
      </div>
    </div>
  )
}

export default IosPointer
