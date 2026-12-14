import { useRef } from "react";
import {
  type MotionValue,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight } from "lucide-react";

/* Campaign style product section for a paper floor lamp. The photo fills the
   pinned stage and the lit frame fades in over the unlit one. Both frames share
   the same crop, so only the light changes. */

const OFF = "https://cdn.21st.dev/assets/mirror/b6/b6d53bbe8ae1698cadcb1dcfcc79588cf130869b6b70264b6fa53d0fb0a80bd1.webp";
const ON = "https://cdn.21st.dev/assets/mirror/94/943150470cf0e9d44143d180b72904b20f2322cf393191a0b02c781d999d9543.webp";
const ALT =
  "Tall paper lantern floor lamp beside a low cream sofa and a bent pine in a quiet greige room";

const SERIF = '"Instrument Serif", ui-serif, Georgia, serif';
const SANS = '"Albert Sans", ui-sans-serif, system-ui, sans-serif';
const INK = "#141414";
const ACCENT = "#f4a64b";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/* The photo is 16:9. Tall stages show a narrow slice of it, so the slice moves
   left towards the lamp the narrower the stage gets. Wide stages show the whole
   room from the screen to the pine. */
const CSS = `
.lsf-photo { object-position: 14% 50%; }
@container (min-aspect-ratio: 3/5) { .lsf-photo { object-position: 18% 50%; } }
@container (min-aspect-ratio: 1/1) { .lsf-photo { object-position: 30% 50%; } }
@container (min-aspect-ratio: 7/5) { .lsf-photo { object-position: 50% 50%; } }
`;

function OrderButton() {
  return (
    <a
      href="#order"
      className="group relative inline-flex h-11 shrink-0 items-center gap-2.5 overflow-hidden rounded-[8px] bg-white px-5 text-[14px] font-medium outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      style={{ color: INK }}
    >
      <span
        aria-hidden
        className="absolute inset-0 translate-y-full transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-y-0 motion-reduce:transition-none"
        style={{ backgroundColor: ACCENT }}
      />
      <span className="relative">Order the lamp</span>
      <ArrowRight
        aria-hidden
        className="relative h-4 w-4 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-0.5 motion-reduce:transition-none"
        strokeWidth={1.8}
      />
    </a>
  );
}

function Stage({ lit }: { lit: number | MotionValue<number> }) {
  return (
    <div className="relative h-full w-full bg-[#1a1917] text-white">
      <img
        src={OFF}
        alt={ALT}
        draggable={false}
        decoding="async"
        className="lsf-photo absolute inset-0 h-full w-full object-cover select-none"
      />
      {/* Opacity only: a plain fade between two exposures of the same frame. */}
      <motion.img
        src={ON}
        alt=""
        aria-hidden
        draggable={false}
        decoding="async"
        className="lsf-photo absolute inset-0 h-full w-full object-cover select-none"
        style={{ opacity: lit, willChange: "opacity" }}
      />

      {/* The unlit wall is pale, so the photo gets darker towards the edges
          where the type sits. The middle with the lamp stays untouched. */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-[34%]"
        style={{
          background:
            "linear-gradient(to bottom, rgba(12,11,10,0.55), rgba(12,11,10,0.22) 55%, rgba(12,11,10,0))",
        }}
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[42%] @3xl:h-[32%]"
        style={{
          background:
            "linear-gradient(to top, rgba(12,11,10,0.62), rgba(12,11,10,0.28) 50%, rgba(12,11,10,0))",
        }}
      />

      <div className="relative flex h-full flex-col justify-between px-5 pt-6 pb-6 @xl:px-[3cqw] @xl:pt-[3.4cqh] @xl:pb-[3.4cqh]">
        <div>
          <p className="text-[11.5px] font-medium tracking-[0.12em] text-white/80 uppercase">
            Pell Street Lighting
          </p>
          <h2
            className="mt-3 text-[length:min(13cqw,7cqh)] leading-[0.95] font-normal tracking-[-0.015em] @xl:mt-[1.4cqh] @xl:text-[length:min(7.6cqw,10cqh)] @xl:whitespace-nowrap"
            style={{ fontFamily: SERIF }}
          >
            <span>Switch on</span>{" "}
            <span className="block text-white/60 @xl:inline">the evening.</span>
          </h2>
        </div>

        <div className="flex flex-col gap-5 @3xl:flex-row @3xl:items-end @3xl:justify-between @3xl:gap-10">
          <p className="max-w-[40ch] text-[15px] leading-[1.5] text-balance text-white/75">
            Hand pleated paper on a brass stem, 2700 K. The wall does the rest.
          </p>
          <div className="flex items-center justify-between gap-6 @3xl:justify-end @3xl:gap-8">
            <p className="text-[14px] leading-[1.4] whitespace-nowrap">
              <span className="block font-medium">Lantern 140</span>
              <span className="block text-white/60 tabular-nums">Floor lamp, €480</span>
            </p>
            <OrderButton />
          </div>
        </div>
      </div>
    </div>
  );
}

export function LampSwitchFeature() {
  const reduce = useReducedMotion();
  const track = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 110, damping: 30, mass: 0.45 });
  // Smoothstep with a short hold at both ends, so the pin opens dark and
  // settles fully lit before it releases.
  const lit = useTransform(p, (v) => {
    const t = clamp01((v - 0.1) / 0.72);
    return t * t * (3 - 2 * t);
  });

  // The track stays mounted with reduced motion too, so useScroll always has
  // its target. It just collapses to one screen and shows the lit frame.
  return (
    <section className="w-full bg-[#1a1917]" style={{ fontFamily: SANS }}>
      <style>{CSS}</style>
      <div ref={track} className="relative" style={{ height: reduce ? "auto" : "250vh" }}>
        <div
          className="sticky top-0 h-[100svh] min-h-[640px] w-full overflow-hidden"
          style={{ containerType: "size" }}
        >
          <Stage lit={reduce ? 1 : lit} />
        </div>
      </div>
    </section>
  );
}

export default LampSwitchFeature;
