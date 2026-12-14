"use client"

import { useRef, useState, useEffect } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface ProductSliderProps {
    children: React.ReactNode
}

export function ProductSlider({ children }: ProductSliderProps) {
    const scrollRef = useRef<HTMLDivElement>(null)
    const [canScrollLeft, setCanScrollLeft] = useState(false)
    const [canScrollRight, setCanScrollRight] = useState(true)

    function checkScroll() {
        const el = scrollRef.current
        if (!el) return
        setCanScrollLeft(el.scrollLeft > 10)
        setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10)
    }

    useEffect(() => {
        checkScroll()
        const el = scrollRef.current
        if (el) {
            el.addEventListener("scroll", checkScroll, { passive: true })
            window.addEventListener("resize", checkScroll)
            return () => {
                el.removeEventListener("scroll", checkScroll)
                window.removeEventListener("resize", checkScroll)
            }
        }
    }, [])

    function scroll(direction: "left" | "right") {
        const el = scrollRef.current
        if (!el) return
        const cardWidth = el.querySelector(":scope > div")?.clientWidth ?? 400
        const scrollAmount = cardWidth + 24 // card width + gap
        el.scrollBy({ left: direction === "right" ? scrollAmount : -scrollAmount, behavior: "smooth" })
    }

    return (
        <div className="relative group">
            {/* Navigation arrows */}
            {canScrollLeft && (
                <button
                    onClick={() => scroll("left")}
                    className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 w-12 h-12 rounded-full bg-white shadow-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-all opacity-0 group-hover:opacity-100"
                    aria-label="Scroll links"
                >
                    <ChevronLeft className="w-6 h-6 text-slate-700" />
                </button>
            )}
            {canScrollRight && (
                <button
                    onClick={() => scroll("right")}
                    className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 z-10 w-12 h-12 rounded-full bg-white shadow-lg border border-slate-200 flex items-center justify-center hover:bg-slate-50 transition-all opacity-0 group-hover:opacity-100"
                    aria-label="Scroll rechts"
                >
                    <ChevronRight className="w-6 h-6 text-slate-700" />
                </button>
            )}

            {/* Scrollable container */}
            <div
                ref={scrollRef}
                className="flex gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4 -mb-4 pt-6 -mt-6 no-scrollbar"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
                {children}
            </div>

            {/* Scroll indicator dots */}
            <div className="flex justify-center gap-2 mt-6">
                <div className={`w-2 h-2 rounded-full transition-colors ${!canScrollLeft ? 'bg-primary' : 'bg-slate-300'}`} />
                <div className={`w-2 h-2 rounded-full transition-colors ${canScrollLeft && canScrollRight ? 'bg-primary' : 'bg-slate-300'}`} />
                <div className={`w-2 h-2 rounded-full transition-colors ${!canScrollRight ? 'bg-primary' : 'bg-slate-300'}`} />
            </div>
        </div>
    )
}

export default ProductSlider;
