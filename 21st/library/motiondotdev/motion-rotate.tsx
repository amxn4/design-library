"use client"

import { motion } from "motion/react"
import "./motion-rotate-utils/index.css"

const box = {
  width: 100,
  height: 100,
  backgroundColor: "var(--hue-1)",
  borderRadius: 5,
}

export function Rotate() {
  return (
    <motion.div
      className="rotate-box"
      style={box}
      animate={{ rotate: 360 }}
      transition={{ duration: 1 }}
    />
  )
}

export default Rotate
