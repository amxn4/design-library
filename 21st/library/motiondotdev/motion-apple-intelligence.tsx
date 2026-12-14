"use client"

import { useEffect, useRef } from "react"
import { animate } from "motion"
import {
  Calendar,
  Camera,
  Clock,
  Cloud,
  Compass,
  FileText,
  Heart,
  Image,
  Map,
  MessageSquare,
  Newspaper,
  Settings,
  ShoppingBag,
  Check,
  Wallet,
} from "lucide-react"
import "./motion-apple-intelligence-utils/index.css"

const APP_ICONS = [
  { label: "Messages", color: "#34C759", icon: MessageSquare },
  { label: "Calendar", color: "#FF9500", icon: Calendar },
  { label: "Photos", color: "#AF52DE", icon: Image },
  { label: "Camera", color: "#5AC8FA", icon: Camera },
  { label: "Maps", color: "#FF2D55", icon: Map },
  { label: "Weather", color: "#FF9500", icon: Cloud },
  { label: "Wallet", color: "#000000", icon: Wallet },
  { label: "Notes", color: "#FFCC00", icon: FileText },
  { label: "Reminders", color: "#FF3B30", icon: Check },
  { label: "Clock", color: "#5856D6", icon: Clock },
  { label: "News", color: "#FF2D55", icon: Newspaper },
  { label: "App Store", color: "#007AFF", icon: ShoppingBag },
  { label: "Health", color: "#FF2D55", icon: Heart },
  { label: "Settings", color: "#8E8E93", icon: Settings },
  { label: "Safari", color: "#007AFF", icon: Compass },
]

function AppGrid() {
  return (
    <div className="app-grid">
      {APP_ICONS.map((app) => (
        <div className="app-icon" key={app.label}>
          <div className="app-icon-inner" style={{ backgroundColor: app.color }}>
            <app.icon size={32} color="#FFFFFF" strokeWidth={1.5} />
          </div>
          <p className="app-label">{app.label}</p>
        </div>
      ))}
    </div>
  )
}

export function AppleIntelligence() {
  const appContent = useRef<HTMLDivElement>(null)
  const screen = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!appContent.current || !screen.current) return
    const clone = appContent.current.cloneNode(true) as HTMLElement
    clone.setAttribute("aria-hidden", "true")
    clone.style.pointerEvents = "none"
    clone.style.transformOrigin = "100% 0%"
    clone.style.filter = "contrast(110%) brightness(120%) hue-rotate(10deg)"
    clone.style.mixBlendMode = "color-dodge"
    screen.current.appendChild(clone)
    const duration = 1.2
    const controls = animate(
      clone,
      {
        scaleX: [1.7, 1],
        maskImage: [
          "radial-gradient(ellipse 0% 100px at 120% 40%, transparent 0%, #000f 0%, transparent 60%)",
          "radial-gradient(ellipse 300% 400px at 100% 40%, transparent 0%, #000f 300%, transparent 300%)",
        ],
        opacity: [1, 1, 0],
      },
      {
        ease: "linear",
        duration,
        repeat: Infinity,
        repeatDelay: 0.55,
        scaleX: { duration: duration * 0.52, ease: [0.7, -0.03, 0.17, 1] },
      },
    )
    return () => {
      controls.stop()
      clone.remove()
    }
  }, [])

  return (
    <div className="iphone-wrapper">
      <div className="iphone-mock">
        <div className="iphone-screen" ref={screen}>
          <div className="dynamic-island" />
          <div className="app-content" ref={appContent}>
            <div className="app-grid-container">
              <AppGrid />
            </div>
          </div>
          <div className="iphone-home-indicator" />
        </div>
      </div>
    </div>
  )
}

export default AppleIntelligence
