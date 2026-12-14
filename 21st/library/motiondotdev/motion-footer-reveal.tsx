"use client"

import { useLayoutEffect, useRef, useState } from "react"
import {
  motion,
  useMotionTemplate,
  useScroll,
  useTransform,
} from "motion/react"
import "./motion-footer-reveal-utils/index.css"

const columns = [
  {
    title: "Product",
    links: ["Funnels", "Retention alerts", "Cohorts", "Session replay"],
  },
  {
    title: "Developers",
    links: ["Docs", "API reference", "SDKs", "Changelog"],
  },
  {
    title: "Company",
    links: ["About", "Careers", "Customers", "Blog"],
  },
]

const legal = ["Privacy", "Terms", "Security"]

export function FooterReveal() {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLElement>(null)
  const footerRef = useRef<HTMLElement>(null)
  const [revealRange, setRevealRange] = useState(0.35)

  useLayoutEffect(() => {
    const footer = footerRef.current
    const scroller = scrollerRef.current
    if (!footer || !scroller) return
    const update = () => {
      const height = footer.offsetHeight
      const viewport = scroller.clientHeight || 1
      setRevealRange(Math.min(0.95, Math.max(0.05, height / viewport)))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(footer)
    observer.observe(scroller)
    return () => observer.disconnect()
  }, [])

  const { scrollYProgress } = useScroll({
    container: scrollerRef,
    target: contentRef,
    offset: ["end end", "end start"],
  })
  const opacity = useTransform(scrollYProgress, [0, revealRange], [0, 1])
  const scale = useTransform(scrollYProgress, [0, revealRange], [0.9, 1])
  const blur = useTransform(scrollYProgress, [0, revealRange], [6, 0])
  const filter = useMotionTemplate`blur(${blur}px)`
  const fadeWillChange = useTransform(scrollYProgress, (value) =>
    value > 1e-4 && value < revealRange ? "opacity" : "auto",
  )
  const scaleWillChange = useTransform(scrollYProgress, (value) =>
    value > 1e-4 && value < revealRange ? "transform, filter" : "auto",
  )

  return (
    <div ref={scrollerRef} className="footer-reveal-scroller">
      <div id="example" className="velocity-footer-reveal">
        <main ref={contentRef} className="content">
          <div className="dossier">
            <div className="dossier-inner">
              <p className="kicker">Footer reveal</p>
              <p className="prompt">Scroll down</p>
            </div>
          </div>
        </main>
        <footer ref={footerRef} className="reveal-footer">
          <motion.div
            className="footer-fade"
            style={{ opacity, willChange: fadeWillChange }}
          >
            <motion.div
              className="footer-scale"
              style={{
                scale,
                filter,
                transformOrigin: "50% 100%",
                willChange: scaleWillChange,
              }}
            >
              <div className="footer-inner">
                <div className="footer-brand">
                  <span className="velocity-wordmark">Velocity</span>
                  <p>
                    Trace each session to the step that breaks, without another
                    dashboard nobody opens.
                  </p>
                </div>
                <div className="footer-cols">
                  {columns.map((column) => (
                    <div className="footer-col" key={column.title}>
                      <h3>{column.title}</h3>
                      <ul>
                        {column.links.map((link) => (
                          <li key={link}>
                            <a href="#">{link}</a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
                <div className="footer-legal">
                  <span>© 2026 Velocity Analytics, Inc. All rights reserved.</span>
                  <ul>
                    {legal.map((item) => (
                      <li key={item}>
                        <a href="#">{item}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </footer>
      </div>
    </div>
  )
}

export default FooterReveal
