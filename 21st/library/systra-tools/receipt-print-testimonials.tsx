import { useRef, useState, type ReactElement } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowRight, ReceiptText } from "lucide-react";

/* Reviews for a fictional till app, "Scontrino", told by the shops that use
   it. Each review is a receipt: three small thermal printers stand in a row,
   and when the section comes into view each one feeds its receipt up out
   of the slot, header first, line by line, the way a till does: short
   pushes with tiny pauses, not one smooth slide. Once the paper has
   stopped, its torn top end rolls forward a little towards you, as thermal
   paper does when it comes off the roll.

   The curl is four short strips at the top of the receipt, each turned a
   little further than the one below it around its lower edge, so together
   they bend like paper instead of folding like a card. Each strip is shaded
   a touch darker as it turns away from the light. Hovering a receipt (or
   focusing its link) lays the end flat again, as if you smoothed it with a
   finger.

   The paper is cut off at the printer's slot: the receipt stands in a box
   that ends at the slot and hides everything below it, so it really comes
   out of the machine.

   Surfaces: a fine, crisp grain sits on the ground, the printer body and
   the paper. The paper also gets long faint fibres and the soft horizontal
   banding a thermal head leaves, and its ink is a soft graphite, never
   pure black, with a few lighter specks where the head ran cool. That is
   what makes the white read as till roll and not as a card.

   The barcode is a real Code 128 (set C) of the receipt number, date and
   time, computed below, so every receipt scans to its own digits.

   Colour: one blue accent for the printer's ready light and the link
   arrow; the stars are a warm muted yellow, the one spot of colour on the
   paper.

   With reduced motion the receipts stand printed, the ends curled, from the
   first paint.

   Fonts: Instrument Serif for the headline, IBM Plex Mono for everything
   printed. Shops, people and numbers are invented.

   Needs: npm i framer-motion lucide-react */

const SERIF = '"Instrument Serif", ui-serif, Georgia, serif';
const MONO = '"IBM Plex Mono", ui-monospace, SFMono-Regular, monospace';

const GROUND = "#eceeec";
const INK = "#17191c";
const PAPER = "#fbfaf6";
const PRINT = "#2a2b30";
const STAR = "#d29f22";
const BODY = "#1c1e21";
const ACCENT = "#3346c8";

const svgUrl = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;

/* Crisp grain: high frequency, pushed to strong contrast so each grain is a
   hard dot rather than a soft haze. */
const GRAIN = svgUrl(
  "<svg xmlns='http://www.w3.org/2000/svg' width='140' height='140'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='1.15' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/><feComponentTransfer><feFuncR type='linear' slope='2.6' intercept='-0.8'/><feFuncG type='linear' slope='2.6' intercept='-0.8'/><feFuncB type='linear' slope='2.6' intercept='-0.8'/><feFuncA type='linear' slope='0' intercept='1'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>",
);

/* Till roll: long fibres (stretched noise, low across, high down) mixed with
   wide soft bands that only change from top to bottom, the pattern a
   thermal head leaves as it heats line by line. */
const PAPER_TEXTURE = svgUrl(
  "<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='p' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='0.018 0.85' numOctaves='2' seed='4' stitchTiles='stitch' result='f'/><feTurbulence type='fractalNoise' baseFrequency='0.0001 0.07' numOctaves='1' seed='9' stitchTiles='stitch' result='b'/><feComposite in='f' in2='b' operator='arithmetic' k1='0' k2='0.55' k3='0.45' k4='0'/><feColorMatrix type='matrix' values='0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0.33 0.33 0.33 0 0 0 0 0 0 1'/><feComponentTransfer><feFuncR type='linear' slope='2.4' intercept='-0.45'/><feFuncG type='linear' slope='2.4' intercept='-0.45'/><feFuncB type='linear' slope='2.4' intercept='-0.45'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#p)'/></svg>",
);

type Receipt = {
  shop: string;
  place: string;
  no: string;
  date: string;
  quote: string;
  name: string;
  role: string;
  items: [string, string][];
};

const RECEIPTS: Receipt[] = [
  {
    shop: "FORNO GALDI",
    place: "Via Sassetti 12, Bologna",
    no: "0417",
    date: "14.11.26  07:42",
    quote:
      "We sell four hundred loaves before nine. The till used to be the slowest thing in the shop. Now it is the bread.",
    name: "Marta Iacobelli",
    role: "Owner, bakery",
    items: [
      ["Checkout time", "-38%"],
      ["Queue at 8:00", "3 people"],
    ],
  },
  {
    shop: "OFFICINA BRAMBILLA",
    place: "Corso Lodi 88, Milano",
    no: "1129",
    date: "21.11.26  17:05",
    quote:
      "Repairs, parts and deposits on one ticket. Customers pay for the chain and the coffee without me opening two screens.",
    name: "Jonas Wiik",
    role: "Mechanic, bike workshop",
    items: [
      ["Tickets a day", "64"],
      ["Missed deposits", "0"],
    ],
  },
  {
    shop: "CAVE FERROUD",
    place: "Rue Mercière 7, Lyon",
    no: "0093",
    date: "28.11.26  21:16",
    quote:
      "Tabs stay open all evening and close in one tap at the end. I have not chased a single glass since September.",
    name: "Sabine Ferroud",
    role: "Owner, wine bar",
    items: [
      ["Open tabs", "31"],
      ["Closing time", "6 min"],
    ],
  },
];

const EASE = [0.22, 1, 0.36, 1] as const;

/* The paper comes out in short pushes. Keyframe times as shares of the run,
   with a few holds where a real printer pauses between lines. */
const FEED_Y = ["100%", "82%", "82%", "61%", "58%", "58%", "36%", "19%", "19%", "0%"];
const FEED_T = [0, 0.1, 0.16, 0.32, 0.36, 0.44, 0.6, 0.76, 0.82, 1];

/* Four strips of the curl, each turned further than the one below. Together
   they turn past a right angle, so the very end rolls over towards you and
   shows a sliver of the paper's back. */
const CURL = [12, 22, 32, 40];

/* Code 128 symbol widths (bar, space, bar, space, bar, space) for values
   0 to 105, six digits each, then the stop symbol. */
const C128 =
  "212222222122222221121223121322131222122213122312132212221213221312231212112232122132122231113222123122123221223211221132221231213212223112312131311222321122321221312212322112322211212123212321232121111323131123131321112313132113132311211313231113231311112133112331132131113123113321133121313121211331231131213113213311213131311123311321331121312113312311332111314111221411431111111224111422121124121421141122141221112214112412122114122411142112142211241211221114413111241112134111111242121142121241114212124112124211411212421112421211212141214121412121111143111341131141114113114311411113411311113141114131311141411131211412211214211232";
const C128_STOP = "2331112";
const QUIET = 10;

/* Set C packs two digits into each symbol, which keeps a 14 digit code
   short enough for a narrow roll. */
function code128C(digits: string) {
  const values = [105];
  for (let k = 0; k < digits.length; k += 2) values.push(parseInt(digits.slice(k, k + 2), 10));
  const check = values.reduce((sum, v, k) => sum + v * Math.max(k, 1), 0) % 103;
  values.push(check);
  const widths = values.map((v) => C128.slice(v * 6, v * 6 + 6)).join("") + C128_STOP;
  const bars: { x: number; w: number }[] = [];
  let x = QUIET;
  for (let k = 0; k < widths.length; k++) {
    const w = Number(widths[k]);
    if (k % 2 === 0) bars.push({ x, w });
    x += w;
  }
  return { bars, modules: x + QUIET };
}

const STYLES = `
.rpt { position: relative; isolation: isolate; container-type: inline-size; }
.rpt::before {
  content: ""; position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background-image: ${GRAIN}; background-size: 140px 140px;
  mix-blend-mode: multiply; opacity: 0.13;
}
.rpt-paper { background: ${PAPER}; color: ${PRINT}; position: relative; }
/* Fibres and banding darken the paper a hair; the grain on top in screen
   mode lifts tiny specks out of the ink, so print looks thermal, not laser. */
.rpt-paper::before {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background-image: ${PAPER_TEXTURE}; background-size: 240px 240px;
  mix-blend-mode: multiply; opacity: 0.075;
}
.rpt-paper::after {
  content: ""; position: absolute; inset: 0; pointer-events: none;
  background-image: ${GRAIN}; background-size: 140px 140px;
  mix-blend-mode: screen; opacity: 0.08;
}
/* Torn end: a fine zigzag cut along the top edge, made with a mask so it
   follows the curl. */
.rpt-tear {
  -webkit-mask: conic-gradient(from 135deg at top, #0000, #000 1deg 89deg, #0000 90deg) 50% / 10px 100%;
  mask: conic-gradient(from 135deg at top, #0000, #000 1deg 89deg, #0000 90deg) 50% / 10px 100%;
}
.rpt-seg { transform-style: preserve-3d; transform-origin: 50% 100%; transition: transform 900ms cubic-bezier(0.22, 1, 0.36, 1); }
.rpt-card:hover .rpt-seg, .rpt-card:focus-within .rpt-seg { transform: rotateX(0deg) !important; }
.rpt-shade { transition: opacity 900ms cubic-bezier(0.22, 1, 0.36, 1); }
.rpt-card:hover .rpt-shade, .rpt-card:focus-within .rpt-shade { opacity: 0 !important; }
.rpt-body { position: relative; overflow: hidden; }
.rpt-body::after {
  content: ""; position: absolute; inset: 0; pointer-events: none; border-radius: inherit;
  background-image: ${GRAIN}; background-size: 140px 140px;
  mix-blend-mode: screen; opacity: 0.07;
}
.rpt-link { display: inline-flex; align-items: center; color: ${INK}; text-decoration: none;
  background: linear-gradient(currentColor, currentColor) left bottom / 100% 1px no-repeat; padding-bottom: 4px; }
.rpt-inject { display: inline-flex; overflow: hidden; width: 0; opacity: 0; margin: 0 0.15em; color: ${ACCENT};
  transition: width 460ms cubic-bezier(0.22, 1, 0.36, 1), margin 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 300ms ease; }
.rpt-link:hover .rpt-inject, .rpt-link:focus-visible .rpt-inject { width: 15px; opacity: 1; margin: 0 0.5em; }
.rpt-link:focus-visible { outline: 1px solid ${INK}; outline-offset: 4px; border-radius: 4px; }
@media (prefers-reduced-motion: reduce) {
  .rpt-seg, .rpt-shade, .rpt-inject { transition: none; }
  .rpt-feed { transform: none !important; }
  .rpt-rise { opacity: 1 !important; transform: none !important; }
}
`;

/* A row of printed characters as a rule, the way a till separates blocks. */
function Rule({ char = "-" }: { char?: string }) {
  return (
    <div
      aria-hidden
      className="my-3.5 overflow-hidden whitespace-nowrap text-[11px] leading-none opacity-40"
    >
      {`${char} `.repeat(40)}
    </div>
  );
}

function Stars() {
  return (
    <span className="flex items-center gap-[3px]" role="img" aria-label="5 out of 5">
      {[0, 1, 2, 3, 4].map((k) => (
        <svg key={k} viewBox="0 0 24 24" width="13" height="13" aria-hidden>
          <path
            d="M12 1.8l3.05 6.6 7.2.82-5.35 4.9 1.47 7.1L12 17.6l-6.37 3.62 1.47-7.1-5.35-4.9 7.2-.82z"
            fill={STAR}
          />
        </svg>
      ))}
    </span>
  );
}

/* The receipt's own barcode: number, date and time, as the till would
   print it for returns. */
function Barcode({ r }: { r: Receipt }) {
  const digits = r.no + r.date.replace(/\D/g, "");
  const { bars, modules } = code128C(digits);
  return (
    <div className="mt-5 flex flex-col items-center">
      <svg
        aria-hidden
        viewBox={`0 0 ${modules} 36`}
        className="h-[38px] w-full max-w-[214px]"
        preserveAspectRatio="none"
        shapeRendering="crispEdges"
      >
        {bars.map((b) => (
          <rect key={b.x} x={b.x} y={0} width={b.w} height={36} fill={PRINT} />
        ))}
      </svg>
      <p className="mt-1.5 text-[10px] leading-none tracking-[0.22em] opacity-75">{digits}</p>
    </div>
  );
}

function ReceiptBody({ r }: { r: Receipt }) {
  return (
    <div className="px-5 pb-7 pt-3 text-[12px] leading-[1.55]" style={{ fontFamily: MONO }}>
      <p className="text-center text-[13.5px] font-semibold tracking-[0.16em]">{r.shop}</p>
      <p className="mt-1 text-center text-[11px] opacity-60">{r.place}</p>
      <div className="mt-4 flex justify-between text-[11px] tabular-nums opacity-60">
        <span>No. {r.no}</span>
        <span className="whitespace-pre">{r.date}</span>
      </div>
      <Rule />
      <p className="text-[10.5px] uppercase tracking-[0.14em] opacity-55">Customer note</p>
      <p className="mt-2 text-[12.5px] leading-[1.62]">{r.quote}</p>
      <Rule />
      <div className="space-y-0.5 tabular-nums">
        {r.items.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3">
            <span className="opacity-80">{k}</span>
            <span>{v}</span>
          </div>
        ))}
      </div>
      <Rule char="=" />
      <div className="flex items-center justify-between font-semibold">
        <span className="tracking-[0.08em]">RATING</span>
        <Stars />
      </div>
      <Rule />
      <p className="font-semibold">{r.name}</p>
      <p className="opacity-60">{r.role}</p>
      <Barcode r={r} />
      <p className="mt-4 text-center text-[10.5px] tracking-[0.24em] opacity-55">THANK YOU</p>
    </div>
  );
}

function Printer({ r, i, reduce }: { r: Receipt; i: number; reduce: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [printed, setPrinted] = useState(false);
  const go = reduce || inView;
  const curled = reduce || printed;
  const delay = 0.35 + i * 0.45;

  return (
    <div
      ref={ref}
      className="rpt-card relative mx-auto flex w-full max-w-[300px] flex-col justify-end"
    >
      {/* Everything above the slot. Only the bottom is cut, so the curl can
          lean out over the top and sides. */}
      <div
        className="relative px-[22px] pt-16 [perspective:520px]"
        style={{ clipPath: "inset(-120px -60px 0 -60px)" }}
      >
        <motion.div
          className="rpt-feed relative"
          initial={reduce ? false : { y: "100%" }}
          animate={go ? { y: FEED_Y } : { y: "100%" }}
          transition={
            reduce ? { duration: 0 } : { duration: 2.8, times: FEED_T, ease: "easeOut", delay }
          }
          // Only the real feed counts: the idle "stay in the slot" state
          // also completes, at once, before the printer is in view.
          onAnimationComplete={() => {
            if (go) setPrinted(true);
          }}
        >
          <Curl curled={curled} reduce={reduce} />
          <div className="rpt-paper">
            <ReceiptBody r={r} />
            {/* The paper dips into the slot, so its last few millimetres sit
                a touch in the machine's shade. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-0 h-5"
              style={{
                background: "linear-gradient(to top, rgba(23,25,28,0.07), rgba(23,25,28,0))",
              }}
            />
          </div>
        </motion.div>
      </div>

      {/* The printer: a dark body with the slot along its top edge. */}
      <motion.div
        className="rpt-rise rpt-body relative z-10 -mt-[6px] h-[66px] rounded-[14px] px-4"
        style={{ background: BODY }}
        initial={reduce ? false : { opacity: 0, y: 14 }}
        animate={go ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
        transition={reduce ? { duration: 0 } : { duration: 0.8, ease: EASE, delay: 0.1 + i * 0.12 }}
      >
        {/* Slot: a dark gap with a faint lit lip under it, so it reads as an
            opening and not as a printed line. */}
        <div aria-hidden className="absolute inset-x-4 top-[7px] h-[4px] rounded-full bg-black" />
        <div
          aria-hidden
          className="absolute inset-x-5 top-[12px] h-px"
          style={{ background: "rgba(255,255,255,0.07)" }}
        />
        <div
          className="absolute inset-x-4 bottom-[13px] flex items-center justify-between text-[10px] tracking-[0.16em] text-white/45"
          style={{ fontFamily: MONO }}
        >
          <span className="flex items-center gap-2.5">
            {/* The feed key, marked with the paper it pushes out. */}
            <span
              className="flex h-[22px] w-[22px] items-center justify-center rounded-[6px] text-white/60"
              style={{
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
              aria-hidden
            >
              <ReceiptText size={12} strokeWidth={1.6} />
            </span>
            SCONTRINO T2
          </span>
          <span className="flex items-center gap-1.5 tabular-nums">
            <motion.span
              className="h-1.5 w-1.5 rounded-full"
              style={{ background: "#5b6270" }}
              animate={
                go && !curled && !reduce
                  ? { background: ["#5b6270", "#9aa6f2", "#5b6270"] }
                  : { background: curled ? "#8e9bf5" : "#5b6270" }
              }
              transition={
                go && !curled && !reduce
                  ? { duration: 0.6, repeat: Infinity, delay }
                  : { duration: 0.3 }
              }
            />
            {String(i + 1).padStart(2, "0")}
          </span>
        </div>
      </motion.div>
    </div>
  );
}

/* The torn end: four strips, nested, each hinged on the top edge of the
   one below, so the turns add up into a roll that leans towards you. */
function Curl({ curled, reduce }: { curled: boolean; reduce: boolean }) {
  const strip = (k: number): ReactElement | null => {
    if (k >= CURL.length) return null;
    const last = k === CURL.length - 1;
    return (
      <div
        className="rpt-seg"
        style={{
          transform: `rotateX(${curled ? CURL[k] : 0}deg)`,
          transitionDelay: reduce ? "0ms" : `${k * 90}ms`,
        }}
      >
        {strip(k + 1)}
        <div className={`rpt-paper relative ${last ? "rpt-tear h-[18px]" : "h-[14px]"}`}>
          <div
            aria-hidden
            className="rpt-shade absolute inset-0"
            style={{
              background:
                k === 0
                  ? "linear-gradient(to top, rgba(255,255,255,0), rgba(255,255,255,0.9) 55%, rgba(23,25,28,0.05))"
                  : `linear-gradient(to top, rgba(23,25,28,${0.04 + k * 0.05}), rgba(23,25,28,${0.08 + k * 0.08}))`,
              opacity: curled ? 1 : 0,
            }}
          />
          {last && (
            // A torn edge is never quite clean: a soft grey along the cut,
            // also when the end lies flat.
            <div
              aria-hidden
              className="absolute inset-x-0 top-0 h-[9px]"
              style={{
                background: "linear-gradient(to bottom, rgba(23,25,28,0.08), rgba(23,25,28,0))",
              }}
            />
          )}
        </div>
      </div>
    );
  };
  // The perspective sits right on the curl: the moving receipt around it
  // would flatten any 3D set further out.
  return (
    <div aria-hidden style={{ perspective: "420px", perspectiveOrigin: "50% 100%" }}>
      {strip(0)}
    </div>
  );
}

export function ReceiptPrintTestimonials() {
  const reduce = !!useReducedMotion();
  const headRef = useRef<HTMLDivElement>(null);
  const headIn = useInView(headRef, { once: true, amount: 0.6 });
  const show = reduce || headIn;

  return (
    <section className="rpt w-full overflow-hidden" style={{ background: GROUND, color: INK }}>
      <style>{STYLES}</style>
      <div className="mx-auto max-w-[1160px] px-5 pb-16 pt-20 md:px-8 md:pb-24 md:pt-28">
        <div
          ref={headRef}
          className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <motion.p
              className="text-[11px] uppercase tracking-[0.2em] opacity-60"
              style={{ fontFamily: MONO }}
              initial={reduce ? false : { opacity: 0 }}
              animate={show ? { opacity: 0.6 } : { opacity: 0 }}
              transition={reduce ? { duration: 0 } : { duration: 0.8, ease: EASE }}
            >
              Scontrino, in the shops that use it
            </motion.p>
            <h2
              className="mt-4 max-w-[13em] text-[44px] font-normal leading-[1] tracking-[-0.012em] md:text-[64px]"
              style={{ fontFamily: SERIF }}
            >
              {["Reviews, straight", "off the till."].map((line, k) => (
                <span key={line} className="block overflow-hidden pb-[0.06em]">
                  <motion.span
                    className="rpt-rise block"
                    initial={reduce ? false : { y: "105%" }}
                    animate={show ? { y: "0%" } : { y: "105%" }}
                    transition={
                      reduce
                        ? { duration: 0 }
                        : { duration: 1.1, ease: EASE, delay: 0.08 + k * 0.12 }
                    }
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h2>
          </div>
          <motion.div
            className="rpt-rise max-w-[340px] md:pb-2"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
            transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EASE, delay: 0.35 }}
          >
            <p className="text-[14px] leading-[1.65] opacity-70" style={{ fontFamily: MONO }}>
              A bakery, a bike workshop and a wine bar. Each printed its note on its own till last
              month.
            </p>
            <a
              href="#"
              className="rpt-link mt-5 text-[13px] font-medium"
              style={{ fontFamily: MONO }}
            >
              <span>Read</span>
              <span className="rpt-inject" aria-hidden>
                <ArrowRight size={15} strokeWidth={1.6} />
              </span>
              <span>240 more receipts</span>
            </a>
          </motion.div>
        </div>

        <div className="mt-10 grid grid-cols-1 items-end gap-14 md:mt-12 md:grid-cols-3 md:gap-8">
          {RECEIPTS.map((r, i) => (
            <Printer key={r.no} r={r} i={i} reduce={reduce} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default ReceiptPrintTestimonials;
