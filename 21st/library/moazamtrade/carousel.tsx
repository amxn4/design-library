"use client"

import { motion } from "framer-motion"

const portfolioItems = [
  "https://cdn.21st.dev/assets/mirror/07/0762e3d4ae55bbf18c0306a08f89385b70c83372efa21d6f1a5f68fe0f2fa8d8.jpg",
  "https://cdn.21st.dev/assets/mirror/7a/7a5433656e59227809716434c13a7e31a098ef063db2bf125d63b3f68cc2fdf2.jpg",
  "https://cdn.21st.dev/assets/mirror/81/81437a702a20b7abd94e73441f6bc6fc998040ab3b10fdb6545aaf0c0c249586.jpg",
  "https://cdn.21st.dev/assets/mirror/8a/8adce8a491e111fd75bdbd5a28e5310c5f968229459f35855840e12d5035e690.jpg",
  "https://cdn.21st.dev/assets/mirror/11/11822f2d2b048b8132ef102f259c5aa92de98a4d3cb3ae86a1182f2a462dd6ab.jpg",
  "https://cdn.21st.dev/assets/mirror/1b/1bbde1d69206c970f6faf392d8cec176dee09e601d2238dabd35855dd6a7c790.jpg",
]

export function CarouselSection() {
  // Duplicate for seamless loop
  const items = [...portfolioItems, ...portfolioItems]

  return (
    <section className="bg-primary w-full h-full py-24 overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 mb-12">
        <motion.h2
          className="text-3xl md:text-4xl font-serif text-primary-foreground"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          Built by creators, for creators.
        </motion.h2>
      </div>

      <div className="relative">
        <motion.div
          className="flex gap-6"
          animate={{ x: [0, "-50%"] }}
          transition={{
            duration: 30,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        >
          {items.map((src, i) => (
            <div
              key={i}
              className="flex-shrink-0 w-[300px] md:w-[400px] rounded-xl overflow-hidden shadow-2xl"
              data-clickable
            >
              <img
                src={src || "/placeholder.svg"}
                alt={`Portfolio example ${(i % portfolioItems.length) + 1}`}
                className="w-full h-auto"
              />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
