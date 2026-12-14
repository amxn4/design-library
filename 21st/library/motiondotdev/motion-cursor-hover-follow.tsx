"use client"

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react"
import { clamp } from "motion"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react"
import "./motion-cursor-hover-follow-utils/index.css"

function usePointerPosition() {
  const x = useMotionValue(0)
  const y = useMotionValue(0)

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
    }
    window.addEventListener("pointermove", onMove)
    return () => window.removeEventListener("pointermove", onMove)
  }, [x, y])

  return { x, y }
}

type Kind = "default" | "text" | "magnetic"

type CursorState = {
  stageRef: RefObject<HTMLDivElement | null>
  kind: Kind
  caret: number
  targetBoundingBox: DOMRect | null
  pressed: boolean
  zone: string | null
}

const CursorCtx = createContext<CursorState | null>(null)

function useCursorState() {
  const ctx = useContext(CursorCtx)
  if (!ctx) throw new Error("Cursor must render inside Stage")
  return ctx
}

function Stage({
  children,
  className = "cursor-stage",
}: {
  children: ReactNode
  className?: string
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  return (
    <CursorCtx.Provider
      value={{
        stageRef,
        kind: "default",
        caret: 18,
        targetBoundingBox: null,
        pressed: false,
        zone: null,
      }}
    >
      <div ref={stageRef} className={className}>
        {children}
      </div>
    </CursorCtx.Provider>
  )
}

function Cursor({
  follow = false,
  offset = { x: 0, y: 0 },
  spring: springCfg,
  variants = {},
  style,
  className,
  children,
}: {
  follow?: boolean
  offset?: { x: number; y: number }
  spring?: { stiffness?: number; damping?: number }
  variants?: Record<string, Record<string, unknown>>
  style?: CSSProperties
  className?: string
  children?: ReactNode
}) {
  const { stageRef } = useCursorState()
  const pointer = usePointerPosition()
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const opts =
    springCfg ??
    (follow ? { stiffness: 140, damping: 18 } : { stiffness: 900, damping: 55 })
  const x = useSpring(rawX, opts)
  const y = useSpring(rawY, opts)

  useEffect(() => {
    const sync = () => {
      const stage = stageRef.current
      if (!stage) return
      const sr = stage.getBoundingClientRect()
      rawX.set(pointer.x.get() - sr.left + offset.x)
      rawY.set(pointer.y.get() - sr.top + offset.y)
    }
    const ux = pointer.x.on("change", sync)
    const uy = pointer.y.on("change", sync)
    return () => {
      ux()
      uy()
    }
  }, [offset.x, offset.y, pointer.x, pointer.y, rawX, rawY, stageRef])

  const { width: _w, height: _h, ...restStyle } = style ?? {}

  return (
    <motion.div
      className={className}
      data-cursor=""
      initial={false}
      animate="default"
      variants={variants}
      style={{
        ...restStyle,
        position: "absolute",
        top: 0,
        left: 0,
        x,
        y,
        width: style?.width,
        height: style?.height,
        translateX: "-50%",
        translateY: "-50%",
        pointerEvents: "none",
        zIndex: 30,
      }}
    >
      {children}
    </motion.div>
  )
}

function useSkew(value: ReturnType<typeof useMotionValue<number>>) {
  const velocity = useVelocity(value)
  const clamped = useTransform(() => clamp(-1000, 1000, velocity.get()))
  const sprung = useSpring(clamped, { damping: 10, stiffness: 200 })
  return useTransform(sprung, [0, 100], [0, -1], { clamp: false })
}

const enter = { duration: 0.5, ease: [0, 0.54, 0.37, 0.97] }
const leave = { duration: 0.2, ease: "easeIn" }

function CityItem({
  label,
  number,
  image,
}: {
  label: string
  number: number
  image: string
}) {
  const [hovered, setHovered] = useState(false)
  const pointer = usePointerPosition()
  const skewX = useSkew(pointer.x)
  const skewY = useSkew(pointer.y)
  const text = (
    <>
      <span className="hover-num">0{number}</span>
      {label}
    </>
  )

  return (
    <motion.li
      className="hover-item"
      style={{ justifyContent: hovered ? "flex-end" : "flex-start" }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
    >
      <motion.span layout className="hover-label">
        {text}
      </motion.span>
      <motion.span layout className="hover-label" aria-hidden>
        {text}
      </motion.span>
      <AnimatePresence>
        {hovered ? (
          <Cursor
            key="cursor"
            follow
            offset={{ x: 30, y: 30 }}
            variants={{
              default: { clipPath: "inset(0% 0% 0% 0%)", transition: enter },
              exit: { clipPath: "inset(50% 50% 50% 50%)", transition: leave },
            }}
            style={{
              skewX,
              skewY,
              originX: 0,
              originY: 0,
              width: 140,
              height: 186,
            }}
          >
            <motion.div
              variants={{
                default: { scale: 1, transition: enter },
                exit: { scale: 1.5, transition: leave },
              }}
              style={{ width: 140, height: 186 }}
            >
              <img src={image} width={140} height={186} alt={"Photo of " + label} />
            </motion.div>
          </Cursor>
        ) : null}
      </AnimatePresence>
    </motion.li>
  )
}

export function CursorHoverFollow() {
  return (
    <Stage>
      <ul className="hover-list">
        <CityItem
          label="Tokyo"
          number={1}
          image="https://cdn.21st.dev/assets/mirror/df/dff5a86dd62ac2fcd67f8b1b20d0a64072884d3b3e95869ed1aae56ebff97537.jpg"
        />
        <CityItem
          label="Amsterdam"
          number={2}
          image="https://cdn.21st.dev/assets/mirror/46/463daea8dc88e3f8421a0ef51fa652ac8c6f69d68751b82ccc6763772e8d7f5d.jpg"
        />
        <CityItem
          label="London"
          number={3}
          image="https://cdn.21st.dev/assets/mirror/90/90b2fdd99b9e44cdab3002343eeba606015cd30aa3dd495a71c8abccde9de377.jpg"
        />
      </ul>
    </Stage>
  )
}

export default CursorHoverFollow
