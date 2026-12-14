"use client"

import { useEffect } from "react"
import { usePathname } from 'next/navigation'

export function ScrollToTop() {
  const pathname = usePathname()

  useEffect(() => {
    // Force instant scroll to top by temporarily disabling smooth scroll
    document.documentElement.style.scrollBehavior = "auto"
    window.scrollTo(0, 0)

    // Restore smooth scroll behavior
    const timeout = setTimeout(() => {
      document.documentElement.style.scrollBehavior = ""
    }, 100)

    return () => clearTimeout(timeout)
  }, [pathname])

  return null
}

export default ScrollToTop;
