import { motion, useInView, useReducedMotion } from "framer-motion";
import { PartyPopper } from "lucide-react";
import { useEffect, useRef } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

/* 2D projectile physics without a plugin: the button fires small pieces of
   paper with a launch angle and a starting velocity, gravity pulls them down in
   arcs, plus tumbling rotation and air resistance (requestAnimationFrame,
   direct DOM nodes, no React re-render per frame). To match the image the
   pieces are paper: white to chamois, a calm palette. */
const BG = "https://cdn.21st.dev/assets/mirror/89/8975686cc69d36ebf2cf2a7f1b29ad80e87ac33a54fe3a1fe44aa5e4c30b1e3c.webp";

const PAPER = ["#ffffff", "#f4f2ea", "#e9e6da", "#dfe6ee"];
const GRAVITY = 1500;
const LIFE = 3.2;

type Particle = {
  el: HTMLSpanElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  t: number;
};

export function PaperTossCelebration() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef(0);
  const inView = useInView(sectionRef, { once: true, margin: "-120px" });
  const firedRef = useRef(false);

  const tick = (now: number) => {
    const dt = Math.min(0.04, (now - lastRef.current) / 1000);
    lastRef.current = now;
    const stage = stageRef.current;
    const alive: Particle[] = [];
    for (const p of particlesRef.current) {
      p.t += dt;
      p.vy += GRAVITY * dt;
      p.vx *= 1 - 0.6 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;
      const fade = p.t > LIFE - 0.6 ? Math.max(0, (LIFE - p.t) / 0.6) : 1;
      if (p.t >= LIFE || (stage && p.y > stage.clientHeight + 60)) {
        p.el.remove();
        continue;
      }
      p.el.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.rot}deg)`;
      p.el.style.opacity = String(fade);
      alive.push(p);
    }
    particlesRef.current = alive;
    if (alive.length > 0) rafRef.current = requestAnimationFrame(tick);
    else rafRef.current = null;
  };

  const burst = (cx: number, cy: number) => {
    const stage = stageRef.current;
    if (!stage || reduce) return;
    for (let i = 0; i < 64; i++) {
      const el = document.createElement("span");
      const w = 6 + Math.random() * 7;
      el.style.cssText = `position:absolute;left:0;top:0;width:${w}px;height:${w * (1.1 + Math.random() * 0.5)}px;background:${
        PAPER[i % PAPER.length]
      };border-radius:1.5px;will-change:transform,opacity;pointer-events:none;`;
      stage.appendChild(el);
      // Launch in a cone upwards, with varying force
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.1;
      const speed = 460 + Math.random() * 620;
      particlesRef.current.push({
        el,
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        rot: Math.random() * 360,
        vr: (Math.random() - 0.5) * 900,
        t: 0,
      });
    }
    if (rafRef.current == null) {
      lastRef.current = performance.now();
      rafRef.current = requestAnimationFrame(tick);
    }
  };

  const burstFromButton = () => {
    const stage = stageRef.current;
    const btn = buttonRef.current;
    if (!stage || !btn) return;
    const s = stage.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    burst(b.left + b.width / 2 - s.left, b.top - s.top + 6);
  };

  // Fire once automatically as soon as the section is in view.
  useEffect(() => {
    if (!inView || reduce || firedRef.current) return;
    firedRef.current = true;
    const t = setTimeout(burstFromButton, 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce]);

  useEffect(
    () => () => {
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      particlesRef.current.forEach((p) => p.el.remove());
      particlesRef.current = [];
    },
    [],
  );

  const rise = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, margin: "-70px" },
          transition: { duration: 0.7, ease, delay },
        };

  return (
    <section ref={sectionRef} className="relative isolate w-full overflow-hidden">
      <img
        src={BG}
        alt=""
        aria-hidden
        className="absolute inset-0 -z-20 h-full w-full object-cover"
      />
      {/* restrained scrim for readability, the blue stays strong */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          /* The middle stood at 15 percent, and that is exactly where the text sits on the
             brightest part of the sky. Kicker and note below it were barely readable. */
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0.3) 22%, rgba(0,0,0,0.42) 42%, rgba(0,0,0,0.44) 62%, rgba(0,0,0,0.48) 100%)",
        }}
      />

      {/* Stage for the pieces of paper, above the content */}
      <div ref={stageRef} aria-hidden className="pointer-events-none absolute inset-0 z-10" />

      {/* A fixed minimum height instead of 80vh.
          The section is also shown in a frame whose height comes from the measured
          content height. With a value in vh the height hangs off exactly that frame:
          it is set to 720, the section calculates 80 percent of it, so 576, and a
          white strip stayed below. In pixels this feedback loop does not exist. */}
      <div className="mx-auto flex min-h-[640px] max-w-3xl flex-col items-center justify-center px-5 py-24 text-center md:min-h-[760px] md:py-32">
        <motion.span
          {...rise()}
          className="font-body text-[11px] font-medium uppercase tracking-[0.3em] text-white/85"
        >
          Notea · Exam season is over
        </motion.span>

        <motion.h2
          {...rise(0.08)}
          className="mt-6 font-display text-[36px] font-medium leading-[1.08] tracking-tight text-white md:text-[52px]"
        >
          Throw your notes{" "}
          <span className="font-serif text-[42px] font-normal italic md:text-[60px]">
            in the air
          </span>
        </motion.h2>

        <motion.p
          {...rise(0.16)}
          className="mt-5 max-w-md font-body text-[15px] leading-relaxed text-white/90"
        >
          4,200 students passed their finals with Notea this June. The notes did their job. Time to
          let them fly.
        </motion.p>

        <motion.button
          {...rise(0.24)}
          ref={buttonRef}
          type="button"
          onClick={burstFromButton}
          className="group mt-9 inline-flex items-center gap-2 rounded-lg bg-white px-7 py-4 font-display text-[14px] font-medium text-neutral-900 transition-colors duration-300 hover:bg-neutral-200 motion-reduce:transition-none"
        >
          <PartyPopper
            className="h-4.5 w-4.5 transition-transform duration-300 group-hover:-rotate-12 motion-reduce:transition-none"
            strokeWidth={1.8}
          />
          Toss the notes
        </motion.button>

        <motion.span {...rise(0.32)} className="mt-5 font-body text-[12.5px] text-white/75">
          Next cohort starts in September. Early spots open now.
        </motion.span>
      </div>
    </section>
  );
}
