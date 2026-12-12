"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Bell,
  Heart,
  House,
  Search,
  User,
  type LucideIcon,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export interface LiquidTab {
  value: string;
  label: string;
  icon: LucideIcon;
  title: string;
  text: string;
}

export interface LiquidTabsProps {
  items?: LiquidTab[];
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

const defaultItems: LiquidTab[] = [
  {
    value: "home",
    label: "Home",
    icon: House,
    title: "Good morning",
    text: "Three new updates since yesterday.",
  },
  {
    value: "search",
    label: "Search",
    icon: Search,
    title: "Search",
    text: "Find people, files and messages.",
  },
  {
    value: "saved",
    label: "Saved",
    icon: Heart,
    title: "Saved",
    text: "Everything you hearted, in one place.",
  },
  {
    value: "alerts",
    label: "Alerts",
    icon: Bell,
    title: "Alerts",
    text: "You are all caught up.",
  },
  {
    value: "profile",
    label: "Profile",
    icon: User,
    title: "Your profile",
    text: "Edit your name, photo and settings.",
  },
];

const REST = { w: 34, h: 10 };
type Particle = { key: number; x: number; dx: number; size?: number };

function wave(
  x: number,
  w: number,
  h: number,
  W: number,
  H: number,
  closed: boolean,
) {
  const l = x - w / 2;
  const r = x + w / 2;
  const top = `M${closed ? `0 ${H} L` : ""}${l} ${H} C${l + w * 0.3} ${H} ${l + w * 0.22} ${H - h} ${x} ${H - h} C${r - w * 0.22} ${H - h} ${r - w * 0.3} ${H} ${r} ${H}`;
  return closed ? `${top} L${W} ${H} Z` : top;
}

export default function LiquidTabs({
  items = defaultItems,
  defaultValue = items[0]?.value,
  onValueChange,
}: LiquidTabsProps) {
  const [value, setValue] = useState(defaultValue);
  const [landed, setLanded] = useState<string | undefined>(defaultValue);
  const [direction, setDirection] = useState(1);
  const [bubbles, setBubbles] = useState<Particle[]>([]);
  const [splash, setSplash] = useState<Particle[]>([]);
  const [drop, setDrop] = useState<Particle | null>(null);
  const reduce = useReducedMotion() ?? false;

  const barRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const poolRef = useRef<SVGPathElement>(null);
  const crestRef = useRef<SVGPathElement>(null);
  const triggers = useRef(new Map<string, HTMLElement>());
  const sim = useRef({
    x: 0,
    v: 0,
    target: "",
    moving: false,
    splashed: false,
  });
  const keyRef = useRef(0);

  const centerOf = (v: string) => {
    const el = triggers.current.get(v);
    return el ? el.offsetLeft + el.offsetWidth / 2 : 0;
  };

  useEffect(() => {
    const s = sim.current;
    s.x = centerOf(value);
    s.target = value;
    let raf = 0;
    let last = performance.now();

    const draw = (w: number, h: number) => {
      const bar = barRef.current;
      if (!bar) return;
      const W = bar.clientWidth;
      const H = bar.clientHeight;
      svgRef.current?.setAttribute("viewBox", `0 0 ${W} ${H}`);
      poolRef.current?.setAttribute("d", wave(s.x, w, h, W, H, true));
      crestRef.current?.setAttribute("d", wave(s.x, w, h, W, H, false));
    };

    const frame = (now: number) => {
      const dt = Math.min(32, now - last) / 1000;
      last = now;
      const tx = centerOf(s.target);
      if (s.moving && !reduce) {
        s.v += ((tx - s.x) * 80 - s.v * 9) * dt;
        s.x += s.v * dt;
        const speed = Math.min(1, Math.abs(s.v) / 600);
        draw(REST.w + speed * 30, REST.h - speed * 4);
        if (!s.splashed && Math.abs(tx - s.x) < 6) {
          s.splashed = true;
          setSplash(
            [-16, -9, 9, 16].map((dx) => ({
              key: keyRef.current++,
              x: tx,
              dx: dx + (Math.random() - 0.5) * 4,
            })),
          );
        }
        if (Math.abs(tx - s.x) < 0.4 && Math.abs(s.v) < 4) {
          s.x = tx;
          s.moving = false;
          setDrop({ key: keyRef.current++, x: tx, dx: 0 });
          setLanded(s.target);
        }
      } else {
        s.x = tx;
        const bob = reduce ? 0 : Math.sin(now / 650) * 1.5;
        draw(REST.w - bob * 1.5, REST.h + bob);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce]);

  useEffect(() => {
    if (reduce) return;
    let timer: ReturnType<typeof setTimeout>;
    const spawn = () => {
      if (!sim.current.moving) {
        setBubbles((list) => [
          ...list,
          {
            key: keyRef.current++,
            x: sim.current.x + (Math.random() - 0.5) * 24,
            dx: (Math.random() - 0.5) * 10,
            size: 3 + Math.random() * 3,
          },
        ]);
      }
      timer = setTimeout(spawn, 700 + Math.random() * 900);
    };
    timer = setTimeout(spawn, 600);
    return () => clearTimeout(timer);
  }, [reduce]);

  const select = (next: string) => {
    if (next === value) return;
    const order = items.map((item) => item.value);
    setDirection(order.indexOf(next) > order.indexOf(value) ? 1 : -1);
    setValue(next);
    setLanded(reduce ? next : undefined);
    Object.assign(sim.current, {
      target: next,
      moving: !reduce,
      splashed: false,
    });
    onValueChange?.(next);
  };

  const current = items.find((item) => item.value === value);

  return (
    <Tabs
      value={value}
      onValueChange={(next) => select(String(next))}
      className="w-full max-w-sm gap-0 overflow-hidden rounded-3xl border border-border bg-card"
    >
      <div className="relative h-48 overflow-hidden p-5">
        <AnimatePresence initial={false} mode="popLayout" custom={direction}>
          {current && (
            <TabsContent
              key={current.value}
              value={current.value}
              render={
                <motion.div
                  custom={direction}
                  initial={
                    reduce
                      ? { opacity: 0 }
                      : { opacity: 0, x: direction * 24, filter: "blur(4px)" }
                  }
                  animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                  exit={
                    reduce
                      ? { opacity: 0 }
                      : { opacity: 0, x: direction * -24, filter: "blur(4px)" }
                  }
                  transition={{ type: "spring", stiffness: 300, damping: 26 }}
                />
              }
              className="flex flex-col gap-2.5"
            >
              <h3 className="text-lg font-semibold">{current.title}</h3>
              <p className="text-sm text-muted-foreground">{current.text}</p>
              <div className="mt-1 flex flex-col gap-2">
                {["w-11/12", "w-2/3", "w-4/5"].map((width) => (
                  <span
                    key={width}
                    className={cn("h-2.5 rounded-md bg-muted", width)}
                  />
                ))}
              </div>
            </TabsContent>
          )}
        </AnimatePresence>
      </div>

      <div ref={barRef} className="relative h-22 border-t border-border">
        <svg
          ref={svgRef}
          aria-hidden="true"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 size-full overflow-visible"
        >
          <path ref={poolRef} className="fill-sky-400/15" />
          <path
            ref={crestRef}
            className="fill-none stroke-sky-400"
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        </svg>

        {bubbles.map((b) => (
          <motion.span
            key={b.key}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 rounded-full border border-sky-400/70 bg-sky-400/15"
            style={{
              left: b.x,
              width: b.size,
              height: b.size,
              marginLeft: -(b.size ?? 0) / 2,
            }}
            initial={{ opacity: 0, x: 0, y: 0 }}
            animate={{ opacity: [0, 1, 0], x: b.dx, y: -12 }}
            transition={{ duration: 1.6, ease: "easeIn" }}
            onAnimationComplete={() =>
              setBubbles((list) => list.filter((x) => x.key !== b.key))
            }
          />
        ))}
        {splash.map((d) => (
          <motion.span
            key={d.key}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-4 -ml-0.5 size-1 rounded-full bg-sky-400"
            style={{ left: d.x }}
            initial={{ x: 0, y: 0, opacity: 1 }}
            animate={{
              x: [0, d.dx * 0.7, d.dx],
              y: [0, -14, 6],
              opacity: [1, 1, 0],
              scale: [1, 1, 0.5],
            }}
            transition={{ duration: 0.6, ease: [0.2, 0.7, 0.4, 1] }}
            onAnimationComplete={() =>
              setSplash((list) => list.filter((x) => x.key !== d.key))
            }
          />
        ))}
        {drop && !reduce && (
          <motion.span
            key={drop.key}
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1.5 -ml-1 h-2.5 w-2 rounded-full bg-sky-400"
            style={{ left: drop.x }}
            initial={{ opacity: 0, y: 0, scale: 0.4 }}
            animate={{
              opacity: [0, 1, 1, 0],
              y: [0, -8, -48, -52],
              scaleY: [0.4, 1.3, 0.8, 0.3],
            }}
            transition={{
              duration: 0.55,
              times: [0, 0.2, 0.85, 1],
              ease: "easeOut",
            }}
          />
        )}

        <TabsList
          variant="line"
          activateOnFocus
          aria-label="Main"
          className="relative grid h-full w-full grid-cols-5 rounded-none p-0 group-data-horizontal/tabs:h-full"
        >
          {items.map((item) => {
            const filled = landed === item.value;
            return (
              <TabsTrigger
                key={item.value}
                value={item.value}
                ref={(el) => {
                  if (el) triggers.current.set(item.value, el);
                  else triggers.current.delete(item.value);
                }}
                className="group/tab h-full flex-col gap-1 rounded-none border-0 pt-2 pb-4 text-xs text-muted-foreground after:hidden hover:cursor-pointer data-active:text-foreground"
              >
                <span className="relative grid place-items-center">
                  {filled && !reduce && (
                    <motion.span
                      key={`ripple-${landed}`}
                      aria-hidden="true"
                      className="absolute size-7.5 rounded-full border-2 border-sky-400"
                      initial={{ opacity: 0.8, scale: 0.6 }}
                      animate={{ opacity: 0, scale: 1.7 }}
                      transition={{
                        duration: 0.7,
                        delay: 0.45,
                        ease: "easeOut",
                      }}
                    />
                  )}
                  <motion.span
                    key={filled ? `on-${landed}` : "off"}
                    className="relative size-6 transition-transform duration-300 group-hover/tab:-translate-y-0.5 group-active/tab:scale-90"
                    animate={
                      filled && !reduce
                        ? {
                            scaleX: [1, 1.18, 0.92, 1],
                            scaleY: [1, 0.82, 1.1, 1],
                          }
                        : undefined
                    }
                    transition={{ duration: 0.55, delay: 0.45 }}
                  >
                    <item.icon className="absolute inset-0 size-6" />
                    <motion.span
                      aria-hidden="true"
                      className="absolute inset-0 text-sky-400"
                      initial={false}
                      animate={{
                        clipPath: filled
                          ? "inset(0% 0 0 0)"
                          : "inset(100% 0 0 0)",
                      }}
                      transition={{
                        duration: filled && !reduce ? 0.45 : 0.2,
                        delay: filled && !reduce ? 0.45 : 0,
                        ease: [0.33, 1, 0.68, 1],
                      }}
                    >
                      <item.icon className="size-6 fill-sky-400/25" />
                    </motion.span>
                  </motion.span>
                </span>
                <span
                  className={cn(
                    "font-medium transition-colors duration-300",
                    filled && "text-sky-400",
                  )}
                >
                  {item.label}
                </span>
              </TabsTrigger>
            );
          })}
        </TabsList>
      </div>
    </Tabs>
  );
}
