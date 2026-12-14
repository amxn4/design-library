import { useEffect, useRef } from "react";

export const LANDSCAPE_VARIANTS = [
  "sunrise",
  "noon",
  "sunset",
  "night",
  "rain",
  "storm",
  "snow",
] as const;
export type LandscapeVariant = (typeof LANDSCAPE_VARIANTS)[number];

type Palette = {
  sky: [string, string];
  celestial?: { color: string; glow: string; x: number; y: number; r: number };
  mountainFar: string;
  mountainNear: string;
  ground: [string, string];
  fog: string;
  stars?: boolean;
  weather?: "rain" | "storm" | "snow";
  clouds?: string;
  particle: string;
};

const PALETTES: Record<LandscapeVariant, Palette> = {
  sunrise: {
    sky: ["#f7ecd2", "#f2d9a6"],
    celestial: {
      color: "#fff6df",
      glow: "rgba(255,240,200,0.55)",
      x: 0.28,
      y: 0.58,
      r: 26,
    },
    mountainFar: "#cdc39a",
    mountainNear: "#a8996a",
    ground: ["#96925f", "#6f6839"],
    fog: "rgba(255,247,222,0.35)",
    particle: "rgba(55,50,25,0.5)",
  },
  noon: {
    sky: ["#a9d3ea", "#e9f4f4"],
    celestial: {
      color: "#ffffff",
      glow: "rgba(255,255,255,0.5)",
      x: 0.5,
      y: 0.14,
      r: 22,
    },
    mountainFar: "#b7c6bb",
    mountainNear: "#8ea082",
    ground: ["#9cb67a", "#6f8b52"],
    fog: "rgba(255,255,255,0.25)",
    particle: "rgba(38,52,24,0.45)",
  },
  sunset: {
    sky: ["#38293f", "#dd6d3a"],
    celestial: {
      color: "#ffb87a",
      glow: "rgba(255,150,90,0.5)",
      x: 0.72,
      y: 0.56,
      r: 26,
    },
    mountainFar: "#5b4048",
    mountainNear: "#3a2830",
    ground: ["#5a4334", "#33231c"],
    fog: "rgba(255,150,100,0.25)",
    particle: "rgba(18,10,8,0.5)",
  },
  night: {
    sky: ["#050a16", "#111c33"],
    celestial: {
      color: "#e4e9f7",
      glow: "rgba(180,195,230,0.35)",
      x: 0.68,
      y: 0.2,
      r: 16,
    },
    mountainFar: "#141d2e",
    mountainNear: "#080d18",
    ground: ["#0b120f", "#040706"],
    fog: "rgba(120,150,220,0.08)",
    stars: true,
    particle: "rgba(180,190,220,0.5)",
  },
  rain: {
    sky: ["#7c8894", "#aab4bb"],
    mountainFar: "#666f74",
    mountainNear: "#454e52",
    ground: ["#4c5a49", "#2f3a2d"],
    fog: "rgba(210,220,225,0.3)",
    weather: "rain",
    particle: "rgba(215,228,232,0.6)",
  },
  storm: {
    sky: ["#20232e", "#585262"],
    mountainFar: "#3d3a48",
    mountainNear: "#201d29",
    ground: ["#302a37", "#19151e"],
    fog: "rgba(180,170,210,0.15)",
    weather: "storm",
    clouds: "rgba(30,28,38,0.55)",
    particle: "rgba(230,225,245,0.55)",
  },
  snow: {
    sky: ["#d7e4ee", "#f4f8fb"],
    mountainFar: "#c6d2da",
    mountainNear: "#9fb0bc",
    ground: ["#eef3f6", "#d3dee3"],
    fog: "rgba(255,255,255,0.5)",
    weather: "snow",
    particle: "rgba(255,255,255,0.9)",
  },
};

function mulberry32(seed: number) {
  let s = seed;
  return function () {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawRidge(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  baseline: number,
  amplitude: number,
  seed: number,
  color: string,
) {
  const rand = mulberry32(seed);
  const waves = [
    {
      freq: 0.6 + rand() * 1.2,
      amp: amplitude * (0.5 + rand() * 0.5),
      phase: rand() * Math.PI * 2,
    },
    {
      freq: 1.8 + rand() * 1.6,
      amp: amplitude * (0.25 + rand() * 0.35),
      phase: rand() * Math.PI * 2,
    },
    {
      freq: 3.5 + rand() * 2.5,
      amp: amplitude * (0.1 + rand() * 0.15),
      phase: rand() * Math.PI * 2,
    },
  ];
  ctx.beginPath();
  ctx.moveTo(0, height);
  const steps = 72;
  for (let i = 0; i <= steps; i++) {
    const x = (i / steps) * width;
    let y = baseline;
    for (const w of waves)
      y -= Math.sin((x / width) * Math.PI * w.freq + w.phase) * w.amp;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

function drawGroundTexture(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  groundY: number,
  color: string,
  seed: number,
  count: number,
) {
  const rand = mulberry32(seed);
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const x = rand() * width;
    const depth = rand();
    const y = groundY + depth * (height - groundY);
    const r = 0.5 + depth * 1.8;
    ctx.globalAlpha = 0.35 + depth * 0.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawStars(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  seed: number,
) {
  const rand = mulberry32(seed);
  for (let i = 0; i < 140; i++) {
    const x = rand() * width;
    const y = rand() * height * 0.55;
    const r = rand() * 1.1 + 0.2;
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawBackground(
  canvas: HTMLCanvasElement,
  variant: LandscapeVariant,
  width: number,
  height: number,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx || width <= 0 || height <= 0) return;
  const palette = PALETTES[variant];
  canvas.width = width;
  canvas.height = height;

  const sky = ctx.createLinearGradient(0, 0, 0, height * 0.68);
  sky.addColorStop(0, palette.sky[0]);
  sky.addColorStop(1, palette.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height * 0.68);

  if (palette.stars) drawStars(ctx, width, height, 7);

  if (palette.celestial) {
    const cx = palette.celestial.x * width;
    const cy = palette.celestial.y * height;
    const grad = ctx.createRadialGradient(
      cx,
      cy,
      0,
      cx,
      cy,
      palette.celestial.r * 5,
    );
    grad.addColorStop(0, palette.celestial.glow);
    grad.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, palette.celestial.r * 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = palette.celestial.color;
    ctx.beginPath();
    ctx.arc(cx, cy, palette.celestial.r, 0, Math.PI * 2);
    ctx.fill();
  }

  if (palette.clouds) {
    const rand = mulberry32(21);
    ctx.fillStyle = palette.clouds;
    for (let i = 0; i < 6; i++) {
      const x = rand() * width;
      const y = rand() * height * 0.3;
      const w = width * (0.25 + rand() * 0.3);
      ctx.beginPath();
      ctx.ellipse(x, y, w, w * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const horizonY = height * 0.62;
  drawRidge(
    ctx,
    width,
    height,
    horizonY - height * 0.06,
    height * 0.09,
    11,
    palette.mountainFar,
  );
  drawRidge(
    ctx,
    width,
    height,
    horizonY,
    height * 0.13,
    42,
    palette.mountainNear,
  );

  const ground = ctx.createLinearGradient(0, horizonY, 0, height);
  ground.addColorStop(0, palette.ground[0]);
  ground.addColorStop(1, palette.ground[1]);
  ctx.fillStyle = ground;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  drawGroundTexture(ctx, width, height, horizonY, palette.particle, 5, 260);

  const fog = ctx.createLinearGradient(
    0,
    horizonY - height * 0.08,
    0,
    horizonY + height * 0.08,
  );
  fog.addColorStop(0, "rgba(0,0,0,0)");
  fog.addColorStop(0.5, palette.fog);
  fog.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = fog;
  ctx.fillRect(0, horizonY - height * 0.08, width, height * 0.16);
}

type Drop = { x: number; y: number; speed: number; length: number };
type Flake = { x: number; y: number; speed: number; drift: number; r: number };

export type LandscapeSceneProps = {
  className?: string;
  variant?: LandscapeVariant;
};

export function LandscapeScene({
  className = "",
  variant = "sunrise",
}: LandscapeSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const backgroundRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dropsRef = useRef<Drop[]>([]);
  const flakesRef = useRef<Flake[]>([]);
  const lightningRef = useRef({ next: 2 + Math.random() * 3, flash: 0 });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    let bg = backgroundRef.current;
    if (!bg) {
      bg = document.createElement("canvas");
      backgroundRef.current = bg;
    }

    const palette = PALETTES[variant];
    let width = container.clientWidth || 480;
    let height = container.clientHeight || 320;

    const setSize = () => {
      width = container.clientWidth || 480;
      height = container.clientHeight || 320;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      drawBackground(
        bg as HTMLCanvasElement,
        variant,
        width * dpr,
        height * dpr,
      );

      dropsRef.current = Array.from({ length: 90 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        speed: 6 + Math.random() * 5,
        length: 10 + Math.random() * 10,
      }));
      flakesRef.current = Array.from({ length: 90 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        speed: 0.5 + Math.random() * 1.2,
        drift: Math.random() * 1 - 0.5,
        r: 1 + Math.random() * 2,
      }));
    };

    setSize();
    const resizeObserver = new ResizeObserver(setSize);
    resizeObserver.observe(container);

    const ctx = canvas.getContext("2d");
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (ctx && bg) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(bg, 0, 0, width, height);

        if (palette.weather === "rain" || palette.weather === "storm") {
          ctx.strokeStyle =
            palette.weather === "storm"
              ? "rgba(220,225,240,0.5)"
              : "rgba(220,235,240,0.55)";
          ctx.lineWidth = 1;
          for (const drop of dropsRef.current) {
            drop.y += drop.speed * dt * 60;
            drop.x -= drop.speed * 0.3 * dt * 60;
            if (drop.y > height) {
              drop.y = -10;
              drop.x = Math.random() * width;
            }
            ctx.beginPath();
            ctx.moveTo(drop.x, drop.y);
            ctx.lineTo(drop.x - drop.length * 0.3, drop.y + drop.length);
            ctx.stroke();
          }
        }

        if (palette.weather === "snow") {
          ctx.fillStyle = palette.particle;
          for (const flake of flakesRef.current) {
            flake.y += flake.speed * dt * 60;
            flake.x += flake.drift * dt * 30;
            if (flake.y > height) {
              flake.y = -5;
              flake.x = Math.random() * width;
            }
            ctx.globalAlpha = 0.7;
            ctx.beginPath();
            ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.globalAlpha = 1;
        }

        if (palette.weather === "storm") {
          const l = lightningRef.current;
          l.next -= dt;
          if (l.next <= 0) {
            l.flash = 1;
            l.next = 3 + Math.random() * 5;
          }
          if (l.flash > 0) {
            ctx.fillStyle = `rgba(255,255,255,${l.flash * 0.5})`;
            ctx.fillRect(0, 0, width, height);
            l.flash = Math.max(0, l.flash - dt * 4);
          }
        }
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
    };
  }, [variant]);

  return (
    <div
      ref={containerRef}
      className={`landscape-scene relative overflow-hidden${className ? ` ${className}` : ""}`}
      data-variant={variant}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}

export default LandscapeScene;
