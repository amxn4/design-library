import { useId, useState, type PointerEvent as ReactPointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { RotateCcw } from "lucide-react";

/*
 * A full screen coast with a die-cut postcard lying on top of it.
 *
 * The postcard is the whole message: a rosé card cut with a wavy edge, the
 * way a punched souvenir card comes out of the press. The edge is one SVG
 * clip path, computed once from a rounded rectangle whose outline is pushed
 * in and out along a cosine. The wave count is rounded to a whole number,
 * so the waves meet cleanly where the path closes. A second, darker sheet
 * sits a little offset behind it. That is the depth, without a shadow.
 *
 * "Turn the postcard" turns the card around the vertical axis, slow and
 * without overshoot. The back is laid out like a real postcard: stamp,
 * postmark, a short note in handwriting and the address on ruled lines.
 *
 * The painting behind drifts very slowly (a long, quiet zoom) and moves a
 * few pixels against the pointer. With reduced motion it stands still and
 * the card changes sides by a plain crossfade.
 *
 * The house, the places and the people are invented.
 */

const PHOTO = "https://cdn.21st.dev/assets/mirror/4c/4ce0e065fb4583bd0ad0235b9df71697fb636c38028c13cb24034795494e5e34.webp";
const PHOTO_SET =
  "https://cdn.21st.dev/assets/mirror/4c/4ce0e065fb4583bd0ad0235b9df71697fb636c38028c13cb24034795494e5e34.webp 1600w, /heros/arcadia-cliff-palace-2560.webp 2560w";

const SERIF = '"Instrument Serif", Georgia, "Times New Roman", serif';
const SCRIPT = '"Mrs Saint Delafield", "Brush Script MT", cursive';

const WINE = "#6a2232";
const CARD = "#f0cdbf";
const CARD_DEEP = "#d9a491";
const CREAM = "#fbf3ee";

// Fine paper grain, drawn by an SVG noise filter so it needs no image file.
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.3 0 0 0 0 0.12 0 0 0 0 0.12 0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

/* The wavy outline. Width and height are the card's own proportions
   (5 by 7), so in objectBoundingBox units the waves stay round instead of
   being stretched. The base rectangle is inset by the amplitude, so the
   crests touch the box edge and nothing is cut off. */
function wavyOutline(w: number, h: number, radius: number, amp: number, wave: number) {
  const x0 = amp;
  const y0 = amp;
  const x1 = w - amp;
  const y1 = h - amp;
  const r = radius;
  const sw = x1 - x0 - 2 * r;
  const sh = y1 - y0 - 2 * r;
  const arc = (Math.PI * r) / 2;
  const perimeter = 2 * sw + 2 * sh + 4 * arc;
  const count = Math.max(4, Math.round(perimeter / wave));
  const length = perimeter / count;
  const steps = count * 14;

  // Position and outward normal at distance s along the outline.
  const at = (s: number): [number, number, number, number] => {
    let d = s;
    if (d < sw) return [x0 + r + d, y0, 0, -1];
    d -= sw;
    if (d < arc) {
      const a = -Math.PI / 2 + d / r;
      return [x1 - r + r * Math.cos(a), y0 + r + r * Math.sin(a), Math.cos(a), Math.sin(a)];
    }
    d -= arc;
    if (d < sh) return [x1, y0 + r + d, 1, 0];
    d -= sh;
    if (d < arc) {
      const a = d / r;
      return [x1 - r + r * Math.cos(a), y1 - r + r * Math.sin(a), Math.cos(a), Math.sin(a)];
    }
    d -= arc;
    if (d < sw) return [x1 - r - d, y1, 0, 1];
    d -= sw;
    if (d < arc) {
      const a = Math.PI / 2 + d / r;
      return [x0 + r + r * Math.cos(a), y1 - r + r * Math.sin(a), Math.cos(a), Math.sin(a)];
    }
    d -= arc;
    if (d < sh) return [x0, y1 - r - d, -1, 0];
    d -= sh;
    const a = Math.PI + d / r;
    return [x0 + r + r * Math.cos(a), y0 + r + r * Math.sin(a), Math.cos(a), Math.sin(a)];
  };

  let path = "";
  for (let i = 0; i < steps; i++) {
    const s = (i / steps) * perimeter;
    const [px, py, nx, ny] = at(s);
    const offset = amp * Math.cos((2 * Math.PI * s) / length);
    const x = (px + nx * offset).toFixed(2);
    const y = (py + ny * offset).toFixed(2);
    path += `${i === 0 ? "M" : "L"}${x} ${y}`;
  }
  return `${path}Z`;
}

const CARD_W = 500;
const CARD_H = 700;
const CARD_PATH = wavyOutline(CARD_W, CARD_H, 30, 7, 36);
const WINDOW_W = 400;
const WINDOW_H = 470;
const WINDOW_PATH = wavyOutline(WINDOW_W, WINDOW_H, 22, 4.5, 28);
const STAMP_W = 300;
const STAMP_H = 380;
const STAMP_PATH = wavyOutline(STAMP_W, STAMP_H, 8, 9, 34);

function ClipDefs({ ids }: { ids: { card: string; window: string; stamp: string } }) {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        <clipPath id={ids.card} clipPathUnits="objectBoundingBox">
          <path d={CARD_PATH} transform={`scale(${1 / CARD_W} ${1 / CARD_H})`} />
        </clipPath>
        <clipPath id={ids.window} clipPathUnits="objectBoundingBox">
          <path d={WINDOW_PATH} transform={`scale(${1 / WINDOW_W} ${1 / WINDOW_H})`} />
        </clipPath>
        <clipPath id={ids.stamp} clipPathUnits="objectBoundingBox">
          <path d={STAMP_PATH} transform={`scale(${1 / STAMP_W} ${1 / STAMP_H})`} />
        </clipPath>
      </defs>
    </svg>
  );
}

// A scallop shell, the house emblem. Drawn with one stroke weight.
function ShellMark({ className }: { className?: string }) {
  const ribs = [-62, -42, -21, 0, 21, 42, 62];
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" aria-hidden="true">
      <path
        d="M24 38 C14 36 5.5 28 6 18.5 C6.6 10.5 14.5 6 24 6 C33.5 6 41.4 10.5 42 18.5 C42.5 28 34 36 24 38 Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {ribs.map((deg) => {
        const a = ((deg - 90) * Math.PI) / 180;
        const x = 24 + Math.cos(a) * 29;
        const y = 38 + Math.sin(a) * 29;
        return (
          <line
            key={deg}
            x1="24"
            y1="38"
            x2={x.toFixed(2)}
            y2={Math.max(y, 8.5).toFixed(2)}
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        );
      })}
      <path
        d="M18.5 37.2 L16 42.5 L32 42.5 L29.5 37.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Round postmark with the place set along the ring and two wavy cancel lines.
function Postmark({ pathId }: { pathId: string }) {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" fill="none" aria-hidden="true">
      <defs>
        <path id={pathId} d="M60 60 m-39 0 a39 39 0 1 1 78 0 a39 39 0 1 1 -78 0" />
      </defs>
      <circle cx="60" cy="60" r="50" stroke={WINE} strokeWidth="1.6" />
      <circle cx="60" cy="60" r="31" stroke={WINE} strokeWidth="1" />
      <text fill={WINE} fontSize="10.5" letterSpacing="2.6" style={{ fontFamily: SERIF }}>
        <textPath href={`#${pathId}`}>PUNTA LENTISCO · POSTE ·</textPath>
      </text>
      <text
        x="60"
        y="57"
        textAnchor="middle"
        fill={WINE}
        fontSize="13"
        style={{ fontFamily: SERIF }}
      >
        14 VII
      </text>
      <text
        x="60"
        y="72"
        textAnchor="middle"
        fill={WINE}
        fontSize="9"
        letterSpacing="1.5"
        style={{ fontFamily: SERIF }}
      >
        AM 9
      </text>
    </svg>
  );
}

function CancelWaves() {
  return (
    <svg viewBox="0 0 160 40" className="h-full w-full" fill="none" aria-hidden="true">
      {[8, 20, 32].map((y) => (
        <path
          key={y}
          d={`M0 ${y} q10 -6 20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0 t20 0`}
          stroke={WINE}
          strokeWidth="1.3"
        />
      ))}
    </svg>
  );
}

const FLIP_EASE = [0.65, 0.02, 0.24, 1] as const;

export function DieCutPostcardHero() {
  const reduce = useReducedMotion() ?? false;
  const [turned, setTurned] = useState(false);

  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const ids = {
    card: `dcp-card-${rawId}`,
    window: `dcp-window-${rawId}`,
    stamp: `dcp-stamp-${rawId}`,
    ring: `dcp-ring-${rawId}`,
  };

  // The painting slides a few pixels against the pointer. The spring keeps
  // it slow, so the movement reads as depth, not as following.
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const driftX = useSpring(pointerX, { stiffness: 40, damping: 18, mass: 1 });
  const driftY = useSpring(pointerY, { stiffness: 40, damping: 18, mass: 1 });

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (reduce || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const nx = (event.clientX - box.left) / box.width - 0.5;
    const ny = (event.clientY - box.top) / box.height - 0.5;
    pointerX.set(nx * -22);
    pointerY.set(ny * -14);
  };
  const onPointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const flipTransition = reduce ? { duration: 0 } : { duration: 1.25, ease: FLIP_EASE };

  const label = turned ? "Back to the picture" : "Turn the postcard";

  return (
    <section
      className="dcp-root relative isolate w-full overflow-hidden"
      aria-label="Salsedine, a house on the cliff at Punta Lentisco"
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      style={{ fontFamily: SERIF, color: CREAM, background: "#9ab5cf" }}
    >
      <style>{STYLES}</style>
      <ClipDefs ids={ids} />

      {/* The painting. The outer layer carries the slow zoom, the inner one
          the pointer drift, so each transform has one writer. The image hangs
          30 px over every edge, more than it can travel. */}
      <div aria-hidden="true" className="dcp-zoom absolute -inset-[30px]">
        <motion.img
          src={PHOTO}
          srcSet={PHOTO_SET}
          sizes="100vw"
          alt=""
          decoding="async"
          fetchPriority="high"
          draggable={false}
          className="dcp-photo h-full w-full select-none object-cover"
          style={{ x: driftX, y: driftY }}
        />
      </div>
      {/* Only darkening, at the foot, so the small links stay legible. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%]"
        style={{
          background:
            "linear-gradient(to top, rgba(28, 14, 18, 0.42), rgba(28, 14, 18, 0.16) 45%, rgba(28, 14, 18, 0))",
        }}
      />

      <div className="dcp-layout relative z-10 mx-auto flex h-full w-full max-w-[1440px] flex-col px-5 md:px-12">
        <div className="flex flex-1 items-center justify-center md:justify-start md:pl-[4cqw]">
          <div className="flex flex-col items-center">
            <div className="dcp-card-wrap relative" style={{ perspective: 1800 }}>
              {/* The second sheet: same cut, a deeper rosé, set down a little
                  crooked. Reads as a stack of paper, needs no shadow. */}
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  clipPath: `url(#${ids.card})`,
                  background: CARD_DEEP,
                  transform: "translate(3.2%, 2.4%) rotate(2.6deg)",
                }}
              />

              <motion.div
                className="relative h-full w-full cursor-pointer"
                style={{ transformStyle: "preserve-3d" }}
                initial={false}
                animate={{ rotateY: reduce ? 0 : turned ? 180 : 0 }}
                transition={flipTransition}
                onClick={() => setTurned((value) => !value)}
              >
                {/* Front */}
                <motion.div
                  className="dcp-face absolute inset-0"
                  style={{ clipPath: `url(#${ids.card})` }}
                  initial={false}
                  animate={{ opacity: reduce && turned ? 0 : 1 }}
                  transition={{ duration: reduce ? 0.35 : 0 }}
                  aria-hidden={turned}
                >
                  <div className="dcp-paper flex h-full flex-col items-center px-[9cqw] pb-[7cqw] pt-[8cqw]">
                    <ShellMark className="h-[10cqw] w-[10cqw]" />
                    <div
                      className="relative mt-[5cqw] w-full overflow-hidden"
                      style={{
                        aspectRatio: `${WINDOW_W} / ${WINDOW_H}`,
                        clipPath: `url(#${ids.window})`,
                      }}
                    >
                      <img
                        src={PHOTO}
                        alt="The pink house on the cliff, seen from the water"
                        decoding="async"
                        draggable={false}
                        className="absolute inset-0 h-full w-full select-none object-cover"
                        style={{ objectPosition: "80% 46%" }}
                      />
                    </div>
                    <h1
                      className="mt-[5.5cqw] text-[14.5cqw] font-normal leading-[0.92] tracking-[-0.015em]"
                      style={{ color: WINE }}
                    >
                      Salsedine
                    </h1>
                    <p
                      className="-mt-[0.5cqw] text-[8.4cqw] leading-[1.25]"
                      style={{ fontFamily: SCRIPT, color: WINE }}
                    >
                      salt in the air, all summer
                    </p>
                    <p
                      className="mt-auto text-[2.8cqw] font-normal uppercase tracking-[0.26em]"
                      style={{ color: WINE }}
                    >
                      Punta Lentisco · Tyrrhenian coast
                    </p>
                  </div>
                </motion.div>

                {/* Back */}
                <motion.div
                  className="dcp-face absolute inset-0"
                  style={{
                    clipPath: `url(#${ids.card})`,
                    transform: reduce ? "none" : "rotateY(180deg)",
                  }}
                  initial={false}
                  animate={{ opacity: reduce ? (turned ? 1 : 0) : 1 }}
                  transition={{ duration: reduce ? 0.35 : 0 }}
                  aria-hidden={!turned}
                >
                  <div className="dcp-paper relative flex h-full flex-col px-[8.5cqw] pb-[8cqw] pt-[8.5cqw]">
                    <div className="flex items-start justify-between">
                      <div style={{ color: WINE }}>
                        <p className="text-[4.8cqw] font-normal uppercase leading-none tracking-[0.22em]">
                          Post card
                        </p>
                        <p className="mt-[2cqw] text-[2.6cqw] uppercase tracking-[0.24em] opacity-75">
                          Salsedine, Punta Lentisco
                        </p>
                      </div>
                      <div className="relative w-[23cqw]">
                        <div
                          className="relative w-full"
                          style={{
                            aspectRatio: `${STAMP_W} / ${STAMP_H}`,
                            clipPath: `url(#${ids.stamp})`,
                            background: CREAM,
                          }}
                        >
                          <div className="absolute inset-[9%] overflow-hidden">
                            <img
                              src={PHOTO}
                              alt=""
                              decoding="async"
                              draggable={false}
                              className="h-full w-full select-none object-cover"
                              style={{ objectPosition: "24% 62%" }}
                            />
                          </div>
                        </div>
                        <div className="pointer-events-none absolute -bottom-[7cqw] -left-[14cqw] w-[24cqw] rotate-[-9deg] opacity-80">
                          <Postmark pathId={ids.ring} />
                        </div>
                        <div className="pointer-events-none absolute -bottom-[3.5cqw] left-[6cqw] w-[30cqw] rotate-[-9deg] opacity-70">
                          <CancelWaves />
                        </div>
                      </div>
                    </div>

                    <p
                      className="mt-[12cqw] text-[7.4cqw] leading-[1.18]"
                      style={{ fontFamily: SCRIPT, color: WINE }}
                    >
                      Livia, the water is warmer than they promised. We swim before breakfast and
                      climb back up for coffee. The pink is real, I asked. Come in May.
                      <span className="mt-[1cqw] block text-right">G.</span>
                    </p>

                    <div className="mt-auto" style={{ color: WINE }}>
                      {["Livia Castagnoli", "Via dei Cordai 14", "Trieste"].map((line) => (
                        <div
                          key={line}
                          className="flex h-[9.5cqw] items-end"
                          style={{ borderBottom: `1px solid rgba(106, 34, 50, 0.38)` }}
                        >
                          <span
                            className="translate-y-[1.4cqw] pl-[2cqw] text-[6.6cqw] leading-none"
                            style={{ fontFamily: SCRIPT }}
                          >
                            {line}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </div>

            <button
              type="button"
              onClick={() => setTurned((value) => !value)}
              aria-pressed={turned}
              className="dcp-turn group mt-7 inline-flex items-center gap-2.5 rounded-[7px] px-1 py-1 text-[20px] font-normal tracking-[0.005em] outline-none focus-visible:ring-2 focus-visible:ring-white/70"
              style={{ color: CREAM }}
            >
              <RotateCcw
                aria-hidden="true"
                className="dcp-turn-icon h-[15px] w-[15px]"
                strokeWidth={1.6}
              />
              <span className="dcp-turn-label relative" aria-label={label}>
                {/* Each letter rolls up and is replaced by its twin from below,
                    one after the other, so the label reads as turning too. */}
                {Array.from(label).map((char, index) => (
                  <span
                    key={`${label}-${index}`}
                    aria-hidden="true"
                    className="dcp-char"
                    style={{ transitionDelay: `${index * 14}ms` }}
                  >
                    <span className="dcp-char-a">{char}</span>
                    <span className="dcp-char-b">{char}</span>
                  </span>
                ))}
              </span>
            </button>
          </div>
        </div>

        <footer className="flex items-end justify-between gap-6 pb-6 pt-8 text-[16px] md:pb-8">
          <a
            href="#rooms"
            className="dcp-foot-link underline decoration-1 underline-offset-[5px]"
            style={{ textDecorationColor: "rgba(251, 243, 238, 0.45)" }}
          >
            Rooms and terraces
          </a>
          <a
            href="#arrive"
            className="dcp-foot-link text-right underline decoration-1 underline-offset-[5px]"
            style={{ textDecorationColor: "rgba(251, 243, 238, 0.45)" }}
          >
            Arriving by boat
          </a>
        </footer>
      </div>
    </section>
  );
}

const STYLES = `
.dcp-root {
  container-type: inline-size;
  height: 100svh;
  min-height: 720px;
  max-height: 1200px;
}
.dcp-photo { object-position: 58% 50%; }
.dcp-zoom { animation: dcp-zoom 42s ease-in-out infinite alternate; transform-origin: 62% 55%; }
@keyframes dcp-zoom {
  from { transform: scale(1); }
  to { transform: scale(1.07); }
}
.dcp-card-wrap {
  width: clamp(280px, 27cqw, 400px);
  aspect-ratio: 5 / 7;
  container-type: inline-size;
}
.dcp-face {
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
.dcp-paper {
  background-color: ${CARD};
  background-image: ${GRAIN}, radial-gradient(120% 90% at 30% 18%, #f6dcd0 0%, ${CARD} 55%, #e9bfae 100%);
  background-blend-mode: multiply, normal;
}
.dcp-turn-label { display: inline-flex; }
.dcp-char {
  white-space: pre;
  position: relative;
  display: inline-block;
  overflow: hidden;
  height: 1.2em;
  line-height: 1.2em;
}
.dcp-char-a, .dcp-char-b {
  display: block;
  transition: transform 520ms cubic-bezier(0.6, 0, 0.2, 1);
  transition-delay: inherit;
}
.dcp-char-b { position: absolute; left: 0; top: 100%; }
.dcp-turn:hover .dcp-char-a, .dcp-turn:focus-visible .dcp-char-a { transform: translateY(-100%); }
.dcp-turn:hover .dcp-char-b, .dcp-turn:focus-visible .dcp-char-b { transform: translateY(-100%); }
.dcp-turn-icon { transition: transform 700ms cubic-bezier(0.6, 0, 0.2, 1); }
.dcp-turn:hover .dcp-turn-icon { transform: rotate(-180deg); }
.dcp-foot-link { transition: text-decoration-color 300ms ease; }
.dcp-foot-link:hover { text-decoration-color: rgba(251, 243, 238, 0.95) !important; }
@media (max-width: 767px) {
  .dcp-root { min-height: 640px; }
  .dcp-photo { object-position: 74% 50%; }
  .dcp-card-wrap { width: min(74cqw, 300px); }
}
@media (prefers-reduced-motion: reduce) {
  .dcp-zoom { animation: none; }
  .dcp-char-a, .dcp-char-b, .dcp-turn-icon { transition: none; }
}
`;

export default DieCutPostcardHero;
