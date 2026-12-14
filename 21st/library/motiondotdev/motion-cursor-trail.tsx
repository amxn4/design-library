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
import "./motion-cursor-trail-utils/index.css"

const IMAGES = [
  "https://cdn.21st.dev/assets/mirror/e1/e159fb29a8a4f180fe7406466d323e4ff1f33a1bcd1becffe047ae693a87e759.jpg",
  "https://cdn.21st.dev/assets/mirror/f2/f2551f304fcf6b8a0d55e357e6630ff5ca162ed5eb862c2237cc5cf71e729d51.jpg",
  "https://cdn.21st.dev/assets/mirror/72/72383fb7bc3bb5d74ceae37081cb370462d82932be2a31dbcc5643ebdc3b951b.jpg",
  "https://cdn.21st.dev/assets/mirror/e7/e71a70883a63e8eb6a3bb33a27027d55f6a7678f63a36d92c0c0ceb4d7fc21af.jpg",
  "https://cdn.21st.dev/assets/mirror/0e/0e791c80f4d8634f094ef94856648a99912321e8ae7bb7e7cc0410c1031f7c08.jpg",
  "https://cdn.21st.dev/assets/mirror/e7/e7d651d2d9be032f859398e97473a1f12abe36583d1696e12494fbc9de9b5cd8.jpg",
  "https://cdn.21st.dev/assets/mirror/c8/c82c166c9589f81917d7e82770f936ed3d2b4d3a9e9549bf8c3aea52791e1348.jpg",
  "https://cdn.21st.dev/assets/mirror/29/29cfebf30bda1c3d2b74dbadd54669f5664c2d140646f929ffa2baa4b2ac0728.jpg",
  "https://cdn.21st.dev/assets/mirror/e3/e3403b61148d0003da468f0081f3890ac3dcf26c5660509f3d9fe807cea7105b.jpg",
  "https://cdn.21st.dev/assets/mirror/c7/c70b701d9d674dbcf16e27ac58380844cf9ce2a387cf057e2700bd4ec44dcf55.jpg",
  "https://cdn.21st.dev/assets/mirror/01/0166a4a92d5b7a86b28c20c67483ec867e3b039c4e5542256c935feb33b98b11.jpg",
  "https://cdn.21st.dev/assets/mirror/d9/d9dc6581aebd334a60ed2da06e4f32e1ee3863b580cb68fd7aab6817fc74120e.jpg",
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

export function CursorTrail({
  fadeOutDuration = 1.2,
  images = IMAGES,
  imageSize = 88,
  spawnDistance = 56,
}: {
  fadeOutDuration?: number
  images?: string[]
  imageSize?: number
  spawnDistance?: number
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const imageIndex = useRef(0)
  const nextId = useRef(0)
  const traveled = useRef(0)
  const [items, setItems] = useState<
    { id: number; x: number; y: number; imageIndex: number }[]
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
    }
    setItems((current) => [...current, item])
    imageIndex.current = wrap(0, images.length, imageIndex.current + 1)
    window.setTimeout(() => {
      setItems((current) => current.filter((entry) => entry.id !== item.id))
    }, fadeOutDuration * 1000)
  }

  return (
    <div ref={stageRef} className="cursor-stage">
      <div className="decorative-title">Amsterdam</div>
      <AnimatePresence>
        {items.map((item) => (
          <motion.img
            key={item.id}
            src={images[item.imageIndex]}
            className="trail-image"
            alt=""
            style={{
              left: item.x,
              top: item.y,
              willChange: "opacity, transform",
            }}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.1 }}
            exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.3 } }}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}

export default CursorTrail
