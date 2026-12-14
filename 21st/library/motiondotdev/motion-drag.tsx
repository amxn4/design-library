"use client"

import { motion } from "motion/react"
import "./motion-drag-utils/index.css"

export function Drag() {
  return (
    <motion.div
      drag
      className="drag-card"
      style={{
        width: 100,
        height: 100,
        backgroundColor: "var(--hue-2)",
        borderRadius: 10,
      }}
    />
  )
}

export default Drag
