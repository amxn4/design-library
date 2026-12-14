'use client';
import * as React from 'react';
import { geometry } from './model';

// Ported from the three Susegad UI loader skins (skins/quiet.js, skins/warm.js,
// skins/playful.js), MIT, by Sarat Chandra Gnanamgari / Asymmetrica. Each skin
// mounts an aria-hidden decorative drawing and drives it with the Web
// Animations API, exactly as the originals did; here they are React
// components instead of a `mount(host, ctx)` function.

export type Motion = 'still' | 'ambient';
export interface SkinProps {
  motion: Motion;
  visible: boolean;
}

/** Quiet: three still dots before the words. Unless motion is off, they pulse
 *  slowly in turn: the one thing a loading state needs to show is that it is alive. */
export function QuietSkin({ motion, visible }: SkinProps) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const animsRef = React.useRef<Animation[]>([]);

  React.useEffect(() => {
    const dots = ref.current;
    if (!dots) return;
    if (!animsRef.current.length && motion !== 'still') {
      animsRef.current = [...dots.children].map((d, i) =>
        (d as HTMLElement).animate(
          [{ opacity: 0.35 }, { opacity: 1 }, { opacity: 0.35 }],
          { duration: 1800, delay: i * 300, iterations: Infinity, easing: 'ease-in-out' },
        ),
      );
    }
    animsRef.current.forEach(a => (visible ? a.play() : a.pause()));
  }, [motion, visible]);

  React.useEffect(() => () => animsRef.current.forEach(a => a.cancel()), []);

  return (
    <span className="sg-loader__dots" aria-hidden="true" ref={ref}>
      <i></i><i></i><i></i>
    </span>
  );
}

/** Warm: a small kolam. A light travels round its one unbroken line, and each
 *  dot brightens as the line passes it, in the order the hand would reach them.
 *  With motion off, the kolam rests with every dot lit. */
const LAP = 4800; // one lap of the loop, in ms

function kolamLap(seed = 7) {
  const geo = geometry(seed, null, 100, 100);
  const loop = geo.loops[0];
  const d = 'M' + loop.pts.map(([x, y]: [number, number]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join('L') + 'Z';
  const phases = geo.dots.map(([x, y]: [number, number]) => {
    let best = Infinity, at = 0;
    loop.pts.forEach(([px, py]: [number, number], i: number) => {
      const q = (px - x) ** 2 + (py - y) ** 2;
      if (q < best) { best = q; at = loop.cum[i]; }
    });
    return at / loop.length;
  });
  return { d, dots: geo.dots as [number, number][], phases, cell: geo.cell as number };
}

export function WarmSkin({ motion, visible }: SkinProps) {
  const kRef = React.useRef(kolamLap());
  const k = kRef.current;
  const lightRef = React.useRef<SVGPathElement>(null);
  const dotsRef = React.useRef<(SVGCircleElement | null)[]>([]);
  const animsRef = React.useRef<Animation[]>([]);

  React.useEffect(() => {
    if (!animsRef.current.length && motion !== 'still' && lightRef.current) {
      lightRef.current.setAttribute('opacity', '1');
      const anims: Animation[] = [
        lightRef.current.animate([{ strokeDashoffset: 100 }, { strokeDashoffset: 0 }], { duration: LAP, iterations: Infinity }),
      ];
      dotsRef.current.forEach((c, i) => {
        if (!c) return;
        // The light's head passes this dot at about (phase - 0.08) of the lap: peak then, then fade back to rest.
        const peak = (((k.phases[i] - 0.08) % 1) + 1) % 1;
        anims.push(
          c.animate(
            [{ opacity: 1, transform: 'scale(1.25)' }, { opacity: 0.4, transform: 'scale(1)', offset: 0.28 }, { opacity: 0.4 }],
            { duration: LAP, delay: peak * LAP - LAP, iterations: Infinity, easing: 'ease-out' },
          ),
        );
      });
      animsRef.current = anims;
    }
    animsRef.current.forEach(a => (visible ? a.play() : a.pause()));
  }, [motion, visible, k]);

  React.useEffect(() => () => animsRef.current.forEach(a => a.cancel()), []);

  return (
    <svg className="sg-loader__art" viewBox="-4 -4 108 108" aria-hidden="true" focusable="false">
      <path d={k.d} fill="none" stroke="var(--sg-ink-soft, GrayText)" strokeOpacity={0.28} strokeWidth={2} strokeLinecap="round" />
      <path
        ref={lightRef}
        d={k.d}
        fill="none"
        stroke="var(--sg-ink, CanvasText)"
        strokeWidth={3.2}
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray="14 86"
        opacity={0}
      />
      {k.dots.map(([x, y], i) => (
        <circle
          key={i}
          ref={el => { dotsRef.current[i] = el; }}
          cx={x}
          cy={y}
          r={k.cell * 0.2}
          fill="var(--sg-accent, CanvasText)"
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
      ))}
    </svg>
  );
}

/** Playful: a bambaram, the wooden spinning top, turning on its nail. Its
 *  lacquer bands slide under the outline to show the spin, and it leans in a
 *  slow circle about its tip. With motion off it stands upright and still. */
const BODY = 'M9 25C9 11 51 11 51 25C51 34 39 41 30 47C21 41 9 34 9 25Z';
const BANDS = ['var(--sg-mango, #e4b24c)', 'var(--sg-kokum, #7c1648)', 'var(--sg-paddy, #5b8b3b)', 'var(--sg-kokum, #7c1648)'];

export function PlayfulSkin({ motion, visible }: SkinProps) {
  const idRef = React.useRef(Math.random().toString(36).slice(2, 8));
  const id = idRef.current;
  const lacquerRef = React.useRef<SVGGElement>(null);
  const topRef = React.useRef<SVGGElement>(null);
  const shadowRef = React.useRef<SVGEllipseElement>(null);
  const animsRef = React.useRef<Animation[]>([]);

  React.useEffect(() => {
    if (!animsRef.current.length && motion !== 'still' && lacquerRef.current && topRef.current && shadowRef.current) {
      animsRef.current = [
        lacquerRef.current.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(32px)' }], { duration: 420, iterations: Infinity }),
        topRef.current.animate([{ transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }], { duration: 1100, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }),
        shadowRef.current.animate([{ transform: 'translateX(-1.5px)' }, { transform: 'translateX(1.5px)' }], { duration: 1100, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' }),
      ];
    }
    animsRef.current.forEach(a => (visible ? a.play() : a.pause()));
  }, [motion, visible]);

  React.useEffect(() => () => animsRef.current.forEach(a => a.cancel()), []);

  return (
    <svg className="sg-loader__art" viewBox="0 0 60 60" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id={`sg-top-${id}`}><path d={BODY} /></clipPath>
      </defs>
      <ellipse ref={shadowRef} cx={30} cy={56} rx={10} ry={2.2} fill="var(--sg-ink, CanvasText)" opacity={0.16} />
      <g ref={topRef} style={{ transformOrigin: '30px 55px', transformBox: 'view-box' }}>
        <g clipPath={`url(#sg-top-${id})`}>
          <g ref={lacquerRef}>
            <rect x={0} y={8} width={60} height={40} fill="var(--sg-laterite, #b3563a)" />
            {Array.from({ length: 12 }, (_, i) => (
              <rect key={i} x={-48 + i * 8} y={8} width={4} height={40} fill={BANDS[i % BANDS.length]} />
            ))}
          </g>
        </g>
        <path d="M11 29Q30 36 49 29" fill="none" stroke="var(--sg-ink, CanvasText)" strokeLinecap="round" strokeWidth={1.1} strokeOpacity={0.55} />
        <path d="M15 18Q22 14 30 14" stroke="#fffaf0" strokeOpacity={0.65} strokeWidth={2} fill="none" strokeLinecap="round" />
        <path d={BODY} fill="none" stroke="var(--sg-ink, CanvasText)" strokeWidth={1.8} strokeLinejoin="round" />
        <rect x={26.5} y={7} width={7} height={6} rx={1.5} fill="var(--sg-teak, #7e5f32)" stroke="var(--sg-ink, CanvasText)" strokeWidth={1.4} />
        <path d="M30 47L30 55" stroke="var(--sg-ink-soft, GrayText)" strokeWidth={2} strokeLinecap="round" />
      </g>
    </svg>
  );
}
