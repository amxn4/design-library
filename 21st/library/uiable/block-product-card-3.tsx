"use client"

import { useState, useCallback } from "react"

// shadcn
import { Button } from "@/components/ui/button"

// third-party
import { cn } from "cn"
import { motion } from "framer-motion"

// assets
import { ChevronLeft, ChevronRight, ArrowRight } from "lucide-react"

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
    image: "https://cdn.uiable.com/block/img-content11-destination-1.png",
  },
  {
    city: "Bali",
    duration: "11h 10m",
    stops: "1 stop",
    startDate: "Sat 15/11",
    endDate: "Sat 29/11",
    price: "€487",
    image: "https://cdn.uiable.com/block/img-content11-destination-3.png",
  },
  {
    city: "Tokyo",
    duration: "11h 50m",
    stops: "direct",
    startDate: "Fri 01/12",
    endDate: "Mon 18/12",
    price: "€580",
    image: "https://cdn.uiable.com/block/img-content11-destination-4.png",
  },
  {
    city: "London",
    duration: "1h 30m",
    stops: "direct",
    startDate: "Tue 05/11",
    endDate: "Fri 08/11",
    price: "€129",
    image: "https://cdn.uiable.com/block/img-content11-destination-5.png",
  },
  {
    city: "Paris",
    duration: "1h 15m",
    stops: "direct",
    startDate: "Wed 12/11",
    endDate: "Sun 16/11",
    price: "€98",
    image: "https://cdn.uiable.com/block/img-content11-destination-6.png",
  },
]

//  ------------------------------ | PRODUCT CARD 3 | ------------------------------  //

export default function ProductCard3() {
  const [scrollIndex, setScrollIndex] = useState(0)

  const maxIndex = Math.max(0, dealCards.length - 4)

  const scrollLeft = useCallback(() => {
    setScrollIndex((prev) => Math.max(0, prev - 1))
  }, [])

  const scrollRight = useCallback(() => {
    setScrollIndex((prev) => Math.min(maxIndex, prev + 1))
  }, [maxIndex])

  return (
    <section className="relative bg-background">
      <div>
        <div className="mx-auto max-w-7xl px-6 py-12 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="flex flex-col gap-2 text-center"
          >
            <h2 className="text-2xl font-black tracking-tight text-foreground sm:text-3xl">
              Save when you compare
            </h2>
            <p className="text-base text-muted-foreground">
              More deals. More sites. One search.
            </p>
          </motion.div>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 pb-4 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="flex items-end justify-between gap-4"
        >
          <h3 className="text-xl font-black tracking-tight text-foreground sm:text-2xl">
            Travel deals under €500
          </h3>
          <a
            href="#"
            className="flex items-center gap-1 text-sm font-semibold text-primary transition-colors hover:text-primary/80"
          >
            Explore more
            <ChevronRight className="size-4" />
          </a>
        </motion.div>

        <div className="relative flex flex-col gap-4">
          <div className="-m-1 overflow-hidden p-1">
            <motion.div
              className="flex gap-5"
              animate={{ x: -scrollIndex * 290 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              {dealCards.map((deal, index) => (
                <motion.div
                  key={deal.city}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.08 }}
                  className="group relative flex h-85 w-67.5 shrink-0 cursor-pointer flex-col overflow-hidden rounded-3xl shadow-lg transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-primary/20"
                >
                  <img
                    src={deal.image}
                    alt={deal.city}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 size-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-linear-to-t from-background/90 via-background/20 to-transparent transition-all duration-500 group-hover:from-background/95 group-hover:via-background/50" />

                  <div className="absolute end-4 top-4 z-10">
                    <div className="flex items-center gap-1 rounded-full border border-border/50 bg-background/80 px-3 py-1 text-foreground shadow-md backdrop-blur-md">
                      <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                        from
                      </span>
                      <span className="text-sm font-black text-foreground">
                        {deal.price}
                      </span>
                    </div>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col justify-end gap-0 p-5 transition-all duration-500 group-hover:gap-2.5">
                    <h4 className="text-2xl font-black tracking-tight text-foreground">
                      {deal.city}
                    </h4>

                    <div className="grid grid-rows-[0fr] opacity-0 transition-all duration-500 ease-in-out group-hover:grid-rows-[1fr] group-hover:opacity-100">
                      <div className="flex flex-col gap-3 overflow-hidden pt-0.5">
                        <p className="text-xs font-medium text-muted-foreground">
                          {deal.duration} flight • {deal.stops}
                        </p>

                        <Button
                          variant="default"
                          className="flex w-full items-center justify-between rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground shadow-md transition-all duration-300 hover:bg-primary/90"
                        >
                          <span>Explore Deal</span>
                          <ArrowRight className="size-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={scrollLeft}
              disabled={scrollIndex === 0}
              className={cn(
                "flex size-9 cursor-pointer items-center justify-center rounded-full border transition-all duration-200",
                scrollIndex === 0
                  ? "cursor-not-allowed border-border/50 text-muted-foreground/50"
                  : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground"
              )}
              aria-label="Scroll left"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={scrollRight}
              disabled={scrollIndex >= maxIndex}
              className={cn(
                "flex size-9 cursor-pointer items-center justify-center rounded-full border transition-all duration-200",
                scrollIndex >= maxIndex
                  ? "cursor-not-allowed border-border/50 text-muted-foreground/50"
                  : "border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground"
              )}
              aria-label="Scroll right"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
