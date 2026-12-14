import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowRight, RotateCcw } from "lucide-react";

/* A 404 page where the missing page has quite literally fallen off the shelf.

   Two dozen small prints and a few word tiles drop in from above the section,
   turn a little on the way down and pile up along the bottom edge like a stack
   of photos knocked off a table. The pile is the picture. The message stands
   calm above it and only says what happened.

   The fall is a spring, not a bounce. Low stiffness, high damping: a card
   arrives at speed, brakes over the last few pixels and stays put. Anything
   that springs back up reads as rubber, and paper landing on wood does not.

   The pile can be shoved around. A heap of loose prints invites that, and a
   visitor who has landed on a dead page deserves one thing to fiddle with.

   Every position comes out of a seeded generator, worked out once at module
   level. Math.random would hand the server and the browser two different
   piles, and a hydration warning on top. */

const ease = [0.22, 1, 0.36, 1] as const;
const ACCENT = "#c8ff4d";

const NAV = ["Shop", "Stories", "Visit"];

const PRINTS = [
  { src: "https://cdn.21st.dev/assets/mirror/32/3267f6577d5ce4b398923e598c3d87425b286c642c7769e7cb99d8b807644f51.webp", alt: "Model in a loose white suit" },
  { src: "https://cdn.21st.dev/assets/mirror/52/5262acc58d4df35e31141fed9ab783bb6bce5240632c995d0aad36bcd78428a7.webp", alt: "Ribbed amber glass in warm light" },
  { src: "https://cdn.21st.dev/assets/mirror/e6/e6224f2e26ff286fddc0605a0fd971932536353ac8158a5814d27757b80d87b2.webp", alt: "Dancer in blush holding an arabesque" },
  {
    src: "https://cdn.21st.dev/assets/mirror/ac/aca2c6a9b1b0cabfbf6f9d926a938628703f263bb0b1e6e3f9d36628bb4c3415.webp",
    alt: "Pink and orange heart-shaped balloons",
  },
  { src: "https://cdn.21st.dev/assets/mirror/19/19fc65ddff6d1450dcdd626a42bd97c2f64af913afc13d06f5607faf6f050b5a.webp", alt: "White envelopes tumbling through the air" },
  { src: "https://cdn.21st.dev/assets/mirror/dd/dd9ecd4f7546532092a6232b3fd2d315d9fe6d12f2e7e93d88f8a305b0527c80.webp", alt: "Glowing geode sphere at dusk" },
  { src: "https://cdn.21st.dev/assets/mirror/b9/b9410032a6f1025aade96a829c3dfd6470daa5a84e883de7bfb50912196606d5.webp", alt: "Close-up of red lips and painted nails" },
  { src: "https://cdn.21st.dev/assets/mirror/f2/f2d85bd6893fced7334890a3f1861a3f5bee301e5646fc70132327735eee637e.webp", alt: "Rounded thumbs-up figure" },
  { src: "https://cdn.21st.dev/assets/mirror/87/87c2e64090f887bd26a542719601a3d6479da76ecb628ae5021496a03f72a2ce.webp", alt: "Orange edge of a smooth abstract shape" },
  { src: "https://cdn.21st.dev/assets/mirror/1a/1a885b7146a3fabd215ab59da76a0c048422c52d2a2862ffd380b632f1d0b79a.webp", alt: "Soft white abstract forms" },
];

/* Fragments of the address that no longer resolves. Two of them carry the
   accent, so the one colour in the section also turns up inside the pile. */
const WORDS = [
  { text: "shelf", accent: false },
  { text: "/archive", accent: true },
  { text: "spring-24", accent: false },
  { text: "sold", accent: true },
];

type Content =
  | { kind: "print"; src: string; alt: string }
  | { kind: "word"; text: string; accent: boolean };

type Card = {
  id: number;
  content: Content;
  // Desktop size in px; the phone scales it down through a CSS variable.
  w: number;
  h: number;
  // Resting place: left as a share of the width, bottom in px above the floor.
  left: number;
  bottom: number;
  rot: number;
  // The angle the card starts at, so it turns while it falls.
  tumble: number;
  delay: number;
};

const COUNT = 26;
const ASPECTS = [0.78, 1, 1.28];

// mulberry32. Tiny, deterministic, and plenty for a pile of paper.
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CARDS: Card[] = (() => {
  const rnd = seeded(404);
  let wordsUsed = 0;
  const cards = Array.from({ length: COUNT }, (_, i): Card => {
    /* One slot per card across the middle two thirds plus a little jitter, so
       the prints read as one heap and not as a row laid out along the floor. */
    const left = 14 + (i / COUNT) * 60 + rnd() * 6;
    /* A heap is highest in the middle. The sine gives it that outline, the
       powered random keeps most of the cards down on the floor and lets a few
       sit on top of the others. */
    const bottom = rnd() ** 1.6 * 70 + Math.sin(((left - 14) / 66) * Math.PI) * 80;
    const long = 72 + rnd() * 64;
    const aspect = ASPECTS[Math.floor(rnd() * ASPECTS.length)];
    const rot = (rnd() - 0.5) * 36;
    /* Every seventh slot is a word tile, and the prints step through their list
       in strides of seven too: neither a word nor the same photo lands next to
       itself. */
    const word = i % 7 === 3 ? WORDS[wordsUsed++] : undefined;
    const print = PRINTS[(i * 7) % PRINTS.length];
    return {
      id: i,
      content: word ? { kind: "word", ...word } : { kind: "print", ...print },
      w: aspect < 1 ? long * aspect : long,
      h: aspect < 1 ? long : long / aspect,
      left,
      bottom,
      rot,
      tumble: rot + (rnd() - 0.5) * 70,
      delay: 0,
    };
  });
  /* The lowest cards go first so the pile builds from the floor up. The sorted
     order is also the paint order, so whatever lands last lies on top. */
  cards.sort((a, b) => a.bottom - b.bottom);
  cards.forEach((c, i) => {
    c.delay = i * 0.045 + rnd() * 0.015;
  });
  return cards;
})();

/* A hairline in the accent that draws from the left on hover. Under reduced
   motion it simply appears. */
function Underline() {
  return (
    <span
      aria-hidden
      className="absolute -bottom-0.5 left-0 h-[2px] w-full origin-left scale-x-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 motion-reduce:transition-none"
      style={{ background: ACCENT }}
    />
  );
}

type TileProps = {
  card: Card;
  reduced: boolean;
  fall: number;
  bounds: RefObject<HTMLDivElement | null>;
  z?: number;
  onLift: () => void;
};

function Tile({ card, reduced, fall, bounds, z, onLift }: TileProps) {
  const c = card.content;
  const word = c.kind === "word";
  /* Draggable only once the card has landed. With drag on, framer clamps the
     card into its frame on every window resize, and a card still above the
     section was pinned to the top edge mid-fall. On phones the address bar
     resizes the window while scrolling, so the pile could freeze up there. */
  const [landed, setLanded] = useState(reduced);
  return (
    <motion.div
      drag={landed}
      onAnimationComplete={() => setLanded(true)}
      dragConstraints={bounds}
      dragElastic={0.15}
      dragMomentum={!reduced}
      /* Heavy damping at the frame: a shoved card slides and stops, it does not
         rebound off the edge. */
      dragTransition={{ power: 0.25, timeConstant: 180, bounceStiffness: 400, bounceDamping: 50 }}
      onDragStart={onLift}
      whileHover={reduced ? undefined : { scale: 1.02 }}
      whileDrag={reduced ? undefined : { scale: 1.04 }}
      initial={reduced ? false : { y: -fall, rotate: card.tumble }}
      animate={{ y: 0, rotate: card.rot }}
      transition={
        reduced
          ? { duration: 0 }
          : {
              /* Damping sits well above critical, so nothing overshoots. The
                 initial velocity means the card is already moving when it shows
                 at the top edge, instead of easing in from a standstill. */
              y: { type: "spring", stiffness: 140, damping: 30, velocity: 600, delay: card.delay },
              rotate: { type: "spring", stiffness: 90, damping: 22, delay: card.delay },
            }
      }
      className={`pointer-events-auto absolute bottom-[calc(var(--b)*0.45)] cursor-grab touch-none overflow-hidden rounded-[6px] select-none active:cursor-grabbing md:bottom-[var(--b)] ${
        word
          ? "grid h-9 place-items-center px-4 md:h-10"
          : "h-[calc(var(--h)*0.78)] w-[calc(var(--w)*0.78)] bg-[#e6e7e4] md:h-[var(--h)] md:w-[var(--w)]"
      }`}
      style={
        {
          left: `${card.left}%`,
          zIndex: z,
          background: c.kind === "word" ? (c.accent ? ACCENT : "#ffffff") : undefined,
          "--w": `${card.w}px`,
          "--h": `${card.h}px`,
          "--b": `${card.bottom}px`,
        } as CSSProperties
      }
    >
      {c.kind === "word" ? (
        <span className="font-kicker text-[10.5px] tracking-[0.2em] whitespace-nowrap text-[#141414] uppercase">
          {c.text}
        </span>
      ) : (
        <img
          src={c.src}
          alt={c.alt}
          draggable={false}
          decoding="async"
          className="pointer-events-none h-full w-full object-cover select-none"
        />
      )}
    </motion.div>
  );
}

export function GravityPileNotFound() {
  const reduce = useReducedMotion();
  const reduced = !!reduce;
  const sectionRef = useRef<HTMLElement>(null);
  const pileRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.2 });

  /* The cards start 120% of the section height above their resting place, so
     they enter from well past the top edge however tall the section renders.
     Measured once the section is in view, and only then do the cards mount: a
     card that mounts before it knows its drop height would fall from a guess. */
  const [fall, setFall] = useState(0);
  useEffect(() => {
    if (inView && sectionRef.current) setFall(sectionRef.current.offsetHeight * 1.2);
  }, [inView]);

  /* "Drop them again" remounts the pile under a new key: same places, new
     fall, and whatever was shoved around goes back to where it first landed. */
  const [round, setRound] = useState(0);
  /* A dragged card rises above the rest and stays there afterwards, like a
     print you have just put down on top of the pile. */
  const nextZ = useRef(COUNT);
  const [lifted, setLifted] = useState<Record<number, number>>({});
  const lift = (id: number) => setLifted((l) => ({ ...l, [id]: ++nextZ.current }));

  const ready = reduced || fall > 0;

  const rise = (delay: number) => ({
    initial: reduced ? false : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease },
  });

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[720px] w-full overflow-hidden bg-[#f4f5f3] md:min-h-[860px]"
    >
      <div className="relative mx-auto w-full max-w-7xl px-5 pt-6 md:px-10 md:pt-8">
        <motion.nav {...rise(0)} className="flex items-center justify-between gap-6">
          <span className="font-kicker text-[10.5px] tracking-[0.2em] text-[#141414] uppercase">
            Loose Ends
          </span>
          <ul className="flex items-center gap-6">
            {NAV.map((item) => (
              <li key={item}>
                <a
                  href="#"
                  className="group relative font-body text-[13px] font-medium text-[#141414]/70 transition-colors duration-300 hover:text-[#141414]"
                >
                  {item}
                  <Underline />
                </a>
              </li>
            ))}
          </ul>
        </motion.nav>

        {/* Centred, because the pile below has no side: it spreads across the
            whole width, and a message pushed left would sit off the heap. */}
        <div className="mt-14 flex flex-col items-center text-center md:mt-16">
          <motion.h1
            {...rise(0.08)}
            className="font-display text-[clamp(5rem,18vw,14rem)] leading-none font-medium tracking-[-0.05em] text-[#141414]"
          >
            404
          </motion.h1>
          <motion.p
            {...rise(0.16)}
            className="mt-4 font-display text-[22px] leading-[1.1] font-medium tracking-[-0.03em] text-[#141414] md:text-[28px]"
          >
            The page you wanted fell off the shelf.
          </motion.p>
          <motion.p
            {...rise(0.22)}
            className="mt-4 max-w-[44ch] font-body text-[14.5px] leading-relaxed text-[#141414]/60 md:text-[15.5px]"
          >
            It may have been moved, sold or never existed. The pile below is everything we found
            nearby.
          </motion.p>
          <motion.div
            {...rise(0.3)}
            className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-4"
          >
            <a
              href="#"
              className="inline-flex items-center rounded-[8px] bg-[#141414] px-5 py-3 font-body text-[13.5px] font-medium text-white transition-colors duration-300 hover:bg-[#2c2c2c]"
            >
              Back to the shop
            </a>
            <a
              href="#"
              className="group relative inline-flex items-center gap-1.5 font-body text-[13.5px] font-medium text-[#141414]"
            >
              Search the archive
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transition-none"
                strokeWidth={2}
              />
              <Underline />
            </a>
          </motion.div>
          <motion.p {...rise(0.38)} className="mt-5 font-body text-[12.5px] text-[#141414]/62">
            You can drag the prints around.
          </motion.p>
        </div>
      </div>

      {/* The pile covers the whole section so a card can be dragged anywhere in
          it, but it must not swallow clicks meant for the buttons: the layer lets
          pointer events through and the cards catch them again. isolate keeps the
          z-order of lifted cards inside the pile, so the control below still
          paints above it however often someone drags. */}
      <div ref={pileRef} key={round} className="pointer-events-none absolute inset-0 isolate">
        {ready &&
          CARDS.map((card) => (
            <Tile
              key={card.id}
              card={card}
              reduced={reduced}
              fall={fall}
              bounds={pileRef}
              z={lifted[card.id]}
              onLift={() => lift(card.id)}
            />
          ))}
      </div>

      <button
        type="button"
        onClick={() => {
          setLifted({});
          setRound((r) => r + 1);
        }}
        // A solid ground behind the label: on a phone the pile lands under the
        // button, and grey type over photographs was hard to read.
        className="group absolute right-5 bottom-5 z-10 inline-flex cursor-pointer items-center gap-2 rounded-[8px] border-0 bg-white/90 px-3 py-2 font-kicker text-[10.5px] tracking-[0.2em] text-[#141414]/75 uppercase ring-1 ring-[#141414]/10 transition-colors duration-300 hover:text-[#141414] md:right-10 md:bottom-8 md:bg-transparent md:text-[#141414]/60 md:ring-0"
      >
        <RotateCcw
          className="h-3.5 w-3.5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-90 motion-reduce:transition-none"
          strokeWidth={1.9}
        />
        Drop them again
      </button>
    </section>
  );
}

export default GravityPileNotFound;
