"use client"

import { useEffect, useState, type ReactNode } from "react"
import { delay } from "motion"
import { motion } from "motion/react"
import "./motion-aspect-ratio-utils/index.css"

function useDelayedValue(value: number, seconds = 0.2) {
  const [delayed, setDelayed] = useState(value)
  useEffect(() => delay(() => setDelayed(value), seconds), [value, seconds])
  return delayed
}

function Input({
  value,
  children,
  set,
  min = 0,
  max = 100,
  step,
}: {
  value: number
  children: ReactNode
  set: (value: number) => void
  min?: number
  max?: number
  step?: number
}) {
  return (
    <label>
      <code>{children}</code>
      <input
        value={value}
        type="range"
        min={min}
        max={max}
        step={step}
        onChange={(event) => set(parseFloat(event.target.value))}
      />
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(event) => set(parseFloat(event.target.value) || 0)}
      />
    </label>
  )
}

export function AspectRatio() {
  const [aspectRatio, setAspectRatio] = useState(1)
  const [width, setWidth] = useState(100)
  const delayedAspectRatio = useDelayedValue(aspectRatio)
  const delayedWidth = useDelayedValue(width)

  return (
    <div id="example">
      <div className="container">
        <motion.div
          layout
          className="box"
          style={{
            aspectRatio: delayedAspectRatio,
            width: delayedWidth,
            borderRadius: 20,
          }}
        />
      </div>
      <div className="inputContainer">
        <div>
          <Input value={aspectRatio} set={setAspectRatio} min={0.1} max={5} step={0.1}>
            Aspect ratio
          </Input>
          <Input value={width} set={setWidth} min={10} max={1000} step={5}>
            Width
          </Input>
        </div>
      </div>
    </div>
  )
}

export default AspectRatio
