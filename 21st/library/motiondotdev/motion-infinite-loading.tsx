"use client"

import { useState } from "react"
import { motion } from "motion/react"
import { stagger } from "motion"
import "./motion-infinite-loading-utils/index.css"

const headlines = [
  {
    headline: "Motion 12.23 revolutionizes staggered animations",
    subtitle: "delayChildren now accepts stagger() function enabling advanced timing control for variant children",
  },
  {
    headline: "Layout animation performance breakthrough announced",
    subtitle: "New optimization writes directly to element.style, reducing render overhead by 40%",
  },
  {
    headline: "React 19 compatibility officially confirmed",
    subtitle: "Motion library successfully tested with latest React version, strict mode issues resolved",
  },
  {
    headline: "WAAPI animations get linear() easing upgrade",
    subtitle: "Custom easing functions now compile to native CSS linear() for hardware acceleration",
  },
  {
    headline: "Spring animations receive visual duration control",
    subtitle: "New spring(visualDuration, bounce) syntax simplifies complex animation timing",
  },
  {
    headline: "Memory leak eliminated in component unmounting",
    subtitle: "Critical fix prevents memory buildup when motion components are frequently added and removed",
  },
  {
    headline: "Drag controls gain stop() and cancel() methods",
    subtitle: "useDragControls API expanded with imperative control over gesture interactions",
  },
  {
    headline: "CSS variables support enhanced for keyframes",
    subtitle: "Multi-keyframe animations now fully support CSS custom properties and unit conversion",
  },
  {
    headline: "AnimatePresence gets React 19 optimization",
    subtitle: "Exit animations now work seamlessly with concurrent rendering and Suspense boundaries",
  },
  {
    headline: "Bundle size reduced with tree-shaking improvements",
    subtitle: "Motion-dom package achieves significant size reduction through better dead code elimination",
  },
  {
    headline: "Scroll animations become lazy by default",
    subtitle: "Performance boost as scroll listeners now activate only when needed, reducing CPU usage",
  },
  {
    headline: "Server Components support officially launched",
    subtitle: "New motion/react-client entrypoint enables seamless SSR and hydration workflows",
  },
]

function useFakeNews(): [typeof headlines, () => Promise<void>] {
  const [items, setItems] = useState(headlines.slice(0, 3))
  const [loading, setLoading] = useState(false)
  const [cursor, setCursor] = useState(3)

  return [
    items,
    async () => {
      if (loading) return
      setLoading(true)
      await new Promise((resolve) => setTimeout(resolve, 1000))
      const next = []
      for (let i = 0; i < 3; i++) {
        next.push(headlines[(cursor + i) % headlines.length])
      }
      setItems((current) => [...current, ...next])
      setCursor((value) => (value + 3) % headlines.length)
      setLoading(false)
    },
  ]
}

function NewsItem({ headline, subtitle }: { headline: string; subtitle: string }) {
  return (
    <motion.article
      className="news-item"
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 },
      }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <h3 className="h3">{headline}</h3>
      <p className="small">{subtitle}</p>
    </motion.article>
  )
}

function LoadingSpinner({ onInView }: { onInView: () => void }) {
  return (
    <motion.div
      className="loading-spinner"
      animate={{ rotate: 360 }}
      transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
      style={{ display: "flex", justifyContent: "center", alignItems: "center" }}
      onViewportEnter={onInView}
    >
      <div className="spinner" />
    </motion.div>
  )
}

export function InfiniteLoading() {
  const [items, fetchMore] = useFakeNews()

  return (
    <div className="infinite-container">
      <header>
        <h1 className="h1">News</h1>
        <p className="big">The latest news from the world of Motion</p>
      </header>
      <motion.main
        className="news-list"
        variants={{
          hidden: {},
          visible: { transition: { delayChildren: stagger(0.2) } },
        }}
        initial="hidden"
        animate="visible"
      >
        {items.map((item, index) => (
          <NewsItem key={`${item.headline}-${index}`} headline={item.headline} subtitle={item.subtitle} />
        ))}
      </motion.main>
      <LoadingSpinner key={items.length} onInView={fetchMore} />
    </div>
  )
}

export default InfiniteLoading
