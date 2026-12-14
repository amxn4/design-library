"use client";

import * as React from "react";

export type CursorImage = {
  src: string;
  src2x?: string;
  x: number;
  y: number;
};

export type ChristmasCursorSet = {
  default: CursorImage;
  pointer?: CursorImage;
  text?: CursorImage;
};

export type ChristmasTreeCursorApi = {
  move: (x: number, y: number) => void;
  click: (x: number, y: number) => void;
};

export type ChristmasTreeCursorProps = React.ComponentProps<"div"> & {
  cursors?: ChristmasCursorSet;
  scope?: "area" | "page";
  trail?: boolean;
  snow?: boolean;
  density?: number;
  colors?: string[];
  disabled?: boolean;
  apiRef?: { current: ChristmasTreeCursorApi | null };
};

export const TREE_CURSORS: ChristmasCursorSet = {
  default: { src: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAABIFBMVEVpZipGUkamYRqbd1PbHCjft1I8WkFBOzlfGg1TWzlWVkJdl2ONJQ2Po2PwzF4tLi0uPy44RTQ7TjtFQz1UQjpVjDR8rIWBd1yFvIz898wAAAAERgYFOQQIVg8DKQMrKSwWFhcwaDAsVi5Ol1MzdTQ0MTU4SDhMjFMMZhQ0PTUqRw03WThXZS1Ypmh5diuIhjMZbCgvNQwraRw3d0NIRD1FSUFGaUhReDGTNguGRy2SlkwLGwE2NzVULBFNWxREekVmRzloaRVzlkV1t4WKjEGQyJ6vRQyyhyYcGyAVWyI8RzwkSiItUgg+VTwrhzw8h0o4lkhGQ0VVVlZXZBpMaEZUjWNxJw1pgzx2o2mNdzKXim2HkjaxghWslkzv1owgGyAGE8gqAAAAYHRSTlPknPbp+fygI/uf0fz7/fsmZIXePHP7/6X/+QD7+vr6EAL79Pj7FWv4+Ur50PP7+vn3/Pr7UVXK+f39+/sr+fv/0P34/Pv28/cF+lT3+7T/+f87aP259v398/3T//r9/wXpuwflAAABsklEQVR42n3S53ajMBAFYNzSky1JdhONBiHABmOKe7fj7vTe277/W6zInj0npmT+3u9cNBISIcvPhyR+JIU9v6+yL0Aq876/9bYdD6rzrUxSiq+QyO9M8tXOfwFST9ZQc5ZYLGDZQhEfNyu1OEDID714n9Yub1kc6PIL2sHRy8GxEg2YylGf3KDj1LORgEg3rm2Nyqhd6iwS5PgdhXkfKF1TIsG3yhQQQKZcPY4Ef1QdRC6jNjaCu3wAciZSeaUFqDvnDzUlDLLXJwgbaYpgthsXC7v8A0Q5WUe5A+VRu7/56OjdEDhU18vlxmRiA76empgPN9hDz+1bFBAplX9mw0D9ZVAKft6R7wxeCwJSmOoiNTmVKfDx+Hx1OQhQFt1iKJTSJVN74TllAeTOEpRatvgK0JXSrteYanX2GRCSP6hIcyoOgo22C1g0zHoQFEXIH9pvruUXASQWQXXoed6TK52KRwW1kKh1lUXw3fAX9a+h17tmSnBNccw9DY4qvNRrzpo7oYvygYZwpOavWsnmrMWiAIKaEMEglZw1qxGAFZY+nqDa2rgfRDX8H2VtcPXpl/kLprp/8wTR8cwAAAAASUVORK5CYII=", src2x: "data:image/png;base64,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", x: 4, y: 4 },
  pointer: { src: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAABIFBMVEWqpbG+vsfqEBPdYGTBgDfz35IAAADl5/HZ2+b19fnJytYkJSiNlKmsqbVweI/T0dsmLTuuAgLPCgve4e2FjKIuMzeUBQfNERESFxg6RVx7hJuCiJssNERyJziTFxK1ucjg3eQcKi0tMjwzPFArOFE9SmNWKDhCTGZlbYWdorTMvcUYHyAzO0w5RFs3QltPPUZZN0JJSUxVVlpQWnR9Cg2VWFm3eBuliI6/wM8dJEElKTIiLEotMz8oMD84PkY0N0Q0PVI4QEc6QE47RVo/SmRAQEhDTGVFU2tXYHhfbId7GQB4GSB4Jwp8Pw5kND1gN0BuNEZ8fH12dnp9gZJ/iKCBKAyUITKZamiOcXupFQ6iHy+pZRamcDKgfYOvhiOokJTUpAUsAAAAYHRSTlP7tPP7+/sA+vr4+Qz9+/z7Tf34+/4W/foCtf/9bvX7+/oMNqvv8fD4/Pr3BJHb7Y7AGiP++/n7+fv3I/tPYjxK2j9ekdFX087/////+/3kyP09Stf/+//79/n9+/v7+/vJKg0IAAABlklEQVR42rXTZ1ejQBQGYGy5ZQYQCKRgekxTE3vbXXvfVXft3f//LxxiA2LOfvL9AJy5z5lz555BSwQR2/WMm/gyWveZkSjHRX8gDonIGO0PRiUhyF//Acmx7weToj9IKmD8OMi46b7AMQ0kWd3rmdcryAJIjUDPgt5eL09EQXpVbClgmIQGEcz5FzvhZjSxnzVWDMIGkp4kaOpE2fB5tIxaSSogAfwmoOoEClNhUGcgYgcAQWfgBjhYGA+DioHwGvVGkwFRj+wgqs13oaK6RJSVyCnKdcZwnbnxMzqHisTPPRC5ELk6CpTnmNH5qLM/GZtkesN/E46qLxfaIj5qUZWBcLp19s97wD9kkxXhIAg0EANCNU9BA0XofhVxJgpmghFRNwEz2ZyNAlctYbEIPNQKqtxqxY6ZONOWdJVra0F/XnpcuJmNNzmRs/L5/Pzlw595z/OsXDoO3LvBlG1bwyP3KTuVsq9KcVDK2apgLT4t3toK/u3ZIbGW8yzLyx8feZb3e9r94u8ubXamT2q12mlnN36rXwDDtTULV77kaQAAAABJRU5ErkJggg==", src2x: "data:image/png;base64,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", x: 8, y: 1 },
  text: { src: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAMAAABEpIrGAAABIFBMVEXaaWDkkZKsn3XXwr+vKBOkP0O2Y0+vf4C9jInyHSDnPED3v8AAAAD0+fkUFRYXIiLQAgKztLPt6empJynuxsexWVq0ZmjoAQEjJie0AgKwd3fsNDT3S1D11ta0GRqtSkyuq6rrGRr6Vlzuq6soagiDNziNSUuOeXONhoTFurjOyMfT1dI0NjY9OTlJPDh7RUaGSEmCU1SwOjurX2CnmZjaZWTFqqnLx5b2KS3xc3Xyg4Tyt7geGSAzVwk8fhpZNzhYOTpYREVeSklaVA1XYhdJfwtPgxF4OTp9OThwS0xiT05rXithW1pgYmBpZGF/aGpscD9tcHFwhip8lDWWDQ6cHCCDLzCHP0CESEqPTU6YUDGJVFWZYmaAfX2Efnyan5/GwR3SAAAAYHRSTlP7+P79++v97f37+fsA+gYG+vf4+vv39PsL/fj5/f39+fj6/fv38M719P38/RgtHa/rk/r38fv++vv8/vwH+/mJo3GG/fv5+cj1dJL/lHyUpvd1/f/7//P1lLz5usGU3szCvlIMAAABKElEQVR42r3Sx1bDMBAFUCWhE0Wy415xjUs6IRUIvffe+f+/wGSJ7VkyC63uOTN656H6hyD0GEbhBX6R+a6X/w7yNZvDuKBpyGGx46eBSQuYRZTSDZZ1rPk0OBbi0JQpRVGpb8itNJAur852HlQO9y72prtSGvw+hGexvl4pZ80MVBjMaVUCgVVLhAARhtRSgBWkKq7oDAhGA7wGHakMDos8AKTi0bb7JuWD5r275d4188Hm+QHav4GOfJyjC+CRQqkWK3DU7AiOWlfhqBWViiYBo6Zj6EhiqBM46llhclaQ087LdZgUxmh1Pm8zKvdq2xOMueWhPdYx955RezGpvWMltU+Y2k0Dj4/DJVmWu1HUN2g7DRpfQe3Ee/ZqQdB+8hvZv4DmH8APvb5FydNfeRcAAAAASUVORK5CYII=", src2x: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAMAAACdt4HsAAABIFBMVEWQJBfraGqnZF8fWwVflB7mnpexm2SvoZp0WVieUiDSJB1lFRBqbGzoPkLWxL1Zdh35eoJzdHWXjjUzihFgXV9ziIiXP0GCf4CBh4fMl37p4OEoKCg3PkR5gIF2gICN0WQAAADPAQLs6Of29/g3OTrPyMfnBQfm2tlya2uLhoWzBQU8RUXKubaFRkjZ1tbrFBeSAwSFVljMJin0R0vvNzrqyMfvKCtDREWBenrWGhr0horxlphaWltbaWl4dHSEenrxZ2ttdXaBg4O3FRTMRknVZ2bztbdTWFd1enp2dnaHODqIbW2Zk5L1V1poKipvNzaoMzXSNzjPqqjspqjl4NoZGRkNVQU3VwozaBFbY2RLdgl4AwNzWVONdS6qKyvRmpp6Gu1MAAAAYHRSTlP7+Pv5+fnz8vj5/P1Y+/r794n8+zZ2/9+v+PsGFKXB+wD5+voR+vr58Pz6Fvj++fr6/vz7+vv5FNj4+PlLTur3+lra+vz7+jKyzf/+/vv//vz8+vn5Avv7+zr7/v78/fqHqGLrAAADJ0lEQVR42u2X2XbaMBCGvbJDtiZNuiIpyLZiDNjGBGgIlC1hCRDIzvL+b1HJyTnpXVVx19P/+MJzMZ+ENDP+kbJ3ratzpp+vOj//eH5JH8u6Tt1l/yzp7njgdjqd9CbH1HVdN5FwE53bXM62jjkIUkuS57quQ8TUa+7Wanq5Vw8jY9DiAFwD3y/4BkuANd9L+77nsXyIygG54gDEZglQLUNoGAsZvKrLIlj2A/eaZwdutW1Dw3Gc93zDoPGsELS5AEWiO+z8FPKWH0aOQggo8vyE1k0+Z9t2dFpsUwKubhybSSmSdnHyxAHI7pkN04xNkskkAbhpIGgvY2bshmqZ4qmDbLbygyqVOpyAag9BCHNmq99/eur3K1k+wJtOB9Uyy0eb0ucsv94BZ7Fbmk+vr5o/FQKcXhqQEno+KAkCLAaoecE2AGOMcUEcsOg1MSiIA0Y1z6MA7FpigLMhXR0DnM6IAvIAYwCayLkUBgAczBHKie8ANDMLBB1xQB1F9iHKDQUBAx3pz8866uZFb0GP7GvqcySRPxMspMjOd+3x4FkS3EHfOlHvVe3+MV7qCwGiEU27f3hQD7T9iBAgtVIftYeHnUd19UEI8GWp3avxlapqitgZVCbxnXhtHN9ZmaJ1UEwm0oW2EhWvREkiRSkj3EwD14hKUgTZJdEd2PSjYkPU2W4qQ3mboQphubnVVIb1ApvKos1klOt0JmIiDJiPx68AwVu4rNJvAp2Lne2mMmgKD9Ujujqo1reayrhLHcoWAPfVoYj2wsSlyxsLtBEcqrQXoJhDqVyE2jONMN8DscOLC2a8OE1WS1lPp0dTZRRlvSQHBUyk6VqJRkdWiwfwlA9katHroV1nDsVrerIf2nVnyDFdpW9kd9dL90J/D2UceN64Pv8UhnKbx+o2XFq/c3Z9sCxjJjAzWLio+aDBATBnAbhFzK1nfBy67Q5z+8anLm1sHkCDkJPQn+dmABCqdRiE5p/wAL6+KMyt27dxEmpN/y1lbGr+SRu88JxBxVyORpY1lF6KTNLQsmhYopGUNCs8dVDZM39To/H+flX5q1IW1H/APwH4BcUJLGK3ml6SAAAAAElFTkSuQmCC", x: 8, y: 14 },
};

const DEFAULT_COLORS = ["rgb(255 214 130)", "rgb(255 244 214)", "rgb(255 176 150)", "rgb(196 255 224)"];
const POINTER_TARGETS = 'a,button,summary,select,label[for],[role="button"],[role="tab"],[role="switch"],[role="link"],[data-cursor="pointer"]';
const TEXT_TARGETS =
  'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]),textarea,[contenteditable="true"],[data-cursor="text"]';
const MAX_PARTICLES = 460;

type Particle = {
  kind: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  rot: number;
  spin: number;
  tint: number;
  phase: number;
};

type Sprites = {
  sparks: HTMLCanvasElement[];
  flake: HTMLCanvasElement;
  dot: HTMLCanvasElement;
};

function cursorValue(image: CursorImage, fallback: string) {
  const single = `url("${image.src}") ${image.x} ${image.y}, ${fallback}`;
  if (!image.src2x) return `cursor:${single};`;
  return `cursor:${single};cursor:image-set(url("${image.src}") 1x, url("${image.src2x}") 2x) ${image.x} ${image.y}, ${fallback};`;
}

function makeCanvas(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

function starPath(ctx: CanvasRenderingContext2D, cx: number, cy: number, outer: number, inner: number) {
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const px = cx + Math.cos(angle) * radius;
    const py = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function makeSpark(color: string) {
  const size = 72;
  const half = size / 2;
  const mask = makeCanvas(size);
  const mctx = mask.getContext("2d");
  const out = makeCanvas(size);
  const ctx = out.getContext("2d");
  if (!mctx || !ctx) return out;
  const glow = mctx.createRadialGradient(half, half, 0, half, half, half);
  glow.addColorStop(0, "rgb(0 0 0 / .62)");
  glow.addColorStop(0.3, "rgb(0 0 0 / .22)");
  glow.addColorStop(1, "rgb(0 0 0 / 0)");
  mctx.fillStyle = glow;
  mctx.fillRect(0, 0, size, size);
  mctx.fillStyle = "rgb(0 0 0 / .95)";
  starPath(mctx, half, half, half - 2, 2.6);
  mctx.fill();
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(mask, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  const core = ctx.createRadialGradient(half, half, 0, half, half, 9);
  core.addColorStop(0, "rgb(255 255 255 / .98)");
  core.addColorStop(1, "rgb(255 255 255 / 0)");
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = "rgb(255 255 255 / .9)";
  starPath(ctx, half, half, half * 0.62, 1.5);
  ctx.fill();
  return out;
}

function makeFlake() {
  const size = 56;
  const half = size / 2;
  const out = makeCanvas(size);
  const ctx = out.getContext("2d");
  if (!ctx) return out;
  ctx.translate(half, half);
  ctx.strokeStyle = "rgb(255 255 255)";
  ctx.lineCap = "round";
  ctx.shadowColor = "rgb(170 210 255 / .95)";
  ctx.shadowBlur = 5;
  for (let arm = 0; arm < 6; arm += 1) {
    ctx.save();
    ctx.rotate((arm * Math.PI) / 3);
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -21);
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(5.5, -17);
    ctx.moveTo(0, -12);
    ctx.lineTo(-5.5, -17);
    ctx.moveTo(0, -6);
    ctx.lineTo(3.6, -9.4);
    ctx.moveTo(0, -6);
    ctx.lineTo(-3.6, -9.4);
    ctx.stroke();
    ctx.restore();
  }
  return out;
}

function makeDot() {
  const size = 32;
  const half = size / 2;
  const out = makeCanvas(size);
  const ctx = out.getContext("2d");
  if (!ctx) return out;
  const fill = ctx.createRadialGradient(half, half, 0, half, half, half);
  fill.addColorStop(0, "rgb(255 255 255 / 1)");
  fill.addColorStop(0.45, "rgb(255 255 255 / .82)");
  fill.addColorStop(1, "rgb(235 244 255 / 0)");
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, size, size);
  return out;
}

export function ChristmasTreeCursor({
  cursors = TREE_CURSORS,
  scope = "area",
  trail = true,
  snow = true,
  density = 1,
  colors = DEFAULT_COLORS,
  disabled = false,
  apiRef,
  className,
  style,
  children,
  ref,
  ...rest
}: ChristmasTreeCursorProps) {
  const hostRef = React.useRef(null as HTMLDivElement | null);
  const canvasRef = React.useRef(null as HTMLCanvasElement | null);
  const particles = React.useRef([] as Particle[]);
  const sprites = React.useRef(null as Sprites | null);
  const frame = React.useRef(0);
  const clock = React.useRef(0);
  const last = React.useRef({ x: 0, y: 0, seen: false, carry: 0 });
  const hold = React.useRef({ down: false, x: 0, y: 0, timer: 0 });
  const options = React.useRef({ trail, snow, density, disabled, reduced: false });
  const reactId = React.useId();
  const scopeClass = `ctc-${reactId.replace(/[^a-zA-Z0-9]/g, "")}`;

  options.current.trail = trail;
  options.current.snow = snow;
  options.current.density = density;
  options.current.disabled = disabled;

  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      hostRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  const colorKey = colors.join("|");

  const draw = React.useCallback((now: number) => {
    const canvas = canvasRef.current;
    const bank = sprites.current;
    const ctx = canvas ? canvas.getContext("2d") : null;
    if (!canvas || !ctx || !bank) {
      frame.current = 0;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - clock.current) / 1000));
    clock.current = now;
    const ratio = canvas.width / Math.max(1, canvas.clientWidth);
    const floor = canvas.clientHeight + 30;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const alive: Particle[] = [];
    for (const item of particles.current) {
      item.age += dt;
      if (item.age >= item.life) continue;
      const t = item.age / item.life;
      let alpha = 1;
      let scale = item.size;
      if (item.kind === 0) {
        item.vy += 46 * dt;
        item.vx *= 1 - 2.2 * dt;
        item.x += item.vx * dt;
        item.y += item.vy * dt;
        item.rot += item.spin * dt;
        const pulse = Math.sin(Math.PI * t);
        alpha = Math.pow(pulse, 0.6) * (0.7 + 0.3 * Math.sin(item.phase + item.age * 17));
        scale = item.size * (0.55 + 0.45 * pulse);
      } else if (item.kind === 3) {
        alpha = (1 - t) * 0.7;
        scale = 10 + (item.size - 10) * (1 - Math.pow(1 - t, 3));
      } else {
        item.vy = Math.min(item.vy + 330 * dt, 60 + item.size * 6);
        item.vx += Math.sin(item.age * 2.6 + item.phase) * 60 * dt;
        item.vx *= 1 - 1.1 * dt;
        item.x += item.vx * dt;
        item.y += item.vy * dt;
        item.rot += item.spin * dt;
        if (item.y > floor) continue;
        alpha = Math.min(1, item.age / 0.07) * Math.min(1, (1 - t) / 0.3);
      }
      alive.push(item);
      if (alpha <= 0.01) continue;
      ctx.globalAlpha = Math.min(1, alpha);
      if (item.kind === 3) {
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        ctx.lineWidth = 1.6;
        ctx.strokeStyle = "rgb(255 255 255)";
        ctx.beginPath();
        ctx.arc(item.x, item.y, scale, 0, Math.PI * 2);
        ctx.stroke();
        continue;
      }
      const sprite = item.kind === 0 ? bank.sparks[item.tint % bank.sparks.length] : item.kind === 1 ? bank.dot : bank.flake;
      if (!sprite) continue;
      const cos = Math.cos(item.rot) * ratio;
      const sin = Math.sin(item.rot) * ratio;
      ctx.setTransform(cos, sin, -sin, cos, item.x * ratio, item.y * ratio);
      ctx.drawImage(sprite, -scale / 2, -scale / 2, scale, scale);
    }
    ctx.globalAlpha = 1;
    particles.current = alive;
    frame.current = alive.length > 0 ? requestAnimationFrame(draw) : 0;
  }, []);

  const wake = React.useCallback(() => {
    if (frame.current !== 0) return;
    clock.current = performance.now();
    frame.current = requestAnimationFrame(draw);
  }, [draw]);

  const push = React.useCallback((item: Particle) => {
    const list = particles.current;
    if (list.length >= MAX_PARTICLES) list.splice(0, list.length - MAX_PARTICLES + 1);
    list.push(item);
  }, []);

  const sparkle = React.useCallback(
    (x: number, y: number, dx: number, dy: number, boost: number) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 8 + Math.random() * 34 * boost;
      push({
        kind: 0,
        x: x + (Math.random() - 0.5) * 12,
        y: y + (Math.random() - 0.5) * 12,
        vx: Math.cos(angle) * speed - dx * 0.9,
        vy: Math.sin(angle) * speed - dy * 0.9 - 6,
        age: 0,
        life: 0.6 + Math.random() * 0.85,
        size: (13 + Math.random() * Math.random() * 30) * (0.8 + 0.2 * boost),
        rot: Math.random() * 0.6 - 0.3,
        spin: (Math.random() - 0.5) * 1.6,
        tint: Math.floor(Math.random() * 97),
        phase: Math.random() * 6.28,
      });
    },
    [push],
  );

  const flake = React.useCallback(
    (x: number, y: number, power: number) => {
      const angle = -Math.PI * (0.06 + Math.random() * 0.88);
      const speed = (110 + Math.random() * 470) * power;
      const crystal = Math.random() < 0.42;
      push({
        kind: crystal ? 2 : 1,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        age: 0,
        life: 2.3 + Math.random() * 1.7,
        size: crystal ? 12 + Math.random() * 13 : 4 + Math.random() * 6.5,
        rot: Math.random() * 6.28,
        spin: (Math.random() - 0.5) * 3.4,
        tint: 0,
        phase: Math.random() * 6.28,
      });
    },
    [push],
  );

  const moveTo = React.useCallback(
    (x: number, y: number) => {
      const state = options.current;
      const prev = last.current;
      if (state.disabled || state.reduced || !state.trail) {
        prev.x = x;
        prev.y = y;
        prev.seen = true;
        return;
      }
      if (!prev.seen) {
        prev.x = x;
        prev.y = y;
        prev.seen = true;
        return;
      }
      const dx = x - prev.x;
      const dy = y - prev.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 0.5) return;
      const step = 11 / Math.max(0.2, state.density);
      let travelled = prev.carry + dist;
      let made = 0;
      while (travelled >= step && made < 7) {
        travelled -= step;
        const k = 1 - travelled / dist;
        const clamped = Math.max(0, Math.min(1, k));
        sparkle(prev.x + dx * clamped, prev.y + dy * clamped, (dx / dist) * 14, (dy / dist) * 14, 1);
        made += 1;
      }
      prev.carry = made >= 7 ? 0 : travelled;
      prev.x = x;
      prev.y = y;
      if (made > 0) wake();
    },
    [sparkle, wake],
  );

  const burst = React.useCallback(
    (x: number, y: number) => {
      const state = options.current;
      if (state.disabled || state.reduced || !state.snow) return;
      const count = Math.round(34 * Math.max(0.3, state.density));
      for (let i = 0; i < count; i += 1) flake(x, y, 1);
      for (let i = 0; i < 9; i += 1) sparkle(x, y, 0, 0, 3.2);
      push({ kind: 3, x, y, vx: 0, vy: 0, age: 0, life: 0.6, size: 58, rot: 0, spin: 0, tint: 0, phase: 0 });
      wake();
    },
    [flake, sparkle, push, wake],
  );

  React.useEffect(() => {
    if (!apiRef) return;
    apiRef.current = { move: moveTo, click: burst };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, moveTo, burst]);

  React.useEffect(() => {
    sprites.current = { sparks: colorKey.split("|").map((color) => makeSpark(color)), flake: makeFlake(), dot: makeDot() };
  }, [colorKey]);

  React.useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    options.current.reduced = media.matches;
    const onMedia = () => {
      options.current.reduced = media.matches;
    };
    media.addEventListener("change", onMedia);
    const page = scope === "page";
    const resize = () => {
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const width = page ? window.innerWidth : host.clientWidth;
      const height = page ? window.innerHeight : host.clientHeight;
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    window.addEventListener("resize", resize);
    const point = (event: PointerEvent) => {
      if (page) return { x: event.clientX, y: event.clientY };
      const rect = host.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };
    const stopHold = () => {
      hold.current.down = false;
      window.clearInterval(hold.current.timer);
      hold.current.timer = 0;
    };
    const onMove = (event: PointerEvent) => {
      const at = point(event);
      hold.current.x = at.x;
      hold.current.y = at.y;
      moveTo(at.x, at.y);
    };
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const at = point(event);
      last.current = { x: at.x, y: at.y, seen: true, carry: 0 };
      burst(at.x, at.y);
      stopHold();
      hold.current.down = true;
      hold.current.x = at.x;
      hold.current.y = at.y;
      hold.current.timer = window.setInterval(() => {
        const state = options.current;
        if (!hold.current.down || state.disabled || state.reduced || !state.snow) return;
        flake(hold.current.x, hold.current.y, 0.8);
        flake(hold.current.x, hold.current.y, 0.55);
        wake();
      }, 60);
    };
    const onLeave = () => {
      last.current.seen = false;
      last.current.carry = 0;
    };
    const target: HTMLElement | Window = page ? window : host;
    target.addEventListener("pointermove", onMove as EventListener);
    target.addEventListener("pointerdown", onDown as EventListener);
    window.addEventListener("pointerup", stopHold);
    window.addEventListener("pointercancel", stopHold);
    window.addEventListener("blur", stopHold);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      media.removeEventListener("change", onMedia);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      target.removeEventListener("pointermove", onMove as EventListener);
      target.removeEventListener("pointerdown", onDown as EventListener);
      window.removeEventListener("pointerup", stopHold);
      window.removeEventListener("pointercancel", stopHold);
      window.removeEventListener("blur", stopHold);
      host.removeEventListener("pointerleave", onLeave);
      stopHold();
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      particles.current = [];
    };
  }, [scope, moveTo, burst, flake, wake]);

  React.useEffect(() => {
    if (scope !== "page" || disabled) return;
    const root = document.documentElement;
    root.classList.add(scopeClass);
    return () => root.classList.remove(scopeClass);
  }, [scope, disabled, scopeClass]);

  const css = disabled
    ? ""
    : `.${scopeClass},.${scopeClass} *{${cursorValue(cursors.default, "auto")}}` +
      (cursors.pointer ? `.${scopeClass} :is(${POINTER_TARGETS}),.${scopeClass} :is(${POINTER_TARGETS}) *{${cursorValue(cursors.pointer, "pointer")}}` : "") +
      (cursors.text ? `.${scopeClass} :is(${TEXT_TARGETS}){${cursorValue(cursors.text, "text")}}` : "");

  return (
    <div
      ref={setRefs}
      className={[scope === "area" ? scopeClass : "", className].filter(Boolean).join(" ")}
      style={{ position: "relative", ...style }}
      {...rest}
    >
      <style>{css}</style>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        data-ctc-canvas=""
        style={{ position: scope === "page" ? "fixed" : "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", zIndex: 2147483000 }}
      />
    </div>
  );
}

export default ChristmasTreeCursor;
