import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useRef, useState } from "react";
import { Menu, X } from "lucide-react";

/* ---------------- Button Component ---------------- */
const Button = ({
  children,
  size = "md",
  onClick,
}: {
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
  onClick?: () => void;
}) => {
  const sizeClasses =
    size === "sm"
      ? "px-4 py-2 text-sm"
      : size === "lg"
      ? "px-6 py-3 text-base"
      : "px-5 py-2.5 text-sm";

  return (
    <button
      onClick={onClick}
      className={`bg-white text-black rounded-full font-barlow font-medium transition hover:bg-white/90 ${sizeClasses}`}
    >
      {children}
    </button>
  );
};

/* ---------------- Constants ---------------- */
const NAV_LINKS = ["Work", "Services", "About", "Blog", "Contact"];

/* ---------------- Corner Accent ---------------- */
const CornerAccent = ({ className }: { className: string }) => (
  <div className={`absolute w-[7px] h-[7px] bg-white ${className}`} />
);

/* ---------------- Main Component ---------------- */
const HeroSection = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);
  const navY = useTransform(scrollYProgress, [0, 0.4], [0, -60]);

  return (
    <section ref={sectionRef} className="relative w-full h-screen overflow-hidden">
      
      {/* Background Video */}
      <motion.video
        className="absolute inset-0 w-full h-full object-cover"
        style={{ scale: videoScale }}
        autoPlay
        loop
        muted
        playsInline
      >
        <source src="/videos/hero-bg.mp4" type="video/mp4" />
        <source
          src="https://cdn.21st.dev/assets/mirror/62/62f3ad24112e0b6dca74750a21f0dca216c59faff62f0303fadefb39b2ec784d.mp4"
          type="video/mp4"
        />
      </motion.video>

      {/* Overlay for readability */}
      <div className="absolute inset-0 bg-black/50" />

      {/* Navigation */}
      <motion.nav
        className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-6 md:px-10 py-6"
        style={{ y: navY }}
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <a href="/" className="text-white font-barlow font-semibold text-xl tracking-tight">
          STUDIO
        </a>

        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link, i) => (
            <motion.a
              key={link}
              href={`#${link.toLowerCase()}`}
              className="text-white/80 font-barlow text-sm font-medium tracking-wide hover:text-white transition"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
            >
              {link}
            </motion.a>
          ))}
        </div>

        <motion.div className="hidden md:block">
          <Button size="sm">Get in Touch</Button>
        </motion.div>

        <button
          className="md:hidden text-white p-1"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </motion.nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className="fixed inset-0 z-30 flex flex-col items-center justify-center gap-6 bg-black/90 backdrop-blur-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              className="absolute top-6 right-6 text-white"
              onClick={() => setMenuOpen(false)}
            >
              <X size={28} />
            </button>

            {NAV_LINKS.map((link, i) => (
              <motion.a
                key={link}
                href={`#${link.toLowerCase()}`}
                className="text-white text-2xl font-light"
                onClick={() => setMenuOpen(false)}
              >
                {link}
              </motion.a>
            ))}

            <Button size="lg" onClick={() => setMenuOpen(false)}>
              Get in Touch
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Content */}
      <motion.div
        className="relative z-10 flex flex-col items-center justify-end h-full pb-[180px]"
        style={{ y: contentY, opacity: contentOpacity }}
      >
        {/* Badge */}
        <div className="mb-10">
          <div className="rounded-full bg-white/10 backdrop-blur-sm px-1 py-1">
            <div className="rounded-full bg-white px-5 py-1.5">
              <span className="text-black text-xs font-medium tracking-wide">
                ✦ Featured in Fortune
              </span>
            </div>
          </div>
        </div>

        {/* Headline */}
        <div className="relative px-8 py-6">
          <CornerAccent className="top-0 left-0" />
          <CornerAccent className="top-0 right-0" />
          <CornerAccent className="bottom-0 left-0" />
          <CornerAccent className="bottom-0 right-0" />

          <h1 className="text-center">
            <span className="block font-barlow font-light text-white text-[40px] md:text-[64px] leading-tight">
              Agency that makes your
            </span>
            <span className="block font-instrument italic text-white text-[40px] md:text-[64px] leading-tight">
              videos & reels viral
            </span>
          </h1>
        </div>

        {/* Subtext */}
        <p className="mt-6 max-w-lg text-center text-white/70 text-base md:text-lg px-4">
          We craft scroll-stopping content and data-driven strategies that turn views into virality and followers into loyal customers.
        </p>

        {/* CTA */}
        <div className="mt-8 flex items-center gap-4">
          <Button size="lg">View Our Work</Button>
          <Button size="lg">Book a Call</Button>
        </div>
      </motion.div>
    </section>
  );
};

export { HeroSection };