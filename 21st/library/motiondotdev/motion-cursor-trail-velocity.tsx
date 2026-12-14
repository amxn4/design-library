"use client"

import { useEffect, useRef, useState } from "react"
import { wrap } from "motion"
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from "motion/react"
import "./motion-cursor-trail-velocity-utils/index.css"

const IMAGES = [
  "https://cdn.21st.dev/assets/mirror/6f/6ffeec9ecb51790938a656d73e6414691b082b853e400407fd33bcbfefcf780e.jpg",
  "https://cdn.21st.dev/assets/mirror/b2/b2e3960d449b6cc0990f47559a6c0d8f3cbe2ca742c12db9edbbcb9f3f5eb7a9.jpg",
  "https://cdn.21st.dev/assets/mirror/07/07fe4872e213194d3385e73679e6726aa9a088aa4aaff638ae26684dc472125d.jpg",
  "https://cdn.21st.dev/assets/mirror/9e/9e9d8ee09861ab5c733db61bc22910cfa92066b995bbe12170c5563c192cb5ac.jpg",
  "https://cdn.21st.dev/assets/mirror/7c/7c424f4800ede87ac97f594ea02542d43e4b0f1e81205bf0efa13320659f3d57.jpg",
  "https://cdn.21st.dev/assets/mirror/ff/ffd65e995f6be9be83f7654c848975277b592e30fd5567e8e95e08d02caea14e.jpg",
  "https://cdn.21st.dev/assets/mirror/5e/5eac0364d4b9f0b3b500e1add468ec0da46835817dee983832f99b7bddaf5bdc.jpg",
  "https://cdn.21st.dev/assets/mirror/1e/1e718dd4309cf4f3ffdffe3c2a9716a4ba7bfe68dc85da253dc50b58b37fd56c.jpg",
  "https://cdn.21st.dev/assets/mirror/16/1686ab3b144744fbfbdcd86807ecad42c0c00a792301583c6420e4c5b07e320b.jpg",
  "https://cdn.21st.dev/assets/mirror/13/136e8cec18eac35ef29c26f9ca432f32e2a1b2c33b390744ed42b8ce8e9b7c6e.jpg",
  "https://cdn.21st.dev/assets/mirror/a3/a3a246359f759e1d1ad7b4bfea550f3c5e9761d55a595d8e267853ae5686d856.jpg",
  "https://cdn.21st.dev/assets/mirror/33/33621ad6f4a6cce01472474cdb68bab63dfe4c47185cb1e8361503f5587f3b10.jpg",
  "https://cdn.21st.dev/assets/mirror/b2/b2a251d5840736407cb840d7da8c48a2101483dc28f3f92f4939aeefda95a8e3.jpg",
]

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

export function CursorTrailVelocity({
  fadeOutDuration = 1.2,
  images = IMAGES,
  imageSize = 88,
  spawnDistance = 56,
  velocityFactor = 0.1,
}: {
  fadeOutDuration?: number
  images?: string[]
  imageSize?: number
  spawnDistance?: number
  velocityFactor?: number
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const imageIndex = useRef(0)
  const nextId = useRef(0)
  const traveled = useRef<number | undefined>(undefined)
  const [items, setItems] = useState<
    {
      id: number
      x: number
      y: number
      imageIndex: number
      velocityX: number
      velocityY: number
    }[]
  >([])
  const pointer = usePointerPosition()
  const speed = useTransform(() => {
    const x = pointer.x.get()
    const y = pointer.y.get()
    const dx = x - (pointer.x.getPrevious() ?? x)
    const dy = y - (pointer.y.getPrevious() ?? y)
    return Math.sqrt(dx * dx + dy * dy)
  })

  useMotionValueEvent(speed, "change", (value) => {
    if (traveled.current === undefined) {
      traveled.current = 0
      return
    }
    traveled.current += value
    if (traveled.current >= spawnDistance) {
      spawn(pointer.x.get(), pointer.y.get())
      traveled.current = 0
    }
  })

  const spawn = (clientX: number, clientY: number) => {
    const stage = stageRef.current
    if (!stage) return
    const rect = stage.getBoundingClientRect()
    const item = {
      id: nextId.current++,
      x: clientX - rect.left - imageSize / 2,
      y: clientY - rect.top - imageSize / 2,
      imageIndex: imageIndex.current,
      velocityX: pointer.x.getVelocity(),
      velocityY: pointer.y.getVelocity(),
    }
    setItems((current) => [...current, item])
    imageIndex.current = wrap(0, images.length, imageIndex.current + 1)
    window.setTimeout(() => {
      setItems((current) => current.filter((entry) => entry.id !== item.id))
    }, fadeOutDuration * 1000)
  }

  return (
    <div ref={stageRef} className="cursor-stage">
      <div className="decorative-title">Tokyo</div>
      <AnimatePresence>
        {items.map((item) => (
          <motion.img
            key={item.id}
            className="trail-image"
            src={images[item.imageIndex]}
            alt=""
            style={{
              left: item.x,
              top: item.y,
              willChange: "opacity, transform",
            }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            transition={{
              duration: 0.1,
              x: { type: "inertia", velocity: item.velocityX * velocityFactor },
              y: { type: "inertia", velocity: item.velocityY * velocityFactor },
            }}
            exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.3 } }}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}

export default CursorTrailVelocity
