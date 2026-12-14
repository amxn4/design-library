"use client"

import { motion } from "motion/react"
import "./motion-hero-stagger-utils/index.css"

const itemTransition = {
  type: "spring" as const,
  stiffness: 120,
  damping: 20,
}

const metrics = [
  { value: "30K+", label: "Stars" },
  { value: "30M+", label: "Downloads" },
  { value: "330+", label: "Examples" },
]

export function HeroStagger({
  staggerInterval = 0.1,
  itemOffsetY = 40,
}: {
  staggerInterval?: number
  itemOffsetY?: number
} = {}) {
  const container = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: staggerInterval,
      },
    },
  }
  const item = {
    hidden: { opacity: 0, y: itemOffsetY, filter: "blur(4px)" },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: itemTransition,
    },
  }

  return (
    <div className="hero-wrapper">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, x: [0, 60, -40, 20, 0], y: [0, -30, 50, -20, 0] }}
        transition={{
          opacity: { duration: 1.2, ease: "easeOut" },
          x: { duration: 23, repeat: Infinity, ease: "easeInOut" },
          y: { duration: 19, repeat: Infinity, ease: "easeInOut" },
        }}
        className="hero-glow hero-glow-teal"
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, x: [0, -50, 30, -60, 0], y: [0, 40, -30, 50, 0] }}
        transition={{
          opacity: { duration: 1.4, ease: "easeOut", delay: 0.2 },
          x: { duration: 17, repeat: Infinity, ease: "easeInOut" },
          y: { duration: 29, repeat: Infinity, ease: "easeInOut" },
        }}
        className="hero-glow hero-glow-green"
      />
      <motion.div
        className="hero-container"
        variants={container}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={item} className="hero-badge">
          <motion.span
            className="hero-badge-dot"
            animate={{ opacity: [1, 0.4, 1] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
          Just shipped v4.0
        </motion.div>
        <motion.h1 variants={item} className="hero-headline">
          Build beautiful
          <br />
          <span className="hero-headline-accent">animations</span>
        </motion.h1>
        <motion.p variants={item} className="hero-subtitle">
          A production-ready motion library for crafting polished interfaces with
          spring physics and layout animations.
        </motion.p>
        <motion.div variants={item} className="hero-button-row">
          <motion.button
            className="hero-btn-primary"
            whileHover={{ y: -1, boxShadow: "0 4px 20px rgba(255, 255, 255, 0.2)" }}
          >
            Get started
          </motion.button>
          <motion.button
            className="hero-btn-secondary"
            whileHover={{ y: -1, backgroundColor: "rgba(255, 255, 255, 0.05)" }}
          >
            View docs
          </motion.button>
        </motion.div>
        <motion.div variants={item} className="hero-metrics">
          {metrics.map((metric) => (
            <div className="hero-metric" key={metric.label}>
              <span className="hero-metric-value">{metric.value}</span>
              <span className="hero-metric-label">{metric.label}</span>
            </div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  )
}

export default HeroStagger
