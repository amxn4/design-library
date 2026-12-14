/**
 * Soda Machine. Designed & built by Aakash Mehra.
 *
 * A sky blue vending machine. Drag the ¥100 coin from the right toward the slot: it turns
 * from face-on to edge-on as it gets close, so it slides into the slot sideways. Drop it in and
 * the machine whirs, then the buttons light up: green for drinks you can afford, red for the one
 * you can't. Press a green one and a can drops behind the tray shutter, which then swings open.
 * Take the can and any change (¥10 for the ¥90 drink) clatters out after it. Everything in the
 * tray is real 2D physics (Tray physics, below). Press the red one and the machine shakes and beeps.
 * The little lever under the slot returns your coin. Click a can on the shelf, or the one you just
 * bought in the tray, and it grows into a detail view with Buy and Add to cart (Esc closes it).
 *
 * Content comes in through props (drinks, brand, currency, onPurchase, onAddToCart); the page
 * around the machine uses the shadcn theme tokens, so it follows light and dark mode.
 *
 * Every size is a multiple of --u, so the whole machine scales with the viewport and the drag
 * maths stays in plain pixels. Sounds are synthesized with WebAudio, so there are no asset files.
 * The coin is a button too: Enter or Space drops it straight in.
 */
"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  AnimatePresence,
  MotionConfig,
  animate as animateEl,
  motion,
  useAnimate,
} from "motion/react";
import { ShoppingBag, X } from "lucide-react";
import { cn } from "@/lib/utils";

/** One design unit. The stage is 880 x 540 units. */
const u = (n: number) => `calc(var(--u) * ${n})`;

const STAGE = { w: 880, h: 540 };
const SLOT = { x: 616, y: 290 }; // slot centre, stage units
const HOME = { x: 800, y: 372 }; // coin rest spot
const COIN_R = 44;
const INSERT_RADIUS = 72;

/** A drink on the shelf. Colours paint the can: `color` is the body, `shade` its dark edges, `light` the highlight. */
export type SodaDrink = {
  name: string;
  /** Price in the machine's currency. The coin is worth 100, so a price above 100 lights red. */
  price: number;
  color: string;
  shade: string;
  light: string;
  /** One or two sentences for the detail view. */
  blurb: string;
  /** Flavour notes, shown as chips. */
  notes: string[];
  kcal: number;
  /** Grams. */
  sugar: number;
  /** Milligrams; 0 shows "None". */
  caffeine: number;
};
type Drink = SodaDrink;

export type SodaMachineProps = {
  /** The three drinks on the shelf, left to right. Extra drinks are ignored: the shelf has three slots. */
  drinks?: SodaDrink[];
  /** Maker's mark embossed on the body. */
  brand?: string;
  /** Currency symbol for prices, the display and the cart. */
  currency?: string;
  /** A drink was paid for and dropped into the tray. */
  onPurchase?: (drink: SodaDrink) => void;
  /** A drink was added to the cart; `quantity` is the new count for that drink. */
  onAddToCart?: (drink: SodaDrink, quantity: number) => void;
  className?: string;
};

const DRINKS: Drink[] = [
  {
    name: "Cola",
    price: 100,
    color: "#e23b44",
    shade: "#8e1820",
    light: "#ff8b90",
    blurb:
      "Classic cola, ice cold. Vanilla and citrus peel up front, a long sharp fizz behind.",
    notes: ["Vanilla", "Citrus peel", "Caramel"],
    kcal: 140,
    sugar: 35,
    caffeine: 34,
  },
  {
    name: "Melon",
    price: 90,
    color: "#3fbf6c",
    shade: "#176a37",
    light: "#9cefb8",
    blurb:
      "Japanese melon soda. Bright green, sweet and a little nostalgic, like a summer afternoon.",
    notes: ["Musk melon", "Cream", "Light fizz"],
    kcal: 120,
    sugar: 30,
    caffeine: 0,
  },
  {
    name: "Peach",
    price: 120,
    color: "#ff9566",
    shade: "#b8461f",
    light: "#ffd0b8",
    blurb:
      "White peach with a soft floral finish. Juicy, gentle bubbles, best very cold.",
    notes: ["White peach", "Elderflower", "Soft fizz"],
    kcal: 110,
    sugar: 27,
    caffeine: 0,
  },
];

type Phase = "idle" | "loading" | "ready" | "vending" | "error";
type CoinState = {
  x: number;
  y: number;
  angle: number;
  mode: "home" | "drag" | "inserting" | "gone";
};
type TrayItem = (
  { kind: "can"; drink: Drink } | { kind: "coin"; value: number }
) & { id: number; spawn: Body };

const SHELL_RADIUS = "48% 52% 47% 53% / 55% 55% 45% 45%";
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
const CHROME =
  "conic-gradient(from 200deg, #f4f5f7, #b9bcc4 12%, #fbfbfc 25%, #a7abb4 40%, #eceef1 55%, #b3b7bf 70%, #dde4eb 85%, #f4f5f7)";

export function SodaMachine({
  drinks: drinksProp = DRINKS,
  brand = "skizz",
  currency = "¥",
  onPurchase,
  onAddToCart,
  className,
}: SodaMachineProps) {
  const drinks = drinksProp.slice(0, 3);
  const stageRef = useRef(null as HTMLDivElement | null);
  const grab = useRef(null as { dx: number; dy: number } | null);
  const nextId = useRef(0);
  const bodies = useRef(new Map() as Map<number, Body>);
  const els = useRef(new Map() as Map<number, HTMLElement>);
  const pendingChange = useRef(0);
  const [machine, animate] = useAnimate();

  const [coin, setCoin] = useState({
    ...HOME,
    angle: 0,
    mode: "home",
  } as CoinState);
  const [phase, setPhase] = useState("idle" as Phase);
  const [credit, setCredit] = useState(0);
  const [tray, setTray] = useState([] as TrayItem[]);
  const [shutter, setShutter] = useState(false); // tray flap open?
  const [taken, setTaken] = useState([] as number[]);

  const near = coin.mode === "drag" && dist(coin, SLOT) < INSERT_RADIUS;

  const toUnits = (e: PointerEvent) => {
    const r = stageRef.current!.getBoundingClientRect();
    const k = STAGE.w / r.width;
    return { x: (e.clientX - r.left) * k, y: (e.clientY - r.top) * k };
  };

  const insert = () => {
    setCoin({ ...SLOT, angle: 90, mode: "inserting" });
    sfx.insert();
    setTimeout(() => setCoin((c) => ({ ...c, mode: "gone" })), 260);
    setTimeout(() => {
      setPhase("loading");
      sfx.load();
    }, 520);
    setTimeout(() => {
      setCredit(100);
      setPhase("ready");
    }, 1500);
  };

  const respawn = () => {
    setCoin({ ...HOME, angle: 0, mode: "gone" });
    setTimeout(() => setCoin({ ...HOME, angle: 0, mode: "home" }), 60);
  };

  const drop = (item: TrayItem) => {
    bodies.current.set(item.id, { ...item.spawn });
    setTray((t) => [...t, item]);
  };

  /** A coin out of the return chute on the right, rolling left. */
  /** Pay out an amount as real coins (¥100s, then ¥10s), one after another down the chute. */
  const dispense = (amount: number) => {
    sfx.kachak();
    toCoins(amount).forEach((value, i) =>
      setTimeout(
        () => {
          const spawn: Body = {
            id: nextId.current++,
            shape: "disc",
            x: 236,
            y: -30,
            vx: -(140 + Math.random() * 90),
            vy: 80,
            a: 0,
            va: 0,
            r: value === 100 ? 25 : 26,
          };
          drop({ id: spawn.id, kind: "coin", value, spawn });
        },
        220 + i * 200,
      ),
    );
  };

  const [lever, setLever] = useState(false);
  const pullLever = () => {
    sfx.unlock();
    sfx.lever();
    setLever(true);
    setTimeout(() => setLever(false), 260);
    if (phase !== "ready" || !credit) return;
    setCredit(0);
    setPhase("idle");
    if (!shutter) {
      setShutter(true);
      sfx.flap();
    }
    setTimeout(() => dispense(credit), 250);
  };

  // Physics: step every body, then write transforms straight to the DOM (no re-render per frame).
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const lastHit = new Map() as Map<number, number>;
    const onHit = (b: Body, speed: number) => {
      const now = performance.now();
      if (now - (lastHit.get(b.id) ?? 0) < 70) return;
      lastHit.set(b.id, now);
      const vol = clamp(speed / 900, 0.06, 1);
      if (b.shape === "disc") sfx.clink(vol);
      else sfx.thud(vol);
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 0;
      last = now;
      const list = [...bodies.current.values()];
      if (!list.length) return;
      for (let i = 0; i < 3; i++) step(list, dt / 3, onHit);
      for (const b of list) {
        const el = els.current.get(b.id);
        if (el) el.style.transform = place(b);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (coin.mode !== "home") return;
    sfx.unlock();
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toUnits(e);
    grab.current = { dx: p.x - coin.x, dy: p.y - coin.y };
    setCoin((c) => ({ ...c, mode: "drag" }));
  };

  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (!grab.current) return;
    const p = toUnits(e);
    const x = clamp(p.x - grab.current.dx, COIN_R, STAGE.w - COIN_R);
    const y = clamp(p.y - grab.current.dy, COIN_R, STAGE.h - COIN_R);
    // Face-on far away, edge-on at the slot.
    const t = clamp((230 - dist({ x, y }, SLOT)) / 170, 0, 1);
    setCoin({ x, y, angle: 90 * t * t * (3 - 2 * t), mode: "drag" });
  };

  const onPointerUp = () => {
    if (!grab.current) return;
    grab.current = null;
    if (dist(coin, SLOT) < INSERT_RADIUS) insert();
    else setCoin({ ...HOME, angle: 0, mode: "home" });
  };

  const onCoinKey = (e: KeyboardEvent) => {
    if (coin.mode !== "home" || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    sfx.unlock();
    insert();
  };

  const buy = (drink: Drink) => {
    if (phase === "idle") {
      sfx.nope();
      setNotice("Insert coin");
      clearTimeout(noticeTimer.current);
      noticeTimer.current = window.setTimeout(() => setNotice(null), 1600);
      return;
    }
    if (phase !== "ready") return;
    sfx.press();

    if (drink.price > credit) {
      setPhase("error");
      sfx.error();
      animate(
        machine.current,
        {
          x: [0, -12, 11, -9, 8, -5, 3, 0],
          rotate: [0, -0.6, 0.5, -0.4, 0.3, 0],
        },
        { duration: 0.55 },
      );
      setTimeout(() => setPhase("ready"), 1500);
      return;
    }

    pendingChange.current += credit - drink.price; // paid out once the can is taken
    onPurchase?.(drink);
    setPhase("vending");
    setCredit(0);
    setTimeout(() => {
      const side = Math.random() < 0.5 ? -1 : 1;
      const spawn: Body = {
        id: nextId.current++,
        shape: "box",
        x: 133 + (Math.random() - 0.5) * 40,
        y: -60,
        vx: (Math.random() - 0.5) * 70,
        vy: 140,
        a: side * (1.2 + Math.random() * 0.2),
        va: side * -0.6,
        w: 104,
        h: 56,
      };
      drop({ id: spawn.id, kind: "can", drink, spawn });
    }, 450);
    setTimeout(() => {
      setShutter(true);
      sfx.flap();
    }, 1250);
    setTimeout(() => {
      setPhase("idle");
      respawn();
    }, 1500);
  };

  const take = (item: TrayItem) => {
    if (!shutter || taken.includes(item.id)) return;
    setTaken((t) => [...t, item.id]);
    if (item.kind === "can") {
      sfx.take();
      // lift it out of the tray into the detail view
      const r = els.current.get(item.id)?.getBoundingClientRect();
      const body = bodies.current.get(item.id);
      if (r)
        setDetail({
          drink: item.drink,
          from: {
            x: r.x,
            y: r.y,
            w: r.width,
            h: r.height,
            rot: 90 + ((body?.a ?? 0) * 180) / Math.PI,
          },
        });
    } else sfx.clink(0.6);
    bodies.current.delete(item.id);
    if (item.kind === "can" && pendingChange.current) {
      const value = pendingChange.current;
      // pendingChange stays set until the coin is on its way, so the shutter stays open for it
      setTimeout(() => {
        pendingChange.current = 0;
        dispense(value);
      }, 450);
    }
    if (item.kind === "coin" && item.value === 100) setTimeout(respawn, 300); // back to your hand
    setTimeout(() => {
      setTaken((t) => t.filter((id) => id !== item.id));
      setTray((t) => {
        const rest = t.filter((i) => i.id !== item.id);
        if (!rest.length && !pendingChange.current) {
          setShutter(false);
          sfx.flap();
        }
        return rest;
      });
    }, 380);
  };

  const [notice, setNotice] = useState(null as string | null);
  const noticeTimer = useRef(0);
  const [detail, setDetail] = useState(null as Detail | null);
  const [cart, setCart] = useState({} as Record<string, number>);
  const [cartOpen, setCartOpen] = useState(false);
  const addToCart = (d: Drink) => {
    sfx.pop();
    const quantity = (cart[d.name] ?? 0) + 1;
    setCart((c) => ({ ...c, [d.name]: quantity }));
    onAddToCart?.(d, quantity);
  };
  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const cartTotal = drinks.reduce(
    (t, d) => t + (cart[d.name] ?? 0) * d.price,
    0,
  );
  useEffect(() => {
    if (!detail) return;
    const onKey = (e: globalThis.KeyboardEvent) =>
      e.key === "Escape" && setDetail(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [detail]);

  const lit = phase === "ready" || phase === "error";
  const lcd =
    notice ??
    (phase === "loading"
      ? "· · ·"
      : phase === "vending"
        ? "Thanks"
        : phase === "error"
          ? "Not enough"
          : `${currency}${credit}`);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "relative isolate flex min-h-dvh w-full flex-col items-center justify-center gap-4 overflow-hidden bg-background px-4 py-10 font-sans text-foreground",
          className,
        )}
        style={
          {
            "--u": "calc(min(100vw - 32px, 880px) / 880)",
          } as CSSProperties
        }
      >
        {/* a soft sky behind the machine: pale by day, deep navy in dark mode */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(120%_80%_at_50%_25%,#fafdff_0%,#c9e3f4_45%,#b8d6e9_100%)] dark:bg-[radial-gradient(120%_80%_at_50%_25%,#1b2d3c_0%,#0d1822_55%,#070d13_100%)]"
        />
        <div
          ref={stageRef}
          className="relative select-none"
          style={{ width: u(STAGE.w), height: u(STAGE.h) }}
        >
          {/* floor shadow: stays put while the machine shakes */}
          <div
            aria-hidden
            className="absolute rounded-[50%]"
            style={{
              left: u(80),
              top: u(470),
              width: u(560),
              height: u(60),
              background:
                "radial-gradient(closest-side, rgb(53 111 147 / 0.4), transparent)",
              filter: `blur(${u(6)})`,
            }}
          />

          {/* ---- the machine ---- */}
          <div
            ref={machine}
            className="absolute"
            style={{ left: 0, top: u(10), width: u(720), height: u(500) }}
          >
            {/* moulded plastic shell */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{
                borderRadius: SHELL_RADIUS,
                background:
                  "radial-gradient(120% 95% at 30% 15%, #bce5ff 0%, #a1d9fc 40%, #89caf2 78%, #77bae3 100%)",
                boxShadow: `inset 0 ${u(10)} ${u(16)} rgb(255 255 255 / 0.8), inset 0 ${u(-18)} ${u(36)} rgb(61 132 177 / 0.32), inset ${u(-10)} 0 ${u(24)} rgb(61 132 177 / 0.12), 0 ${u(2)} ${u(4)} rgb(0 0 0 / 0.06)`,
              }}
            >
              {/* specular hotspot */}
              <div
                className="absolute rotate-[-14deg] rounded-[50%]"
                style={{
                  left: u(70),
                  top: u(18),
                  width: u(320),
                  height: u(110),
                  background:
                    "radial-gradient(closest-side, rgb(255 255 255 / 0.85), rgb(255 255 255 / 0))",
                  filter: `blur(${u(4)})`,
                }}
              />
              {/* plastic texture */}
              <div
                className="absolute inset-0 opacity-[0.18] mix-blend-overlay"
                style={{ backgroundImage: GRAIN }}
              />
            </div>

            {/* inner panel, set in by a moulded seam */}
            <div
              className="absolute"
              style={{
                inset: u(26),
                borderRadius: SHELL_RADIUS,
                background:
                  "linear-gradient(180deg, #9cd4f8 0%, #a9dcfb 60%, #a3d8f9 100%)",
                boxShadow: `inset 0 ${u(2)} ${u(2)} rgb(51 122 167 / 0.35), inset 0 ${u(8)} ${u(16)} rgb(62 133 179 / 0.22), inset 0 ${u(-3)} ${u(6)} rgb(255 255 255 / 0.65), 0 ${u(1.5)} 0 rgb(255 255 255 / 0.9), 0 ${u(-1)} 0 rgb(51 122 167 / 0.25)`,
              }}
            />

            {/* glass dome frame */}
            <div
              className="absolute"
              style={{
                left: u(110),
                top: u(50),
                width: u(440),
                height: u(204),
                borderRadius: `${u(158)} ${u(158)} ${u(22)} ${u(22)}`,
                background: "linear-gradient(180deg, #b6e3fe 0%, #82c5ed 100%)",
                boxShadow: `inset 0 ${u(2)} 0 rgb(255 255 255 / 0.9), inset 0 ${u(-2)} ${u(3)} rgb(52 116 157 / 0.3), 0 ${u(6)} ${u(14)} ${u(-4)} rgb(52 116 157 / 0.35)`,
              }}
            />

            {/* display: lit back wall, ledge, cans, glass */}
            <div
              className="absolute"
              style={{
                left: u(118),
                top: u(58),
                width: u(424),
                height: u(188),
                borderRadius: `${u(150)} ${u(150)} ${u(16)} ${u(16)}`,
                background:
                  "radial-gradient(90% 75% at 50% 0%, #ffffff 0%, #c5e9ff 35%, #aad8f3 100%)",
                boxShadow: `inset 0 ${u(4)} ${u(8)} rgb(42 107 148 / 0.35)`,
              }}
            >
              {/* LED strip */}
              <div
                className="absolute left-1/2 -translate-x-1/2 rounded-full bg-white"
                style={{
                  top: u(16),
                  width: u(170),
                  height: u(3),
                  boxShadow: `0 0 ${u(10)} ${u(3)} rgb(255 255 255 / 0.95), 0 ${u(16)} ${u(40)} ${u(10)} rgb(255 255 255 / 0.6)`,
                }}
              />
              {/* ledge */}
              <div
                className="absolute inset-x-0 bottom-0 overflow-hidden"
                style={{
                  height: u(20),
                  background:
                    "linear-gradient(180deg, #caebff 0%, #add8f2 30%, #88c1e4 100%)",
                  boxShadow: `inset 0 ${u(1)} 0 rgb(255 255 255 / 1), 0 ${u(-1)} 0 rgb(85 154 197 / 0.25)`,
                }}
              />
              {drinks.map((d, i) => (
                <div
                  key={d.name}
                  className="absolute"
                  style={{
                    left: u(65 + i * 150 - 28),
                    bottom: u(12),
                    width: u(56),
                    height: u(104),
                  }}
                >
                  {!(
                    detail &&
                    !detail.from &&
                    detail.drink.name === d.name
                  ) && (
                    <>
                      <div
                        className="absolute left-1/2 -translate-x-1/2 rounded-[50%]"
                        style={{
                          bottom: u(-4),
                          width: u(66),
                          height: u(10),
                          background:
                            "radial-gradient(closest-side, rgb(24 82 118 / 0.45), transparent)",
                        }}
                      />
                      {/* above the machine while it flies back in; under the glass at rest */}
                      <motion.button
                        type="button"
                        layoutId={`can-${d.name}`}
                        transition={MORPH}
                        onClick={() => setDetail({ drink: d })}
                        aria-label={`About ${d.name}`}
                        className="relative z-30 block cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                      >
                        <Can drink={d} />
                      </motion.button>
                    </>
                  )}
                </div>
              ))}
              {/* glass */}
              <div
                className="pointer-events-none absolute inset-0 z-[31] overflow-hidden backdrop-blur-[0.5px]"
                style={{
                  borderRadius: "inherit",
                  background:
                    "linear-gradient(170deg, rgb(255 255 255 / 0.5) 0%, rgb(255 255 255 / 0.1) 30%, rgb(255 255 255 / 0) 55%, rgb(255 255 255 / 0.12) 92%, rgb(255 255 255 / 0.4) 100%)",
                  boxShadow: `inset 0 ${u(3)} ${u(1)} rgb(255 255 255 / 0.95), inset 0 0 0 ${u(1.5)} rgb(255 255 255 / 0.6), inset ${u(6)} 0 ${u(10)} rgb(255 255 255 / 0.35), inset ${u(-6)} 0 ${u(10)} rgb(255 255 255 / 0.25)`,
                }}
              >
                {/* reflections: a soft window and two streaks */}
                <div
                  className="pointer-events-none absolute rounded-[50%] bg-white/35"
                  style={{
                    left: u(40),
                    top: u(10),
                    width: u(130),
                    height: u(46),
                    filter: `blur(${u(6)})`,
                    rotate: "-18deg",
                  }}
                />
                <div
                  className="pointer-events-none absolute rotate-[24deg] bg-white/50"
                  style={{
                    left: u(92),
                    top: u(-40),
                    width: u(22),
                    height: u(300),
                    filter: `blur(${u(2.5)})`,
                  }}
                />
                <div
                  className="pointer-events-none absolute rotate-[24deg] bg-white/35"
                  style={{
                    left: u(128),
                    top: u(-40),
                    width: u(6),
                    height: u(300),
                    filter: `blur(${u(1)})`,
                  }}
                />
                <div
                  className="pointer-events-none absolute rotate-[24deg] bg-white/25"
                  style={{
                    left: u(330),
                    top: u(-40),
                    width: u(12),
                    height: u(300),
                    filter: `blur(${u(3)})`,
                  }}
                />
              </div>
            </div>

            {/* shelf: price tags + push buttons */}
            <div
              className="absolute"
              style={{
                left: u(104),
                top: u(258),
                width: u(452),
                height: u(82),
                borderRadius: u(28),
                background:
                  "linear-gradient(180deg, #8ecff7 0%, #7bc2ee 55%, #71bbe7 100%)",
                boxShadow: `inset 0 ${u(2)} 0 rgb(255 255 255 / 0.6), inset 0 ${u(-4)} ${u(10)} rgb(52 116 157 / 0.25), 0 ${u(8)} ${u(16)} ${u(-6)} rgb(52 116 157 / 0.4), 0 ${u(1)} ${u(1)} rgb(52 116 157 / 0.2)`,
              }}
            >
              {drinks.map((d, i) => {
                const color = d.price <= credit ? "green" : "red";
                const on = lit ? color : "off";
                return (
                  <div
                    key={d.name}
                    className="absolute flex flex-col items-center"
                    style={{
                      left: u(79 + i * 150 - 55),
                      top: u(9),
                      width: u(110),
                      gap: u(7),
                    }}
                  >
                    <PriceTag price={d.price} currency={currency} />
                    <div className="relative">
                      {/* light spill on the shelf */}
                      <div
                        aria-hidden
                        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[50%] transition-opacity duration-500"
                        style={{
                          width: u(150),
                          height: u(56),
                          opacity: on === "off" ? 0 : 1,
                          transitionDelay:
                            lit && phase === "ready" ? `${i * 130}ms` : "0ms",
                          background: `radial-gradient(closest-side, ${on === "red" ? "rgb(255 70 90 / 0.45)" : "rgb(70 255 130 / 0.4)"}, transparent)`,
                        }}
                      />
                      <button
                        type="button"
                        disabled={phase === "loading" || phase === "vending"}
                        onClick={() => buy(d)}
                        aria-label={`${d.name}, ${currency}${d.price}`}
                        className="relative block overflow-hidden transition-[background,box-shadow,transform] duration-300 active:translate-y-[1.5px] disabled:cursor-default enabled:cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        style={{
                          width: u(98),
                          height: u(30),
                          borderRadius: u(15),
                          transitionDelay:
                            lit && phase === "ready" ? `${i * 130}ms` : "0ms",
                          ...LIGHT[on],
                        }}
                      >
                        {/* acrylic gloss */}
                        <span className="absolute inset-x-[8%] top-[8%] h-[42%] rounded-full bg-gradient-to-b from-white/85 to-white/0" />
                        {phase === "error" && color === "red" && (
                          <motion.span
                            className="absolute inset-0 bg-white"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: [0, 0.75, 0, 0.75, 0] }}
                            transition={{ duration: 0.6 }}
                          />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* LCD */}
            <div
              className="absolute"
              style={{
                left: u(SLOT.x - 52),
                top: u(SLOT.y - 112),
                width: u(104),
                height: u(40),
                borderRadius: u(12),
                padding: u(4),
                background: CHROME,
                boxShadow: `0 ${u(2)} ${u(4)} rgb(34 86 118 / 0.3), inset 0 ${u(1)} 0 rgb(255 255 255 / 0.9)`,
              }}
            >
              <div
                aria-live="polite"
                className={cn(
                  "relative flex size-full items-center justify-center overflow-hidden font-mono tabular-nums transition-colors duration-300",
                  notice
                    ? "text-[#ffd76a]"
                    : phase === "error"
                      ? "text-[#ff5a6a]"
                      : credit
                        ? "text-[#7dffa5]"
                        : "text-[#8fe0aa]/80",
                )}
                style={{
                  borderRadius: u(8),
                  fontSize: u(lcd.length > 7 ? 12 : 16),
                  background:
                    "radial-gradient(120% 140% at 50% 0%, #21282d 0%, #0c1216 100%)",
                  boxShadow: `inset 0 ${u(2)} ${u(5)} rgb(0 0 0 / 0.8)`,
                  textShadow: "0 0 6px currentColor",
                }}
              >
                <motion.span
                  key={lcd}
                  initial={{ opacity: 0, filter: "blur(4px)" }}
                  animate={
                    phase === "error"
                      ? { opacity: [1, 0.2, 1, 0.2, 1], filter: "blur(0px)" }
                      : { opacity: 1, filter: "blur(0px)" }
                  }
                  transition={{
                    duration: phase === "error" ? 0.9 : 0.25,
                  }}
                >
                  {lcd}
                </motion.span>
                {/* scanlines + cover glass */}
                <div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(180deg,rgb(0_0_0/0.22)_0_1px,transparent_1px_3px)]" />
                <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/14 to-white/0" />
              </div>
            </div>

            {/* chrome coin plate */}
            <div
              className="absolute grid place-items-center rounded-full"
              style={{
                left: u(SLOT.x - 54),
                top: u(SLOT.y - 54 - 10),
                width: u(108),
                height: u(108),
                background: CHROME,
                boxShadow: `inset 0 0 0 ${u(4)} rgb(255 255 255 / 0.35), inset 0 ${u(-3)} ${u(6)} rgb(60 60 70 / 0.35), 0 ${u(6)} ${u(12)} rgb(48 109 147 / 0.4), 0 ${u(1)} ${u(2)} rgb(0 0 0 / 0.2)`,
              }}
            >
              <div
                className="absolute rounded-full"
                style={{
                  inset: u(10),
                  background:
                    "radial-gradient(circle at 40% 30%, #fbfbfc, #c8cbd2 70%, #aeb2ba)",
                  boxShadow: `inset 0 ${u(2)} ${u(3)} rgb(0 0 0 / 0.25), 0 ${u(1)} 0 rgb(255 255 255 / 0.8)`,
                }}
              />
              <span
                className="absolute font-semibold tracking-[0.04em] text-[#9a9ea7]"
                style={{
                  top: u(16),
                  fontSize: u(9),
                  textShadow: `0 ${u(1)} 0 rgb(255 255 255 / 0.9)`,
                }}
              >
                {currency}100
              </span>
              <div
                className="relative rounded-full transition-shadow duration-300"
                style={{
                  width: u(13),
                  height: u(56),
                  background:
                    "linear-gradient(90deg, #070a0c, #18232a 60%, #090e11)",
                  boxShadow:
                    near || notice
                      ? `inset 0 ${u(3)} ${u(4)} rgb(0 0 0 / 0.9), 0 0 0 ${u(2)} rgb(255 255 255 / 0.95), 0 0 ${u(16)} ${u(4)} rgb(255 255 255 / 0.9)`
                      : `inset 0 ${u(3)} ${u(4)} rgb(0 0 0 / 0.9), 0 ${u(1)} 0 rgb(255 255 255 / 0.9), 0 ${u(-1)} 0 rgb(0 0 0 / 0.25)`,
                }}
              />
              {/* engraved arrow */}
              <svg
                className="absolute"
                style={{ right: u(16), width: u(14), height: u(14) }}
                viewBox="0 0 24 24"
                aria-hidden
              >
                <path
                  d="M15 5 8 12l7 7"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  transform="translate(0 1.2)"
                  opacity=".9"
                />
                <path
                  d="M15 5 8 12l7 7"
                  fill="none"
                  stroke="#9196a0"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            {/* coin return lever: pull it to get your coin back */}
            <div
              className="absolute"
              style={{
                left: u(SLOT.x - 40),
                top: u(SLOT.y + 50),
                width: u(56),
                height: u(24),
                borderRadius: u(12),
                background: CHROME,
                boxShadow: `inset 0 0 0 ${u(2)} rgb(255 255 255 / 0.35), 0 ${u(3)} ${u(6)} rgb(48 109 147 / 0.35)`,
              }}
            >
              <div
                className="absolute rounded-full bg-[#0c1419]"
                style={{
                  left: u(8),
                  right: u(8),
                  top: u(9),
                  height: u(6),
                  boxShadow: `inset 0 ${u(1)} ${u(2)} rgb(0 0 0 / 0.8)`,
                }}
              />
              <button
                type="button"
                onClick={pullLever}
                aria-label="Return coin"
                className="absolute cursor-pointer rounded-full transition-transform duration-200 [transition-timing-function:cubic-bezier(.34,1.6,.64,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                style={{
                  left: u(-6),
                  top: u(6),
                  width: u(44),
                  height: u(12),
                  transformOrigin: "85% 50%",
                  transform: `rotate(${lever ? -28 : 0}deg)`,
                  background:
                    "linear-gradient(180deg, #b8e3ff 0%, #74c3f5 55%, #5ba8d8 100%)",
                  boxShadow: `inset 0 ${u(1)} 0 rgb(255 255 255 / 0.9), 0 ${u(2)} ${u(3)} rgb(34 86 118 / 0.45)`,
                }}
              >
                <span
                  className="absolute rounded-full"
                  style={{
                    right: u(3),
                    top: u(2),
                    width: u(8),
                    height: u(8),
                    background: CHROME,
                    boxShadow: `0 ${u(1)} ${u(1)} rgb(0 0 0 / 0.3)`,
                  }}
                />
              </button>
            </div>

            {/* embossed maker's mark */}
            <span
              aria-hidden
              className="absolute font-semibold italic tracking-[-0.03em] text-[#96d1f5]"
              style={{
                left: u(112),
                top: u(368),
                fontSize: u(22),
                textShadow: `0 ${u(1)} 0 rgb(255 255 255 / 0.85), 0 ${u(-1)} 0 rgb(51 122 167 / 0.35)`,
              }}
            >
              {brand}
            </span>

            {/* pickup tray */}
            <div
              className="absolute"
              style={{
                left: u(226),
                top: u(340),
                width: u(284),
                height: u(116),
                borderRadius: u(46),
                background:
                  "linear-gradient(180deg, #71bbe9 0%, #96d1f5 40%, #b4e1fe 100%)",
                boxShadow: `inset 0 ${u(2)} ${u(2)} rgb(42 107 148 / 0.35), 0 ${u(1.5)} 0 rgb(255 255 255 / 0.9)`,
                padding: u(9),
              }}
            >
              <div
                className="relative size-full overflow-hidden"
                style={{
                  borderRadius: u(38),
                  background:
                    "linear-gradient(180deg, #09141b 0%, #152c3b 60%, #264558 100%)",
                  boxShadow: `inset 0 ${u(16)} ${u(22)} rgb(0 0 0 / 0.7), inset 0 ${u(-2)} ${u(4)} rgb(150 215 255 / 0.15)`,
                  perspective: u(400),
                }}
              >
                {tray.map((item) => (
                  <TrayThing
                    key={item.id}
                    item={item}
                    taken={taken.includes(item.id)}
                    currency={currency}
                    onTake={() => take(item)}
                    register={(el) =>
                      el
                        ? els.current.set(item.id, el)
                        : els.current.delete(item.id)
                    }
                  />
                ))}
                {/* shutter: smoked acrylic, hinged at the top. Closed until a drink lands. */}
                <motion.div
                  aria-hidden
                  initial={false}
                  animate={{ rotateX: shutter ? -84 : 0 }}
                  transition={{ type: "spring", stiffness: 170, damping: 15 }}
                  className={cn(
                    "absolute inset-0 origin-top",
                    shutter && "pointer-events-none",
                  )}
                  style={{
                    borderRadius: `${u(38)} ${u(38)} ${u(14)} ${u(14)}`,
                    background:
                      "linear-gradient(180deg, #264558 0%, #152c3a 55%, #0f202b 100%)",
                    boxShadow: `inset 0 ${u(1.5)} 0 rgb(159 218 255 / 0.35), inset 0 ${u(-6)} ${u(12)} rgb(0 0 0 / 0.45), 0 ${u(6)} ${u(10)} rgb(0 0 0 / 0.4)`,
                  }}
                >
                  {/* hinge, push lip and a reflection */}
                  <div
                    className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/40 to-transparent"
                    style={{ height: u(10) }}
                  />
                  <div
                    className="absolute left-1/2 -translate-x-1/2 rounded-full"
                    style={{
                      bottom: u(12),
                      width: u(70),
                      height: u(8),
                      background: "linear-gradient(180deg, #0d1f2a, #2e5167)",
                      boxShadow: `inset 0 ${u(1)} ${u(2)} rgb(0 0 0 / 0.6), 0 ${u(1)} 0 rgb(159 218 255 / 0.25)`,
                    }}
                  />
                  <div
                    className="absolute rotate-[-10deg] bg-white/15"
                    style={{
                      left: u(24),
                      top: u(18),
                      width: u(120),
                      height: u(6),
                      borderRadius: u(6),
                      filter: `blur(${u(2)})`,
                    }}
                  />
                  <div
                    className="absolute rotate-[-10deg] bg-white/10"
                    style={{
                      left: u(40),
                      top: u(30),
                      width: u(60),
                      height: u(3),
                      borderRadius: u(3),
                      filter: `blur(${u(1)})`,
                    }}
                  />
                </motion.div>
              </div>
            </div>
          </div>

          {/* hint, under the coin whenever it's waiting */}
          <p
            aria-hidden
            className="pointer-events-none absolute -translate-x-1/2 text-center font-medium whitespace-nowrap text-muted-foreground transition-[opacity,filter] duration-500"
            style={{
              left: u(HOME.x),
              top: u(HOME.y + COIN_R + 14),
              fontSize: u(13),
              opacity: coin.mode === "home" ? 1 : 0,
              filter: coin.mode === "home" ? "blur(0px)" : "blur(4px)",
            }}
          >
            Drag the coin to the slot
          </p>

          {/* ---- the coin ---- */}
          <button
            type="button"
            aria-label={`${currency}100 coin. Drag it into the slot, or press Enter to insert it.`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onKeyDown={onCoinKey}
            disabled={coin.mode === "gone" || coin.mode === "inserting"}
            className={cn(
              "absolute z-40 touch-none rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring",
              coin.mode === "home" && "cursor-grab",
              coin.mode === "drag" && "cursor-grabbing",
            )}
            style={{
              left: u(coin.x - COIN_R),
              top: u(coin.y - COIN_R),
              width: u(COIN_R * 2),
              height: u(COIN_R * 2),
              opacity: coin.mode === "gone" ? 0 : 1,
              filter: coin.mode === "gone" ? "blur(6px)" : "blur(0px)",
              scale:
                coin.mode === "gone"
                  ? coin.x === HOME.x
                    ? 0.85
                    : 0.55
                  : coin.mode === "drag"
                    ? 1.06
                    : 1,
              transition:
                coin.mode === "drag"
                  ? "scale .2s"
                  : coin.mode === "gone"
                    ? "opacity .25s, filter .25s, scale .25s"
                    : "left .55s cubic-bezier(.34,1.45,.64,1), top .55s cubic-bezier(.34,1.45,.64,1), opacity .45s, filter .45s, scale .45s cubic-bezier(.34,1.45,.64,1)",
            }}
          >
            <Coin
              value={100}
              angle={coin.angle}
              smooth={coin.mode !== "drag"}
              lifted={coin.mode === "drag"}
            />
          </button>
        </div>

        {/* cart */}
        <div className="fixed top-4 right-4 z-40">
          <button
            type="button"
            onClick={() => setCartOpen((o) => !o)}
            aria-label={`Cart, ${cartCount} item${cartCount === 1 ? "" : "s"}`}
            aria-expanded={cartOpen}
            className="relative grid size-11 cursor-pointer place-items-center rounded-full bg-background/75 text-foreground shadow-[0_1px_2px_rgb(20_60_90/0.1),0_8px_20px_-10px_rgb(20_60_90/0.35)] ring-1 ring-border backdrop-blur transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ShoppingBag className="size-5" />
            <AnimatePresence>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.4, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 18 }}
                  className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#22c25c] px-1 text-[11px] font-semibold text-white tabular-nums ring-2 ring-background"
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </button>
          <AnimatePresence>
            {cartOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close cart"
                  className="fixed inset-0 cursor-default"
                  onClick={() => setCartOpen(false)}
                />
                <motion.div
                  initial={{
                    opacity: 0,
                    y: -6,
                    scale: 0.97,
                    filter: "blur(6px)",
                  }}
                  animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, y: -6, scale: 0.97, filter: "blur(6px)" }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute top-full right-0 mt-2 w-64 origin-top-right rounded-2xl bg-popover/95 p-3 text-popover-foreground shadow-[0_1px_2px_rgb(20_60_90/0.1),0_18px_40px_-16px_rgb(20_60_90/0.45)] ring-1 ring-border backdrop-blur"
                >
                  {cartCount === 0 ? (
                    <p className="px-1 py-3 text-center text-[13px] text-muted-foreground">
                      Your cart is empty.
                    </p>
                  ) : (
                    <>
                      <ul className="space-y-1">
                        {drinks
                          .filter((d) => cart[d.name])
                          .map((d) => (
                            <li
                              key={d.name}
                              className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-[14px]"
                            >
                              <span
                                className="size-2.5 rounded-full"
                                style={{ background: d.color }}
                              />
                              <span className="flex-1 font-medium">
                                {d.name}
                              </span>
                              <span className="text-muted-foreground tabular-nums">
                                ×{cart[d.name]}
                              </span>
                              <span className="w-12 text-right tabular-nums">
                                {currency}
                                {cart[d.name] * d.price}
                              </span>
                            </li>
                          ))}
                      </ul>
                      <div className="mt-2 flex items-center justify-between border-t border-border px-2 pt-2.5 text-[14px]">
                        <span className="text-muted-foreground">Total</span>
                        <span className="font-semibold tabular-nums">
                          {currency}
                          {cartTotal}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCart({})}
                        className="mt-2 w-full cursor-pointer rounded-xl px-2 py-1.5 text-[13px] text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                      >
                        Clear cart
                      </button>
                    </>
                  )}
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {detail && (
            <DrinkDetail
              key={detail.drink.name + (detail.from ? "-tray" : "")}
              drink={detail.drink}
              from={detail.from}
              ready={phase === "ready"}
              enough={credit >= detail.drink.price}
              inCart={cart[detail.drink.name] ?? 0}
              currency={currency}
              onAdd={() => addToCart(detail.drink)}
              onClose={() => setDetail(null)}
              onBuy={() => {
                setDetail(null);
                setTimeout(() => buy(detail.drink), 450);
              }}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

const LIGHT: Record<"off" | "green" | "red", CSSProperties> = {
  off: {
    background:
      "linear-gradient(180deg, #c6e7ff 0%, #a7d3ef 60%, #92c5e3 100%)",
    boxShadow:
      "inset 0 -2px 3px rgb(52 116 157 / 0.25), inset 0 0 0 1px rgb(255 255 255 / 0.6), 0 0 0 1.5px #7ab9e1, 0 2px 3px rgb(43 101 137 / 0.3)",
  },
  green: {
    background:
      "radial-gradient(120% 160% at 50% 25%, #effff3 0%, #7af5a3 35%, #22c25c 100%)",
    boxShadow:
      "inset 0 -2px 3px rgb(0 90 40 / 0.35), 0 0 0 1.5px #3bd477, 0 0 10px rgb(80 255 140 / 0.95), 0 0 26px rgb(60 240 120 / 0.55), 0 2px 3px rgb(0 80 40 / 0.3)",
  },
  red: {
    background:
      "radial-gradient(120% 160% at 50% 25%, #fff0f1 0%, #ff7c88 35%, #e0283b 100%)",
    boxShadow:
      "inset 0 -2px 3px rgb(120 0 20 / 0.35), 0 0 0 1.5px #ff5466, 0 0 10px rgb(255 80 100 / 0.95), 0 0 26px rgb(255 60 80 / 0.55), 0 2px 3px rgb(120 0 20 / 0.3)",
  },
};

const MORPH = { type: "spring", stiffness: 240, damping: 30 } as const;

/** Where a tray can was on screen when you picked it up. */
type FromRect = { x: number; y: number; w: number; h: number; rot: number };
type Detail = { drink: Drink; from?: FromRect };

/** A can grown out of the machine, with its details beside it. */
function DrinkDetail({
  drink,
  from,
  ready,
  enough,
  inCart,
  onAdd,
  onClose,
  onBuy,
  currency,
}: {
  drink: Drink;
  currency: string;
  /** Set when the can came from the tray: it flies up from there instead of morphing off the shelf. */
  from?: FromRect;
  ready: boolean;
  enough: boolean;
  inCart: number;
  onAdd: () => void;
  onClose: () => void;
  onBuy: () => void;
}) {
  const canRef = useRef(null as HTMLDivElement | null);
  useLayoutEffect(() => {
    const el = canRef.current;
    if (!from || !el) return;
    const r = el.getBoundingClientRect();
    animateEl(
      el,
      {
        x: [from.x + from.w / 2 - (r.x + r.width / 2), 0],
        y: [from.y + from.h / 2 - (r.y + r.height / 2), 0],
        scale: [from.w / r.height, 1],
        rotate: [from.rot, 0],
      },
      { type: "spring", stiffness: 190, damping: 24 },
    );
  }, [from]);

  const rise = (i: number) => ({
    initial: { opacity: 0, y: 14, filter: "blur(8px)" },
    animate: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: {
        delay: 0.18 + i * 0.06,
        duration: 0.6,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
    exit: {
      opacity: 0,
      y: 8,
      filter: "blur(6px)",
      transition: { duration: 0.2 },
    },
  });
  const stats = [
    ["Calories", `${drink.kcal} kcal`],
    ["Sugar", `${drink.sugar} g`],
    ["Caffeine", drink.caffeine ? `${drink.caffeine} mg` : "None"],
  ];

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={`${drink.name} details`}
      className="fixed inset-0 z-50 overflow-y-auto bg-sky-100/60 backdrop-blur-xl backdrop-saturate-125 dark:bg-slate-950/70"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.1 } }}
      transition={{ duration: 0.35 }}
      onClick={onClose}
    >
      <div className="flex min-h-full items-center justify-center px-4 py-16 sm:px-6">
        <div
          className="grid w-full max-w-[1000px] grid-cols-[0.8fr_1.2fr] items-center gap-4 sm:grid-cols-[1fr_1.1fr] sm:gap-10 md:gap-14"
          onClick={(e) => e.stopPropagation()}
        >
          {/* the can */}
          <div className="relative grid place-items-center py-4">
            <motion.div
              aria-hidden
              className="absolute aspect-square rounded-full"
              style={{
                width: "min(44vw, 480px)",
                background: `radial-gradient(closest-side, ${drink.light}cc, ${drink.color}40 55%, transparent)`,
                filter: "blur(24px)",
              }}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{
                scale: 1,
                opacity: 1,
                transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
              }}
              exit={{ scale: 0.5, opacity: 0, transition: { duration: 0.25 } }}
            />
            <motion.div
              ref={canRef}
              layoutId={from ? undefined : `can-${drink.name}`}
              transition={MORPH}
              exit={
                from
                  ? {
                      opacity: 0,
                      scale: 0.8,
                      filter: "blur(8px)",
                      transition: { duration: 0.25 },
                    }
                  : undefined
              }
              className="relative"
              style={
                { "--u": "calc(min(30vw, 62vh, 440px) / 104)" } as CSSProperties
              }
            >
              <Can drink={drink} />
            </motion.div>
            <motion.div
              aria-hidden
              className="rounded-[50%]"
              style={{
                width: "min(22vw, 240px)",
                height: 26,
                marginTop: -6,
                background:
                  "radial-gradient(closest-side, rgb(20 60 90 / 0.35), transparent)",
              }}
              {...rise(0)}
            />
          </div>

          {/* the details */}
          <div className="text-foreground">
            <motion.p
              {...rise(1)}
              className="text-[13px] font-medium text-muted-foreground"
            >
              {from ? "Yours · " : ""}Sparkling · 350 ml
            </motion.p>
            <motion.h2
              {...rise(2)}
              className="mt-2 text-[clamp(32px,7vw,76px)] leading-[0.95] font-semibold tracking-[-0.045em]"
            >
              {drink.name}
            </motion.h2>
            <motion.p
              {...rise(3)}
              className="mt-3 max-w-[36ch] text-[14px] leading-relaxed text-muted-foreground sm:mt-4 sm:text-[17px]"
            >
              {drink.blurb}
            </motion.p>
            <motion.ul
              {...rise(4)}
              className="mt-4 flex flex-wrap gap-1.5 sm:mt-6 sm:gap-2"
            >
              {drink.notes.map((n) => (
                <li
                  key={n}
                  className="rounded-full bg-card/70 px-2.5 py-1 text-[12px] font-medium text-card-foreground shadow-[0_1px_2px_rgb(20_60_90/0.08)] ring-1 ring-border sm:px-3.5 sm:py-1.5 sm:text-[13px]"
                >
                  {n}
                </li>
              ))}
            </motion.ul>
            <motion.dl
              {...rise(5)}
              className="mt-5 grid max-w-[460px] grid-cols-1 gap-2 min-[480px]:grid-cols-3 sm:mt-8 sm:gap-3"
            >
              {stats.map(([k, v]) => (
                <div
                  key={k}
                  className="rounded-2xl bg-card/65 px-3 py-2.5 text-card-foreground shadow-[0_1px_2px_rgb(20_60_90/0.08),0_8px_24px_-12px_rgb(20_60_90/0.25)] ring-1 ring-border sm:p-4"
                >
                  <dt className="text-[12px] text-muted-foreground">{k}</dt>
                  <dd className="mt-1 text-[16px] whitespace-nowrap font-semibold sm:text-[19px] tracking-[-0.02em] tabular-nums">
                    {v}
                  </dd>
                </div>
              ))}
            </motion.dl>
            <motion.div
              {...rise(6)}
              className="mt-6 flex flex-wrap items-center gap-3 sm:mt-9 sm:gap-5"
            >
              <span className="text-[28px] font-semibold tracking-[-0.03em] tabular-nums sm:text-[36px]">
                {currency}
                {drink.price}
              </span>
              {/* you already own a can from the tray: just the cart */}
              {!from && (
                <button
                  type="button"
                  disabled={!ready}
                  onClick={onBuy}
                  className={cn(
                    "h-11 rounded-full px-5 text-[14px] font-medium sm:h-12 sm:px-6 sm:text-[15px] transition-[transform,box-shadow,background-color] duration-300 active:scale-[0.97] disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    !ready
                      ? "bg-card/60 text-muted-foreground ring-1 ring-border"
                      : enough
                        ? "bg-[#22c25c] text-white shadow-[0_0_0_1px_#3bd477,0_8px_24px_-8px_rgb(34_194_92/0.8)]"
                        : "bg-[#e0283b] text-white shadow-[0_0_0_1px_#ff5466,0_8px_24px_-8px_rgb(224_40_59/0.8)]",
                  )}
                >
                  {!ready
                    ? "Insert a coin first"
                    : enough
                      ? `Buy for ${currency}${drink.price}`
                      : "Not enough"}
                </button>
              )}
              <button
                type="button"
                onClick={onAdd}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-card/75 px-5 text-[14px] font-medium text-card-foreground shadow-[0_1px_2px_rgb(20_60_90/0.08),0_8px_24px_-12px_rgb(20_60_90/0.3)] ring-1 ring-border transition-transform duration-300 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:h-12 sm:px-6 sm:text-[15px]"
              >
                <ShoppingBag className="size-4" />
                {inCart ? (
                  <motion.span
                    key={inCart}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="tabular-nums"
                  >
                    In cart · {inCart}
                  </motion.span>
                ) : (
                  "Add to cart"
                )}
              </button>
            </motion.div>
          </div>
        </div>
      </div>

      <motion.button
        type="button"
        aria-label="Close"
        onClick={onClose}
        {...rise(2)}
        className="fixed top-4 right-4 grid size-11 cursor-pointer place-items-center rounded-full bg-card/75 text-card-foreground shadow-[0_1px_2px_rgb(20_60_90/0.1)] ring-1 ring-border transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <X className="size-5" />
      </motion.button>
    </motion.div>
  );
}

/* ---------------------------------------------------------------------------
 * Pieces
 * ------------------------------------------------------------------------- */

function PriceTag({ price, currency }: { price: number; currency: string }) {
  return (
    <span
      className="relative overflow-hidden rounded-[0.35em] bg-[#fffdfd] font-semibold tabular-nums tracking-[-0.01em] text-[#1b3748]"
      style={{
        fontSize: u(14),
        padding: `${u(2)} ${u(10)}`,
        boxShadow: `0 0 0 ${u(1.5)} rgb(255 255 255 / 0.8), 0 ${u(1)} ${u(3)} rgb(34 86 118 / 0.35), inset 0 ${u(-1)} 0 rgb(0 0 0 / 0.06)`,
      }}
    >
      {currency}
      {price}
      {/* clear plastic holder */}
      <span className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/70 to-white/0" />
    </span>
  );
}

const METAL =
  "linear-gradient(90deg, #6c6f77 0%, #c4c7ce 16%, #ffffff 30%, #d3d6dc 46%, #9a9ea7 76%, #5d6067 100%)";

/** An aluminium can, 56 x 104 units: lid, tapered neck, printed body, base. */
function Can({ drink }: { drink: Drink }) {
  return (
    <div className="relative" style={{ width: u(56), height: u(104) }}>
      {/* neck */}
      <div
        className="absolute inset-x-0"
        style={{
          top: u(3),
          height: u(12),
          background: METAL,
          clipPath: "polygon(10% 0, 90% 0, 100% 100%, 0 100%)",
        }}
      />
      {/* lid */}
      <div
        className="absolute left-1/2 -translate-x-1/2 rounded-[50%]"
        style={{
          top: 0,
          width: u(45),
          height: u(8),
          background: "linear-gradient(180deg, #f3f4f6, #b5b9c1)",
          boxShadow: `inset 0 0 0 ${u(1.5)} #9ea2ab, inset 0 0 0 ${u(3)} rgb(255 255 255 / 0.6)`,
        }}
      />
      {/* body */}
      <div
        className="absolute inset-x-0 overflow-hidden"
        style={{
          top: u(14),
          bottom: u(7),
          background: `linear-gradient(90deg, ${drink.shade} 0%, ${drink.color} 18%, ${drink.light} 32%, ${drink.color} 48%, ${drink.color} 70%, ${drink.shade} 100%)`,
        }}
      >
        {/* print */}
        <div
          className="absolute inset-x-0 bg-white/90"
          style={{ top: u(30), height: u(2) }}
        />
        <div
          className="absolute inset-x-0 bg-white/90"
          style={{ top: u(58), height: u(2) }}
        />
        <div
          className="absolute inset-x-0 text-center font-extrabold italic tracking-[-0.04em] text-white"
          style={{
            top: u(33),
            fontSize: u(16),
            lineHeight: 1,
            textShadow: `0 ${u(1)} 0 rgb(0 0 0 / 0.2)`,
          }}
        >
          {drink.name}
        </div>
        <div
          className="absolute inset-x-0 text-center font-semibold tracking-[0.18em] text-white/85"
          style={{ top: u(50), fontSize: u(6) }}
        >
          sparkling
        </div>
        {[
          [10, 10, 4],
          [36, 6, 3],
          [22, 18, 2.5],
          [42, 68, 3.5],
          [14, 72, 2.5],
        ].map(([x, y, r], i) => (
          <span
            key={i}
            className="absolute rounded-full border border-white/70"
            style={{ left: u(x), top: u(y), width: u(r * 2), height: u(r * 2) }}
          />
        ))}
        {/* sharp specular + rim shading */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, transparent 24%, rgb(255 255 255 / 0.6) 29%, transparent 35%, transparent 80%, rgb(255 255 255 / 0.18) 86%, transparent 92%)",
          }}
        />
        <div
          className="absolute inset-x-0 top-0"
          style={{
            height: u(3),
            background:
              "linear-gradient(180deg, rgb(0 0 0 / 0.25), transparent)",
          }}
        />
      </div>
      {/* base */}
      <div
        className="absolute inset-x-0 bottom-0"
        style={{
          height: u(8),
          background: METAL,
          clipPath: "polygon(0 0, 100% 0, 93% 100%, 7% 100%)",
          borderRadius: `0 0 ${u(10)} ${u(10)} / 0 0 ${u(4)} ${u(4)}`,
        }}
      />
    </div>
  );
}

const COIN_STYLE: Record<
  number,
  { face: string; rim: string; ink: string; edge: string; hi: string }
> = {
  100: {
    face: "radial-gradient(circle at 35% 28%, #ffffff 0%, #e6e8ec 30%, #c3c7cf 70%, #a3a8b2 100%)",
    rim: "#9ca1ab",
    ink: "#8b9099",
    hi: "#ffffff",
    edge: "repeating-linear-gradient(180deg, #d7dae0 0 1.5px, #8a8f99 1.5px 3px)",
  },
  10: {
    face: "radial-gradient(circle at 35% 28%, #ffe3c4 0%, #e3a46e 38%, #b87136 75%, #94572a 100%)",
    rim: "#8f5428",
    ink: "#7a4519",
    hi: "#ffd9b5",
    edge: "linear-gradient(90deg, #8c5124, #d29560 50%, #8c5124)",
  },
};

/** A coin with real thickness: a front face, a back face and an edge, so turning it 90° shows the edge. */
function Coin({
  value,
  angle = 0,
  smooth = true,
  lifted = false,
}: {
  value: number;
  angle?: number;
  smooth?: boolean;
  lifted?: boolean;
}) {
  const s = COIN_STYLE[value];
  const id = useId();
  const t = value === 100 ? 9 : 7; // thickness, units
  const face = (back: boolean): CSSProperties => ({
    background: value === 10 ? undefined : s.face,
    transform: `${back ? "rotateY(180deg) " : ""}translateZ(${u(t / 2)})`,
    boxShadow:
      value === 10
        ? undefined
        : `inset 0 0 0 ${u(2.5)} ${s.rim}, inset 0 0 0 ${u(4)} rgb(255 255 255 / 0.45), inset 0 ${u(-5)} ${u(9)} rgb(0 0 0 / 0.2), inset 0 ${u(4)} ${u(6)} rgb(255 255 255 / 0.5)`,
    backfaceVisibility: "hidden",
  });
  return (
    // The shadow lives out here: a filter on the 3D element itself would flatten it.
    <div
      className="size-full transition-[filter] duration-300"
      style={{
        perspective: u(500),
        filter: lifted
          ? `drop-shadow(0 ${u(16)} ${u(12)} rgb(34 86 118 / 0.35))`
          : `drop-shadow(0 ${u(4)} ${u(4)} rgb(34 86 118 / 0.3))`,
      }}
    >
      <div
        className="relative size-full"
        style={{
          transformStyle: "preserve-3d",
          transform: `rotateY(${angle}deg)`,
          transition: smooth
            ? "transform .5s cubic-bezier(.34,1.3,.64,1)"
            : "transform .08s linear",
        }}
      >
        {[false, true].map((back) => (
          <div
            key={String(back)}
            className="absolute inset-0 rounded-full"
            style={face(back)}
          >
            {value === 10 ? (
              <TenYen id={`${id}${back ? "b" : "f"}`} />
            ) : (
              <svg
                viewBox="0 0 100 100"
                className="absolute inset-0 size-full"
                aria-hidden
              >
                {/* milled dot ring */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke={s.ink}
                  strokeOpacity=".55"
                  strokeWidth="1.6"
                  strokeDasharray="0.1 4.1"
                  strokeLinecap="round"
                />
                {value === 100 && <Sakura ink={s.ink} hi={s.hi} />}
                <text
                  x="50"
                  y={value === 100 ? 66 : 58}
                  textAnchor="middle"
                  fontFamily="var(--font-sans), system-ui"
                  fontWeight="700"
                  fontSize={value === 100 ? 22 : 26}
                  letterSpacing="-1"
                  fill={s.ink}
                  stroke={s.hi}
                  strokeOpacity=".7"
                  strokeWidth=".6"
                  paintOrder="stroke"
                >
                  {value}
                </text>
              </svg>
            )}
          </div>
        ))}
        {/* edge */}
        <div
          className="absolute top-0 left-1/2 h-full rounded-full"
          style={{
            width: u(t),
            marginLeft: u(-t / 2),
            background: s.edge,
            transform: "rotateY(90deg)",
            boxShadow: `inset ${u(2)} 0 ${u(2)} rgb(255 255 255 / 0.5), inset ${u(-2)} 0 ${u(2)} rgb(0 0 0 / 0.3)`,
          }}
        />
      </div>
    </div>
  );
}

/** The ¥10 coin's value side: bronze with a raised rim, a satin field, tarnish, evergreen branches and the 10 in relief. */
function TenYen({ id }: { id: string }) {
  const R = 33.5;
  const branch = (side: number) => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i <= 7; i++) {
      const deg = 90 + side * (12 + (i / 7) * 86); // from the bottom up to the side
      const a = (deg * Math.PI) / 180;
      pts.push([50 + R * Math.cos(a), 50 + R * Math.sin(a), deg]);
    }
    return pts;
  };
  const metal = { dark: "#6b3a17", mid: "#a2612c", light: "#ffd9b0" };
  return (
    <svg
      viewBox="0 0 100 100"
      className="absolute inset-0 size-full"
      aria-hidden
    >
      <defs>
        <radialGradient id={`${id}f`} cx="36%" cy="30%" r="78%">
          <stop offset="0" stopColor="#f6c08e" />
          <stop offset=".35" stopColor="#d48d52" />
          <stop offset=".75" stopColor="#ad6a33" />
          <stop offset="1" stopColor="#8a4f22" />
        </radialGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffdcb6" />
          <stop offset=".45" stopColor="#c27b41" />
          <stop offset="1" stopColor="#6e3b17" />
        </linearGradient>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9a46a" />
          <stop offset="1" stopColor="#8d5124" />
        </linearGradient>
        <filter id={`${id}g`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="2.4"
            numOctaves="2"
            seed="7"
          />
          <feColorMatrix values="0 0 0 0 .3  0 0 0 0 .16  0 0 0 0 .06  0 0 0 .4 0" />
          <feComposite operator="in" in2="SourceGraphic" />
        </filter>
        <filter id={`${id}b`}>
          <feGaussianBlur stdDeviation="3.5" />
        </filter>
        <clipPath id={`${id}c`}>
          <circle cx="50" cy="50" r="43" />
        </clipPath>
      </defs>

      {/* raised rim, then the field sunk inside it */}
      <circle cx="50" cy="50" r="49.5" fill={`url(#${id}r)`} />
      <circle cx="50" cy="50" r="43.5" fill={`url(#${id}f)`} />
      <g clipPath={`url(#${id}c)`}>
        <circle cx="50" cy="50" r="43" fill="#000" filter={`url(#${id}g)`} />
        {/* tarnish */}
        <ellipse
          cx="72"
          cy="70"
          rx="16"
          ry="10"
          fill="#4a2810"
          opacity=".22"
          filter={`url(#${id}b)`}
        />
        <ellipse
          cx="24"
          cy="62"
          rx="9"
          ry="13"
          fill="#4a2810"
          opacity=".16"
          filter={`url(#${id}b)`}
        />
        <ellipse
          cx="60"
          cy="18"
          rx="8"
          ry="5"
          fill="#3d200c"
          opacity=".14"
          filter={`url(#${id}b)`}
        />
        {/* sheen */}
        <ellipse
          cx="34"
          cy="28"
          rx="20"
          ry="9"
          transform="rotate(-35 34 28)"
          fill="#fff"
          opacity=".28"
          filter={`url(#${id}b)`}
        />
      </g>
      <circle
        cx="50"
        cy="50"
        r="43.5"
        fill="none"
        stroke="#5a3012"
        strokeOpacity=".45"
        strokeWidth="1.2"
      />
      <circle
        cx="50"
        cy="50"
        r="48.8"
        fill="none"
        stroke="#fff3e4"
        strokeOpacity=".5"
        strokeWidth=".8"
      />

      {/* evergreen branches */}
      {[-1, 1].map((side) => {
        const pts = branch(side);
        return (
          <g key={side}>
            <polyline
              points={pts.map(([x, y]) => `${x},${y + 0.6}`).join(" ")}
              fill="none"
              stroke={metal.light}
              strokeOpacity=".5"
              strokeWidth="1"
            />
            <polyline
              points={pts.map(([x, y]) => `${x},${y}`).join(" ")}
              fill="none"
              stroke={metal.dark}
              strokeOpacity=".8"
              strokeWidth=".9"
            />
            {pts.slice(1).map(([x, y, deg], i) => {
              const out = i % 2 ? 1 : -1;
              const rad = (deg * Math.PI) / 180;
              const cx = x + out * 3 * Math.cos(rad);
              const cy = y + out * 3 * Math.sin(rad);
              const size = 1 - i * 0.07;
              return (
                <ellipse
                  key={i}
                  cx={cx}
                  cy={cy}
                  rx={4.4 * size}
                  ry={1.8 * size}
                  transform={`rotate(${deg + 90 * side + out * 28 * side} ${cx} ${cy})`}
                  fill={`url(#${id}t)`}
                  stroke={metal.dark}
                  strokeOpacity=".75"
                  strokeWidth=".55"
                />
              );
            })}
          </g>
        );
      })}
      <circle
        cx="50"
        cy="84.5"
        r="1.6"
        fill={metal.mid}
        stroke={metal.dark}
        strokeWidth=".5"
      />

      {/* 日本国 and the 10, struck in relief: highlight above, shadow below */}
      {[
        { dy: -0.6, fill: metal.light, opacity: 0.75 },
        { dy: 0.8, fill: "#4a2508", opacity: 0.55 },
        { dy: 0, fill: `url(#${id}t)`, opacity: 1 },
      ].map(({ dy, fill, opacity }, i) => (
        <g
          key={i}
          fill={fill}
          opacity={opacity}
          fontFamily="var(--font-sans), system-ui"
          textAnchor="middle"
        >
          <text
            x="50"
            y={29 + dy}
            fontSize="8.5"
            fontWeight="700"
            letterSpacing="1.6"
          >
            日本国
          </text>
          <text
            x="50"
            y={62 + dy}
            fontSize="31"
            fontWeight="800"
            letterSpacing="-1.5"
          >
            10
          </text>
        </g>
      ))}
    </svg>
  );
}

/** The cherry blossom on the ¥100 coin, in low relief. */
function Sakura({ ink, hi }: { ink: string; hi: string }) {
  const petals = [0, 72, 144, 216, 288];
  const flower = (dx: number, dy: number, sc: number) => (
    <g transform={`translate(${dx} ${dy}) scale(${sc})`}>
      {petals.map((r) => (
        <path
          key={r}
          transform={`rotate(${r})`}
          d="M0 0 C -5 -4 -5 -11 -2 -13 L 0 -11 L 2 -13 C 5 -11 5 -4 0 0 Z"
          fill={hi}
          fillOpacity=".55"
          stroke={ink}
          strokeOpacity=".7"
          strokeWidth=".9"
        />
      ))}
      <circle r="1.6" fill={ink} fillOpacity=".7" />
    </g>
  );
  return (
    <>
      {flower(50, 34, 1)}
      {flower(31, 40, 0.62)}
      {flower(69, 40, 0.62)}
    </>
  );
}

function TrayThing({
  item,
  taken,
  currency,
  onTake,
  register,
}: {
  item: TrayItem;
  taken: boolean;
  currency: string;
  onTake: () => void;
  register: (el: HTMLElement | null) => void;
}) {
  const b = item.spawn;
  const [w, h] = b.shape === "box" ? [b.w, b.h] : [b.r * 2, b.r * 2];
  return (
    // Positioned by the physics loop; the inner layer handles hover and the lift-out.
    <div
      ref={register}
      className="absolute top-0 left-0"
      style={{ width: u(w), height: u(h), transform: place(b) }}
    >
      <button
        type="button"
        onClick={onTake}
        aria-label={
          item.kind === "can"
            ? `Take the ${item.drink.name}`
            : item.value === 100
              ? `Take your ${currency}100 coin`
              : `Take your ${currency}${item.value} change`
        }
        className={cn(
          "relative size-full cursor-pointer rounded-[12px] transition-[translate,scale,opacity,filter] duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
          taken &&
            "pointer-events-none -translate-y-[40%] scale-125 opacity-0 blur-[6px]",
        )}
      >
        {item.kind === "can" ? (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-90">
            <Can drink={item.drink} />
          </div>
        ) : (
          <Coin value={item.value} />
        )}
      </button>
    </div>
  );
}

/** Body centre + angle -> CSS transform for an element sized to the body. */
function place(b: Body) {
  const [hw, hh] = b.shape === "box" ? [b.w / 2, b.h / 2] : [b.r, b.r];
  return `translate(${u(b.x - hw)}, ${u(b.y - hh)}) rotate(${b.a}rad)`;
}

/* ---------------------------------------------------------------------------
 * Tray physics
 * ------------------------------------------------------------------------- */

/**
 * Tiny 2D physics for the pickup tray: gravity, bounces that lose energy, a can that tips onto
 * its side, coins that roll (spin follows travel), and collisions between everything.
 * Units are the machine's design units; the tray's inner box is 266 x 98.
 */

const TRAY = { floor: 90, left: 12, right: 254 };
const G = 2400;

type Base = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
};
type Body =
  | (Base & { shape: "box"; w: number; h: number })
  | (Base & { shape: "disc"; r: number });

const MASS = { box: 6, disc: 1 };

/** Half extents of the body's axis-aligned bounds at its current angle. */
function extents(b: Body): [number, number] {
  if (b.shape === "disc") return [b.r, b.r];
  const c = Math.abs(Math.cos(b.a)),
    s = Math.abs(Math.sin(b.a));
  return [(b.w / 2) * c + (b.h / 2) * s, (b.w / 2) * s + (b.h / 2) * c];
}

/** Advance the world by dt seconds. `hit` fires on impacts with the impact speed. */
function step(
  bodies: Body[],
  dt: number,
  hit: (b: Body, speed: number) => void,
) {
  for (const b of bodies) {
    b.vy += G * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.a += b.va * dt;
  }

  for (let i = 0; i < bodies.length; i++)
    for (let j = i + 1; j < bodies.length; j++)
      collide(bodies[i], bodies[j], hit);

  for (const b of bodies) {
    const [ex, ey] = extents(b);
    let grounded = false;

    if (b.y + ey > TRAY.floor) {
      b.y = TRAY.floor - ey;
      grounded = true;
      if (b.vy > 0) {
        if (b.vy > 120) hit(b, b.vy);
        b.vy *= b.shape === "disc" ? -0.42 : -0.22;
        if (Math.abs(b.vy) < 60) b.vy = 0;
      }
    }
    if (b.x - ex < TRAY.left || b.x + ex > TRAY.right) {
      const left = b.x - ex < TRAY.left;
      b.x = left ? TRAY.left + ex : TRAY.right - ex;
      if (left ? b.vx < 0 : b.vx > 0) {
        if (Math.abs(b.vx) > 80) hit(b, Math.abs(b.vx) * 0.6);
        b.vx *= -0.5;
      }
    }

    if (!grounded) continue;
    const drag = (k: number) => Math.max(0, 1 - k * dt);
    if (b.shape === "disc") {
      b.va = b.vx / b.r; // rolling without slipping
      b.vx *= drag(0.9);
      if (Math.abs(b.vx) < 4) b.vx = 0;
    } else {
      // Gravity tips a box toward its long side (angle 0 or π); upright is the unstable balance.
      b.va += -Math.sin(2 * b.a) * 45 * dt;
      b.va *= drag(7);
      b.vx *= drag(6);
    }
  }
}

function collide(p: Body, q: Body, hit: (b: Body, speed: number) => void) {
  if (p.shape === "box" && q.shape === "disc") return collide(q, p, hit);

  let nx = 0,
    ny = 0,
    pen = 0;

  if (p.shape === "disc" && q.shape === "disc") {
    const dx = p.x - q.x,
      dy = p.y - q.y,
      d = Math.hypot(dx, dy);
    if (d >= p.r + q.r || d === 0) return;
    [nx, ny, pen] = [dx / d, dy / d, p.r + q.r - d];
  } else if (p.shape === "disc" && q.shape === "box") {
    // Closest point on the rotated box, in the box's frame.
    const c = Math.cos(q.a),
      s = Math.sin(q.a);
    const dx = p.x - q.x,
      dy = p.y - q.y;
    const lx = c * dx + s * dy,
      ly = -s * dx + c * dy;
    const ox = lx - Math.max(-q.w / 2, Math.min(q.w / 2, lx));
    const oy = ly - Math.max(-q.h / 2, Math.min(q.h / 2, ly));
    const d = Math.hypot(ox, oy);
    if (d >= p.r) return;
    const [lnx, lny] = d > 0 ? [ox / d, oy / d] : [0, -1];
    [nx, ny, pen] = [c * lnx - s * lny, s * lnx + c * lny, p.r - d];
  } else {
    // box vs box: axis-aligned bounds, pushed apart along the shallower axis
    const [aex, aey] = extents(p),
      [bex, bey] = extents(q);
    const dx = p.x - q.x,
      dy = p.y - q.y;
    const px = aex + bex - Math.abs(dx),
      py = aey + bey - Math.abs(dy);
    if (px <= 0 || py <= 0) return;
    if (px < py) [nx, ny, pen] = [Math.sign(dx) || 1, 0, px];
    else [nx, ny, pen] = [0, Math.sign(dy) || -1, py];
  }

  // n points from q to p. Split the push and the bounce by inverse mass.
  const ip = 1 / MASS[p.shape],
    iq = 1 / MASS[q.shape],
    sum = ip + iq;
  p.x += nx * pen * (ip / sum);
  p.y += ny * pen * (ip / sum);
  q.x -= nx * pen * (iq / sum);
  q.y -= ny * pen * (iq / sum);

  const vn = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny;
  if (vn >= 0) return;
  const e = p.shape === "disc" ? 0.45 : 0.15;
  const j = (-(1 + e) * vn) / sum;
  p.vx += j * ip * nx;
  p.vy += j * ip * ny;
  q.vx -= j * iq * nx;
  q.vy -= j * iq * ny;
  if (-vn > 100) hit(p, -vn);
}

/* ---------------------------------------------------------------------------
 * Sound: tiny WebAudio synth, created on the first touch
 * ------------------------------------------------------------------------- */

let audio: AudioContext | null = null;
const ac = () => (audio ??= new AudioContext());

function tone(
  freq: number,
  dur: number,
  o: { type?: OscillatorType; gain?: number; at?: number; to?: number } = {},
) {
  const c = ac();
  const t = c.currentTime + (o.at ?? 0);
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = o.type ?? "sine";
  osc.frequency.setValueAtTime(freq, t);
  if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.gain ?? 0.15, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(
  dur: number,
  o: {
    at?: number;
    gain?: number;
    freq?: number;
    type?: BiquadFilterType;
  } = {},
) {
  const c = ac();
  const t = c.currentTime + (o.at ?? 0);
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = o.type ?? "lowpass";
  f.frequency.value = o.freq ?? 800;
  const g = c.createGain();
  g.gain.setValueAtTime(o.gain ?? 0.3, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}

/** A struck piece of metal: a few inharmonic partials, higher ones dying faster, plus a click. */
function metal(
  base: number,
  o: { at?: number; gain?: number; decay?: number } = {},
) {
  const gain = o.gain ?? 0.08;
  const decay = o.decay ?? 0.3;
  [1, 1.47, 2.09, 2.76].forEach((r, i) =>
    tone(base * r * (1 + (Math.random() - 0.5) * 0.01), decay / (1 + i * 0.6), {
      gain: gain / (1 + i * 0.9),
      at: o.at,
    }),
  );
  noise(0.012, { at: o.at, freq: 6000, type: "highpass", gain: gain * 2 });
}

const sfx = {
  unlock: () => void ac().resume(),
  clink: (vol = 1) =>
    metal(2900 + Math.random() * 500, { gain: 0.09 * vol, decay: 0.35 }),
  /** A coin ticking down a metal chute, the ticks spreading out as it slows. */
  chute: (at = 0) => {
    let t = at;
    for (let i = 0; i < 9; i++) {
      t += 0.026 + i * 0.006 + Math.random() * 0.01;
      noise(0.008, {
        at: t,
        freq: 4200 + Math.random() * 800,
        type: "bandpass",
        gain: 0.4 * (1 - i / 12),
      });
    }
    noise(0.35, { at, freq: 500, gain: 0.04 }); // low rumble of the chute
  },
  /** The coin mechanism: ka-chunk, then the chute. */
  kachak: () => {
    noise(0.02, { freq: 1800, type: "bandpass", gain: 0.9 });
    tone(190, 0.07, { gain: 0.12, to: 110 });
    noise(0.035, { at: 0.09, freq: 900, type: "bandpass", gain: 1.2 });
    tone(140, 0.1, { gain: 0.16, at: 0.09, to: 70 });
    sfx.chute(0.15);
  },
  insert: () => {
    metal(3300, { gain: 0.07, decay: 0.25 }); // the slot's lip
    setTimeout(sfx.kachak, 110);
    metal(1700, { at: 0.66, gain: 0.06, decay: 0.3 }); // lands in the cash box
    noise(0.05, { at: 0.66, freq: 700, gain: 0.15 });
  },
  nope: () => {
    tone(660, 0.09, { type: "square", gain: 0.03 });
    tone(520, 0.13, { type: "square", gain: 0.03, at: 0.11 });
  },
  pop: () => tone(600, 0.09, { gain: 0.07, to: 1150 }),
  lever: () => {
    noise(0.025, { freq: 3200, type: "bandpass", gain: 0.6 });
    tone(420, 0.05, { type: "square", gain: 0.03, to: 200 });
    noise(0.03, { at: 0.16, freq: 2400, type: "bandpass", gain: 0.5 });
  },
  flap: () => {
    noise(0.06, { freq: 900, type: "bandpass", gain: 0.5 });
    tone(140, 0.1, { gain: 0.08, to: 90 });
  },
  load: () => {
    tone(70, 0.75, { type: "triangle", gain: 0.12, to: 160 });
    noise(0.7, { freq: 300, gain: 0.06 });
    tone(880, 0.35, { gain: 0.08, at: 0.85 });
    tone(1320, 0.5, { gain: 0.07, at: 0.97 });
  },
  press: () => tone(1500, 0.05, { type: "square", gain: 0.035 }),
  thud: (vol = 1) => {
    noise(0.2, { freq: 420, gain: 0.55 * vol });
    tone(120, 0.28, { gain: 0.35 * vol, to: 48 });
  },
  error: () => {
    tone(920, 0.12, { type: "square", gain: 0.05 });
    tone(920, 0.12, { type: "square", gain: 0.05, at: 0.18 });
    tone(310, 0.4, { type: "square", gain: 0.05, at: 0.4 });
  },
  take: () => {
    noise(0.4, { freq: 3500, type: "highpass", gain: 0.12 }); // pssht
    tone(480, 0.14, { gain: 0.06, to: 980 });
  },
};

/** Break an amount into the coins the machine holds. */
function toCoins(amount: number) {
  const coins: number[] = [];
  for (const c of [100, 10]) {
    while (amount >= c) {
      coins.push(c);
      amount -= c;
    }
  }
  return coins;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);
