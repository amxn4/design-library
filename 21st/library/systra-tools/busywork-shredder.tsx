import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import {
  BellRing,
  Database,
  FileStack,
  Inbox,
  Mail,
  MessageSquare,
  Receipt,
  RefreshCw,
  ScanLine,
  Table2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

/* A desk full of weekly chores over a darkened paper scene. Click a chore and
   the pill pops: it swells for a blink and bursts into a handful of fine white
   crumbs that fly out and fall. Only then does the freed time appear, as a
   flyout that rises to the counter. The pills never reveal their minutes up
   front, so every burst is a small surprise.

   Every number on screen is derived from the pills. The counter is the sum of
   what has burst, the progress line is its share of the week, the plan groups
   are sums over their chores. Nothing is printed that the visitor did not
   cause.

   All chores and durations are invented but sized like a real week. */

const ease: [number, number, number, number] = [0.22, 1, 0.36, 1];

const SCENE = "https://cdn.21st.dev/assets/mirror/e7/e78fd9fadb6bfd00c2db4ca8e881295af6cc953daf310a588e247093c6ab9236.webp";
/* The scene sits under a dark scrim, so everything on the ground is set in
   white. Only the white surfaces (pills, plan card) carry dark type. There is
   deliberately no accent colour left: white on the muted paper is accent
   enough. */
const SCENE_SCRIM =
  "radial-gradient(130% 100% at 50% 0%, rgba(14, 16, 22, 0.5) 0%, rgba(14, 16, 22, 0.72) 100%)";
const INK = "#ffffff";
const MUTED = "rgba(255, 255, 255, 0.66)";
const ACCENT = "#ffffff";
const TRACK = "rgba(255, 255, 255, 0.2)";
const CARD_INK = "#1b2130";
const CARD_MUTED = "#626c80";
const CARD_SOFT = "#eef0f4";

/* One spring for the pills: entrance, hover lift and the reflow when a
   neighbour disappears all move with the same weight. */
const SPRING = { type: "spring" as const, stiffness: 320, damping: 27, mass: 0.8 };

type Chore = { id: string; label: string; minutes: number; icon: LucideIcon; group: number };

/* Eight pills, ~7.5 hours in total. Deliberately not forty: the pile should
   feel like one believable week, not like marketing. */
const CHORES: Chore[] = [
  { id: "invoices", label: "Type invoices into the ledger", minutes: 90, icon: Receipt, group: 0 },
  { id: "scans", label: "Rename and file scans", minutes: 45, icon: ScanLine, group: 0 },
  {
    id: "questions",
    label: "Answer the same three questions",
    minutes: 80,
    icon: MessageSquare,
    group: 1,
  },
  { id: "crm", label: "Copy orders into the CRM", minutes: 60, icon: Database, group: 2 },
  { id: "chasing", label: "Chase late payments", minutes: 35, icon: BellRing, group: 2 },
  { id: "inbox", label: "Sort the shared inbox", minutes: 70, icon: Inbox, group: 1 },
  { id: "followups", label: "Write quote follow-ups", minutes: 50, icon: Mail, group: 1 },
  { id: "prices", label: "Update the price list", minutes: 25, icon: Table2, group: 0 },
];

// What would actually take the work over, keyed by the group on each pill.
const PLAN = [
  { name: "Document intake", covers: "invoices, scans and the price list", icon: FileStack },
  {
    name: "A grounded inbox assistant",
    covers: "repeated questions, sorting and follow-ups",
    icon: Inbox,
  },
  {
    name: "Systems that sync themselves",
    covers: "CRM entries and payment reminders",
    icon: RefreshCw,
  },
];

// A pile, not a grid: every pill sits at its own small angle and height.
const TILT = [-2.5, 1.5, -1.5, 2.5, -2, 2, -1, 1.5];
const DROP = [0, 14, 6, 18, 2, 10, 20, 8];

/* The debris of one burst, precomputed so every explosion looks alive but
   renders identically on every visit. Golden-angle directions spread the
   crumbs evenly with a hand-thrown feel. They are small round flecks, not
   confetti: the burst should read as fine dust, not as a party. */
const DEBRIS = Array.from({ length: 26 }, (_, i) => {
  const angle = (i * 137.5 * Math.PI) / 180;
  const dist = 52 + (i % 5) * 17;
  return {
    dx: Math.cos(angle) * dist,
    dy: Math.sin(angle) * dist * 0.7,
    fall: 34 + (i % 5) * 13,
    size: 2.5 + (i % 4) * 1.1,
    delay: (i % 5) * 0.018,
  };
});

const TOTAL = CHORES.reduce((s, c) => s + c.minutes, 0);

function fmt(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m} min`;
  return `${h} h ${String(m).padStart(2, "0")} min`;
}

export function BusyworkShredder() {
  const reduce = useReducedMotion() ?? false;
  const host = useRef<HTMLElement>(null);
  const inView = useInView(host, { once: true, margin: "-80px" });

  // A pill is either on the desk, mid-burst, or gone.
  const [gone, setGone] = useState<string[]>([]);
  const [bursting, setBursting] = useState<string[]>([]);
  /* Once the entrance has played, later animate updates must not reuse the
     stagger delays, or every hover would wait its turn. */
  const [entered, setEntered] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  useEffect(() => {
    if (!inView || entered) return;
    const t = setTimeout(() => setEntered(true), 1100);
    return () => clearTimeout(t);
  }, [inView, entered]);

  const saved = CHORES.filter((c) => gone.includes(c.id) || bursting.includes(c.id)).reduce(
    (s, c) => s + c.minutes,
    0,
  );
  const started = saved > 0;
  const cleared = gone.length === CHORES.length;

  /* The counter counts instead of jumping: a motion value chases the sum and
     renders through the same formatter as the static texts. */
  const minutesValue = useMotionValue(0);
  const counterLabel = useTransform(minutesValue, (v) => fmt(Math.round(v)));
  useEffect(() => {
    const c = animate(minutesValue, saved, { duration: reduce ? 0 : 0.55, ease });
    return () => c.stop();
  }, [saved, reduce, minutesValue]);

  const burst = (id: string) => {
    setBursting((cur) => (cur.includes(id) ? cur : [...cur, id]));
    timers.current.push(
      setTimeout(
        () => {
          setGone((cur) => (cur.includes(id) ? cur : [...cur, id]));
        },
        reduce ? 0 : 700,
      ),
    );
  };

  /* The cascade starts each pill a beat after the previous one, so the desk
     audibly empties instead of vanishing in one frame. */
  const burstRest = () => {
    CHORES.filter((c) => !gone.includes(c.id) && !bursting.includes(c.id)).forEach((c, i) => {
      timers.current.push(setTimeout(() => burst(c.id), reduce ? i * 30 : i * 160));
    });
  };

  const reset = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setGone([]);
    setBursting([]);
    /* Reloading replays the staggered entrance: the pills land back on the
       desk one after another instead of all at once. */
    setEntered(false);
  };

  return (
    <section ref={host} className="relative w-full overflow-hidden px-4 py-16 md:px-8 md:py-24">
      {/* The scene: soft sheets of paper, out of focus. A dark scrim over
          them, so white can be the only colour. */}
      <img src={SCENE} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" />
      {/* The scrim: it takes the light off the paper so the white type and
          the white pills can stand on it. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: SCENE_SCRIM }}
      />

      <div className="relative mx-auto max-w-[1180px]">
        <motion.div
          className="max-w-[44ch]"
          initial={reduce ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease }}
        >
          <span
            className="font-body text-[11.5px] font-semibold uppercase tracking-[0.16em]"
            style={{ color: ACCENT }}
          >
            Automation potential
          </span>
          <h2
            className="mt-4 font-display text-[34px] leading-[1.04] font-medium tracking-[-0.035em] md:text-[46px]"
            style={{ color: INK }}
          >
            Blow up the busywork.
          </h2>
          <p
            className="mt-5 font-body text-[15px] leading-relaxed md:text-[16px]"
            style={{ color: MUTED }}
          >
            Eight chores, one ordinary week. Tap the ones you would rather hand over and watch what
            the freed hours add up to.
          </p>
        </motion.div>

        {/* The running total with its share of the week underneath. Both only
            ever state what has actually burst. */}
        <motion.div
          className="mt-10 md:mt-12"
          initial={reduce ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease, delay: 0.08 }}
        >
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <div className="flex items-baseline gap-3">
              <motion.span
                className="font-display text-[40px] leading-none font-medium tracking-[-0.035em] tabular-nums md:text-[52px]"
                style={{ color: started ? INK : MUTED }}
              >
                {counterLabel}
              </motion.span>
              <span className="font-body text-[14px]" style={{ color: MUTED }}>
                {started ? "back per week so far" : "freed so far"}
              </span>
            </div>

            {started && !cleared && (
              <motion.button
                type="button"
                onClick={burstRest}
                className="font-body text-[14px] font-medium underline decoration-[1.5px] underline-offset-[5px] transition-colors"
                style={{ color: MUTED }}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease }}
              >
                Blow up the rest
              </motion.button>
            )}
          </div>

          {/* The week as a line. It fills exactly as far as the freed minutes
              reach, and it only exists once there is something to show: at
              zero it would just be a stray rule on the page. */}
          <motion.div
            className="mt-4 h-[3px] w-full max-w-[360px] overflow-hidden rounded-full"
            style={{ background: TRACK }}
            initial={false}
            animate={{ opacity: started ? 1 : 0 }}
            transition={{ duration: reduce ? 0 : 0.3, ease }}
            aria-hidden
          >
            <motion.span
              className="block h-full rounded-full"
              style={{ background: ACCENT }}
              initial={false}
              animate={{ width: `${(saved / TOTAL) * 100}%` }}
              transition={{ duration: reduce ? 0 : 0.55, ease }}
            />
          </motion.div>
        </motion.div>

        <div className="relative mt-9 min-h-[280px] md:mt-11 md:min-h-[300px]">
          {!cleared && (
            <div className="flex flex-wrap justify-center gap-x-3 gap-y-4 md:gap-x-4">
              <AnimatePresence mode="popLayout">
                {CHORES.filter((c) => !gone.includes(c.id)).map((c) => {
                  const busy = bursting.includes(c.id);
                  const i = CHORES.indexOf(c);
                  const Icon = c.icon;
                  return (
                    <motion.button
                      key={c.id}
                      type="button"
                      layout
                      onClick={() => !busy && burst(c.id)}
                      disabled={busy}
                      initial={reduce ? false : { opacity: 0, y: -18, scale: 0.92, rotate: 0 }}
                      animate={
                        !inView && !reduce
                          ? { opacity: 0, y: -18, scale: 0.92, rotate: 0 }
                          : busy
                            ? { opacity: 1, y: 0, scale: 1, rotate: 0 }
                            : { opacity: 1, y: 0, scale: 1, rotate: TILT[i] }
                      }
                      exit={{ opacity: 0, transition: { duration: 0.12 } }}
                      whileHover={busy || reduce ? undefined : { y: -5, rotate: 0 }}
                      transition={
                        reduce
                          ? { duration: 0 }
                          : { ...SPRING, delay: entered ? 0 : 0.1 + i * 0.06 }
                      }
                      className="relative rounded-lg px-5 py-3.5 text-left md:px-6"
                      style={{ marginTop: DROP[i] }}
                      aria-label={`Blow up: ${c.label}`}
                    >
                      {/* The pill surface pops with the content: it swells for
                          a blink, then bursts away so only the debris is left. */}
                      <motion.span
                        aria-hidden
                        className="absolute inset-0 rounded-lg bg-white"
                        animate={
                          busy && !reduce
                            ? { opacity: [1, 1, 0], scale: [1, 1.1, 0.55] }
                            : { opacity: 1, scale: 1 }
                        }
                        transition={
                          busy && !reduce
                            ? { duration: 0.26, times: [0, 0.55, 1], ease: "easeIn" }
                            : { duration: 0.15 }
                        }
                      />
                      {/* The label rides on the surface and pops with it. */}
                      <motion.span
                        className="relative flex items-center gap-2.5"
                        animate={
                          busy && !reduce
                            ? { opacity: [1, 1, 0], scale: [1, 1.12, 0.6] }
                            : { opacity: 1, scale: 1 }
                        }
                        transition={
                          busy && !reduce
                            ? { duration: 0.26, times: [0, 0.55, 1], ease: "easeIn" }
                            : { duration: 0.15 }
                        }
                      >
                        <Icon
                          className="h-[17px] w-[17px] shrink-0"
                          strokeWidth={1.7}
                          style={{ color: CARD_MUTED }}
                          aria-hidden
                        />
                        <span
                          className="font-body text-[13.5px] font-medium"
                          style={{ color: CARD_INK }}
                        >
                          {c.label}
                        </span>
                      </motion.span>

                      {/* Only now does the time show itself: the freed minutes
                          rise out of the burst towards the counter. */}
                      {busy && !reduce && (
                        <motion.span
                          aria-hidden
                          className="absolute left-1/2 top-0 -translate-x-1/2 font-body text-[15px] font-semibold whitespace-nowrap"
                          style={{ color: ACCENT }}
                          initial={{ opacity: 0, y: 4, scale: 0.8 }}
                          animate={{ opacity: [0, 1, 1, 0], y: -48, scale: 1 }}
                          transition={{
                            duration: 0.7,
                            delay: 0.16,
                            times: [0, 0.25, 0.7, 1],
                            ease,
                          }}
                        >
                          +{c.minutes} min
                        </motion.span>
                      )}

                      {/* The burst: a handful of fine white crumbs flying apart and
                          falling. No ring, no flash: the pill itself bursts,
                          and that is all it needs. */}
                      {busy && !reduce && (
                        <span
                          aria-hidden
                          className="pointer-events-none absolute left-1/2 top-1/2 h-0 w-0"
                        >
                          {DEBRIS.map((d, s) => (
                            <motion.span
                              key={s}
                              className="absolute rounded-full"
                              style={{
                                width: d.size,
                                height: d.size,
                                marginLeft: -d.size / 2,
                                marginTop: -d.size / 2,
                                background: "#ffffff",
                              }}
                              initial={{ x: 0, y: 0, opacity: 0 }}
                              animate={{
                                x: [0, d.dx * 0.7, d.dx],
                                y: [0, d.dy * 0.7 - 7, d.dy + d.fall],
                                opacity: [0, 0.95, 0],
                                scale: [0.5, 1, 0.55],
                              }}
                              transition={{
                                duration: 0.58,
                                delay: 0.08 + d.delay,
                                times: [0, 0.4, 1],
                                ease: "easeOut",
                              }}
                            />
                          ))}
                        </span>
                      )}
                    </motion.button>
                  );
                })}
              </AnimatePresence>
            </div>
          )}

          {/* The desk is clear: the reward. Everything in it is the sum of what
              just burst, grouped by the automation that would take it. */}
          {cleared && (
            <motion.div
              className="mx-auto max-w-[560px] rounded-[18px] bg-white p-7 md:p-9"
              initial={reduce ? false : { opacity: 0, y: 22, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={reduce ? { duration: 0 } : { ...SPRING, stiffness: 260 }}
            >
              <span
                className="font-body text-[11.5px] font-semibold uppercase tracking-[0.15em]"
                style={{ color: CARD_MUTED }}
              >
                Desk clear
              </span>
              <h3
                className="mt-3 font-display text-[26px] leading-tight font-medium tracking-[-0.025em] md:text-[30px]"
                style={{ color: CARD_INK }}
              >
                That was {fmt(TOTAL)}, every week.
              </h3>

              <ul className="mt-6 flex flex-col">
                {PLAN.map((p, gi) => {
                  const minutes = CHORES.filter((c) => c.group === gi).reduce(
                    (s, c) => s + c.minutes,
                    0,
                  );
                  const PlanIcon = p.icon;
                  return (
                    <motion.li
                      key={p.name}
                      className="flex items-center gap-4 py-3"
                      initial={reduce ? false : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: reduce ? 0 : 0.4,
                        delay: reduce ? 0 : 0.18 + gi * 0.09,
                        ease,
                      }}
                    >
                      <span
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full"
                        style={{ background: CARD_SOFT }}
                      >
                        <PlanIcon
                          className="h-[16px] w-[16px]"
                          strokeWidth={1.7}
                          style={{ color: CARD_INK }}
                          aria-hidden
                        />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span
                          className="block font-body text-[14.5px] font-medium"
                          style={{ color: CARD_INK }}
                        >
                          {p.name}
                        </span>
                        <span
                          className="mt-0.5 block font-body text-[12.5px]"
                          style={{ color: CARD_MUTED }}
                        >
                          covers {p.covers}
                        </span>
                      </span>
                      <span
                        className="shrink-0 font-body text-[13px] font-medium tabular-nums"
                        style={{ color: CARD_INK }}
                      >
                        {fmt(minutes)}
                      </span>
                    </motion.li>
                  );
                })}
              </ul>

              <motion.button
                type="button"
                onClick={reset}
                className="mt-7 inline-flex items-center rounded-[7px] px-4 py-2.5 font-body text-[14px] font-medium text-white transition-opacity hover:opacity-90"
                style={{ background: CARD_INK }}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : 0.42, ease }}
              >
                Load the desk again
              </motion.button>
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}

export default BusyworkShredder;
