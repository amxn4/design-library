'use client'

import * as React from 'react'

export interface KikiGhostProps {
  /** Width in px. Height follows the 120:140 ratio. */
  size?: number
  /** Eyes follow the pointer. */
  track?: boolean
  /** Gentle up-and-down float. */
  float?: boolean
  mood?: 'happy' | 'calm'
  /** Accessible label. Without it the ghost is decorative. */
  title?: string
  className?: string
}

const STYLES = `
@keyframes kiki-ghost-blink { 0%, 92%, 100% { transform: scaleY(1) } 95% { transform: scaleY(.1) } }
@keyframes kiki-ghost-float { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }
.kiki-ghost-eye { transform-box: fill-box; transform-origin: center; animation: kiki-ghost-blink 4.6s infinite; }
.kiki-ghost-float { animation: kiki-ghost-float 3.2s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .kiki-ghost-eye, .kiki-ghost-float { animation: none !important; }
}
`

/** Kiki: a small white ghost with an ink outline, blinking eyes that follow the pointer, and a little blush. */
export function KikiGhost({ size = 120, track = true, float = true, mood = 'happy', title, className }: KikiGhostProps) {
  const svgRef = React.useRef<SVGSVGElement>(null)
  const eyesRef = React.useRef<SVGGElement>(null)

  React.useEffect(() => {
    if (!track) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let raf = 0
    const onMove = (e: PointerEvent) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const svg = svgRef.current
        const eyes = eyesRef.current
        if (!svg || !eyes) return
        const r = svg.getBoundingClientRect()
        const dx = e.clientX - (r.left + r.width / 2)
        const dy = e.clientY - (r.top + r.height * 0.45)
        const d = Math.hypot(dx, dy) || 1
        const k = Math.min(1, d / 300)
        eyes.style.transform = `translate(${(dx / d) * 6 * k}px, ${(dy / d) * 5 * k}px)`
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [track])

  const sw = Math.max(3.5, 300 / size)
  const mouth = Math.max(3, sw * 0.8)

  return (
    <span className={className} style={{ display: 'inline-block', lineHeight: 0 }}>
      <style>{STYLES}</style>
      <svg
        ref={svgRef}
        viewBox="0 0 120 140"
        width={size}
        height={size * (140 / 120)}
        className={float ? 'kiki-ghost-float' : undefined}
        style={{ overflow: 'visible' }}
        role={title ? 'img' : undefined}
        aria-label={title}
        aria-hidden={title ? undefined : true}
      >
        <path
          d="M12 68C12 30 36 9 60 9s48 21 48 59v58c-6-6-12-6-18 0s-12 6-18 0-12-6-18 0-12 6-18 0-12-6-18 0Z"
          fill="#fff"
          stroke="#111"
          strokeWidth={sw}
          strokeLinejoin="round"
        />
        <g ref={eyesRef} style={{ transition: 'transform .12s ease-out' }}>
          <ellipse className="kiki-ghost-eye" cx="45" cy="60" rx="6.5" ry="9.5" fill="#111" />
          <ellipse className="kiki-ghost-eye" cx="75" cy="60" rx="6.5" ry="9.5" fill="#111" />
          <circle cx="47.5" cy="56" r="2" fill="#fff" />
          <circle cx="77.5" cy="56" r="2" fill="#fff" />
        </g>
        <ellipse cx="34" cy="80" rx="8" ry="4.5" fill="#FF9DB0" />
        <ellipse cx="86" cy="80" rx="8" ry="4.5" fill="#FF9DB0" />
        {mood === 'happy' ? (
          <path d="M54 78q6 6 12 0" fill="none" stroke="#111" strokeWidth={mouth} strokeLinecap="round" />
        ) : (
          <path d="M55 80h10" fill="none" stroke="#111" strokeWidth={mouth} strokeLinecap="round" />
        )}
      </svg>
    </span>
  )
}

export default KikiGhost
