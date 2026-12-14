'use client';

import { useEffect, useRef } from 'react';

export interface ScatterClockProps {
  targetTime?: string;
  countDurationMs?: number;
  baseColor?: string;
  textColor?: string;
  silverColor?: string;
  scrollLengthVh?: number;
  className?: string;
}

const DEFAULTS = {
  targetTime: '7:00',
  countDurationMs: 1600,
  baseColor: '#bcc4bd',
  textColor: '#424942',
  silverColor: '#ebeeff',
  scrollLengthVh: 220,
};

const PARTICLES = 950;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
function hexToRgb(hex: string, fb: [number, number, number]): [number, number, number] {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '');
  return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : fb;
}
function toMinutes(time: string) {
  const [h, m] = (time || '').split(':').map((n) => parseInt(n, 10) || 0);
  return h * 60 + m;
}

interface P {
  hx: number; hy: number; ch: string;
  delay: number; speed: number; sx: number; fall: number; drift: number;
}

export function ScatterClock(props: ScatterClockProps) {
  const p = { ...DEFAULTS, ...props };
  const propsRef = useRef(p);
  propsRef.current = p;

  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const darkRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let w = 0, h = 0;
    let particles: P[] = [];
    let settled = false;
    const start = performance.now();

    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const randDigit = () => String(Math.floor(Math.random() * 10));
    const bigFont = (size: number) => `600 ${size}px "Inter", Arial, "Helvetica Neue", sans-serif`;
    const timeString = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;

    const sample = () => {
      if (!w || !h) return;
      const size = w * 0.17;
      const off = document.createElement('canvas');
      off.width = Math.max(1, Math.round(w));
      off.height = Math.max(1, Math.round(h));
      const octx = off.getContext('2d');
      if (!octx) return;
      octx.fillStyle = '#000';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.font = bigFont(size);
      octx.fillText(timeString(toMinutes(propsRef.current.targetTime)), w / 2, h / 2);
      const data = octx.getImageData(0, 0, off.width, off.height).data;
      const step = Math.max(3, Math.round(size * 0.028));
      const pts: { x: number; y: number }[] = [];
      for (let y = 0; y < off.height; y += step)
        for (let x = 0; x < off.width; x += step)
          if (data[(y * off.width + x) * 4 + 3] > 128) pts.push({ x, y });
      let chosen = pts;
      if (pts.length > PARTICLES) {
        chosen = [];
        const stride = pts.length / PARTICLES;
        for (let i = 0; i < PARTICLES; i++) chosen.push(pts[Math.floor(i * stride)]);
      }
      particles = chosen.map((pt) => ({
        hx: pt.x, hy: pt.y, ch: randDigit(),
        delay: rand(0, 0.3), speed: rand(0.9, 1.4),
        sx: rand(-0.16, 0.16) * w, fall: rand(0.8, 1.5) * h, drift: rand(-1, 1) * 55,
      }));
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (settled) sample();
    };

    const progressNow = () => {
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight;
      return total > 0 ? clamp(-rect.top / total) : 0;
    };

    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!w || !h) return;
      ctx.clearRect(0, 0, w, h);
      const now = performance.now();
      const P = propsRef.current;
      const prog = progressNow();

      if (darkRef.current) darkRef.current.style.opacity = String(clamp((prog - 0.08) / 0.55));
      const mix = clamp((prog - 0.08) / 0.5);
      const [tr, tg, tb] = hexToRgb(P.textColor, [66, 73, 66]);
      const [sr, sg, sb] = hexToRgb(P.silverColor, [235, 238, 255]);
      const cr = Math.round(lerp(tr, sr, mix));
      const cg = Math.round(lerp(tg, sg, mix));
      const cb = Math.round(lerp(tb, sb, mix));

      const drawSolid = (str: string, alpha: number) => {
        ctx.fillStyle = `rgba(${cr},${cg},${cb},${alpha})`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = bigFont(w * 0.17);
        ctx.fillText(str, w / 2, h / 2);
      };

      if (!settled) {
        const t = clamp((now - start) / P.countDurationMs);
        const e = 1 - Math.pow(1 - t, 3);
        const v = Math.round(e * toMinutes(P.targetTime));
        drawSolid(timeString(v), 0.82);
        if (t >= 1) { settled = true; sample(); }
        return;
      }

      // Solid glyph rests at the top; scrolling crossfades it into the falling
      // digits, scrolling back gathers them into the solid number again.
      const edge = clamp(prog / 0.06);
      if (edge < 1) drawSolid(timeString(toMinutes(P.targetTime)), 0.82 * (1 - edge));

      const dsize = Math.max(9, Math.round(w * 0.011));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `${dsize}px ui-monospace, "SFMono-Regular", Menlo, monospace`;
      for (const pt of particles) {
        const e = clamp(clamp((prog - pt.delay) / Math.max(0.0001, 1 - pt.delay)) * pt.speed);
        const x = pt.hx + pt.sx * e + pt.drift * e;
        const y = pt.hy + pt.fall * e;
        if (e > 0.03 && Math.random() < 0.02) pt.ch = randDigit();
        let a = 0.82 * edge;
        if (y > h) a *= clamp(1 - (y - h) / 220);
        if (a <= 0.01) continue;
        ctx.fillStyle = `rgba(${cr},${cg},${cb},${a})`;
        ctx.fillText(pt.ch, x, y);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const radial = `radial-gradient(ellipse 120% 105% at 50% 46%, color-mix(in srgb, ${p.baseColor} 75%, #fff) 0%, ${p.baseColor} 48%, color-mix(in srgb, ${p.baseColor} 88%, #000) 100%)`;

  return (
    <section
      ref={sectionRef}
      className={`relative w-full ${props.className ?? ''}`}
      style={{ height: `${p.scrollLengthVh}vh`, backgroundColor: p.baseColor }}
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        <div className="absolute inset-0" style={{ background: radial }} />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'repeating-radial-gradient(circle at 50% 46%, rgba(255,255,255,0) 0 46px, rgba(255,255,255,0.05) 46px 47px, rgba(60,70,60,0.03) 47px 49px, rgba(255,255,255,0) 49px 96px)',
          }}
        />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_52%,rgba(55,65,55,0.2)_100%)]" />
        <div
          ref={darkRef}
          aria-hidden="true"
          style={{ opacity: 0, backgroundColor: '#000000' }}
          className="pointer-events-none absolute inset-0"
        />
        <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
      </div>
    </section>
  );
}

export default ScatterClock;