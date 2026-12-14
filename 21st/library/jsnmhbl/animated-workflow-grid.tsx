"use client"

import React, { useEffect, useRef, useState, memo } from 'react'
import { Code, Zap, Settings } from 'lucide-react'

function useMotionPreferences() {
  const [isMobile, setIsMobile] = useState(false)
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false)

  useEffect(() => {
    const mobileQuery = window.matchMedia('(max-width: 767px)')
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      setIsMobile(mobileQuery.matches)
      setPrefersReducedMotion(motionQuery.matches)
    }

    update()
    mobileQuery.addEventListener('change', update)
    motionQuery.addEventListener('change', update)
    return () => {
      mobileQuery.removeEventListener('change', update)
      motionQuery.removeEventListener('change', update)
    }
  }, [])

  return { isMobile, prefersReducedMotion }
}

// Lazy load GSAP only when needed
const loadGSAP = async () => {
  const { gsap } = await import('gsap')
  return gsap
}

export const AnimatedGrid = memo(() => {
  const gridRef = useRef<HTMLDivElement>(null)
  const rowRefs = useRef<(HTMLDivElement | null)[]>([])
  const mouseXRef = useRef(typeof window !== 'undefined' ? window.innerWidth / 2 : 400)
  const [gsapLoaded, setGsapLoaded] = useState(false)
  const { isMobile, prefersReducedMotion } = useMotionPreferences()

  useEffect(() => {
  if (typeof window === 'undefined' || isMobile || prefersReducedMotion) return

    // Load GSAP asynchronously
    loadGSAP().then((gsap) => {
      setGsapLoaded(true)
      gsap.ticker.lagSmoothing(0)

    const handleMouseMove = (e: MouseEvent) => {
      mouseXRef.current = e.clientX
    }

      const updateMotion = () => {
        const maxMoveAmount = 200
        const baseDuration = 0.8
        const inertiaFactors = [0.6, 0.4, 0.3]

        rowRefs.current.forEach((row, index) => {
          if (row && gsapLoaded) {
            const direction = index % 2 === 0 ? 1 : -1
            const moveAmount = ((mouseXRef.current / window.innerWidth) * maxMoveAmount - maxMoveAmount / 2) * direction

            loadGSAP().then((gsap) => {
              gsap.to(row, {
                x: moveAmount,
                duration: baseDuration + inertiaFactors[index % inertiaFactors.length],
                ease: 'power3.out',
                overwrite: 'auto',
              })
            })
          }
        })
      }

      let removeAnimationLoop: (() => void) | null = null
      
      loadGSAP().then((gsap) => {
        removeAnimationLoop = gsap.ticker.add(updateMotion)
      })
      
      window.addEventListener('mousemove', handleMouseMove)

      return () => {
        window.removeEventListener('mousemove', handleMouseMove)
        if (removeAnimationLoop) {
          removeAnimationLoop()
        }
      }
    })
  }, [gsapLoaded, isMobile, prefersReducedMotion])

  const gridItems = [
    <Code key="code" className="w-8 h-8 text-cyan-400" />,
    <Zap key="zap" className="w-8 h-8 text-violet-400" />,
    <Settings key="settings" className="w-8 h-8 text-primary" />,
    'React',
    'TypeScript',
    'Digital',
    'Alchemy',
    'Framer Motion',
    'GSAP'
  ]

  // Skip rendering on mobile/low power devices
  if (isMobile || prefersReducedMotion) {
    return (
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden opacity-5" ref={gridRef}>
        <div className="relative flex h-[150vh] w-[150vw] gap-4 grid-rows-[repeat(2,1fr)] grid-cols-[100%] -rotate-12 origin-center">
          {[...Array(2)].map((_, rowIndex) => (
            <div
              key={rowIndex}
              className="grid gap-4 grid-cols-[repeat(4,1fr)]"
            >
              {[...Array(4)].map((_, itemIndex) => {
                const content = gridItems[(rowIndex * 4 + itemIndex) % gridItems.length]
                return (
                  <div key={itemIndex} className="relative">
                  <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg border border-primary/10 bg-card/20 text-muted-foreground backdrop-blur-sm">
                      {content}
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden opacity-10" ref={gridRef}>
      <div className="relative flex h-[150vh] w-[150vw] gap-4 grid-rows-[repeat(3,1fr)] grid-cols-[100%] -rotate-12 origin-center">
        {[...Array(3)].map((_, rowIndex) => (
          <div
            key={rowIndex}
            className="grid gap-4 grid-cols-[repeat(6,1fr)] will-change-transform"
            ref={(el) => (rowRefs.current[rowIndex] = el)}
          >
            {[...Array(6)].map((_, itemIndex) => {
              const content = gridItems[(rowIndex * 6 + itemIndex) % gridItems.length]
              return (
                <div key={itemIndex} className="relative">
                  <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg border border-primary/20 bg-card/30 text-muted-foreground backdrop-blur-sm">
                    {content}
                  </div>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
})

export default AnimatedGrid
