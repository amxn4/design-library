"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity, type MotionValue } from "framer-motion";
import { cn } from "@/lib/utils";

export type LiveCursor = {
  /** Name on the flag and the avatar. */
  name: string;
  /** Pointer, caret and selection colour. Any CSS colour. */
  color: string;
  /** Flag text colour. Defaults to white. */
  textColor?: string;
  /** Points this person's pointer drifts through while they are reading, in % of the page. */
  path: Array<{ x: number; y: number }>;
  /** Seconds per drift between points. Defaults to 1.1. */
  duration?: number;
  /** Seconds before this person starts. */
  delay?: number;
  /** For the first person: the word they type in. */
  note?: string;
};

export type RealTimeCursorsProps = {
  /** People in the document. The first one rewrites a word, the second replaces a selection, the third reads and selects. */
  cursors?: LiveCursor[];
  /** The document's name. */
  title?: string;
  /** Shows a "You" pointer that follows the visitor over the page. */
  showYou?: boolean;
  /** Colour of the visitor's pointer: the one accent. */
  youColor?: string;
  /** Plays the editing by itself, again and again, and moves a demo "You" pointer until the visitor's pointer arrives. */
  autoplay?: boolean;
  /** @deprecated Not used. Kept so older code compiles. */
  showCodePanel?: boolean;
  className?: string;
};

const DEFAULT_CURSORS: LiveCursor[] = [
  { name: "Ava", color: "var(--rt-ink)", textColor: "var(--rt-paper)", note: "Monday", path: [{ x: 20, y: 30 }, { x: 60, y: 40 }] },
  { name: "Noah", color: "#71717a", path: [{ x: 70, y: 60 }, { x: 40, y: 70 }] },
  { name: "Mira", color: "#a1a1aa", textColor: "#18181b", path: [{ x: 78, y: 26 }, { x: 52, y: 84 }, { x: 28, y: 64 }, { x: 70, y: 46 }], duration: 1.4 },
];

const DOC = [
  "We ship the new pricing on Thursday, after the final copy review.",
  "Pro moves to one price for every component, and teams get ten seats.",
  "Ava owns the announcement. Noah checks the checkout in every currency.",
];

type Caret = { p: number; i: number } | null;
type Sel = { p: number; a: number; b: number } | null;
type Box = { x: number; y: number; h: number };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function Arrow({ color }: { color: string }) {
  return (
    <svg width="17" height="19" viewBox="0 0 17 19" aria-hidden="true" className="drop-shadow-[0_1.5px_2.5px_rgba(0,0,0,.28)]">
      <path d="M2.4 1.5c-.3-.2-.7 0-.7.4v13.9c0 .4.5.6.8.3l3.6-3.4c.2-.2.4-.2.6-.2l5.1.2c.4 0 .6-.5.3-.8L2.4 1.5Z" style={{ fill: color }} stroke="var(--rt-paper)" strokeWidth="1.4" strokeLinejoin="round" />
    </svg>
  );
}

/** A pointer that leans with its speed, its name riding just behind it. */
function Pointer({ x, y, name, color, textColor = "#fff", click, typing = false }: { x: MotionValue<number>; y: MotionValue<number>; name: string; color: string; textColor?: string; click: number; typing?: boolean }) {
  const vx = useVelocity(x);
  const tilt = useSpring(useTransform(vx, [-500, 0, 500], [-12, 0, 12]), { stiffness: 260, damping: 18 });
  const tx = useSpring(x, { stiffness: 260, damping: 22 });
  const ty = useSpring(y, { stiffness: 260, damping: 22 });
  const tag = useMotionTemplate`translate(${tx}px, ${ty}px)`;
  // while they type, their pointer steps aside and only the caret speaks for them
  return (
    <>
      <motion.div className="pointer-events-none absolute left-0 top-0 z-30" style={{ x, y }} initial={false} animate={{ opacity: typing ? 0 : 1 }} transition={{ duration: 0.35 }}>
        <motion.div key={click} initial={click ? { scale: 0.82 } : false} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 700, damping: 15 }} style={{ rotate: tilt, originX: 0.1, originY: 0.1 }}>
          <Arrow color={color} />
        </motion.div>
      </motion.div>
      <motion.div className="pointer-events-none absolute left-0 top-0 z-30" style={{ transform: tag }} initial={false} animate={{ opacity: typing ? 0 : 1 }} transition={{ duration: 0.35 }}>
        <span className="ml-[14px] mt-[17px] block whitespace-nowrap rounded-full px-[7px] py-[2px] text-[10.5px] font-semibold leading-[1.4] shadow-[0_3px_8px_-3px_rgba(0,0,0,.4)]" style={{ background: color, color: textColor }}>
          {name}
        </span>
      </motion.div>
    </>
  );
}

/**
 * A shared document with people editing it live. Their pointers drift over the page, click into a word and become
 * carets flagged with their names; one rewrites a word letter by letter, another drags a selection across a phrase and
 * types over it, a third reads along and selects a sentence. Black, steel and grey for them; your pointer is the one accent.
 */
export function RealTimeCursors({ cursors = DEFAULT_CURSORS, title = "Launch plan", showYou = true, youColor = "#2563eb", autoplay = false, className = "" }: RealTimeCursorsProps) {
  const still = useReducedMotion() === true;
  const page = useRef<HTMLDivElement>(null);
  const [paras, setParas] = useState(DOC);
  const [carets, setCarets] = useState<Caret[]>([null, null, null]);
  const [sels, setSels] = useState<Sel[]>([null, null, null]);
  const [clicks, setClicks] = useState([0, 0, 0, 0]);
  const [geo, setGeo] = useState<{ carets: (Box | null)[]; sels: Box[][] }>({ carets: [null, null, null], sels: [[], [], []] });
  const [youLive, setYouLive] = useState(false);
  const [touched, setTouched] = useState(false);
  const [blinkKey, setBlinkKey] = useState(0);
  const people = cursors.slice(0, 3);

  // pointers: three people and you
  const p0x = useMotionValue(60), p0y = useMotionValue(40);
  const p1x = useMotionValue(380), p1y = useMotionValue(150);
  const p2x = useMotionValue(460), p2y = useMotionValue(60);
  const yx = useMotionValue(300), yy = useMotionValue(220);
  const pointers = [
    [p0x, p0y],
    [p1x, p1y],
    [p2x, p2y],
  ] as const;

  /** Where the caret before character i of paragraph p sits, in the page's pixels. */
  const spot = useCallback((p: number, i: number): Box | null => {
    const root = page.current;
    if (!root) return null;
    const r = root.getBoundingClientRect();
    const z = r.width / Math.max(1, root.offsetWidth);
    const row = root.querySelectorAll<HTMLElement>("[data-para]")[p];
    if (!row) return null;
    const chars = row.querySelectorAll<HTMLElement>("[data-c]");
    const at = chars[Math.min(i, chars.length - 1)];
    if (!at) return null;
    const q = at.getBoundingClientRect();
    const end = i >= chars.length;
    return { x: ((end ? q.right : q.left) - r.left) / z, y: (q.top - r.top) / z, h: q.height / z };
  }, []);

  // measure carets and selections after every edit
  useLayoutEffect(() => {
    const root = page.current;
    if (!root) return;
    const r = root.getBoundingClientRect();
    const z = r.width / Math.max(1, root.offsetWidth);
    const selBoxes = sels.map((s) => {
      if (!s || s.b <= s.a) return [];
      const row = root.querySelectorAll<HTMLElement>("[data-para]")[s.p];
      const chars = row ? [...row.querySelectorAll<HTMLElement>("[data-c]")].slice(s.a, s.b) : [];
      const lines: Box[] = [];
      let cur: { x0: number; x1: number; y: number; h: number } | null = null;
      for (const c of chars) {
        const q = c.getBoundingClientRect();
        const y = (q.top - r.top) / z;
        if (!cur || Math.abs(cur.y - y) > 4) {
          if (cur) lines.push({ x: cur.x0, y: cur.y, h: cur.x1 - cur.x0 });
          cur = { x0: (q.left - r.left) / z, x1: (q.right - r.left) / z, y, h: q.height / z };
        } else cur.x1 = (q.right - r.left) / z;
      }
      if (cur) lines.push({ x: cur.x0, y: cur.y, h: cur.x1 - cur.x0 });
      return lines;
    });
    const next = { carets: carets.map((c) => (c ? spot(c.p, c.i) : null)), sels: selBoxes };
    const id = requestAnimationFrame(() => setGeo(next));
    return () => cancelAnimationFrame(id);
  }, [paras, carets, sels, spot]);

  // the editing, scripted: rewrite a word, replace a selection, read and select a sentence
  useEffect(() => {
    if (!autoplay || still) return;
    let alive = true;
    const go = async (who: number, to: Box | null, dur = 0.85) => {
      if (!to || !alive) return;
      const [x, y] = pointers[who];
      await Promise.all([animate(x, to.x + 1, { type: "spring", visualDuration: dur, bounce: 0.12 }), animate(y, to.y + to.h * 0.55, { type: "spring", visualDuration: dur, bounce: 0.12 })]);
    };
    const click = (who: number) => setClicks((c) => c.map((v, k) => (k === who ? v + 1 : v)));
    const caret = (who: number, c: Caret) => setCarets((cs) => cs.map((v, k) => (k === who ? c : v)));
    const select = (who: number, s: Sel) => setSels((ss) => ss.map((v, k) => (k === who ? s : v)));
    const edit = (p: number, f: (t: string) => string) => setParas((ps) => ps.map((t, k) => (k === p ? f(t) : t)));

    const ava = async (word: string) => {
      const t = DOC[0];
      const at = t.indexOf("Thursday") + "Thursday".length;
      await go(0, spot(0, at));
      click(0);
      caret(0, { p: 0, i: at });
      await sleep(380);
      for (let k = 0; k < "Thursday".length && alive; k++) {
        edit(0, (s) => s.slice(0, at - k - 1) + s.slice(at - k));
        caret(0, { p: 0, i: at - k - 1 });
        await sleep(55);
      }
      await sleep(240);
      const start = at - "Thursday".length;
      for (let k = 1; k <= word.length && alive; k++) {
        edit(0, (s) => s.slice(0, start + k - 1) + word[k - 1] + s.slice(start + k - 1));
        caret(0, { p: 0, i: start + k });
        await sleep(95 + ((k * 37) % 50));
      }
      setBlinkKey((b) => b + 1);
    };
    const noah = async () => {
      const t = DOC[1];
      const a = t.indexOf("ten");
      await sleep(900);
      await go(1, spot(1, a));
      click(1);
      for (let k = 1; k <= 3 && alive; k++) {
        select(1, { p: 1, a, b: a + k });
        const s = spot(1, a + k);
        if (s) animate(pointers[1][0], s.x, { duration: 0.08 });
        await sleep(110);
      }
      await sleep(520);
      select(1, null);
      edit(1, (s) => s.slice(0, a) + s.slice(a + 3));
      caret(1, { p: 1, i: a });
      const word = "twelve";
      for (let k = 1; k <= word.length && alive; k++) {
        edit(1, (s) => s.slice(0, a + k - 1) + word[k - 1] + s.slice(a + k - 1));
        caret(1, { p: 1, i: a + k });
        await sleep(90 + ((k * 29) % 45));
      }
    };
    const mira = async () => {
      await sleep(2300);
      const end = DOC[2].indexOf(".") + 1;
      await go(2, spot(2, 0), 1);
      click(2);
      for (let k = 1; k <= end && alive; k += 2) {
        select(2, { p: 2, a: 0, b: Math.min(end, k + 1) });
        const s = spot(2, Math.min(end, k + 1));
        if (s) pointers[2][0].set(s.x);
        await sleep(22);
      }
      await sleep(1600);
      select(2, null);
      const pts = people[2]?.path ?? [];
      const box = page.current;
      for (const pt of pts) {
        if (!alive || !box) break;
        await go(2, { x: (pt.x / 100) * box.offsetWidth, y: (pt.y / 100) * box.offsetHeight, h: 0 }, people[2]?.duration ?? 1.2);
        await sleep(300);
      }
    };
    const loop = async () => {
      await sleep(700);
      while (alive) {
        await Promise.all([ava(people[0]?.note ?? "Monday"), noah(), mira()]);
        await sleep(2400);
        if (!alive) return;
        setCarets([null, null, null]);
        setSels([null, null, null]);
        setParas(DOC);
        await sleep(900);
      }
    };
    loop();
    return () => {
      alive = false;
    };
    // the script reads the latest people through closures it creates on each run
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoplay, still, spot]);

  // the demo "You" pointer drifts until the visitor's own arrives
  useEffect(() => {
    if (!autoplay || still || touched || !showYou) return;
    let alive = true;
    const pts = [
      [0.72, 0.78],
      [0.4, 0.52],
      [0.62, 0.3],
      [0.28, 0.8],
    ];
    (async () => {
      await sleep(1600);
      let k = 0;
      while (alive) {
        const box = page.current;
        if (!box) break;
        const [px, py] = pts[k++ % pts.length];
        await Promise.all([animate(yx, px * box.offsetWidth, { type: "spring", visualDuration: 1.3, bounce: 0.1 }), animate(yy, py * box.offsetHeight, { type: "spring", visualDuration: 1.3, bounce: 0.1 })]);
        await sleep(700);
      }
    })();
    return () => {
      alive = false;
    };
  }, [autoplay, still, touched, showYou, yx, yy]);

  const move = (e: RPointerEvent) => {
    const box = page.current;
    if (!box || e.pointerType === "touch") return;
    const r = box.getBoundingClientRect();
    const z = r.width / Math.max(1, box.offsetWidth);
    yx.set((e.clientX - r.left) / z);
    yy.set((e.clientY - r.top) / z);
    if (!youLive) setYouLive(true);
    if (!touched) setTouched(true);
  };

  return (
    <div
      className={cn(
        "w-full max-w-[600px] overflow-hidden rounded-[20px] bg-[var(--rt-paper)] text-[var(--rt-ink)] shadow-[0_0_0_1px_var(--rt-line),0_1px_2px_rgba(0,0,0,.04),0_24px_50px_-30px_var(--rt-shadow)] [--rt-paper:#ffffff] [--rt-ink:#111113] [--rt-sub:#8a8a92] [--rt-line:rgba(17,17,19,.09)] [--rt-shadow:rgba(20,20,40,.35)] dark:[--rt-paper:#121214] dark:[--rt-ink:#f2f2f3] dark:[--rt-sub:#7c7c84] dark:[--rt-line:rgba(255,255,255,.09)] dark:[--rt-shadow:rgba(0,0,0,.9)]",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3 border-b border-[var(--rt-line)] px-5 py-3">
        <div className="min-w-0">
          <p className="truncate text-[13.5px] font-semibold tracking-[-0.01em]">{title}</p>
          <p className="text-[11.5px] text-[var(--rt-sub)]">Edited just now</p>
        </div>
        <div className="flex -space-x-1.5" role="list" aria-label="People in this document">
          {people.map((c) => (
            <span key={c.name} role="listitem" aria-label={c.name} title={c.name} className="grid size-7 place-items-center rounded-full text-[10.5px] font-semibold ring-2 ring-[var(--rt-paper)]" style={{ background: c.color, color: c.textColor ?? "#fff" }}>
              {c.name.slice(0, 1)}
            </span>
          ))}
          {showYou && (
            <span aria-label="You" title="You" className="grid size-7 place-items-center rounded-full text-[10.5px] font-semibold text-white ring-2 ring-[var(--rt-paper)]" style={{ background: youColor }}>
              Y
            </span>
          )}
        </div>
      </div>

      <div ref={page} onPointerMove={move} onPointerLeave={() => setYouLive(false)} className="relative px-7 pb-9 pt-7" role="document" aria-label={`${title}, being edited by ${people.map((c) => c.name).join(", ")}`}>
        <h3 className="text-[22px] font-semibold tracking-[-0.025em]">{title}</h3>
        <div className="mt-3 space-y-3 text-[15.5px] leading-[1.65] text-[var(--rt-ink)]">
          {paras.map((t, p) => (
            <p key={p} data-para="">
              {[...t].map((ch, i) => (
                <span key={i} data-c="">
                  {ch}
                </span>
              ))}
              <span data-c="" className="inline-block w-0" aria-hidden="true">
                {"​"}
              </span>
            </p>
          ))}
        </div>

        {/* selections, under the text's colour but over the page */}
        {geo.sels.map((lines, who) =>
          lines.map((l, k) => (
            <motion.span
              key={`${who}-${k}`}
              aria-hidden="true"
              className="pointer-events-none absolute rounded-[3px]"
              style={{ left: l.x - 1, top: l.y + 1, width: l.h + 2, height: 24, background: `color-mix(in srgb, ${people[who]?.color ?? "#888"} 22%, transparent)` }}
              initial={false}
              animate={{ opacity: 1 }}
            />
          )),
        )}

        {/* carets, each with its person's name on a flag */}
        {geo.carets.map((c, who) =>
          c ? (
            <motion.span
              key={who}
              aria-hidden="true"
              className="pointer-events-none absolute z-20"
              initial={{ opacity: 0, scaleY: 0.4 }}
              animate={{ opacity: 1, scaleY: 1, left: c.x - 1, top: c.y + 2 }}
              transition={{ left: { type: "spring", stiffness: 900, damping: 50 }, top: { duration: 0 }, opacity: { duration: 0.15 } }}
              style={{ height: c.h - 4 }}
            >
              <motion.span
                key={blinkKey}
                className="block h-full w-[2px] rounded-full"
                style={{ background: people[who]?.color }}
                animate={{ opacity: [1, 1, 0, 0, 1] }}
                transition={{ duration: 1.05, repeat: Infinity, times: [0, 0.45, 0.5, 0.95, 1], delay: 0.6 }}
              />
              <span className="absolute -top-[15px] left-0 whitespace-nowrap rounded-[4px] rounded-bl-none px-[5px] py-[1px] text-[9.5px] font-semibold leading-[1.35]" style={{ background: people[who]?.color, color: people[who]?.textColor ?? "#fff" }}>
                {people[who]?.name}
              </span>
            </motion.span>
          ) : null,
        )}

        {people.map((c, who) => (
          <Pointer key={c.name} x={pointers[who][0]} y={pointers[who][1]} name={c.name} color={c.color} textColor={c.textColor} click={clicks[who]} typing={carets[who] !== null} />
        ))}
        {showYou && (youLive || (autoplay && !touched && !still)) && <Pointer x={yx} y={yy} name="You" color={youColor} click={clicks[3]} />}
      </div>
    </div>
  );
}
