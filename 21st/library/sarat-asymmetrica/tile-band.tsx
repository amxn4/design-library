// Tile band: the canvas manager the three skins share. It sizes a canvas to the band's box, fits whole
// square tiles into it, paints them once and keeps them, and paints again only when something that
// changes the picture changes (the length, the wanted tile size, the pixel ratio, the register's look,
// the colours, the seed, the tones, the direction). There is no frame loop. The one thing that ever
// asks for frames is a tile being turned (playful only): a rAF runs for the half second of the turn
// and stops, and an idle band records zero frames.
import { readColors } from '../../../core/colors.js';
import { fitTiles, layBand, tileAt, turned, turnAngle, lift, TURN_MS, TURN_COOLDOWN_MS } from '../tile-band.core.js';
import { drawTile } from './paint.js';

const GLAZE = { ground: 'var(--sg-glaze, #FBF8EE)', blue: 'var(--sg-cobalt, #1B4A9B)', ink: 'var(--sg-cobalt, #1B4A9B)', wash: 'var(--sg-wash, #C4D3EF)', lemon: 'var(--sg-lemon, #F2C94C)', leaf: 'var(--sg-leaf, #4F8A3A)' };
// a hairline has to be seen on the page, so it follows the theme; a glazed tile keeps its own colours
const LINE = { ink: 'light-dark(var(--sg-cobalt, #1B4A9B), var(--sg-cobalt-bright, #8FB2F2))' };

/**
 * @param {HTMLElement} host
 * @param {object} ctx the component context (motion, visible)
 * @param {{ look: 'line'|'glaze', turns: boolean }} how
 */
export function mountBand(host, ctx, { look, turns }) {
  const doc = host.ownerDocument, win = doc.defaultView;
  const canvas = doc.createElement('canvas');
  canvas.className = 'sg-tile-band-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  host.append(canvas);
  const g = canvas.getContext('2d');
  let key = '', s = null, state = {}, raf = 0, last = -1;
  const turning = new Map(), restedAt = new Map();

  /** The tile size the page asked for, in CSS pixels: --sg-tile-size may be rem, em, vw or a calc. */
  function wanted() {
    const probe = doc.createElement('i');
    probe.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;width:${win.getComputedStyle(host).getPropertyValue('--sg-tile-size').trim() || '4rem'}`;
    host.append(probe);
    const w = probe.getBoundingClientRect().width;
    probe.remove();
    return w || 64;
  }

  function paint(force = false) {
    const vertical = state.vertical, length = vertical ? host.clientHeight : host.clientWidth, want = wanted(), dpr = win.devicePixelRatio || 1;
    const { count, size } = fitTiles(length, want);
    const k = [length, want, dpr, look, state.tones, state.seed, vertical].join('|');
    if (!count || (k === key && !force)) return;
    key = k;
    finish();
    host.style.setProperty('--sg-tile-fit', `${size}px`); // the tiles stay square: the band's thickness is the tile
    const S = Math.round(size * dpr), along = Math.round(length * dpr);
    canvas.width = vertical ? S : along; canvas.height = vertical ? along : S;
    const colors = readColors(host, look === 'glaze' ? GLAZE : { ...GLAZE, ...LINE });
    const tiles = layBand(state.seed, count);
    const cell = i => { const a = Math.round(i * size * dpr), b = Math.round((i + 1) * size * dpr); return { x: vertical ? 0 : a, y: vertical ? a : 0, size: Math.max(1, Math.min(b - a, S)) }; };
    s = { tiles, count, size, vertical, dpr, colors, cell };
    tiles.forEach((t, i) => drawTile(g, t, { ...cell(i), look, colors, tones: state.tones, vertical, dpr }));
    host.dataset.painted = String(count);
  }

  // ── turning a tile (playful) ────────────────────────────────────────────
  function frame(now) {
    raf = 0;
    for (const [i, a] of turning) {
      const p = (now - a.t0) / TURN_MS, c = s.cell(i);
      g.clearRect(c.x, c.y, c.size, c.size);
      if (p >= 1) { s.tiles[i] = turned(a.from); turning.delete(i); restedAt.set(i, now); drawTile(g, s.tiles[i], { ...c, look, colors: s.colors, tones: state.tones, vertical: s.vertical, dpr: s.dpr }); }
      else drawTile(g, a.from, { ...c, look, colors: s.colors, tones: state.tones, vertical: s.vertical, dpr: s.dpr, angle: turnAngle(p) * (a.span / 90), lift: lift(p) });
    }
    if (turning.size) raf = win.requestAnimationFrame(frame);
  }
  function turn(i) {
    const now = win.performance.now();
    if (!s || i < 0 || turning.has(i) || now - (restedAt.get(i) ?? -1e9) < TURN_COOLDOWN_MS) return;
    turning.set(i, { t0: now, from: s.tiles[i], span: s.tiles[i].motif === 'vine' ? 180 : 90 });
    if (!raf) raf = win.requestAnimationFrame(frame);
  }
  /** Settle every tile at once: the turn is over, nothing is left half done. */
  function finish() {
    win.cancelAnimationFrame(raf); raf = 0;
    for (const [i, a] of turning) { s.tiles[i] = turned(a.from); const c = s.cell(i); g.clearRect(c.x, c.y, c.size, c.size); drawTile(g, s.tiles[i], { ...c, look, colors: s.colors, tones: state.tones, vertical: s.vertical, dpr: s.dpr }); }
    turning.clear();
  }
  const at = ev => { const r = canvas.getBoundingClientRect(); return tileAt(ev.clientX - r.left, ev.clientY - r.top, s?.size ?? 0, s?.count ?? 0, s?.vertical); };
  const onMove = ev => { if (ev.pointerType === 'touch') return; const i = at(ev); if (i !== last) { last = i; turn(i); } };
  const onDown = ev => turn(at(ev));
  const onLeave = () => { last = -1; };
  const listen = on => {
    const f = on ? 'addEventListener' : 'removeEventListener';
    canvas[f]('pointermove', onMove); canvas[f]('pointerdown', onDown); canvas[f]('pointerleave', onLeave);
  };
  let listening = false;

  const ro = new ResizeObserver(() => paint());
  ro.observe(host);
  const dprQuery = win.matchMedia?.(`(resolution: ${win.devicePixelRatio || 1}dppx)`);
  const onDpr = () => paint();
  dprQuery?.addEventListener?.('change', onDpr);

  return {
    update(next) {
      state = next;
      host.dataset.motion = ctx.motion;
      const want = turns && ctx.motion !== 'still';
      if (want !== listening) { listening = want; listen(want); }
      if (!next.visible) finish();
      paint();
    },
    restyle() { paint(true); },
    destroy() {
      win.cancelAnimationFrame(raf); ro.disconnect(); dprQuery?.removeEventListener?.('change', onDpr);
      if (listening) listen(false);
      canvas.remove();
      host.style.removeProperty('--sg-tile-fit');
      delete host.dataset.painted; delete host.dataset.motion;
    },
  };
}
// Tile band: the painter. One function, drawTile, paints one tile into a cell of a 2D canvas:
// 'line' is the quiet look (cobalt hairline, flat, no fills) and 'glaze' is the warm and playful
// look (a glazed white tile, brush-painted cobalt with a bleed of pigment under each stroke, the
// pooling of the glaze at its edges, a sheen, a bevel and a fine crackle). A tile is a pure function
// of its spec (layBand's seeded numbers), so painting it again, as a turning tile is painted
// every frame, gives the same tile.
import { grainPattern } from '../../../engine/src/paper.js';
import { motif, pigmentOf, crackle, turnOf } from '../tile-band.core.js';

const rad = d => (d * Math.PI) / 180;
const ALPHA = { blue: 0.93, wash: 0.8, lemon: 0.96, leaf: 0.92 };

/**
 * @param {CanvasRenderingContext2D} g
 * @param {object} tile one tile of layBand()
 * @param {{ x: number, y: number, size: number, look: 'line'|'glaze', colors: Record<string,string>, tones: string,
 *   vertical: boolean, dpr: number, angle?: number, lift?: number }} o device pixels throughout
 *   `angle` is extra degrees of an unfinished turn; `lift` (0 to 1) shrinks the art as it is picked up.
 */
export function drawTile(g, tile, { x, y, size, look, colors, tones, vertical, dpr, angle = 0, lift = 0 }) {
  const k = size / 100, glaze = look === 'glaze';
  g.save();
  g.translate(x, y);
  g.beginPath(); g.rect(0, 0, size, size); g.clip();
  if (glaze) ground(g, tile, size, colors, dpr);

  // the art: set down a hair off true, as a hand does, and turned as the tile is turned
  g.save();
  const sc = tile.scale * (1 - 0.12 * lift);
  g.translate(size / 2 + tile.dx * k, size / 2 + tile.dy * k);
  g.rotate(rad(turnOf(tile, vertical) * 90 + tile.rot + angle));
  g.scale(k * sc, k * sc);
  g.translate(-50, -50);
  g.lineJoin = 'round'; g.lineCap = 'round';
  const hair = dpr / (k * sc);
  for (const l of motif(tile.motif)) {
    const role = pigmentOf(l.role, tones), p = new Path2D(l.d);
    if (!glaze) {
      if (role === 'ground') continue;
      g.lineWidth = hair; g.strokeStyle = colors.ink; g.stroke(p);
      continue;
    }
    if (role === 'ground') { g.fillStyle = colors.ground; g.fill(p); g.lineWidth = 0.9 * tile.weight; g.strokeStyle = colors.ink; g.globalAlpha = 0.85; g.stroke(p); g.globalAlpha = 1; continue; }
    if (l.mode === 'stroke') {
      g.strokeStyle = colors.blue;
      g.globalAlpha = 0.16; g.lineWidth = l.w * 1.7 * tile.weight; g.stroke(p);
      g.globalAlpha = 0.95; g.lineWidth = l.w * tile.weight; g.stroke(p);
      g.globalAlpha = 1;
      continue;
    }
    const pigment = colors[role] ?? colors.blue;
    g.fillStyle = pigment; g.strokeStyle = pigment;
    g.globalAlpha = 0.18; g.lineWidth = 2.6 * tile.weight; g.stroke(p);   // the pigment bled under the brush
    g.globalAlpha = ALPHA[role] ?? 0.9; g.fill(p);
    g.globalAlpha = 0.9; g.lineWidth = 1.05 * tile.weight; g.strokeStyle = colors.ink; g.stroke(p);
    g.globalAlpha = 1;
  }
  g.restore();

  if (glaze) over(g, tile, size, k, dpr);
  else { g.lineWidth = dpr; g.strokeStyle = colors.ink; g.globalAlpha = 0.4; g.strokeRect(dpr / 2, dpr / 2, size - dpr, size - dpr); g.globalAlpha = 1; }
  g.restore();
}

/** The glazed body of the tile: white with a little give in its tone, grain, and a pooling at the edges. */
function ground(g, tile, size, colors, dpr) {
  g.fillStyle = colors.ground; g.fillRect(0, 0, size, size);
  g.fillStyle = tile.tint > 0 ? `rgba(255,252,236,${0.35 * tile.tint})` : `rgba(120,140,190,${-0.09 * tile.tint})`;
  g.fillRect(0, 0, size, size);
  g.globalAlpha = 0.05; g.fillStyle = grainPattern(g, colors.ink, { lo: 0, hi: 0.7 }); g.fillRect(0, 0, size, size); g.globalAlpha = 1;
  const pool = g.createRadialGradient(size / 2, size / 2, size * 0.28, size / 2, size / 2, size * 0.78);
  pool.addColorStop(0, 'rgba(60,90,160,0)'); pool.addColorStop(1, `rgba(60,90,160,${0.05 + 0.1 * tile.pool})`);
  g.fillStyle = pool; g.fillRect(0, 0, size, size);
}

/** What lies over the painting: the crackle in the glaze, the sheen, the bevel and the grout. */
function over(g, tile, size, k, dpr) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  const cracks = crackle(tile.crackle, { cracks: 2 + Math.round(tile.pool * 2) });
  for (const [pass, off, style, w] of [[0, 0, 'rgba(70,62,48,0.3)', 0.8], [1, 0.9, 'rgba(255,255,255,0.5)', 0.7]]) {
    g.strokeStyle = style; g.lineWidth = w * dpr;
    for (const line of cracks) {
      g.beginPath();
      line.forEach(([px, py], i) => (i ? g.lineTo(px * k + off * pass * dpr, py * k + off * pass * dpr) : g.moveTo(px * k + off * pass * dpr, py * k + off * pass * dpr)));
      g.stroke();
    }
  }
  const sheen = g.createLinearGradient(0, 0, size, size);
  sheen.addColorStop(0, 'rgba(255,255,255,0.3)'); sheen.addColorStop(0.45, 'rgba(255,255,255,0)'); sheen.addColorStop(1, 'rgba(30,50,110,0.07)');
  g.fillStyle = sheen; g.fillRect(0, 0, size, size);
  const e = Math.max(1, dpr * 1.2);
  g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(0, 0, size, e); g.fillRect(0, 0, e, size);
  g.fillStyle = 'rgba(40,60,110,0.22)'; g.fillRect(0, size - e, size, e); g.fillRect(size - e, 0, e, size);
}
// Playful: the warm glaze, and a tile turns a quarter when the pointer passes over it or a finger taps it,
// swings a little past and settles. A half second of frames for the turn, none otherwise.
import { mountBand } from './band.js';

export const mount = (host, ctx) => mountBand(host, ctx, { look: 'glaze', turns: true });
// Quiet: a cobalt hairline on the page, flat. The tiles are drawn as line art, once, and nothing moves.
import { mountBand } from './band.js';

export const mount = (host, ctx) => mountBand(host, ctx, { look: 'line', turns: false });
// Warm: a hand-painted glaze, once. White tiles, cobalt brushwork with a bleed under each stroke, pooled
// edges, a sheen, a bevel and a crackle. Still.
import { mountBand } from './band.js';

export const mount = (host, ctx) => mountBand(host, ctx, { look: 'glaze', turns: false });
// Tile band: the pure core. Runs in Node.
//
// A band of hand-painted tiles for a border or a divider, in the tradition of
// Goa's azulejo (the blue-and-white tiles of its Portuguese-era houses) and its
// majolica cousin (cobalt, lemon yellow and leaf green). Four motifs, geometric
// and floral only: a rosette, a quatrefoil, quarter-circle corners and a vine.
// Everything here is data: path strings in a 100 by 100 box, a seeded layout, a
// turn's easing. The painter in skins/ turns it into pixels.

import { rng } from '../../engine/src/rng.js';

export const MOTIFS = ['rosette', 'quatrefoil', 'corner', 'vine'];
export const TONES = ['azulejo', 'majolica'];
/** How long a tile takes to turn a quarter, and the pause before the same tile may turn again. */
export const TURN_MS = 520;
export const TURN_COOLDOWN_MS = 160;

const r2 = n => +n.toFixed(2);
const rad = deg => (deg * Math.PI) / 180;

/** A circle as a closed path. */
const circle = (cx, cy, r) => `M${r2(cx + r)} ${r2(cy)}A${r} ${r} 0 1 0 ${r2(cx - r)} ${r2(cy)}A${r} ${r} 0 1 0 ${r2(cx + r)} ${r2(cy)}Z`;

/** A petal or leaf: a lens from (cx, cy) `from` away along `deg` to `to` away, `w` wide at its belly. */
function petal(cx, cy, deg, from, to, w) {
  const a = rad(deg), ux = Math.cos(a), uy = Math.sin(a), px = -uy, py = ux;
  const p = d => [cx + ux * d, cy + uy * d];
  const [bx, by] = p(from), [tx, ty] = p(to), [mx, my] = p((from + to) / 2);
  return `M${r2(bx)} ${r2(by)}Q${r2(mx + px * w * 2)} ${r2(my + py * w * 2)} ${r2(tx)} ${r2(ty)}Q${r2(mx - px * w * 2)} ${r2(my - py * w * 2)} ${r2(bx)} ${r2(by)}Z`;
}
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
/** A quarter disc of radius r in a corner of the tile. */
const fan = (corner, r) => ({
  tl: `M0 0H${r}A${r} ${r} 0 0 1 0 ${r}Z`, tr: `M100 0V${r}A${r} ${r} 0 0 1 ${100 - r} 0Z`,
  br: `M100 100H${100 - r}A${r} ${r} 0 0 1 100 ${100 - r}Z`, bl: `M0 100V${100 - r}A${r} ${r} 0 0 1 ${r} 100Z`,
})[corner];

/**
 * A layer is one thing the brush does: `d` is a path in the 100 by 100 tile, `mode` is 'fill'
 * (filled, then outlined in ink) or 'stroke' (a line of `w` units), and `role` says which
 * pigment: 'blue' (cobalt), 'wash' (a pale cobalt wash), 'lemon' and 'leaf' (the majolica
 * pigments, which a blue-and-white tile paints as wash and blue), 'ground' (the glaze) or
 * 'ink' (cobalt line).
 * @typedef {{ d: string, mode: 'fill'|'stroke', role: string, w?: number }} Layer
 */

/** @returns {Layer[]} */
const LAYERS = {
  rosette: () => [
    ...['tl', 'tr', 'br', 'bl'].map(c => ({ d: fan(c, 17), mode: 'fill', role: 'wash' })),
    { d: circle(50, 50, 44), mode: 'stroke', role: 'ink', w: 1.1 },
    ...range(8, k => ({ d: petal(50, 50, k * 45 + 22.5, 9, 40, 7), mode: 'fill', role: 'blue' })),
    ...range(8, k => ({ d: petal(50, 50, k * 45, 8, 26, 4.2), mode: 'fill', role: 'wash' })),
    { d: circle(50, 50, 8), mode: 'fill', role: 'lemon' },
    { d: circle(50, 50, 2.6), mode: 'fill', role: 'blue' },
    ...[[9, 9], [91, 9], [91, 91], [9, 91]].map(([x, y]) => ({ d: circle(x, y, 2.4), mode: 'fill', role: 'blue' })),
  ],
  quatrefoil: () => [
    ...[[18, 18], [82, 18], [82, 82], [18, 82]].map(([x, y]) => ({ d: `M${x} ${y}L${x + (x < 50 ? 14 : -14)} ${y + (y < 50 ? 14 : -14)}`, mode: 'stroke', role: 'ink', w: 1.4 })),
    ...[[50, 33], [67, 50], [50, 67], [33, 50]].map(([x, y]) => ({ d: circle(x, y, 17), mode: 'fill', role: 'blue' })),
    ...[[50, 33], [67, 50], [50, 67], [33, 50]].map(([x, y]) => ({ d: circle(x, y, 8.5), mode: 'fill', role: 'wash' })),
    { d: 'M50 38L62 50L50 62L38 50Z', mode: 'fill', role: 'lemon' },
    ...[[11, 11], [89, 11], [89, 89], [11, 89]].map(([x, y]) => ({ d: circle(x, y, 5), mode: 'fill', role: 'lemon' })),
    ...[[11, 11], [89, 11], [89, 89], [11, 89]].map(([x, y]) => ({ d: circle(x, y, 1.8), mode: 'fill', role: 'blue' })),
  ],
  corner: () => [
    { d: fan('tl', 47), mode: 'fill', role: 'blue' },
    { d: fan('tl', 37), mode: 'fill', role: 'ground' },
    { d: fan('tl', 27), mode: 'fill', role: 'wash' },
    { d: fan('tl', 17), mode: 'fill', role: 'blue' },
    { d: fan('tl', 8), mode: 'fill', role: 'lemon' },
    { d: fan('br', 27), mode: 'fill', role: 'blue' },
    { d: fan('br', 19), mode: 'fill', role: 'wash' },
    { d: fan('br', 10), mode: 'fill', role: 'lemon' },
    { d: circle(50, 50, 4.5), mode: 'fill', role: 'lemon' },
    { d: circle(76, 24, 3), mode: 'fill', role: 'blue' },
    { d: circle(24, 76, 3), mode: 'fill', role: 'blue' },
  ],
  vine: () => [
    { d: 'M0 50C22 20 38 20 50 50S78 80 100 50', mode: 'stroke', role: 'ink', w: 3.4 },
    ...[[24, 36, -75, 20], [41, 27, -25, 17], [59, 73, 105, 20], [76, 64, 155, 17]].map(([x, y, a, l]) => ({ d: petal(x, y, a, 0, l, 4.6), mode: 'fill', role: 'leaf' })),
    ...range(6, k => ({ d: petal(50, 50, k * 60 + 15, 4, 13, 3.4), mode: 'fill', role: 'wash' })),
    { d: circle(50, 50, 4), mode: 'fill', role: 'lemon' },
    { d: 'M14 64Q4 70 10 78T18 76', mode: 'stroke', role: 'ink', w: 1.7 },
    { d: 'M86 36Q96 30 90 22T82 24', mode: 'stroke', role: 'ink', w: 1.7 },
  ],
};

/** The layers of one motif. Throws for a name that is not one of the four. */
export function motif(name) {
  if (!LAYERS[name]) throw new Error(`tile-band: "${name}" is not a motif (${MOTIFS.join(', ')}).`);
  return LAYERS[name]();
}

/**
 * Which pigment a role is painted in, for a tone. A blue-and-white tile has no lemon and no
 * leaf: lemon becomes the pale wash and leaf becomes cobalt. Majolica keeps them.
 * @param {'azulejo'|'majolica'} tones
 */
export const pigmentOf = (role, tones = 'azulejo') => (tones === 'majolica' ? role : role === 'lemon' ? 'wash' : role === 'leaf' ? 'blue' : role);

// ── fitting and laying ───────────────────────────────────────────────────

/**
 * Whole tiles along a band: `wanted` is the tile size you would like, `length` the room along the band.
 * The tiles are stretched or squeezed a little so none is cut, and they stay square.
 * @returns {{ count: number, size: number }}
 */
export function fitTiles(length, wanted) {
  if (!(length > 0) || !(wanted > 0)) return { count: 0, size: 0 };
  const count = Math.max(1, Math.round(length / wanted));
  return { count, size: length / count };
}

/**
 * The tiles of a band, from a seed. A hand laying a border alternates two designs and now
 * and then sets a third; so does this: two motifs chosen from the four alternate along the
 * band, an accent tile of another motif turns up every six to nine, and no two neighbours are
 * ever the same motif at the same turn. Each tile also carries what makes it hand-painted: a
 * small misregistration, a brush weight, a pooling of pigment, its own crackle seed.
 * A vine joins its neighbours across the tile edge, so it only ever turns half-turns.
 * @returns {{ i: number, motif: string, turn: number, dx: number, dy: number, rot: number, scale: number, weight: number, pool: number, tint: number, crackle: string }[]}
 */
export function layBand(seed, count) {
  const r = rng(`tile-band:${seed}`);
  const first = r.int(0, 3), a = MOTIFS[first], b = MOTIFS[(first + r.int(1, 3)) % 4];
  const others = MOTIFS.filter(m => m !== a && m !== b);
  let nextAccent = r.int(4, 6);
  const tiles = [];
  for (let i = 0; i < count; i++) {
    let name = i % 2 ? b : a;
    if (i === nextAccent) { name = r.pick(others); nextAccent += r.int(6, 9); }
    let turn = name === 'vine' ? r.pick([0, 2]) : r.int(0, 3);
    const prev = tiles[i - 1];
    if (prev && prev.motif === name && prev.turn === turn) turn = name === 'vine' ? (turn + 2) % 4 : (turn + 1) % 4;
    tiles.push({
      i, motif: name, turn,
      dx: r2(r.range(-1.2, 1.2)), dy: r2(r.range(-1.2, 1.2)), rot: r2(r.range(-1.1, 1.1)), scale: r2(r.range(0.985, 1.015)),
      weight: r2(r.range(0.88, 1.14)), pool: r2(r.range(0, 1)), tint: r2(r.range(-1, 1)), crackle: `${seed}:${i}`,
    });
  }
  return tiles;
}

/** The turn a painter should apply: the tile's own quarter-turns, plus one if the band runs down the page. */
export const turnOf = (tile, vertical = false) => (tile.turn + (vertical ? 1 : 0)) % 4;

/** Turn a tile a quarter. A vine, which must keep joining its neighbours, turns a half. */
export const turned = tile => ({ ...tile, turn: (tile.turn + (tile.motif === 'vine' ? 2 : 1)) % 4 });

// ── hand-painted ─────────────────────────────────────────────────────────

/**
 * Crackle: a few fine cracks of the glaze, each a short wandering line from the edge of the tile
 * that now and then forks. Polylines in the 100 by 100 tile.
 * @returns {number[][][]} cracks, each a list of [x, y]
 */
export function crackle(seed, { cracks = 3 } = {}) {
  const r = rng(`crackle:${seed}`), out = [];
  const walk = (x, y, a, steps, depth) => {
    const pts = [[r2(x), r2(y)]];
    for (let s = 0; s < steps; s++) {
      a += r.range(-0.7, 0.7);
      x += Math.cos(a) * r.range(5, 9); y += Math.sin(a) * r.range(5, 9);
      pts.push([r2(x), r2(y)]);
      if (depth < 1 && s > 1 && r.chance(0.22)) out.push(walk(x, y, a + (r.chance(0.5) ? 1 : -1) * r.range(0.8, 1.3), Math.max(2, steps - s - 1), depth + 1));
      if (x < -2 || x > 102 || y < -2 || y > 102) break;
    }
    return pts;
  };
  for (let k = 0; k < cracks; k++) {
    const edge = r.int(0, 3), t = r.range(12, 88);
    const [x, y] = [[t, 0], [100, t], [t, 100], [0, t]][edge];
    out.unshift(walk(x, y, rad(edge * 90 + 90 + r.range(-35, 35)), r.int(4, 8), 0));
  }
  return out;
}

// ── pointing and turning ─────────────────────────────────────────────────

/**
 * The tile under a point on a band, or -1: `x` and `y` are CSS pixels inside the band, `size` the
 * tile size, `count` how many tiles there are.
 */
export function tileAt(x, y, size, count, vertical = false) {
  if (!(size > 0)) return -1;
  const along = vertical ? y : x, across = vertical ? x : y;
  if (along < 0 || across < 0 || across >= size) return -1;
  const i = Math.floor(along / size);
  return i >= 0 && i < count ? i : -1;
}

/**
 * The angle, in degrees, of a tile `p` (0 to 1) of the way through its quarter-turn. It sets off
 * slowly, swings a little past the quarter and settles back onto exactly 90, like a tile set down
 * on wet mortar: the overshoot is about 8 percent, and the last value is 90 and not a fraction under.
 */
export function turnAngle(p) {
  if (!(p > 0)) return 0;
  if (p >= 1) return 90;
  const c1 = 1.9, c3 = c1 + 1, q = p - 1;
  return 90 * (1 + c3 * q * q * q + c1 * q * q);
}

/** How far a turning tile is lifted: 0 at rest, up to 1 in the middle of the turn, 0 again at the end. */
export const lift = p => (p > 0 && p < 1 ? Math.sin(Math.PI * p) : 0);
/* <sg-tile-band>. Without JavaScript this is a cobalt hairline (the <hr>, or a rule down the side). With it,
   a canvas of painted tiles lies over the band's box. The thickness of the band is one tile: --sg-tile-size
   is the tile you would like, and the element sets --sg-tile-fit to the size that makes whole square tiles
   fit its length. */

sg-tile-band {
  --sg-tile-size: 4rem;
  display: block;
  position: relative;
  max-width: 100%;
  color: var(--sg-text);
}
@media (max-width: 30rem) { sg-tile-band { --sg-tile-size: 3.25rem; } }
sg-tile-band[hidden] { display: none; }

/* the plain look: a cobalt hairline */
sg-tile-band > hr { margin: 0; border: 0; border-top: var(--sg-hairline) solid var(--sg-cobalt, light-dark(#1B4A9B, #8FB2F2)); }
sg-tile-band[orientation="vertical"]:not([data-skin]) { min-height: 8rem; border-inline-start: var(--sg-hairline) solid var(--sg-cobalt, light-dark(#1B4A9B, #8FB2F2)); width: 0; }

/* the painted look */
sg-tile-band[data-skin] { block-size: var(--sg-tile-fit, var(--sg-tile-size)); }
sg-tile-band[data-skin] > hr {
  position: absolute; width: 1px; height: 1px; margin: -1px; padding: 0; overflow: hidden; clip-path: inset(50%); border: 0;
}
sg-tile-band[orientation="vertical"] { display: block; align-self: stretch; }
sg-tile-band[orientation="vertical"][data-skin] { block-size: auto; inline-size: var(--sg-tile-fit, var(--sg-tile-size)); min-block-size: 12rem; }
sg-tile-band .sg-tile-band-canvas { position: absolute; inset: 0; display: block; inline-size: 100%; block-size: 100%; pointer-events: none; }
/* a glazed tile stands a hair proud of the wall */
sg-tile-band:is([data-skin="warm"], [data-skin="playful"]) .sg-tile-band-canvas { filter: drop-shadow(0 1px 1px color-mix(in oklch, var(--sg-shadow) 40%, transparent)); }
/* playful: the tiles answer a pointer or a finger, as long as motion is allowed */
sg-tile-band[data-skin="playful"][data-motion="full"] .sg-tile-band-canvas { pointer-events: auto; touch-action: manipulation; }

@media (forced-colors: active) {
  sg-tile-band[data-skin] > hr { position: static; width: auto; height: auto; margin: 0; clip-path: none; border-top: 2px solid CanvasText; }
  sg-tile-band[data-skin] .sg-tile-band-canvas { display: none; }
  sg-tile-band[data-skin] { block-size: auto; }
}
# Tile band

`<sg-tile-band>` renders a hand-painted tile band for borders or section dividers. As a layout-sized decoration rather than an animated scene, it paints once onto canvas and stops.

## Markup

```html
<sg-tile-band></sg-tile-band>
<sg-tile-band tones="majolica" seed="church"><hr></sg-tile-band>
<sg-tile-band orientation="vertical" style="height: 20rem"></sg-tile-band>
```

Placing an `<hr>` inside turns it into a semantic separator for assistive technology and provides a cobalt-hairline fallback; without an `<hr>`, the band is `aria-hidden`.

## Attributes and sizing

| Attribute | Values | Default |
|---|---|---|
| `tones` | `azulejo` (blue and white), `majolica` (cobalt, lemon, leaf green) | `azulejo` |
| `seed` | any text or number: the same seed lays the same tiles | `azulejo` |
| `orientation` | `horizontal`, `vertical` | `horizontal` |
| `register` | `quiet`, `warm`, `playful` | inherited |

`--sg-tile-size` is the tile you would like (default 4rem, 3.25rem on a phone). The band fits whole square tiles to its length and sets `--sg-tile-fit` to the size that makes them fit, which is also its thickness. A vertical band needs a height: give it one, or let a grid or flex parent stretch it (it has a minimum of 12rem).

## The motifs

Four, geometric and floral only: a **rosette** (petals and corner fans), a **quatrefoil** (four lobes and a diamond), **corners** (quarter-circle rings) and a **vine** (a stem that runs edge to edge so neighbouring vines join). Two alternate along the band, an accent of another turns up every six to nine, and no two neighbours are alike. No figures and no religious symbols.

## Registers

| | Look |
|---|---|
| quiet | a cobalt hairline on the page, flat: line art only, no fills, following the theme (lighter cobalt at night) |
| warm | a hand-painted glaze: white tiles that keep their colours by day and night, brushwork with a bleed under each stroke, glaze pooled at the edges, a sheen, a bevel, a fine crackle, and each tile a hair off true |
| playful | warm, and a tile turns a quarter when a pointer passes over it or a finger taps it, swings a little past and settles |

Under reduced motion nothing turns. The colours come from `--sg-cobalt`, `--sg-wash`, `--sg-lemon`, `--sg-leaf` and `--sg-glaze` (the `azulejo` palette defines them) and fall back to the same values on any other palette.

## No idle frames

The band repaints only when something that changes the picture changes: its length, the wanted size, the pixel ratio, the register's look, the colours, the seed, the tones or the direction. A turn runs a `requestAnimationFrame` for about half a second and stops. An idle band records zero frames.

## Registry

`motif: { origin: "goa", tier: "everyday", gloss: "Azulejo: the painted tiles of Goa's Portuguese-era houses and churches; majolica is its Mediterranean cousin." }`

## Accessibility

- Decoration is hidden from assistive technology; a divider is a real `<hr>`.
- Turning a tile is a pointer/touch flourish with no control semantics, so it stays out of the tab order.
- High-contrast mode replaces the canvas with a plain line.

### Conformance (WCAG 2.2 AA)

| Criterion | Status | How it was checked |
|---|---|---|
| 1.1.1 Non-text content | Meets | A band is decoration and is hidden from assistive technology: `packages/components/tile-band/tile-band.check.mjs`, "<register>: a decoration is aria-hidden; the divider keeps its <hr>". `packages/components/tile-band/tile-band.js` sets `aria-hidden="true"` on the element when it has no native `<hr>`, and the canvas is `aria-hidden` (`skins/band.js`). |
| 1.3.1 Info and relationships | Meets | Divider bands keep the native `<hr>` separator for assistive technology (collapsed visually once the canvas paints, or rendered as a cobalt hairline with JS off: `tile-band.check.mjs`). |
| 1.4.1 Use of color | Not applicable | The band carries no meaning, in colour or otherwise. |
| 1.4.3 Contrast (minimum) | Not applicable | Contains no text; `tile-band.check.mjs` verifies 0 axe violations across all registers, themes, palettes, and static HTML. |
| 1.4.4 Resize text | Meets | Manual test, 2026-10-07: demo with the root font size at 200 percent at 1280 px, three registers, nothing wider than the screen (throwaway Playwright script). The band is painted to whole square tiles at the size of its box and repainted when it changes (`tile-band.check.mjs`, "every band is painted with whole square tiles"). |
| 1.4.10 Reflow | Meets | `tile-band.check.mjs`: "at 390 px the page does not scroll sideways". Manual test, 2026-10-07: the demo at 320 CSS px, three registers, page width 320 (throwaway Playwright script). |
| 1.4.11 Non-text contrast | Not applicable | The band is pure decoration, hidden from assistive technology, and nothing in the page depends on seeing it. |
| 1.4.12 Text spacing | Not applicable | The band holds no text. Manual test, 2026-10-07: the WCAG text-spacing values injected on the demo, three registers, page width 320, no change (throwaway Playwright script). |
| 4.1.2 Name, role, value | Meets | The band exposes no name, role, or state: decorations are `aria-hidden` and dividers use an `<hr>` (`tile-band.check.mjs`, "a decoration is aria-hidden; the divider keeps its <hr>"). Playful tile turns are pointer/touch flourishes with no control semantics or tab stop. axe: 0 violations in every register, light and dark, in each palette and with JavaScript off. |

**The page author owns:**

- Whether a band is a divider (an `<hr>` inside it) or pure decoration, and keeping meaning out of it: nothing a reader needs may live only in a tile pattern.
- Not relying on the playful tile turn to show anything; it answers a pointer or a touch and nothing else.
// <sg-tile-band>: a band of hand-painted tiles for a border or a divider: Goan azulejo, the blue-and-white
// tiles of the Portuguese-era houses and churches, and its majolica cousin (cobalt, lemon and leaf green).
// Four motifs (a rosette, a quatrefoil, quarter-circle corners, a vine), geometric and floral only, laid from
// a seed. Painted once on a canvas and kept; there is no frame loop. It runs along the page or down it.
//
//   <sg-tile-band></sg-tile-band>                      a decoration: aria-hidden
//   <sg-tile-band><hr></sg-tile-band>                  a divider: the <hr> is the separator, and is the cobalt line without JavaScript
//   <sg-tile-band tones="majolica" seed="church"></sg-tile-band>
//   <sg-tile-band orientation="vertical" style="height: 20rem"></sg-tile-band>
//
// Attributes: tones (azulejo | majolica, default azulejo), seed, orientation (horizontal | vertical),
// register. Size: --sg-tile-size (default 4rem, 3.25rem on a phone) is the tile you would like; the band fits
// whole square tiles to its length and sets its own thickness to match.

import { SgElement, defineComponent } from '../../core/component.js';
import { TONES } from './tile-band.core.js';

export class SgTileBand extends SgElement {
  static native = 'hr';
  static observedAttributes = ['register', 'seed', 'tones', 'orientation'];
  static skins = {
    quiet: () => import('./skins/quiet.js'),
    warm: () => import('./skins/warm.js'),
    playful: () => import('./skins/playful.js'),
  };

  connected() {
    // with an <hr> in it the band is a divider and says so; without one it is only decoration
    if (!this.native) this.setAttribute('aria-hidden', 'true');
  }

  state() {
    const tones = this.getAttribute('tones');
    return {
      seed: this.getAttribute('seed') || 'azulejo',
      tones: TONES.includes(tones) ? tones : 'azulejo',
      vertical: this.getAttribute('orientation') === 'vertical',
      motion: this.motion,
      visible: this.visible,
    };
  }
}

defineComponent('sg-tile-band', SgTileBand);
# Tile band

*A hand-painted border or section divider: for a restaurant's menu, a homestay's page, a shop's footer, an event page that wants to feel like Goa and not like a template.*

Goan azulejo (the blue-and-white painted tiles of the Portuguese-era houses and churches) with its majolica cousin (cobalt, lemon yellow and leaf green). Geometric and floral only.

```html
<link rel="stylesheet" href="susegad/components/tile-band/tile-band.css">
<script type="module" src="susegad/components/tile-band/tile-band.js"></script>

<sg-tile-band></sg-tile-band>                              <!-- decoration -->
<sg-tile-band tones="majolica" seed="church"><hr></sg-tile-band>  <!-- a divider: the hr is the separator -->
<sg-tile-band orientation="vertical" style="height: 20rem"></sg-tile-band>
```

## The prompt

Make a band of hand-painted tiles as a web component, for a border or a divider, in the tradition of Goan azulejo. Lay square tiles along the band, as many as fit whole (a wanted tile size from a CSS custom property, stretched a little so none is cut), either across the page or down it, and make the band as thick as one tile. Make a small family of tile motifs, geometric and floral only and never a figure or a religious symbol: a rosette of petals with quarter-circle fans in the corners, a quatrefoil of four lobes with a diamond in the middle, quarter-circle corners in concentric rings, and a vine that runs from the middle of one edge to the middle of the opposite edge so neighbouring vines join. Lay them from a seed: two motifs alternate, an accent tile of another turns up every six to nine, no two neighbours alike, and each tile is a little off, as a hand makes it. Offer two sets of pigments: blue and white, and majolica with lemon yellow and leaf green. Paint once on a canvas at the device pixel ratio and keep it; never run a frame loop. Give it three registers. Quiet: a cobalt hairline on the page, flat, line art only, no fills, following the theme. Warm: a hand-painted glaze that keeps its own colours by day and night: white glazed tiles, cobalt brushwork with a bleed of pigment under each stroke, glaze pooled at the edges, a sheen, a bevel and a fine crackle. Playful: the same, and when a pointer passes over a tile or a finger taps it, that tile turns a quarter-turn, swings a little past and settles, over about half a second, with a frame loop only for that half second. Under reduced motion nothing turns. With an hr inside it is a divider and says so; without one it is hidden from assistive technology.

## Words to code

| When you say | Technique | What happens |
|---|---|---|
| as many as fit whole, square | `fitTiles(length, wanted)` | `count = round(length / wanted)`, `size = length / count`; the element sets `--sg-tile-fit` so the band's thickness is exactly one tile. |
| a small family of motifs | pure core | `motif(name)` returns layers: path strings in a 100 by 100 tile, each a fill or a stroke with a pigment role (ink, blue, wash, lemon, leaf, ground). The four names are the whole family. |
| a vine that joins its neighbours | geometry | The stem runs from (0, 50) to (100, 50); a vine only turns by half-turns. |
| lay them from a seed | `layBand(seed, count)` | Two motifs alternate; an accent every 6 to 9; no neighbours alike; a longer band keeps the start of a shorter one. |
| a little off, as a hand makes it | per-tile numbers | Misregistration of up to 1.2 units and 1.1 degrees, a brush weight 0.88 to 1.14, a pooling and a tint, each tile's own crackle seed. |
| blue and white, and majolica | `pigmentOf(role, tones)` | A blue-and-white tile paints lemon as the pale wash and leaf as cobalt; majolica keeps them. |
| a bleed of pigment under each stroke | painter | Each path is stroked wide at 16 to 18 percent before it is filled and outlined. |
| crackle | `crackle(seed)` | A few fine wandering cracks from the edges that sometimes fork, drawn dark with a pale line beside. |
| paint once and keep it | one paint | A ResizeObserver repaints only when the length, wanted size, pixel ratio, look, tones, seed or direction changes; there is no loop. |
| down the page | orientation | Every motif is turned one more quarter, so vines climb. |
| a tile turns a quarter and settles | `turnAngle(p)` | An ease-out-back: it swings about 12 percent past 90 degrees and lands on exactly 90, while the art shrinks a little (`lift`) so its corners stay in the cell. |

## Accessibility

- Decoration is `aria-hidden`. With an `<hr>` inside it is the separator, and without JavaScript it is a cobalt hairline.
- Nothing carries meaning; turning a tile is a flourish for pointer and touch only, not offered to the keyboard because there is nothing to operate.
- Reduced motion: no tile turns. High-contrast mode shows the `<hr>` as a plain line instead of the canvas.
