"use client"

// shadcn
import { Button } from "@/components/ui/button"

// third-party
import { motion, Variants } from "framer-motion"

// project-imports
import { SeoAnimatedParticles as AnimatedParticles } from "@/components/animation/SeoAnimatedParticles"
import { SeoBackgroundEffects as BackgroundEffects } from "@/components/animation/SeoBackgroundEffects"

//  ------------------------------ | CONTACT 18 | ------------------------------  //

export default function Contact18() {
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.2 },
    },
  }

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 40, filter: "blur(10px)" },
    show: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
    },
  }

  return (
    <section className="dark relative flex-1 overflow-hidden bg-[#080B11] pt-32 pb-24 text-white">
      <BackgroundEffects />
      <AnimatedParticles />

      <div className="relative z-10 container mx-auto flex flex-col items-center px-4 md:px-6">
        <motion.div
          initial="hidden"
          animate="show"
          variants={containerVariants}
          className="mx-auto mb-16 max-w-2xl text-center"
        >
          <motion.div
            variants={itemVariants}
            className="mx-auto mb-6 flex max-w-fit items-center justify-center space-x-2 rounded-full border border-sky-500/20 bg-sky-500/10 px-4 py-1.5 text-sm font-medium text-sky-400 backdrop-blur-sm"
          >
            <span className="flex h-2 w-2 animate-pulse rounded-full bg-sky-400 shadow-[0_0_10px_#38bdf8]"></span>
            <span>24/7 Growlivo Search Engineering</span>
          </motion.div>

          <motion.h1
            variants={itemVariants}
            className="mb-6 text-5xl font-extrabold tracking-tight text-white drop-shadow-sm sm:text-6xl md:text-7xl"
          >
            Get in{" "}
            <span className="bg-gradient-to-r from-white via-sky-200 to-sky-400 bg-clip-text text-transparent">
              Touch
            </span>
          </motion.h1>
          <motion.p
            variants={itemVariants}
            className="text-lg leading-relaxed text-slate-400"
          >
            Have a question about AI Overview tracking, custom API limits, or
            enterprise LLM simulation? Send us a message and our team will get
            back to you promptly.
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 60, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-2xl rounded-3xl border border-white/10 bg-[#0C1220]/70 p-8 shadow-2xl backdrop-blur-2xl sm:p-12"
        >
          {/* Inner Glow */}
          <div className="absolute -inset-0.5 -z-10 rounded-[24px] bg-gradient-to-b from-sky-500/20 to-transparent opacity-50 blur-sm"></div>

          <form
            className="relative z-10 space-y-6"
            onSubmit={(e) => e.preventDefault()}
          >
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="firstName"
                  className="text-sm font-medium text-slate-300"
                >
                  First Name
                </label>
                <input
                  type="text"
                  id="firstName"
                  className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white transition-all placeholder:text-slate-500 focus:border-sky-400/50 focus:ring-2 focus:ring-sky-400/50 focus:outline-none"
                  placeholder="John"
                />
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="lastName"
                  className="text-sm font-medium text-slate-300"
                >
                  Last Name
                </label>
                <input
                  type="text"
                  id="lastName"
                  className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white transition-all placeholder:text-slate-500 focus:border-sky-400/50 focus:ring-2 focus:ring-sky-400/50 focus:outline-none"
                  placeholder="Doe"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="email"
                className="text-sm font-medium text-slate-300"
              >
                Work Email Address
              </label>
              <input
                type="email"
                id="email"
                className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-4 text-sm text-white transition-all placeholder:text-slate-500 focus:border-sky-400/50 focus:ring-2 focus:ring-sky-400/50 focus:outline-none"
                placeholder="john@company.com"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="message"
                className="text-sm font-medium text-slate-300"
              >
                Project Scope / Question
              </label>
              <textarea
                id="message"
                rows={5}
                className="w-full resize-none rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-white transition-all placeholder:text-slate-500 focus:border-sky-400/50 focus:ring-2 focus:ring-sky-400/50 focus:outline-none"
                placeholder="Tell us about your brand's AI search tracking or custom crawl requirements..."
              />
            </div>

            <Button
              type="submit"
              className="mt-4 h-11 w-full rounded-xl bg-sky-400 text-sm font-bold text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.4)] transition-all hover:scale-[1.02] hover:bg-sky-300"
            >
              Send Message to Growlivo Team
            </Button>
          </form>
        </motion.div>
      </div>
    </section>
  )
}
