import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

/* Values shown as a slideshow of places, each framed by a white card.

   A photograph fills the section and a white card stands in the middle like
   an empty instant photo held up against the view: its picture area is a
   window, so it frames the part of the landscape right behind it, with a
   word and one sentence underneath. Moving on swaps both. The background
   dissolves into the next place while settling from a slight zoom, and the
   card is thrown out of the top of the frame while the next one travels in
   from below the bottom edge, always in that direction, like flicking
   through a stack. Nothing fades: both cards stay solid the whole way.
   The next card waits until the old one is clear of the middle, so the two
   never cover each other, and the change still reads as one movement.

   It advances on its own every few seconds and stops as soon as the pointer
   rests on it, a key is pressed or a finger swipes, because someone reading
   a card should not lose it. Arrow keys work once the section has focus.

   With reduced motion the slides change with a short cross fade, nothing
   moves and nothing advances on its own.

   Brand and copy are invented. */

const SANS = '"Albert Sans", ui-sans-serif, system-ui, sans-serif';
const INK = "#191a1c";
const BODY = "#6c7077";

type Slide = { word: string; line: string; photo: string; alt: string; focus: string };

const SLIDES: Slide[] = [
  {
    word: "Stillness",
    line: "No televisions, no music in the rooms. Mornings belong to the lake.",
    photo: "https://cdn.21st.dev/assets/mirror/41/41c20d03466a224cc430a2605b69d4c67f71f7f48c8c320c9a275269777fbce0.webp",
    alt: "Wooden jetty reaching into a misty lake at dawn",
    focus: "50% 70%",
  },
  {
    word: "Together",
    line: "Families welcome, phones optional. The meadow is big enough for both.",
    photo: "https://cdn.21st.dev/assets/mirror/60/607ec829aac68beddc14eedb46f2c1b0ffc2d27d8e4c9113e24f1b5f29bc6ba9.webp",
    alt: "Father and child walking through a golden meadow",
    focus: "55% 45%",
  },
  {
    word: "Space",
    line: "Three houses on forty hectares. You will hear the neighbours only if they sing.",
    photo: "https://cdn.21st.dev/assets/mirror/a5/a5f0ff6c50767c9b4e5e49b85024f0700bf70025fc74dbff8c4a4fef3c1f01b1.webp",
    alt: "Rolling green hill with long shadows",
    focus: "55% 55%",
  },
  {
    word: "Seasons",
    line: "The menu follows the meadow. In June that means flowers on the plate.",
    photo: "https://cdn.21st.dev/assets/mirror/1e/1e98a87d78208d056776ef54645c1fd91edd45562997978114e67a9eb44b6f04.webp",
    alt: "Wildflowers against a pale blue sky",
    focus: "60% 70%",
  },
];

const ease = [0.22, 1, 0.36, 1] as const;
const throwOut = [0.55, 0, 0.8, 0.25] as const;
// Far enough that a card leaves the section completely at its tallest, so
// it really flies out of the frame instead of fading on the spot.
const TRAVEL = 820;

export function PolaroidValueSlider() {
  const reduce = useReducedMotion();
  const [[index], setState] = useState<[number, 1 | -1]>([0, 1]);
  const [held, setHeld] = useState(false);
  const downX = useRef<number | null>(null);

  const go = useCallback((step: 1 | -1) => {
    setState(([i]) => [(i + step + SLIDES.length) % SLIDES.length, step]);
  }, []);

  useEffect(() => {
    if (reduce || held) return;
    const id = window.setTimeout(() => go(1), 5200);
    return () => window.clearTimeout(id);
  }, [index, reduce, held, go]);

  const slide = SLIDES[index];

  return (
    <section
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label="What we stand for"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHeld(false)}
      onPointerDown={(e) => {
        downX.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (downX.current === null) return;
        const dx = e.clientX - downX.current;
        downX.current = null;
        if (Math.abs(dx) > 40) {
          setHeld(true);
          go(dx < 0 ? 1 : -1);
        }
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") {
          setHeld(true);
          go(1);
        } else if (e.key === "ArrowLeft") {
          setHeld(true);
          go(-1);
        }
      }}
      className="relative isolate h-[620px] w-full touch-pan-y overflow-hidden bg-neutral-800 outline-none select-none md:h-[760px]"
      style={{ fontFamily: SANS }}
    >
      <AnimatePresence initial={false}>
        <motion.img
          key={slide.photo}
          src={slide.photo}
          alt=""
          aria-hidden
          draggable={false}
          initial={{ opacity: 0, scale: reduce ? 1 : 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{
            opacity: { duration: reduce ? 0.3 : 1.1, ease },
            scale: { duration: 1.8, ease },
          }}
          className="absolute inset-0 -z-10 h-full w-full object-cover"
          style={{ objectPosition: slide.focus }}
        />
      </AnimatePresence>
      <div className="absolute inset-0 -z-10 bg-black/[0.06]" />

      <div className="absolute inset-0 grid place-items-center px-5">
        <AnimatePresence initial={false}>
          <motion.figure
            key={slide.word}
            variants={{
              enter: reduce ? { opacity: 0 } : { y: TRAVEL, rotate: 4 },
              center: reduce ? { opacity: 1 } : { y: 0, rotate: 0 },
              // The outgoing card speeds up instead of settling: it is
              // thrown, so it leaves faster than it arrived.
              exit: reduce
                ? { opacity: 0 }
                : { y: -TRAVEL, rotate: -5, transition: { duration: 0.7, ease: throwOut } },
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={
              reduce
                ? { duration: 0.3 }
                : {
                    // The new card starts once the thrown one has gathered
                    // speed. With a shorter wait the arriving card, fast at
                    // its start, caught up with the slow start of the old
                    // one and slid over it by up to 166 px. At 0.35 s there
                    // is always at least 150 px of open space between them.
                    y: { duration: 0.95, ease, delay: 0.35 },
                    rotate: { duration: 1.1, ease, delay: 0.35 },
                  }
            }
            className="absolute w-[min(320px,82vw)] overflow-hidden rounded-[28px] md:w-[384px] md:rounded-[34px]"
          >
            {/* The window is empty on purpose: a white surface drawn as a
                wide spread shadow around a transparent box, clipped to the
                card's outline. The background itself shows through and the
                card frames a part of it. Because the white is one surface,
                there is no seam or open corner where window and caption
                meet. */}
            <div className="px-3.5 pt-3.5 md:px-[18px] md:pt-[18px]">
              <div
                role="img"
                aria-label={slide.alt}
                className="aspect-[8/7] rounded-[14px] shadow-[0_0_0_600px_white]"
              />
            </div>
            <figcaption className="relative px-[18px] pt-[18px] pb-5 md:px-[22px] md:pt-[22px] md:pb-6">
              <span
                className="block text-[22px] leading-tight tracking-[-0.015em]"
                style={{ color: INK }}
              >
                {slide.word}
              </span>
              <span className="mt-1.5 block text-[14px] leading-[1.5]" style={{ color: BODY }}>
                {slide.line}
              </span>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
      </div>

      <button
        type="button"
        aria-label="Previous"
        onClick={() => {
          setHeld(true);
          go(-1);
        }}
        className="absolute top-1/2 left-3 grid h-12 w-12 -translate-y-1/2 place-items-center text-white/85 transition-colors hover:text-white md:left-8"
      >
        <ChevronLeft className="h-7 w-7" strokeWidth={1.2} />
      </button>
      <button
        type="button"
        aria-label="Next"
        onClick={() => {
          setHeld(true);
          go(1);
        }}
        className="absolute top-1/2 right-3 grid h-12 w-12 -translate-y-1/2 place-items-center text-white/85 transition-colors hover:text-white md:right-8"
      >
        <ChevronRight className="h-7 w-7" strokeWidth={1.2} />
      </button>

      <p className="sr-only" aria-live="polite">
        {slide.word}: {slide.line}
      </p>
    </section>
  );
}

export default PolaroidValueSlider;
