"use client"

import { useCallback, useState } from "react"
import { cn, cn as cnButton } from "@/lib/utils"
import { motion } from "framer-motion"
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

// ---- inlined from src/components/ui/button.tsx ----
// third-party

// types
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "hover:bg-primary-600 [a]:hover:bg-primary-600 bg-primary text-white",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "px-4 py-2 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 px-2 text-xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "px-2.5 px-3 py-1 text-[0.8rem] has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "px-5 py-3 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
        icon: "size-8",
        "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-7",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cnButton(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants };

// shadcn

// third-party

// assets

//  ------------------------------ | TYPES & DATA | ------------------------------  //

interface DealCard {
  city: string
  duration: string
  stops: string
  startDate: string
  endDate: string
  price: string
  image: string
}

const dealCards: DealCard[] = [
  {
    city: "El Nido",
    duration: "4h 30m",
    stops: "1 stop",
    startDate: "Mon 20/10",
    endDate: "Mon 10/11",
    price: "€643",
    image: "https://cdn.21st.dev/assets/mirror/55/55336a09f4f94dc00d5c5fdd4bcd070c125b3487be3568760f03da325255ab3a.png",
  },
  {
    city: "Bali",
    duration: "11h 10m",
    stops: "1 stop",
    startDate: "Sat 15/11",
    endDate: "Sat 29/11",
    price: "€487",
    image: "https://cdn.21st.dev/assets/mirror/04/04e984665ff2a73d20aa89c134504b0a50b195616c0f0d32e366a124fd9d9af0.png",
  },
  {
    city: "Tokyo",
    duration: "11h 50m",
    stops: "direct",
    startDate: "Fri 01/12",
    endDate: "Mon 18/12",
    price: "€580",
    image: "https://cdn.21st.dev/assets/mirror/20/20bc6349aba27315f3b0df629f482a8a59bdd77947d242643add60f6a34ab5bf.png",
  },
  {
    city: "London",
    duration: "1h 30m",
    stops: "direct",
    startDate: "Tue 05/11",
    endDate: "Fri 08/11",
    price: "€129",
    image: "https://cdn.21st.dev/assets/mirror/70/701dba48e0c35b69416baff53503d10fbd241685ac638781f1609a4372035aea.png",
  },
  {
    city: "Paris",
    duration: "1h 15m",
    stops: "direct",
    startDate: "Wed 12/11",
    endDate: "Sun 16/11",
    price: "€98",
    image: "https://cdn.21st.dev/assets/mirror/a1/a1ea8b94be79a62973cee3e9eaee370e1078e4f7861cc08b4c970fd1d17eaf69.png",
  },
]

//  ------------------------------ | FEATURE 18 | ------------------------------  //

export default function Feature18() {
  const [scrollIndex, setScrollIndex] = useState(0)

  // Assumes 4 cards are fully visible at a time
  const maxIndex = Math.max(0, dealCards.length - 4)

  const scrollLeft = useCallback(() => {
    setScrollIndex((prev) => Math.max(0, prev - 1))
  }, [])

  const scrollRight = useCallback(() => {
    setScrollIndex((prev) => Math.min(maxIndex, prev + 1))
  }, [maxIndex])

  return (
    <section className="relative bg-[#f9fafb] dark:bg-slate-950">
      {/* ──────── 1. Trust / Value Prop Strip ──────── */}
      <div>
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center"
          >
            <h2 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Save when you compare
            </h2>
            <p className="mt-2 text-base text-slate-500 dark:text-slate-400">
              More deals. More sites. One search.
            </p>
          </motion.div>
        </div>
      </div>

      {/* ──────── 2. Travel Deals Section ──────── */}
      <div className="mx-auto max-w-7xl px-6 pb-4 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex items-end justify-between"
        >
          <h3 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl dark:text-white">
            Travel deals under €500
          </h3>
          <a
            href="#"
            className="flex items-center gap-1 text-sm font-semibold text-cyan-600 transition-colors hover:text-cyan-700 dark:text-cyan-400"
          >
            Explore more
            <ChevronRight className="h-4 w-4" />
          </a>
        </motion.div>

        {/* Deal Cards Carousel */}
        <div className="relative mt-6">
          <div className="-m-1 overflow-hidden p-1">
            <motion.div
              className="flex gap-5"
              animate={{ x: -scrollIndex * 290 }} // 270px width + 20px gap (gap-5)
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              {dealCards.map((deal, index) => (
                <motion.div
                  key={deal.city}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                  className="group relative flex h-[340px] w-[270px] shrink-0 cursor-pointer flex-col overflow-hidden rounded-3xl shadow-lg transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-cyan-500/20"
                >
                  {/* Full Cover Image */}
                  <img
                    src={deal.image}
                    alt={deal.city}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />

                  {/* Dark Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent transition-all duration-500 group-hover:from-black/90 group-hover:via-black/50" />

                  {/* Top Right: Price Badge */}
                  <div className="absolute top-4 right-4 z-10">
                    <div className="flex items-center gap-1 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-white shadow-md backdrop-blur-md">
                      <span className="text-[10px] font-semibold tracking-wider text-slate-300 uppercase">
                        from
                      </span>
                      <span className="text-sm font-black text-white">
                        {deal.price}
                      </span>
                    </div>
                  </div>

                  {/* Bottom Content Overlay (Revealed on hover) */}
                  <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col justify-end p-5">
                    {/* Always Visible: City Name */}
                    <h4 className="text-2xl font-black tracking-tight text-white drop-shadow-md">
                      {deal.city}
                    </h4>

                    {/* Details Container - Revealed on hover */}
                    <div className="grid grid-rows-[0fr] opacity-0 transition-all duration-500 ease-in-out group-hover:mt-2.5 group-hover:grid-rows-[1fr] group-hover:opacity-100">
                      <div className="space-y-3 overflow-hidden pt-0.5">
                        {/* Flight Duration & Stops */}
                        <p className="text-xs font-medium text-slate-200">
                          {deal.duration} flight • {deal.stops}
                        </p>

                        {/* Explore Action Button */}
                        <Button
                          variant="default"
                          className="flex w-full items-center justify-between rounded-xl bg-cyan-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-md transition-all duration-300 hover:bg-cyan-400"
                        >
                          <span>Explore Deal</span>
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Carousel controls */}
          <div className="mt-4 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={scrollLeft}
              disabled={scrollIndex === 0}
              className={cn(
                "flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-all duration-200",
                scrollIndex === 0
                  ? "cursor-not-allowed border-slate-200 text-slate-300 dark:border-slate-700 dark:text-slate-600"
                  : "border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-900 dark:border-slate-600 dark:text-slate-400 dark:hover:text-white"
              )}
              aria-label="Scroll left"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={scrollRight}
              disabled={scrollIndex >= maxIndex}
              className={cn(
                "flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border transition-all duration-200",
                scrollIndex >= maxIndex
                  ? "cursor-not-allowed border-slate-200 text-slate-300 dark:border-slate-700 dark:text-slate-600"
                  : "border-slate-300 text-slate-600 hover:border-slate-400 hover:text-slate-900 dark:border-slate-600 dark:text-slate-400 dark:hover:text-white"
              )}
              aria-label="Scroll right"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
