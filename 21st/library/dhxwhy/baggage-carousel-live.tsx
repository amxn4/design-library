"use client";

import { memo, useEffect, useId, useRef, useState } from "react";
import { BackSide, BufferAttribute, BufferGeometry, Color, DataTexture, DoubleSide, Group, LinearFilter, LinearToneMapping, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PerspectiveCamera, Plane, PlaneGeometry, PMREMGenerator, Quaternion, Raycaster, RGBAFormat, Scene, SRGBColorSpace, ShaderMaterial, UnsignedByteType, Vector2, Vector3, WebGLRenderer } from "three";

const DEFAULT_CHORD = 0.45;
const TURN_DIRECTION = 1;
const A = 1.26288465646904;
const RI = 1.1169821306664915;
const RO = 1.7261265303588016;
const ZI = 0.7575838211434516;
const ZO = 0.38219904985837827;
const SLOPE = (ZI - ZO) / (RO - RI);
const LOOP = 12.069744337662009;
const PSI = -3.069770005244564;
const START = 10.25;
const ASPECT = 3072 / 2076;
const PLATE_CONTENT_TOP = 0.095;
const PLATE_CONTENT_BOTTOM = 0.93;
const BACKDROP_WIDTH = 2.2;
const BACKDROP_HEIGHT = 3.4;
const BACKDROP_LEFT = 0.6;
const BACKDROP_TOP = 1.2;
const FLOAT_DROP = 0;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const smooth = (v: number) => { const x = clamp(v, 0, 1); return x * x * (3 - 2 * x); };
const numeric = (value: string | undefined, fallback: number) => value !== undefined && Number.isFinite(Number(value)) ? Number(value) : fallback;
const inspectionEase = (t: number) => { const u = clamp(t, 0, 1); return u ** 7 * (1716 - 9009 * u + 20020 * u ** 2 - 24024 * u ** 3 + 16380 * u ** 4 - 6006 * u ** 5 + 924 * u ** 6); };
export function sampleInspectionPose(from: Vector3, fromRotation: Quaternion, to: Vector3, toRotation: Quaternion, progress: number, arc = 0.35) {
  const u = inspectionEase(progress);
  return { position: from.clone().lerp(to, u).add(new Vector3(0, 0, Math.sin(Math.PI * u) * arc)), rotation: fromRotation.clone().slerp(toRotation, u), weight: u };
}

function inner(s: number) {
  let q = ((s % LOOP) + LOOP) % LOOP;
  if (q < 2 * A) return { c: new Vector3(-A + q, 0, 0), r: new Vector3(0, -1, 0), t: new Vector3(1, 0, 0) };
  q -= 2 * A;
  if (q < Math.PI * RI) { const a = -Math.PI / 2 + q / RI; const r = new Vector3(Math.cos(a), Math.sin(a), 0); return { c: new Vector3(A, 0, 0), r, t: new Vector3(-r.y, r.x, 0) }; }
  q -= Math.PI * RI;
  if (q < 2 * A) return { c: new Vector3(A - q, 0, 0), r: new Vector3(0, 1, 0), t: new Vector3(-1, 0, 0) };
  const a = Math.PI / 2 + (q - 2 * A) / RI; const r = new Vector3(Math.cos(a), Math.sin(a), 0);
  return { c: new Vector3(-A, 0, 0), r, t: new Vector3(-r.y, r.x, 0) };
}
function point(s: number, lane: number) {
  const f = inner(s); return f.c.addScaledVector(f.r, RI).add(new Vector3(0, 0, ZI)).addScaledVector(new Vector3(f.r.x, f.r.y, -SLOPE).normalize(), lane);
}
export function sampleLivePose(s: number, lane = 0.36, psi = PSI, chord = DEFAULT_CHORD, incline = Math.atan(SLOPE)) {
  let t = inner(s).t;
  if (chord > 0) { t = point(s + chord / 2, lane).sub(point(s - chord / 2, lane)); t.z = 0; t.normalize(); }
  if (TURN_DIRECTION !== 1) { const a = Math.atan2(t.y, t.x) * TURN_DIRECTION; t.set(Math.cos(a), Math.sin(a), 0); }
  const r = new Vector3(t.y, -t.x, 0);
  const down = new Vector3(r.x * Math.cos(incline), r.y * Math.cos(incline), -Math.sin(incline));
  const normal = new Vector3(r.x * Math.sin(incline), r.y * Math.sin(incline), Math.cos(incline));
  const x = t.clone().multiplyScalar(Math.cos(psi)).addScaledVector(down, Math.sin(psi)).normalize();
  const y = normal.clone().cross(x).normalize();
  const rotation = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, normal));
  return { position: point(s, lane), rotation, normal, yaw: Math.atan2(t.y, t.x), tangent: t };
}

type DropPoint = [number, number];
type DropFrame = { time: number; stage: string; C: DropPoint; F: DropPoint; R: DropPoint; phi: number; lane: number; height: number };
export function buildDropTrack(width: number, sill: number, frontX: number, finalLane = 0.44) {
  const dt = 1 / 120, gravity = 9.8, friction = 0.25, alpha = Math.atan(SLOPE), ca = Math.cos(alpha), sa = Math.sin(alpha);
  const L = RI + (frontX - point(START, 0).x) / inner(START).r.x, lipGap = sill - (ZI - SLOPE * (L - RI));
  const frames: DropFrame[] = []; let time = 0, contactTime = -1, center = L - 0.25, velocity = 0, u = 0, omega = 0, phi = 0;
  const add = (stage: string, x: number, z: number, angle: number) => {
    const dx = width / 2 * Math.cos(angle), dz = width / 2 * Math.sin(angle);
    const normalOffset = stage === "sliding" ? FLOAT_DROP : 0; x += sa * normalOffset; z += ca * normalOffset;
    frames.push({ time, stage, C: [x, z], F: [x + dx, z - dz], R: [x - dx, z + dz], phi: angle, lane: ca * (x - RI) - sa * (z - ZI), height: sa * (x - RI) + ca * (z - ZI) });
  };
  while (time < 1 - dt / 2) { add("waiting", center, sill, 0); time += dt; }
  while (center < L) { velocity = Math.min(0.4, velocity + 0.8 * dt); center = Math.min(L, center + velocity * dt); add("pushing", center, sill, 0); time += dt; }
  const tipStart = time;
  while (time < tipStart + 2) {
    velocity += Math.max(0, gravity * (Math.sin(phi) - friction * Math.cos(phi))) * dt;
    u += velocity * dt;
    omega += gravity * (u * Math.cos(phi) + 0.098 * Math.sin(phi)) / (width * width / 12 + u * u + 0.098 * 0.098) * dt;
    phi += omega * dt;
    const contactAngle = alpha + Math.asin(clamp(lipGap / ((u + width / 2) * Math.sqrt(1 + SLOPE * SLOPE)), 0, 1));
    if (phi >= contactAngle) { phi = contactAngle; contactTime = time; velocity *= 0.45; }
    add("tipping", L + u * Math.cos(phi), sill - u * Math.sin(phi), phi); time += dt;
    if (contactTime >= 0) break;
  }
  while (u < width / 2) {
    velocity += Math.max(0, gravity * (Math.sin(phi) - friction * Math.cos(phi))) * dt;
    u = Math.min(width / 2, u + velocity * dt);
    phi = alpha + Math.asin(clamp(lipGap / ((u + width / 2) * Math.sqrt(1 + SLOPE * SLOPE)), 0, 1));
    add("bridging", L + u * Math.cos(phi), sill - u * Math.sin(phi), phi); time += dt;
  }
  const rearRelease = time, releaseAngle = phi; let front = frames[frames.length - 1]!.F[0];
  const settleDuration = 0.14;
  while (time < rearRelease + settleDuration) {
    velocity += gravity * (sa - friction * ca) * dt;
    front += velocity * ca * dt; phi = alpha + (releaseAngle - alpha) * (1 - smooth((time - rearRelease) / settleDuration));
    add("settling", front - width / 2 * Math.cos(phi), ZI - SLOPE * (front - RI) + width / 2 * Math.sin(phi), phi); time += dt;
  }
  front += velocity * ca * dt;
  const slideLane = (front - width / 2 * ca - RI) / ca, slideStart = time;
  const distance = Math.max(0, finalLane - slideLane), slideDuration = Math.max(0.12, 2 * distance / velocity);
  while (time < slideStart + slideDuration) {
    const progress = clamp((time - slideStart) / slideDuration, 0, 1), lane = slideLane + distance * (2 * progress - progress * progress);
    add("sliding", RI + lane * ca, ZI - lane * sa, alpha); time += dt;
  }
  add("loop", RI + finalLane * ca, ZI - finalLane * sa, alpha);
  return { frames, L, sill, lipGap, width, alpha, contactTime, tipStart, rearRelease, slideStart, slideDuration, slideSpeed: velocity, slideBraking: velocity / slideDuration, endTime: time, gravity, friction };
}
export function sampleDropTrack(track: ReturnType<typeof buildDropTrack>, time: number) {
  const frames = track.frames, index = Math.min(frames.length - 1, Math.max(0, Math.floor(time * 120))), a = frames[index]!, b = frames[Math.min(index + 1, frames.length - 1)]!;
  const u = b.time > a.time ? clamp((time - a.time) / (b.time - a.time), 0, 1) : 0;
  return { lane: a.lane + (b.lane - a.lane) * u, height: a.height + (b.height - a.height) * u, phi: a.phi + (b.phi - a.phi) * u, stage: time >= track.endTime ? "loop" : a.stage };
}

export type BaggageItem = { id: string; model: string; color?: [number, number, number]; lane: number; psi: number; name?: string; family?: string; description?: string; dimensions?: string; weight?: string; capacity?: string; price?: string; stock?: number; group?: string; colorName?: string; swatch?: string };
// Fictional demonstration products, specifications and prices; no brand affiliation.
export const DEFAULT_ITEMS: BaggageItem[] = [{"id":"orange","model":"ribbed","lane":0.445,"psi":-3.069770005244564,"name":"Terrace Cabin","family":"Stepped ABS carry-on","description":"Stepped panels take the knocks, so your weekend doesn't.","dimensions":"55 × 38 × 23","weight":"2.9 kg","capacity":"38 L","price":"$189"},{"id":"red","model":"frame","lane":0.395,"psi":1.6312318095084068,"name":"Atlas Check","family":"Aluminium-frame check-in","description":"No zip to fail. Two latches and a frame built for the hold.","dimensions":"69 × 46 × 27","weight":"5.2 kg","capacity":"72 L","price":"$449"},{"id":"green","model":"softside","lane":0.489,"psi":-0.08530497886431156,"name":"Facet Medium","family":"Faceted polycarbonate","description":"One ridge across the shell keeps it light and rigid.","dimensions":"62 × 42 × 25","weight":"3.4 kg","capacity":"58 L","price":"$259"},{"id":"yellow","model":"heritage","lane":0.357,"psi":-2.0476394171459575,"name":"Line Medium","family":"Minimal polycarbonate","description":"Quiet vertical grooves that hide the scuffs of a long trip.","dimensions":"60 × 42 × 24","weight":"3.3 kg","capacity":"56 L","price":"$239"},{"id":"blue","model":"duffel","lane":0.44,"psi":0.07611626896309204,"name":"Quilt Cabin","family":"Diamond-embossed carry-on","description":"A pressed diamond shell you can spot from across the hall.","dimensions":"56 × 37 × 22","weight":"3.0 kg","capacity":"40 L","price":"$209"},{"id":"graphite","model":"frame","lane":0.472,"psi":-3.191943052884167,"color":[66,70,76],"name":"Atlas Check / Graphite","family":"Aluminium-frame check-in","description":"The same frame in a quieter finish for frequent flyers.","dimensions":"69 × 46 × 27","weight":"5.2 kg","capacity":"72 L","price":"$449"},{"id":"ivory","model":"softside","lane":0.492,"psi":0.0717746538151781,"color":[205,198,182],"name":"Facet Medium / Ivory","family":"Faceted polycarbonate","description":"A soft, warm white that stays easy to find on the belt.","dimensions":"62 × 42 × 25","weight":"3.4 kg","capacity":"58 L","price":"$259"},{"id":"teal","model":"ribbed","lane":0.463,"psi":-3.1395831753243373,"color":[28,128,138],"name":"Terrace Cabin / Teal","family":"Stepped ABS carry-on","description":"The carry-on in a deep teal for your next connection.","dimensions":"55 × 38 × 23","weight":"2.9 kg","capacity":"38 L","price":"$189"}];
const INITIAL_S = [10.323760499921901, 11.45588713651442, 0.5304732718865204, 2.2798471846977995];
export const STILL_POSITIONS = [...INITIAL_S, 9.17, 7.57, 5.97, 4.37];
type MotionModel = { displayDimensions: [number, number, number] };
type MotionItem = { item: BaggageItem; index: number; s: number; lane: number; psi: number; height: number; angle: number; stage: string; brightness: number; visible: boolean; age: number; track: ReturnType< typeof buildDropTrack>; entry: number; feedPsi: number; tangentOffset: number; contactPhase: number | null };
const arcDistance = (a: number, b: number) => Math.abs(Math.atan2(Math.sin((a - b) / LOOP * Math.PI * 2), Math.cos((a - b) / LOOP * Math.PI * 2))) * LOOP / (Math.PI * 2);
export function createCarouselMotion(items: BaggageItem[], models: Record<string, MotionModel>, measurements: { sill_top_m: number; front_plane_x: number }, speed = 0.225, feedSpacing = 1.6, fixed = false) {
  let time = 0, phase = 0, active = -1, next = Math.min(4, items.length), lastFed = -1, drops = 0;
  const events: { id: string; event: string; time: number; phase: number; s: number }[] = [];
  const states: MotionItem[] = items.map((item, index) => {
    const dimensions = models[item.model]!.displayDimensions, track = buildDropTrack(dimensions[1], measurements.sill_top_m, measurements.front_plane_x, item.lane);
    const feedPsi = Math.cos(item.psi) < 0 ? PSI : -0.02860348615656773;
    return { item, index, s: fixed ? (STILL_POSITIONS[index] ?? index * LOOP / items.length) : (INITIAL_S[index] ?? START), lane: item.lane, psi: item.psi, height: 0, angle: Math.atan(SLOPE), stage: fixed || index < 4 ? "loop" : index === 4 ? "waiting" : "queued", brightness: 1, visible: fixed || index <= 4, age: 0, track, entry: index === 4 ? 0 : 3.875, feedPsi, tangentOffset: 0, contactPhase: null };
  });
  const halfLength = (st: MotionItem) => { const d = models[st.item.model]!.displayDimensions; return (Math.abs(Math.cos(st.item.psi)) * d[0] + Math.abs(Math.sin(st.item.psi)) * d[1]) / 2; };
  const setDrop = (st: MotionItem) => {
    const age = st.age, track = st.track;
    if (st.stage === "waiting" || st.stage === "queued") {
      const v = sampleDropTrack(track, 0); st.s = START; const back = st.stage === "queued" ? 1.55 + Math.max(0, st.index - 5) * 0.65 : 0; st.tangentOffset = st.stage === "queued" ? -0.36 : 0; st.lane = v.lane - Math.cos(track.alpha) * back; st.height = v.height - Math.sin(track.alpha) * back; st.angle = 0; st.psi = st.feedPsi; st.brightness = st.stage === "queued" ? 0.35 : 1;
      return;
    }
    if (age < st.entry) {
      const v = sampleDropTrack(track, 0), back = 1.55 * (1 - age / st.entry), alpha = track.alpha;
      st.lane = v.lane - Math.cos(alpha) * back; st.height = v.height - Math.sin(alpha) * back; st.angle = 0; st.psi = st.feedPsi; st.stage = "entering"; st.tangentOffset = -0.36 * (1 - age / st.entry); st.brightness = 0.35 + 0.65 * smooth(age / st.entry); return;
    }
    const local = 1 + age - st.entry, v = sampleDropTrack(track, local); st.lane = v.lane; st.height = v.height; st.angle = v.phi; st.stage = v.stage; st.tangentOffset = 0; st.brightness = 1;
    const settle = smooth((local - track.rearRelease) / Math.max(0.01, track.endTime - track.rearRelease)); st.psi = st.feedPsi + (st.item.psi - st.feedPsi) * settle;
  };
  for (const st of states) if (st.stage !== "loop") setDrop(st);
  const departureClear = (st: MotionItem) => {
    const untilContact = st.entry + st.track.contactTime - 1;
    for (const other of states) {
      if (other.index === st.index || other.stage !== "loop") continue;
      const distance = arcDistance(other.s + speed * untilContact, START);
      if (distance < halfLength(st) + halfLength(other) + 0.40) return false;
    }
    if (lastFed >= 0 && arcDistance(states[lastFed]!.s + speed * untilContact, START) < feedSpacing + 0.005) return false;
    return true;
  };
  const moveBelt = (delta: number, dragging = false) => {
    let accepted = delta;
    if (dragging && active >= 0) {
      // Reserve the landing region while the separate drop clock keeps running.
      const arriving = states[active]!, pieces = Math.max(1, Math.ceil(Math.abs(delta) / 0.01)); accepted = 0;
      for (let i = 0; i < pieces; i++) {
        const trial = accepted + delta / pieces;
        const blocked = states.some(other => other.index !== active && other.stage === "loop" && arcDistance(other.s + trial, arriving.s) < halfLength(other) + halfLength(arriving) + 0.14 && arcDistance(other.s + trial, arriving.s) < arcDistance(other.s, arriving.s) - 0.000001);
        if (blocked) break; accepted = trial;
      }
    }
    phase += accepted;
    for (const st of states) {
      if (st.stage === "loop") st.s += accepted;
      else if (st.index === active && st.contactPhase !== null) { const local = 1 + st.age - st.entry; st.s += accepted * smooth((local - st.track.contactTime) / 0.4); }
    }
    return accepted;
  };
  const step = (dt: number, advanceBelt = true) => {
    let remaining = Math.max(0, dt);
    while (remaining > 1e-8) {
      const h = Math.min(remaining, 1 / 120); remaining -= h; time += h;
      if (advanceBelt) moveBelt(speed * h);
      if (!fixed && active < 0 && next < states.length && time >= 1 && departureClear(states[next]!)) {
        active = next; const st = states[active]!; st.visible = true; st.age = 0; st.stage = st.entry ? "entering" : "pushing"; st.s = START; st.contactPhase = null;
        events.push({ id: st.item.id, event: "depart", time, phase, s: START }); setDrop(st);
      }
      if (active >= 0) {
        const st = states[active]!; st.age += h; const local = 1 + st.age - st.entry;
        if (local >= st.track.contactTime && st.contactPhase === null) { st.contactPhase = phase; events.push({ id: st.item.id, event: "contact", time, phase, s: st.s }); }
        setDrop(st);
        if (local >= st.track.endTime) { st.stage = "loop"; st.lane = st.item.lane; st.height = 0; st.angle = Math.atan(SLOPE); st.psi = st.item.psi; drops++; lastFed = active; events.push({ id: st.item.id, event: "land", time, phase, s: st.s }); next = active + 1; active = -1; }
      }
    }
  };
  return { states, events, step, shift: (delta: number) => moveBelt(delta, true), get time() { return time; }, get phase() { return phase; }, get drops() { return drops; }, get pending() { return Math.max(0, states.length - next); }, get active() { return active; } };
}

type Section = { offset: number; count: number; min?: number[]; extent?: number[] };
type GeometryRecord = { material?: number; position: Section; normal?: Section; ao?: Section; index?: Section };
type ModelDesign = { bounds: [number[], number[]]; meshes: GeometryRecord[]; displayDimensions: [number, number, number]; referenceS: number; referenceLane: number; defaultPsi: number; shadows: { contact: Section; broad: Section; size: number; bounds: [number, number, number, number] } };
type Model = {
  camera: { matrix_world: number[][]; projection_matrix: number[][] };
  materials: { color: [number, number, number]; metalness: number; roughness: number; clearcoat: number; clearcoatRoughness: number; shell?: boolean; accessory?: "tag" | "ribbon" | null; band?: { low: number; high: number; color: [number, number, number] } }[];
  models: Record< string, ModelDesign>; occluder: GeometryRecord; feedOccluder: GeometryRecord; rampOccluder?: GeometryRecord; referenceS: number;
  measurements: { sill_top_m: number; window_height_m: number; front_plane_x: number };
  projectionProof: { world: number[]; pixel: number[] }[];
};
// Optional item.swatch is a CSS colour measured from the lit product; material colour is the fallback.
// Optional storefront props: brand/nav/announcement/cartCount/onCartClick add the header;
// eyebrow/cta add collection copy; plateAlt describes the supplied image; purchaseNote
// accompanies actionLabel/onAction. Item group/colorName/stock enable swatches and stock hints.
// shelf adds product cards linked to the belt; cta.variant "button" renders a filled call to action.
// Omit these props to retain the unbranded carousel presentation.
export type BaggageCarouselLiveProps = { plateUrl: string; modelUrl: string; backdropUrl?: string; items?: BaggageItem[]; autoplay?: boolean; speed?: number; feedSpacing?: number; debug?: Record< string, string>; title?: string; subtitle?: string; actionLabel?: string; onSelect?: (item: BaggageItem) => void; onAction?: (item: BaggageItem) => void; brand?: { name: string; href?: string }; nav?: { label: string; href: string }[]; announcement?: string; cartCount?: number; onCartClick?: () => void; eyebrow?: string; cta?: { label: string; href?: string; onClick?: () => void; variant?: "link" | "button" }; purchaseNote?: string; plateAlt?: string; shelf?: { title?: string } };

function geometryFrom(record: GeometryRecord, bytes: ArrayBuffer, offset: number) {
  const g = new BufferGeometry(); const p = record.position; const packed = new Uint16Array(bytes, offset + p.offset, p.count * 3); const positions = new Float32Array(packed.length);
  for (let i = 0; i < positions.length; i++) positions[i] = (p.min?.[i % 3] ?? 0) + packed[i]! / 65535 * (p.extent?.[i % 3] ?? 1);
  g.setAttribute("position", new BufferAttribute(positions, 3));
  if (record.normal) g.setAttribute("normal", new BufferAttribute(new Int16Array(bytes, offset + record.normal.offset, record.normal.count * 3), 3, true));
  if (record.ao) { const a = new Uint8Array(bytes, offset + record.ao.offset, record.ao.count); const c = new Uint8Array(a.length * 3); for (let i = 0; i < a.length; i++) c.fill(a[i]!, i * 3, i * 3 + 3); g.setAttribute("color", new BufferAttribute(c, 3, true)); }
  if (record.index) g.setIndex(new BufferAttribute(new Uint16Array(bytes, offset + record.index.offset, record.index.count), 1));
  g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
function studioEnvironment(renderer: WebGLRenderer) {
  const scene = new Scene(); scene.background = new Color().setRGB(0.08, 0.08, 0.085);
  const objects: Mesh[] = [];
  const panel = (position: [number, number, number], width: number, height: number, strength: number) => {
    const m = new Mesh(new PlaneGeometry(width, height), new MeshBasicMaterial({ color: new Color().setRGB(strength, strength, strength), side: DoubleSide, toneMapped: false }));
    m.position.set(position[0], position[1], position[2]); m.up.set(0, 0, 1); m.lookAt(0, 0, 0); scene.add(m); objects.push(m);
  };
  panel([-3.5, -4, 5.3], 3.2, 1.5, 25.0); panel([0, 0, 7], 7, 6, 2.1); panel([-0.4, -4, 1.7], 4.5, 0.3, 44.0); panel([4, 3, 4], 4, 4, 1.4);
  panel([-6, -2, 1.8], 5, 2.8, 0.12); panel([0, -5, -0.1], 9, 0.5, 0.06); panel([0, 0, -1.4], 12, 12, 0.018);
  const generator = new PMREMGenerator(renderer); const map = generator.fromScene(scene, 0.02, 0.1, 100, { size: 256 }); generator.dispose();
  for (const ob of objects) { ob.geometry.dispose(); (ob.material as MeshBasicMaterial).dispose(); }
  return map;
}

type ShelfControl = { input: () => void; hover: (index: number) => void; choose: (id: string) => void };
// Memoised so quick-view state changes do not re-render or re-lay-out the eight cards; the active highlight is written to the DOM by updateTooltip.
const ShelfCards = memo(function ShelfCards({ items, available, arrived, thumbs, swatchColors, control, returnFocus }: { items: BaggageItem[]; available: string[]; arrived: string[]; thumbs: Record<string, string>; swatchColors: Record<string, string>; control: { current: ShelfControl | null }; returnFocus: { current: HTMLElement | null } }) {
  return <>{items.map(item => {
    const onBelt = available.includes(item.id), landed = arrived.includes(item.id), siblings = item.group ? items.filter(other => other.group === item.group) : [], status = onBelt ? "On the belt" : landed ? "Coming around" : "Arriving";
    return <button key={item.id} type="button" data-ui="shelf-card" data-card-id={item.id} data-active="false" data-state={onBelt ? "belt" : landed ? "around" : "arriving"} className="baggage-live-card" aria-disabled={!landed} aria-label={`${item.name ?? item.id}${item.colorName ? `, ${item.colorName}` : ""}${item.price ? `, ${item.price}` : ""}, ${status}`}
      onPointerEnter={() => { if (onBelt) { control.current?.input(); control.current?.hover(items.indexOf(item)); } }} onPointerLeave={() => control.current?.hover(-1)}
      onFocus={event => { if (onBelt && event.currentTarget.matches(":focus-visible")) control.current?.hover(items.indexOf(item)); }} onBlur={() => control.current?.hover(-1)}
      onClick={event => { if (!landed) return; control.current?.input(); returnFocus.current = event.currentTarget; control.current?.hover(-1); control.current?.choose(item.id); }}>
      <span className="baggage-live-thumb">{thumbs[item.id] && <img src={thumbs[item.id]} alt="" draggable={false} />}<span className="baggage-live-status"><i aria-hidden="true" />{status}</span>{siblings.length > 1 && <span className="baggage-live-card-dots" aria-hidden="true">{siblings.map(other => <i key={other.id} style={{ background: other.swatch ?? swatchColors[other.id] }} />)}</span>}</span>
      <span className="baggage-live-card-name">{item.name ?? item.id}</span>
      <span className="baggage-live-card-meta"><span>{item.colorName}{item.stock !== undefined ? `${item.colorName ? " · " : ""}${item.stock} left` : ""}</span><span>{item.price}</span></span>
    </button>;
  })}</>;
});

export function BaggageCarouselLive({ plateUrl, modelUrl, backdropUrl, items = DEFAULT_ITEMS, autoplay = false, speed = 0.225, feedSpacing = 1.6, debug, title, subtitle, actionLabel, onSelect, onAction, brand, nav, announcement, cartCount = 0, onCartClick, eyebrow, cta, purchaseNote, shelf, plateAlt = "A stainless steel airport baggage carousel with a blue baggage claim sign." }: BaggageCarouselLiveProps) {
  const titleId = useId();
  const focusHost = useRef(null as HTMLDivElement | null);
  const figureRef = useRef(null as HTMLDivElement | null);
  const closeRef = useRef(null as HTMLButtonElement | null);
  const [side, setSide] = useState("front" as "front" | "back");
  const backdropRef = useRef(null as HTMLImageElement | null);
  const rootRef = useRef(null as HTMLDivElement | null);
  const callbacks = useRef({ onSelect }); callbacks.current = { onSelect };
  type ButtonMap = Map< string, HTMLButtonElement>;
  const buttons = useRef(new Map() as ButtonMap);
  const [detail, setDetail] = useState(null as BaggageItem | null);
  const [detailOpen, setDetailOpen] = useState(false);
  useEffect(() => { if (detail) closeRef.current?.focus({ preventScroll: true }); }, [detail?.id]);
  const [available, setAvailable] = useState([] as string[]);
  const [focusId, setFocusId] = useState(items[0]?.id ?? "");
  const [liveAnnouncement, setAnnouncement] = useState("");
  const tooltipRef = useRef(null as HTMLDivElement | null);
  const lastTooltip = useRef(null as BaggageItem | null);
  const storefront = Boolean(brand);
  const [tooltipItem, setTooltipItem] = useState(null as BaggageItem | null);
  const [arrived, setArrived] = useState([] as string[]);
  const [swatchColors, setSwatchColors] = useState({} as Record<string, string>);
  const [added, setAdded] = useState(false);
  const addedTimer = useRef(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState("");
  const shelfRef = useRef(null as HTMLElement | null); const returnFocus = useRef(null as HTMLElement | null);
  const [thumbs, setThumbs] = useState({} as Record<string, string>); const shelfOn = Boolean(shelf);
  useEffect(() => () => window.clearTimeout(addedTimer.current), []);
  useEffect(() => { setAdded(false); window.clearTimeout(addedTimer.current); }, [detail?.id]);
  if (tooltipItem) lastTooltip.current = tooltipItem;
  const shownTooltip = tooltipItem ?? lastTooltip.current;
  const variants = detail?.group ? items.filter(item => item.group === detail.group) : storefront && detail?.colorName ? [detail] : [];
  const host = useRef(null as HTMLDivElement | null); const stageRef = useRef(null as HTMLDivElement | null);
  const control = useRef(null as null | { play: (v: boolean) => void; replay: () => void; shift: (v: number) => void; drag: (v: boolean) => void; input: () => void; hit: (x: number, y: number) => { index: number; lifted: boolean } | null; hover: (index: number) => void; choose: (id: string) => void; switchTo: (id: string) => void; close: () => void; turn: (delta: number) => void; snap: (side?: "front" | "back") => void; focus: (id: string) => void; next: (delta: number, edge?: boolean) => void });
  const [playing, setPlaying] = useState(autoplay); const [ready, setReady] = useState(false);
  const debugKey = JSON.stringify(debug ?? {}); const itemsKey = JSON.stringify(items);
  useEffect(() => {
    const stage = stageRef.current; const container = host.current; if (!stage || !container) return;
    const args = JSON.parse(debugKey) as Record< string, string>; const diagnostic = Object.keys(args).length > 0;
    const abort = new AbortController(); let disposed = false; let cleanup = () => {};
    setDetail(null); setDetailOpen(false); if (shelfOn) setThumbs({});
    let thumbTimer = 0; const thumbUrls: string[] = [];
    const fit = () => {
      const bounds = container.getBoundingClientRect(); let width = Math.max(1, Math.min(bounds.width, bounds.height * ASPECT)); let height = width / ASPECT, lift = 0;
      const rail = shelfRef.current, railBox = rail?.getBoundingClientRect();
      if (rail && railBox && railBox.height > 0) {
        const root = rootRef.current, nav = root?.querySelector(".baggage-live-nav")?.getBoundingClientRect(), heading = root?.querySelector(".baggage-live-heading")?.getBoundingClientRect();
        let ceiling = nav ? nav.bottom - bounds.top : 0; if (heading && heading.width > bounds.width * 0.6) ceiling = Math.max(ceiling, heading.bottom - bounds.top + 12);
        const floor = railBox.top - bounds.top - 16; if (floor - ceiling < 160) ceiling = Math.max(0, floor - 160);
        const span = PLATE_CONTENT_BOTTOM - PLATE_CONTENT_TOP; height = Math.max(1, Math.min(bounds.width / ASPECT, bounds.height, (floor - ceiling) / span)); width = height * ASPECT;
        lift = (bounds.height - height) / 2 - (ceiling + (floor - ceiling - height * span) / 2 - height * PLATE_CONTENT_TOP); stage.style.top = `${-lift}px`;
      } else stage.style.top = "";
      stage.style.width = `${width}px`; stage.style.height = `${height}px`;
      const backdrop = backdropRef.current;
      if (backdrop) { backdrop.style.width = `${width * BACKDROP_WIDTH}px`; backdrop.style.height = `${height * BACKDROP_HEIGHT}px`; backdrop.style.left = `${(bounds.width - width) / 2 - width * BACKDROP_LEFT}px`; backdrop.style.top = `${(bounds.height - height) / 2 - lift - height * BACKDROP_TOP}px`; }
    };
    const fitObserver = new ResizeObserver(fit); fitObserver.observe(container); if (shelfRef.current) fitObserver.observe(shelfRef.current); fit();
    setReady(false);
    void (async () => {
      try {
        const response = await fetch(modelUrl, { signal: abort.signal }); if (!response.ok) throw new Error("Asset unavailable");
        const bytes = await response.arrayBuffer(); if (disposed) return;
        const length = new DataView(bytes).getUint32(0, true); const model = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 4, length))) as Model; const base = 4 + Math.ceil(length / 4) * 4;
        const renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: false });
        renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = LinearToneMapping; renderer.toneMappingExposure = Math.pow(2, -0.35); renderer.setClearColor(0, 0);
        renderer.domElement.setAttribute("aria-hidden", "true"); renderer.domElement.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none"; stage.appendChild(renderer.domElement);
        const focusRenderer = new WebGLRenderer({ alpha: true, antialias: true });
        focusRenderer.outputColorSpace = renderer.outputColorSpace; focusRenderer.toneMapping = renderer.toneMapping; focusRenderer.toneMappingExposure = renderer.toneMappingExposure; focusRenderer.setClearColor(0, 0);
        focusRenderer.domElement.setAttribute("aria-hidden", "true"); focusRenderer.domElement.dataset.slot = "baggage-focus-canvas";
        focusRenderer.domElement.style.cssText = "width:100%;height:100%;display:block;pointer-events:none";
        focusHost.current?.appendChild(focusRenderer.domElement); renderer.domElement.dataset.slot = "baggage-belt-canvas";
        const focusScene = new Scene();
        const scene = new Scene(); const camera = new PerspectiveCamera(); camera.matrixAutoUpdate = false; camera.matrixWorldAutoUpdate = false;
        camera.matrix.set(...model.camera.matrix_world.flat() as Parameters<Matrix4["set"]>); camera.matrixWorld.copy(camera.matrix); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
        camera.projectionMatrix.set(...model.camera.projection_matrix.flat() as Parameters<Matrix4["set"]>); // Tight depth range preserves the authored XY projection while separating nearly coplanar belt contacts.
        camera.near = 1; camera.far = 30; camera.projectionMatrix.elements[10] = -(camera.far + camera.near) / (camera.far - camera.near); camera.projectionMatrix.elements[14] = -2 * camera.far * camera.near / (camera.far - camera.near);
        camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
        const focusCamera = camera.clone();
        const mask = args.mask === "1"; const configured = (JSON.parse(itemsKey) as BaggageItem[]).filter(item => model.models[item.model]);
        if (storefront || configured.some(item => item.group)) setSwatchColors(Object.fromEntries(configured.map(item => {
          const shell = model.models[item.model]!.meshes.map(record => model.materials[record.material ?? 0]!).find(material => material.shell);
          return [item.id, item.color ? `rgb(${item.color.join(",")})` : shell ? new Color().setRGB(...shell.color).getStyle() : "transparent"];
        })));
        renderer.localClippingEnabled = true;
        const geometries: BufferGeometry[] = []; const materials: (MeshBasicMaterial | MeshPhysicalMaterial | ShaderMaterial)[] = []; const textures: DataTexture[] = [];
        let environment: ReturnType< typeof studioEnvironment> | null = null, focusEnvironment: ReturnType< typeof studioEnvironment> | null = null; let released = false;
        const release = () => { if (released) return; released = true; for (const g of geometries) g.dispose(); for (const m of materials) m.dispose(); for (const t of textures) t.dispose(); environment?.dispose(); focusEnvironment?.dispose(); focusRenderer.dispose(); focusRenderer.forceContextLoss(); focusRenderer.domElement.remove(); renderer.dispose(); renderer.forceContextLoss(); renderer.domElement.remove(); };
        cleanup = release; environment = studioEnvironment(renderer); scene.environment = environment.texture; focusEnvironment = studioEnvironment(focusRenderer); focusScene.environment = focusEnvironment.texture;
        const occluderGeometry = geometryFrom(model.occluder, bytes, base); geometries.push(occluderGeometry);
        const occluderMaterial = new MeshBasicMaterial({ colorWrite: false, depthWrite: true, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -128 }); materials.push(occluderMaterial);
        const occluder = new Mesh(occluderGeometry, occluderMaterial); occluder.renderOrder = -10; occluder.visible = true; scene.add(occluder);
        const feedSurfaceGeometry = geometryFrom(model.feedOccluder, bytes, base); geometries.push(feedSurfaceGeometry);
        const feedSurface = new Mesh(feedSurfaceGeometry, occluderMaterial); feedSurface.renderOrder = -10; feedSurface.visible = true; scene.add(feedSurface);
        if (model.rampOccluder) {
          const rampGeometry = geometryFrom(model.rampOccluder, bytes, base); geometries.push(rampGeometry);
          const ramp = new Mesh(rampGeometry, occluderMaterial); ramp.renderOrder = -10; ramp.visible = true; scene.add(ramp);
        }
        const sharedGeometry = new Map() as Map< string, BufferGeometry[]>;
        for (const [id, design] of Object.entries(model.models)) { const list = design.meshes.map(record => geometryFrom(record, bytes, base)); sharedGeometry.set(id, list); geometries.push(...list); }
        const feederDirection = new Vector3(-0.99880677, -0.048837, 0).normalize(); const backPoint = new Vector3(-0.9958906930923446, 0.35493336395131125, model.measurements.sill_top_m);
        const feedPlane = new Plane(feederDirection.clone(), -feederDirection.dot(backPoint));
        const feedBackGeometry = new PlaneGeometry(0.97565, model.measurements.window_height_m); geometries.push(feedBackGeometry);
        const feedBack = new Mesh(feedBackGeometry, occluderMaterial); feedBack.position.copy(backPoint); feedBack.position.z += model.measurements.window_height_m / 2;
        feedBack.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(new Vector3(-feederDirection.y, feederDirection.x, 0), new Vector3(0, 0, 1), feederDirection)); feedBack.renderOrder = -9; feedBack.visible = true; scene.add(feedBack);
        const actors = configured.map(itemConfig => {
          const designId = itemConfig.model;
          const design = model.models[designId]!, product = new Group(), shadowGroup = new Group(); scene.add(product, shadowGroup);
          const bodyMeshes: Mesh[] = [], outlines: Mesh[] = [];
          const primaryShell = design.meshes.map(record => model.materials[record.material ?? 0]!).find(material => material.shell);
          const light = { value: 1 }, liftLight = { value: 0 }; const actorMaterials: (MeshBasicMaterial | MeshPhysicalMaterial)[] = [];
          for (const [index, record] of design.meshes.entries()) {
            const item = model.materials[record.material ?? 0]!;
            const color = item.shell && itemConfig.color ? new Color(`rgb(${itemConfig.color.join(",")})`) : new Color().setRGB(...item.color);
            if (item.shell && itemConfig.color && primaryShell) color.multiply(new Color().setRGB(item.color[0] / Math.max(primaryShell.color[0], 0.00001), item.color[1] / Math.max(primaryShell.color[1], 0.00001), item.color[2] / Math.max(primaryShell.color[2], 0.00001)));
            const lighting = ({ ribbed: [1.75, 0.22, 0.016], frame: [1.4, 0.5, 0.02], softside: [1.5, 0.2, 0.015], heritage: [1.45, 0.15, 0.02], duffel: [1.5, 0.50, 0.022, 0.55] } as Record< string, number[]>)[itemConfig.model]!;
            const m = mask ? new MeshBasicMaterial({ color: "white", toneMapped: false, side: DoubleSide }) : new MeshPhysicalMaterial({ color, metalness: item.metalness, roughness: item.roughness, clearcoat: item.clearcoat, clearcoatRoughness: item.clearcoatRoughness, vertexColors: true, envMapIntensity: 1.0 });
            if (!mask) {
              m.onBeforeCompile = shader => {
                shader.uniforms.feedLight = light; shader.uniforms.liftAmount = liftLight;
                shader.fragmentShader = "uniform float feedLight;\nuniform float liftAmount;\n" + shader.fragmentShader.replace("#include <opaque_fragment>", "outgoingLight *= feedLight;\n#include <opaque_fragment>");
                shader.fragmentShader = shader.fragmentShader.replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nfloat viewKey = max(0.0, dot(normal, normalize(vec3(-0.45, 0.65, 1.0))));\nfloat viewFill = max(0.0, dot(normal, normalize(vec3(0.8, 0.15, 1.0))));\nreflectedLight.indirectDiffuse += diffuseColor.rgb * liftAmount * (0.12 + 0.24 * viewKey + 0.12 * viewFill);\n");
                if (!item.shell) return;
                shader.fragmentShader = shader.fragmentShader.replace("#include <aomap_fragment>", "#include <aomap_fragment>\nvec3 softboxReflection = reflect(-normalize(vViewPosition), normal);\nfloat shoulderStrip = exp(-pow((softboxReflection.x + 0.48) / 0.20, 2.0)) * smoothstep(-0.1, 0.35, normal.z);\nreflectedLight.indirectSpecular += vec3(0.075) * shoulderStrip * liftAmount;\n");
                const band = item.band ?? { low: -100, high: -99, color: item.color };
                shader.uniforms.frontDetailAO = { value: itemConfig.model === "frame" ? 0.05 : itemConfig.model === "heritage" ? 0.0 : 0.35 }; shader.uniforms.panelLightGain = { value: new Vector3(itemConfig.model === "frame" ? 1.15 : itemConfig.model === "heritage" ? 1.12 : 1, itemConfig.model === "frame" ? 0.82 : 1, itemConfig.model === "heritage" ? 0.35 : 0) };
                shader.uniforms.contactOcclusion = { value: numeric(args.contactao, 1) }; shader.uniforms.beltBounce = { value: numeric(args.bounce, lighting[1]!) }; shader.uniforms.beltSpecular = { value: lighting[2]! }; shader.uniforms.shellLightGain = { value: lighting[0]! * (itemConfig.id === "ivory" ? 0.68 : 1) }; shader.uniforms.shellSpecularGain = { value: lighting[3] ?? 1 }; shader.uniforms.contactHeightScale = { value: 0.19671007508015417 / design.displayDimensions[2] };
                shader.uniforms.shellBandLow = { value: band.low }; shader.uniforms.shellBandHigh = { value: band.high };
                shader.uniforms.shellBandRatio = { value: new Vector3(band.color[0] / Math.max(color.r, 0.001), band.color[1] / Math.max(color.g, 0.001), band.color[2] / Math.max(color.b, 0.001)) };
                shader.vertexShader = "varying float vShellHeight;\nvarying float vShellUp;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvShellHeight = position.z;\nvShellUp = normal.z;");
                shader.fragmentShader = "varying float vShellHeight;\nvarying float vShellUp;\nuniform float frontDetailAO;\nuniform vec3 panelLightGain;\nuniform float shellBandLow;\nuniform float shellBandHigh;\nuniform vec3 shellBandRatio;\n" + shader.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n#ifdef USE_COLOR\nfloat detailAO = mix(1.0, frontDetailAO, smoothstep(0.2, 0.8, vShellUp));\ndiffuseColor.rgb *= mix(vec3(1.0), vColor.rgb, detailAO) / max(vColor.rgb, vec3(0.01));\n#endif\nfloat shellEdge = fwidth(vShellHeight);\nfloat shellBand = smoothstep(shellBandLow - shellEdge, shellBandLow + shellEdge, vShellHeight) * (1.0 - smoothstep(shellBandHigh - shellEdge, shellBandHigh + shellEdge, vShellHeight));\ndiffuseColor.rgb *= mix(vec3(1.0), shellBandRatio, shellBand);");
                shader.fragmentShader = "uniform float contactOcclusion;\nuniform float beltBounce;\nuniform float beltSpecular;\nuniform float shellLightGain;\nuniform float shellSpecularGain;\nuniform float contactHeightScale;\n" + shader.fragmentShader.replace("#include <aomap_fragment>", "#include <aomap_fragment>\nfloat panelGain = 1.0 + (panelLightGain.x - 1.0) * smoothstep(0.55, 0.9, vShellUp) + (panelLightGain.y - 1.0) * (1.0 - smoothstep(0.15, 0.65, abs(vShellUp)));\npanelGain += panelLightGain.z * smoothstep(0.3, 0.5, vShellUp) * (1.0 - smoothstep(0.85, 0.98, vShellUp));\nreflectedLight.indirectDiffuse *= shellLightGain * panelGain;\nreflectedLight.indirectSpecular *= shellLightGain * shellSpecularGain;\n#ifdef USE_CLEARCOAT\nclearcoatSpecularIndirect *= shellLightGain * shellSpecularGain;\n#endif\nfloat beltContactAO = mix(1.0, 0.08 + 0.92 * smoothstep(0.03, 0.16, vShellHeight * contactHeightScale), contactOcclusion * (1.0 - liftAmount));\nreflectedLight.indirectDiffuse += diffuseColor.rgb * beltBounce * (1.0 - liftAmount) * (1.0 - smoothstep(0.2, 0.8, vShellUp));\nreflectedLight.indirectDiffuse *= beltContactAO;\nreflectedLight.indirectSpecular *= beltContactAO;\nreflectedLight.indirectSpecular += vec3(beltSpecular) * (1.0 - liftAmount) * (1.0 - smoothstep(0.2, 0.8, vShellUp));\n#ifdef USE_CLEARCOAT\nclearcoatSpecularIndirect *= beltContactAO;\n#endif\n");
              };
              m.customProgramCacheKey = () => item.shell ? "carousel-shell-band" : "carousel-details";
            }
            materials.push(m); actorMaterials.push(m); const detailMesh = new Mesh(sharedGeometry.get(designId)![index], m); detailMesh.visible = item.accessory === "tag" ? ["orange", "red", "blue"].includes(itemConfig.id) : item.accessory === "ribbon" ? itemConfig.id === "yellow" : true; product.add(detailMesh);
            detailMesh.userData.actorIndex = configured.indexOf(itemConfig);
            if (item.shell) { bodyMeshes.push(detailMesh); const outlineMaterial = new MeshBasicMaterial({ color: "rgb(250, 245, 230)", side: BackSide, transparent: true, opacity: 0.2, depthWrite: false }); materials.push(outlineMaterial); const outline = new Mesh(detailMesh.geometry, outlineMaterial); outline.scale.setScalar(1.008); outline.visible = false; outline.userData.outline = true; product.add(outline); outlines.push(outline); }
          }
          const shadowMaterials: MeshBasicMaterial[] = [];
          const shellMaterial = design.meshes.map(record => model.materials[record.material ?? 0]!).find(material => material.shell);
          const reflectionColor = itemConfig.color ? `rgb(${itemConfig.color.join(",")})` : shellMaterial ? new Color().setRGB(...shellMaterial.color).getStyle() : "rgb(214, 110, 18)";
          const shadowWidth = design.shadows.bounds[2] - design.shadows.bounds[0], shadowHeight = design.shadows.bounds[3] - design.shadows.bounds[1];
          for (const [index, section] of [design.shadows.broad, design.shadows.contact, design.shadows.broad].entries()) {
            const data = new Uint8Array(bytes, base + section.offset, section.count); const texture = new DataTexture(data, design.shadows.size, design.shadows.size, RGBAFormat, UnsignedByteType); texture.minFilter = LinearFilter; texture.magFilter = LinearFilter; texture.needsUpdate = true; textures.push(texture);
            const g = new PlaneGeometry(shadowWidth, shadowHeight, backdropUrl ? 20 : 1, backdropUrl ? 12 : 1); geometries.push(g); const m = new MeshBasicMaterial({ map: texture, color: index === 2 ? reflectionColor : "rgb(20, 19, 18)", transparent: true, opacity: index === 0 ? 0.22 : index === 1 ? 0.48 : 0.07, depthWrite: false, side: DoubleSide }); materials.push(m); shadowMaterials.push(m);
            if (backdropUrl) {
              m.onBeforeCompile = shader => {
                shader.vertexShader = shader.vertexShader.replace("#include <project_vertex>", `
                  vec4 beltWorld = modelMatrix * vec4(transformed, 1.0);
                  float beltRadius = length(beltWorld.xy - vec2(clamp(beltWorld.x, -${A}, ${A}), 0.0));
                  beltWorld.z = ${ZI} - ${SLOPE} * (beltRadius - ${RI}) + ${0.003 + index * 0.0007};
                  vec4 mvPosition = viewMatrix * beltWorld;
                  gl_Position = projectionMatrix * mvPosition;
                `);
              };
              m.customProgramCacheKey = () => `carousel-hall-shadow-${index}`;
            }
            const plane = new Mesh(g, m); plane.position.z = 0.002 + index * 0.0007; plane.renderOrder = index; if (index === 2) plane.scale.set(1.17, 1.17, 1); if (backdropUrl && index === 0 && itemConfig.id === "orange") plane.scale.set(1.10, 1.10, 1); shadowGroup.add(plane);
          }
          return { product, shadowGroup, shadowMaterials, actorMaterials, light, liftLight, bodyMeshes, outlines, basePosition: new Vector3(), baseQuaternion: new Quaternion(), design };
        });
        const gapGeometry = new BufferGeometry(), indices: number[] = [], ends: number[] = [], sides: number[] = [];
        for (let i = 0; i < 84; i++) for (const [end, side] of [[0, -1], [1, -1], [1, 1], [0, -1], [1, 1], [0, 1]]) { indices.push(i); ends.push(end!); sides.push(side!); }
        gapGeometry.setAttribute("position", new BufferAttribute(new Float32Array(indices.length * 3), 3));
        gapGeometry.setAttribute("aIndex", new BufferAttribute(new Float32Array(indices), 1)); gapGeometry.setAttribute("aEnd", new BufferAttribute(new Float32Array(ends), 1)); gapGeometry.setAttribute("aSide", new BufferAttribute(new Float32Array(sides), 1)); geometries.push(gapGeometry);
        const gapVertex = `
          attribute float aIndex; attribute float aEnd; attribute float aSide;
          uniform float phase; uniform float gapWidth; uniform float besideGap; uniform float minimumPixels; uniform float lightPixels; uniform vec2 cssSize;
          varying float vSide; varying float vDensity;
          vec3 beltPoint(float arc, float radius) {
            float q = mod(mod(arc, 12.069744337662009) + 12.069744337662009, 12.069744337662009);
            float a = 1.26288465646904; float ri = 1.1169821306664915; vec2 c; vec2 r;
            if (q < 2.0*a) { c=vec2(-a+q,0.0); r=vec2(0.0,-1.0); }
            else if (q < 2.0*a+3.141592653589793*ri) { float angle=-1.570796326794897+(q-2.0*a)/ri; c=vec2(a,0.0); r=vec2(cos(angle),sin(angle)); }
            else if (q < 4.0*a+3.141592653589793*ri) { c=vec2(a-(q-2.0*a-3.141592653589793*ri),0.0); r=vec2(0.0,1.0); }
            else { float angle=1.570796326794897+(q-4.0*a-3.141592653589793*ri)/ri; c=vec2(-a,0.0); r=vec2(cos(angle),sin(angle)); }
            return vec3(c+r*radius,0.7575838211434516-${SLOPE}*(radius-ri)+0.0018);
          }
          void main() {
            float pitch=0.1436874325912144; float arc=phase+aIndex*pitch; float radius=mix(1.1029821306664915,1.7261265303588016,aEnd);
            vec4 center=projectionMatrix*modelViewMatrix*vec4(beltPoint(arc,radius),1.0);
            vec4 left=projectionMatrix*modelViewMatrix*vec4(beltPoint(arc-gapWidth*0.5,radius),1.0);
            vec4 right=projectionMatrix*modelViewMatrix*vec4(beltPoint(arc+gapWidth*0.5,radius),1.0);
            vec4 next=projectionMatrix*modelViewMatrix*vec4(beltPoint(arc+pitch,radius),1.0);
            vec2 pixelVector=(right.xy/right.w-left.xy/left.w)*cssSize*0.5;
            float actual=max(length(pixelVector),0.0001);
            float pitchPixels=length((next.xy/next.w-center.xy/center.w)*cssSize*0.5);
            float wanted=max(actual,min(minimumPixels,pitchPixels*0.2));
            float gap=max(wanted,1.1);
            float halfWidth=mix(gap*0.5,lightPixels*0.5,besideGap);
            float shift=besideGap*(gap*0.5+lightPixels*0.5);
            center.xy+=normalize(pixelVector)*(aSide*halfWidth+shift)*2.0/cssSize*center.w;
            gl_Position=center; vSide=aSide; vDensity=wanted/gap*mix(1.0,clamp(actual/minimumPixels,0.0,1.0),besideGap);
          }`;
        const gapFragment = `
          uniform vec3 ink; uniform float opacity; varying float vSide; varying float vDensity;
          void main() { float edge=1.0-smoothstep(1.0-fwidth(vSide),1.0,abs(vSide)); gl_FragColor=vec4(ink,opacity*vDensity*edge);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          }`;
        const gapMaterials: ShaderMaterial[] = [];
        for (const [index, opacity, color] of [[0, backdropUrl ? 0.60 : 0.78, backdropUrl ? "rgb(37, 38, 39)" : "rgb(5, 6, 7)"], [1, backdropUrl ? 0.35 : 0.63, "rgb(230, 231, 232)"]] as [number, number, string][]) {
          const material = new ShaderMaterial({ uniforms: { phase: { value: 0 }, gapWidth: { value: backdropUrl ? 0.0105 : 0.0122 }, besideGap: { value: index }, minimumPixels: { value: 1.2 }, lightPixels: { value: backdropUrl ? 0.45 : 0.65 }, cssSize: { value: new Vector2(1, 1) }, ink: { value: new Color(color) }, opacity: { value: opacity } }, vertexShader: gapVertex, fragmentShader: gapFragment, transparent: true, depthWrite: false, side: DoubleSide });
          materials.push(material); gapMaterials.push(material); const strip = new Mesh(gapGeometry, material); strip.frustumCulled = false; strip.visible = !mask; strip.renderOrder = index + 2; scene.add(strip);
        }
        // Each renderer owns its GPU uploads; decoded geometry and per-case shader uniforms are shared.
        const focusActors = actors.map((actor, index) => { const group = actor.product.clone(true); group.traverse(ob => { ob.layers.set(index + 1); if (ob.userData.outline) ob.visible = false; }); focusScene.add(group); return group; });
        // The first inspection frame keeps the same machine/neighbor occlusion as the belt.
        for (const ob of scene.children) if (ob instanceof Mesh && ob.material === occluderMaterial) { const copy = ob.clone(); copy.layers.set(0); focusScene.add(copy); }
        const neighborDepth = new MeshBasicMaterial({ colorWrite:false, depthWrite:true, side:DoubleSide }); materials.push(neighborDepth);
        const focusBlockers = actors.map(actor => { const copy = actor.product.clone(true); copy.traverse(ob => { ob.layers.set(0); if (ob instanceof Mesh) ob.material = neighborDepth; if (ob.userData.outline) ob.visible = false; }); copy.renderOrder = -5; focusScene.add(copy); return copy; });
        // Upload focus geometry and complete its first GPU draw before accepting a pick.
        const warmFocus = () => { if (!disposed) { focusCamera.layers.enableAll(); focusRenderer.compile(focusScene, focusCamera); focusRenderer.render(focusScene, focusCamera); focusRenderer.clear(); } };
        let isPlaying = autoplay, draggingBelt = false, inView = true, raf = 0, previous = 0, ratio = Math.min(2, Math.max(1.5, window.devicePixelRatio || 1)); const frames: number[] = [], ratioHistory = [{ frame: 0, ratio }];
        let forcedS = args.phase !== undefined ? numeric(args.phase, START) : null; let forcedTime: number | null = null;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)"); if (reduced.matches || forcedS !== null) isPlaying = false;
        const fixed = reduced.matches || args.feed === "0", manualClock = args.inspectionClock === "manual";
        let simulation = createCarouselMotion(configured, model.models, model.measurements, speed, feedSpacing, fixed);
        const chord = Math.max(0, numeric(args.chord, DEFAULT_CHORD));
        const projection = model.projectionProof.map(item => { const p = new Vector3(...item.world as [number, number, number]).project(camera); return { ...item, actual: [(p.x + 1) * 1536, (1 - p.y) * 1038] }; });
        if (diagnostic) stage.dataset.projection = JSON.stringify(projection);
        type Inspection = { mode: "lifting" | "held" | "returning"; started: number; from: Vector3; rotation: Quaternion; viewport: number; fromViewport: number; turn: number; turnTarget: number; turnFrom: number; turnAt: number; manualTurn: boolean; weight: number; revealed: boolean; pending: boolean };
        type InspectionMap = Map< number, Inspection>;
        const inspections = new Map() as InspectionMap, ray = new Raycaster(); ray.layers.enableAll();
        const cameraPosition = new Vector3().setFromMatrixPosition(camera.matrixWorld), up = new Vector3(0, 0, 1), facing = new Vector3().setFromMatrixColumn(camera.matrixWorld, 2).normalize();
        const upright = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(up, facing.clone().cross(up), facing));
        let advancing = false, eligibilityAt = -Infinity, queuedVariant = -1, tooltipIndex = -1, arrivedKey = "";
        let clock = 0, activeIndex = -1, latestIndex = -1, hovered = -1, focused = -1, factor = 1, factorFrom = 1, factorTarget = 1, factorAt = 0, userInteracted = false, autoDone = false, autoAt = -1, eligibleKey = "", eligible: number[] = [], pickPoints: { id: string; x: number; y: number }[] = [], occludedPoints: { id: string; x: number; y: number }[] = [], canvasKey = "";
        const autoEvents: { event: string; clock: number; id?: string }[] = [];
        const layout = () => { const r = stage.getBoundingClientRect(), h = container.getBoundingClientRect(); return { r, h, left: r.left - h.left, top: r.top - h.top, mobile: h.width < 760 }; };
        const target = (index: number, turn: number) => {
          const { r, h, left, top, mobile } = layout(), design = actors[index]!.design, bounds = design.bounds;
          const box = figureRef.current?.getBoundingClientRect();
          const cx = box ? box.left + box.width / 2 - h.left : h.width * (mobile ? 0.5 : 0.375);
          const cy = box ? box.top + box.height / 2 - h.top : h.height * (mobile ? 0.30 : 0.51);
          const pixels = (box?.height ?? Math.min(h.height * 0.56, 560)) * 0.94;
          const center = new Vector3(...bounds[0] as [number, number, number]).add(new Vector3(...bounds[1] as [number, number, number])).multiplyScalar(0.5);
          const height = bounds[1]![0]! - bounds[0]![0]!, depth = camera.projectionMatrix.elements[5]! * height * r.height / (2 * pixels) + design.displayDimensions[2] * 0.48;
          const ndc = new Vector3(((cx - left) / r.width) * 2 - 1, mobile ? 0 : 1 - ((cy - top) / r.height) * 2, 0);
          const direction = ndc.unproject(camera).sub(cameraPosition).normalize(), rotation = upright.clone().premultiply(new Quaternion().setFromAxisAngle(new Vector3().setFromMatrixColumn(camera.matrixWorld, 0), 6 * Math.PI / 180)).premultiply(new Quaternion().setFromAxisAngle(up, -28 * Math.PI / 180 + turn));
          const position = cameraPosition.clone().addScaledVector(direction, depth / -direction.dot(facing)).sub(center.applyQuaternion(rotation));
          return { position, rotation, viewport: mobile ? cy - r.height / 2 : top };
        };
        const rayAt = (x: number, y: number, viewport: number) => { const { r, h } = layout(); ray.setFromCamera(new Vector2((x - r.left) / r.width * 2 - 1, 1 - (y - h.top - viewport) / r.height * 2), camera); };
        const machineMeshes = () => scene.children.filter(ob => ob instanceof Mesh && ob.material === occluderMaterial && ob.visible) as Mesh[];
        const hit = (x: number, y: number) => {
          for (const [index, inspection] of Array.from(inspections).reverse()) { if (inspection.mode === "returning") continue; rayAt(x, y, inspection.viewport); if (ray.intersectObjects(actors[index]!.bodyMeshes, false).length) return { index, lifted: true }; }
          rayAt(x, y, layout().top);
          const candidates = actors.flatMap((actor, index) => simulation.states[index]!.stage === "loop" && actor.product.visible && !inspections.has(index) ? actor.bodyMeshes : []);
          const body = ray.intersectObjects(candidates, false)[0]; if (!body) return null;
          const index = body.object.userData.actorIndex as number;
          {
            const blockers = [...machineMeshes(), ...actors.flatMap((actor, i) => actor.product.visible && !inspections.has(i) ? actor.product.children.filter(mesh => mesh.visible && !mesh.userData.outline) as Mesh[] : [])];
            const first = ray.intersectObjects(blockers, false).find(intersection => { const material = (intersection.object as Mesh).material; return Array.isArray(material) || !material.clippingPlanes?.some(plane => plane.distanceToPoint(intersection.point) < 0); }); if (first && first.distance < body.distance - 0.00015) return null;
          }
          return { index, lifted: false };
        };
        const input = () => { userInteracted = true; };
        const focusAfterClose = (id: string) => { const back = returnFocus.current, active = document.activeElement; returnFocus.current = null; if (active && active !== document.body && !rootRef.current?.contains(active)) return; shelfRef.current?.setAttribute("data-inactive", "false"); (back?.isConnected ? back : buttons.current.get(id))?.focus({ preventScroll: true }); };
        const returnCase = (index: number) => {
          const inspection = inspections.get(index); if (!inspection || inspection.mode === "returning") return;
          const actor = actors[index]!;
          if (clock < inspection.started) { inspections.delete(index); if (activeIndex === index) { activeIndex = -1; setDetailOpen(false); setDetail(null); focusAfterClose(configured[index]!.id); } return; }
          inspection.from.copy(actor.product.position); inspection.rotation.copy(actor.product.quaternion); inspection.fromViewport = inspection.viewport; inspection.mode = "returning"; inspection.started = clock; inspection.pending = false;
          if (activeIndex === index) { activeIndex = -1; setDetailOpen(false); }
        };
        const close = () => { if (activeIndex >= 0) returnCase(activeIndex); schedule(); render(); };
        const choose = (index: number, automatic = false) => {
          if (!actors[index] || simulation.states[index]!.stage !== "loop" || !actors[index]!.product.visible) return;
          if (activeIndex === index) { close(); return; }
          if (activeIndex >= 0) returnCase(activeIndex);
          const actor = actors[index]!, p = actor.product.position.clone();
          const launchAt = Math.max(clock, ...Array.from(inspections.values()).filter(i => i.mode === "returning" && i.started > clock).map(i => i.started + 0.20));
          inspections.set(index, { mode: "lifting", started: launchAt, from: p, rotation: actor.product.quaternion.clone(), viewport: layout().top, fromViewport: layout().top, turn: 0, turnTarget: 0, turnFrom: 0, turnAt: 0, manualTurn: false, weight: 0, revealed: false, pending: launchAt > clock });
          activeIndex = index; latestIndex = index; hovered = -1; forcedTime = null; isPlaying = !reduced.matches; setPlaying(isPlaying); setDetail(configured[index]!); setSide("front"); setDetailOpen(true); setFocusId(configured[index]!.id);
          setAnnouncement(`${configured[index]!.name ?? configured[index]!.id}${configured[index]!.colorName ? `, ${configured[index]!.colorName}` : ""}, ${configured[index]!.price ?? ""}. Drag to rotate. Press Escape to return to the belt.`);
          callbacks.current.onSelect?.(configured[index]!); if (automatic) autoEvents.push({ event: "select", clock, id: configured[index]!.id });
          render(); schedule();
        };
        const reachable = (index: number) => shelfOn ? simulation.states[index]?.stage === "loop" && Boolean(actors[index]?.product.visible) : eligible.includes(index);
        const updateEligibility = () => {
          const landed = simulation.states.filter(state => state.stage === "loop").map(state => state.item.id), landedKey = landed.join(",");
          if ((storefront || shelfOn || configured.some(item => item.group)) && landedKey !== arrivedKey) { arrivedKey = landedKey; setArrived(landed); }
          const next: number[] = []; pickPoints = []; occludedPoints = [];
          for (const [index, actor] of actors.entries()) {
            if (!actor.product.visible || simulation.states[index]!.stage !== "loop") continue;
            if (inspections.has(index)) { next.push(index); continue; }
            const b = actor.design.bounds;
            for (const [dx, dy] of [[0, 0], [-0.22, 0], [0.22, 0], [0, -0.22], [0, 0.22]]) {
              const p = new Vector3((b[0]![0]! + b[1]![0]!) / 2 + dx! * (b[1]![0]! - b[0]![0]!), (b[0]![1]! + b[1]![1]!) / 2 + dy! * (b[1]![1]! - b[0]![1]!), b[1]![2]! - 0.025).applyMatrix4(actor.product.matrixWorld).project(camera);
              const { r } = layout(); if (Math.abs(p.x) > 1 || Math.abs(p.y) > 1) continue;
              const x = r.left + (p.x + 1) * r.width / 2, y = r.top + (1 - p.y) * r.height / 2; if (hit(x, y)?.index === index) { next.push(index); pickPoints.push({ id: configured[index]!.id, x, y }); break; } rayAt(x, y, layout().top); const raw = ray.intersectObjects(actor.bodyMeshes, false)[0], blocker = ray.intersectObjects(machineMeshes(), false)[0]; if (raw && blocker && blocker.distance < raw.distance - 0.00015) occludedPoints.push({ id: configured[index]!.id, x, y });
            }
          }
          eligible = next; const key = next.join(","); if (key !== eligibleKey) { eligibleKey = key; const ids = next.map(i => configured[i]!.id); setAvailable(ids); setFocusId(old => ids.includes(old) || buttons.current.get(old) === document.activeElement ? old : ids[0] ?? ""); }
        };
        const hoverMedia = window.matchMedia("(hover: none)");
        const tooltipSize = { width: 0, height: 0 };
        const updateTooltip = () => {
          if (!storefront && !shelfOn) return;
          const candidate = hovered >= 0 ? hovered : focused >= 0 && buttons.current.get(configured[focused]!.id)?.matches(":focus-visible") ? focused : -1;
          const index = !hoverMedia.matches && !inspections.size && eligible.includes(candidate) ? candidate : -1;
          if (index !== tooltipIndex) {
            tooltipIndex = index;
            const element = tooltipRef.current;
            if (element) {
              element.dataset.visible = String(index >= 0);
              // Start the CSS fade on this input frame, before the WebGL draw and React commit.
              for (const animation of element.getAnimations()) if (animation instanceof CSSTransition && animation.transitionProperty === "opacity") animation.startTime = document.timeline.currentTime;
            }
            setTooltipItem(index < 0 ? null : configured[index]!);
            const activeId = index < 0 ? "" : configured[index]!.id; for (const card of shelfRef.current?.querySelectorAll<HTMLElement>("[data-ui=shelf-card]") ?? []) card.dataset.active = String(card.dataset.cardId === activeId);
          }
          const node = tooltipRef.current; if (index < 0 || !node) return;
          const actor = actors[index]!, b = actor.design.bounds;
          const projected = new Vector3((b[0]![0]! + b[1]![0]!) / 2, (b[0]![1]! + b[1]![1]!) / 2, b[1]![2]!).applyMatrix4(actor.product.matrixWorld).project(camera);
          const { r, h } = layout(), x = r.left - h.left + (projected.x + 1) * r.width / 2, y = r.top - h.top + (1 - projected.y) * r.height / 2;
          node.style.transform = `translate3d(${clamp(x - tooltipSize.width / 2, 8, h.width - tooltipSize.width - 8)}px,${clamp(y - tooltipSize.height - 14, 8, h.height - tooltipSize.height - 8)}px,0)`;
        };
        const render = () => {
          const { r, h, left, top } = layout();
          const poses = simulation.states.map((state, index) => {
            let s = state.s, atLane = state.lane, psi = state.psi, height = state.height, angle = state.angle, dropPhase = state.stage;
            if (forcedS !== null) { s = forcedS; atLane = numeric(args.lane, 0.36); psi = numeric(args.psi, model.models[state.item.model]!.defaultPsi); height = 0; angle = Math.atan(SLOPE); dropPhase = "fixed"; }
            const actor = actors[index]!, pose = sampleLivePose(s, atLane, psi, chord, angle), floor = sampleLivePose(s, atLane, psi, chord);
            actor.product.position.copy(pose.position).addScaledVector(floor.normal, height).addScaledVector(inner(START).t, forcedS === null ? state.tangentOffset : 0); actor.product.quaternion.copy(pose.rotation);
            actor.basePosition.copy(actor.product.position); actor.baseQuaternion.copy(actor.product.quaternion);
            actor.product.visible = (forcedS !== null || state.visible) && (!args.item || state.item.id === args.item);
            actor.light.value = forcedS !== null ? 1 : state.brightness;
            const clipped = forcedS === null && dropPhase !== "loop"; for (const material of actor.actorMaterials) { material.clippingPlanes = clipped ? [feedPlane] : []; material.opacity = 1; material.transparent = false; }
            actor.shadowGroup.position.copy(floor.position); actor.shadowGroup.quaternion.copy(floor.rotation);
            const localAge = 1 + state.age - state.entry;
            actor.shadowGroup.visible = !mask && actor.product.visible && (forcedS !== null || dropPhase === "loop" || localAge >= state.track.contactTime - 0.15);
            const lift = Math.max(0, height), beforeContact = forcedS === null && dropPhase !== "loop" && localAge < state.track.contactTime ? 0.35 : 1, spread = 1 + lift * 1.8;
            actor.shadowGroup.scale.set(spread, spread, 1); actor.shadowMaterials[0]!.opacity = beforeContact * (backdropUrl ? state.item.id === "orange" ? 0.65 : state.item.id === "red" ? 0.45 : 0.22 : 0.22) / (1 + lift * 5); actor.shadowMaterials[1]!.opacity = beforeContact * 0.48 / (1 + lift * 13); actor.shadowMaterials[2]!.opacity = (backdropUrl ? state.item.id === "orange" ? 0.18 : state.item.id === "red" ? 0.10 : 0.07 : 0.07) / (1 + lift * 10);
            actor.liftLight.value = 0;
            const inspection = inspections.get(index);
            if (inspection) {
              if (inspection.pending && inspection.mode === "lifting") { inspection.started = Math.max(inspection.started, ...Array.from(inspections.values()).filter(i => i.mode === "returning" && i.pending).map(i => i.started + 0.20)); inspection.from.copy(actor.basePosition); inspection.rotation.copy(actor.baseQuaternion); if (clock >= inspection.started) { inspection.pending = false; inspection.started = clock; } }
              const duration = reduced.matches ? 0.16 : inspection.mode === "returning" ? 0.56 : 0.68, progress = clamp((clock - inspection.started) / duration, 0, 1);
              if (inspection.turn !== inspection.turnTarget) inspection.turn = inspection.turnFrom + (inspection.turnTarget - inspection.turnFrom) * smooth((clock - inspection.turnAt) / 0.28);
              const turn = inspection.turn + (reduced.matches || inspection.manualTurn ? 0 : Math.sin(Math.max(0, clock - inspection.started - 0.68) / 7 * Math.PI * 2) * Math.PI * 6 / 180 * smooth((clock - inspection.started - 0.68) / 0.8));
              const to = inspection.mode === "returning" ? { position: actor.basePosition, rotation: actor.baseQuaternion, viewport: top } : target(index, turn);
              const returnWeight = 1 - Math.pow(1 - progress, 4);
              const sampled = inspection.mode === "returning" ? { position: inspection.from.clone().lerp(to.position, returnWeight).add(new Vector3(0, 0, Math.sin(Math.PI * returnWeight) * 0.35)), rotation: inspection.rotation.clone().slerp(to.rotation, returnWeight), weight: returnWeight } : sampleInspectionPose(inspection.from, inspection.rotation, to.position, to.rotation, progress);
              if (reduced.matches) { actor.product.position.copy(progress < 0.5 ? inspection.from : to.position); actor.product.quaternion.copy(progress < 0.5 ? inspection.rotation : to.rotation); for (const material of actor.actorMaterials) { material.transparent = true; material.opacity = Math.abs(progress * 2 - 1); } }
              else { actor.product.position.copy(sampled.position); actor.product.quaternion.copy(sampled.rotation); }
              if (index === activeIndex && !inspection.revealed && (reduced.matches || clock - inspection.started >= 0.15)) { inspection.revealed = true; setDetailOpen(true); }
              inspection.viewport = inspection.fromViewport + (to.viewport - inspection.fromViewport) * sampled.weight;
              inspection.weight = inspection.mode === "returning" ? 1 - sampled.weight : sampled.weight;
              if (progress >= 1 && inspection.mode === "returning") { inspections.delete(index); if (activeIndex < 0 && index === latestIndex) { setDetail(null); if (userInteracted) { focusAfterClose(state.item.id); setFocusId(state.item.id); } } }
              else if (progress >= 1) inspection.mode = "held";
              actor.liftLight.value = inspection.weight;
              for (const material of actor.shadowMaterials) material.opacity *= 1 - inspection.weight;
            }
            actor.product.traverse(ob => ob.layers.set(inspections.has(index) && !(inspection?.mode === "lifting" && clock < inspection.started) ? index + 1 : 0));
            for (const outline of actor.outlines) outline.visible = (Boolean(inspection?.pending && inspection.mode === "lifting") || (!inspections.has(index) && (index === hovered || (index === focused && Boolean(buttons.current.get(state.item.id)?.matches(":focus-visible")))))) && actor.product.visible;
            return { id: state.item.id, model: state.item.model, s, lane: atLane, psi, chord, yaw: pose.yaw, position: actor.basePosition.toArray(), quaternion: actor.baseQuaternion.toArray(), dropPhase, time: simulation.time, phase: simulation.phase, ratio, visible: actor.product.visible && state.stage !== "queued", brightness: actor.light.value, height, angle, tangentOffset: state.tangentOffset };
          });
          const phase = forcedS !== null ? forcedS - model.referenceS : simulation.phase; for (const material of gapMaterials) material.uniforms.phase!.value = phase;
          const expanded = inspections.size > 0;
          const key = `${r.width}:${r.height}:${h.width}:${h.height}:${ratio}`;
          if (key !== canvasKey) { canvasKey = key; renderer.setPixelRatio(ratio); renderer.setSize(r.width, r.height, false); focusRenderer.setPixelRatio(ratio); focusRenderer.setSize(h.width, h.height, false); }
          camera.layers.set(0); renderer.render(scene, camera);
          if (focusHost.current) focusHost.current.style.visibility = expanded ? "visible" : "hidden";
          if (expanded) {
            focusRenderer.autoClear = false; focusRenderer.clear();
            for (const [index, inspection] of inspections) {
              const copy = focusActors[index]!, source = actors[index]!.product;
              copy.position.copy(source.position); copy.quaternion.copy(source.quaternion); copy.visible = source.visible;
              focusBlockers.forEach((blocker, j) => { blocker.visible = j !== index && actors[j]!.product.visible && !inspections.has(j); blocker.position.copy(actors[j]!.basePosition); blocker.quaternion.copy(actors[j]!.baseQuaternion); });
              // Screen-space warp preserves the authored stage projection inside the root-sized canvas.
              const warp = new Matrix4().set(r.width / h.width, 0, 0, (2 * left + r.width) / h.width - 1, 0, r.height / h.height, 0, 1 - (2 * inspection.viewport + r.height) / h.height, 0, 0, 1, 0, 0, 0, 0, 1);
              focusCamera.projectionMatrix.multiplyMatrices(warp, camera.projectionMatrix); const near = inspection.weight === 0 ? 1 : 0.02; focusCamera.projectionMatrix.elements[10] = -(30 + near) / (30 - near); focusCamera.projectionMatrix.elements[14] = -2 * 30 * near / (30 - near); focusCamera.projectionMatrixInverse.copy(focusCamera.projectionMatrix).invert(); focusCamera.layers.set(index + 1); focusCamera.layers.enable(0);
              focusRenderer.clearDepth(); focusRenderer.render(focusScene, focusCamera);
            }
          }
          rootRef.current?.style.setProperty("--focus-presence", String(Math.max(0, ...Array.from(inspections.values()).map(i => i.mode === "returning" ? 1 - smooth((clock - i.started) / 0.3) : smooth((clock - i.started) / 0.3)))));
          rootRef.current?.style.setProperty("--focus-shadow", String(Math.max(0, ...Array.from(inspections.values()).map(i => i.weight))));
          scene.updateMatrixWorld(true); if (!isPlaying || forcedS !== null || forcedTime !== null || clock - eligibilityAt >= 0.18) { updateEligibility(); eligibilityAt = clock; }
          updateTooltip();
          if (queuedVariant >= 0 && inspections.size === 0) { const next = queuedVariant; queuedVariant = -1; if (reachable(next)) choose(next); return; }
          if (diagnostic) { stage.dataset.pose = JSON.stringify(poses); stage.dataset.feed = JSON.stringify({ time: simulation.time, phase: simulation.phase, drops: simulation.drops, pending: simulation.pending, events: simulation.events }); stage.dataset.frames = JSON.stringify(frames); stage.dataset.ratioHistory = JSON.stringify(ratioHistory); stage.dataset.inspection = JSON.stringify({ clock, selected: activeIndex < 0 ? null : configured[activeIndex]!.id, factor, userInteracted, autoEvents, pickPoints, occludedPoints, eligible: eligible.map(i => configured[i]!.id), actors: actors.map((a, i) => ({ id: configured[i]!.id, position: a.product.position.toArray(), quaternion: a.product.quaternion.toArray(), base: a.basePosition.toArray(), visible: a.product.visible, model: configured[i]!.model, slot: simulation.states[i]!.s, stage: simulation.states[i]!.stage, inspection: inspections.get(i) ? { ...inspections.get(i), from: undefined, rotation: undefined } : null })) }); }
        };
        const advance = (dt: number) => {
          advancing = true;
          let remaining = Math.max(0, dt); while (remaining > 0.000001) { const h = Math.min(remaining, 1 / 60); remaining -= h; clock += h;
            const wanted = inspections.size ? 0 : hovered >= 0 ? 0.5 : 1; if (wanted !== factorTarget) { factorFrom = factor; factorTarget = wanted; factorAt = clock; } factor = factorFrom + (factorTarget - factorFrom) * smooth((clock - factorAt) / 0.2);
            if (isPlaying && !inspections.size && forcedS === null && forcedTime === null) simulation.step(h * factor, !draggingBelt);
            if (Array.from(inspections.values()).some(i => i.pending && clock >= i.started)) render();
            if (autoplay && !reduced.matches && !userInteracted) { if (!autoDone && clock >= 5.2) { render(); const front = eligible.find(i => configured[i]!.id === "orange") ?? eligible[0]; if (front !== undefined) { autoDone = true; autoAt = clock; choose(front, true); } } if (autoAt >= 0 && clock >= autoAt + 4.5 && activeIndex >= 0) { autoEvents.push({ event: "return", clock }); autoAt = -1; close(); } }
          }
          advancing = false;
        };
        const size = () => { const r = stage.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return; for (const material of gapMaterials) { material.uniforms.cssSize!.value.set(r.width, r.height); material.uniforms.minimumPixels!.value = backdropUrl ? Math.max(1.4, r.width * 0.00165) : r.width * 0.0022; if (backdropUrl && material.uniforms.besideGap!.value === 0) material.uniforms.opacity!.value = r.width < 800 ? 0.78 : 0.60; } render(); }; const tooltipObserver = new ResizeObserver(entries => { const box = entries[0]?.borderBoxSize[0]; if (box) { tooltipSize.width = box.inlineSize; tooltipSize.height = box.blockSize; } updateTooltip(); }); if (storefront && tooltipRef.current) tooltipObserver.observe(tooltipRef.current);
        const observer = new ResizeObserver(size); observer.observe(stage);
        const canRun = () => !manualClock && inView && !document.hidden && forcedS === null && forcedTime === null && (isPlaying || Array.from(inspections.values()).some(i => i.mode !== "held" || i.turn !== i.turnTarget || (!reduced.matches && !i.manualTurn)) || Math.abs(factor - factorTarget) > 0.001);
        const tick = (now: number) => { raf = 0; if (disposed || !canRun()) return; if (previous) { const ms = now - previous; frames.push(ms); if (frames.length > 180) frames.shift(); advance(Math.min(ms, 120) / 1000); if (ratio > 1 && frames.length >= 16 && frames.slice(-12).filter(x => x > 35).length >= 9) { ratio = 1; ratioHistory.push({ frame: frames.length, ratio }); } } previous = now; render(); raf = requestAnimationFrame(tick); };
        function schedule() { if (advancing) return; cancelAnimationFrame(raf); raf = 0; previous = 0; if (canRun()) raf = requestAnimationFrame(tick); }
        const visibility = () => schedule(); document.addEventListener("visibilitychange", visibility); const escape = (event: KeyboardEvent) => {
          const dialog = rootRef.current?.querySelector('[role="dialog"]');
          if (activeIndex >= 0 && dialog && !dialog.contains(document.activeElement)) {
            if (event.key === "Tab") { event.preventDefault(); const controls = dialog.querySelectorAll("button"); (event.shiftKey ? controls[controls.length - 1] : controls[0])?.focus({preventScroll:true}); }
            else if (!(event.target instanceof HTMLInputElement) && (event.key === "ArrowLeft" || event.key === "ArrowRight")) { event.preventDefault(); input(); control.current?.snap(Math.cos(inspections.get(activeIndex)!.turnTarget) < 0 ? "front" : "back"); }
          }
          if (event.key === "Escape" && !rootRef.current?.contains(document.activeElement)) { input(); close(); }
        }; document.addEventListener("keydown", escape);
        const intersection = new IntersectionObserver(entries => { inView = entries[0]?.isIntersecting ?? false; schedule(); }); intersection.observe(stage);
        const motion = () => { if (reduced.matches) { isPlaying = false; simulation = createCarouselMotion(configured, model.models, model.measurements, speed, feedSpacing, true); setPlaying(false); render(); schedule(); } }; reduced.addEventListener("change", motion);
        control.current = {
          input, hit, close,
          hover(index) { if (hovered !== index) { hovered = index; updateTooltip(); render(); schedule(); } },
          choose(id) { choose(configured.findIndex(item => item.id === id)); },
          switchTo(id) { const index = configured.findIndex(item => item.id === id); if (index < 0 || index === activeIndex || !reachable(index)) return; queuedVariant = index; close(); },
          turn(delta) { const inspection = inspections.get(activeIndex); if (inspection) { inspection.turn = clamp(inspection.turn + delta, -Math.PI, Math.PI); inspection.turnTarget = inspection.turn; inspection.manualTurn = true; render(); } },
          snap(face) { const inspection = inspections.get(activeIndex); if (!inspection) return; const back = face ? face === "back" : Math.cos(inspection.turn) < 0; inspection.turnFrom = inspection.turn; inspection.turnTarget = back ? Math.PI * (inspection.turn < 0 ? -1 : 1) : 0; inspection.turnAt = clock; if (reduced.matches) inspection.turn = inspection.turnTarget; inspection.manualTurn = true; setSide(back ? "back" : "front"); render(); schedule(); },
          focus(id) { focused = configured.findIndex(item => item.id === id); if (id) setFocusId(id); render(); },
          next(delta, edge = false) { updateEligibility(); if (!eligible.length) return; const current = eligible.indexOf(focused), index = eligible[edge ? delta > 0 ? eligible.length - 1 : 0 : ((current < 0 ? delta > 0 ? -1 : 0 : current) + delta + eligible.length) % eligible.length]!; buttons.current.get(configured[index]!.id)?.focus({ preventScroll: true }); },
          play(v) { input(); hovered = -1; forcedS = null; forcedTime = null; isPlaying = v; setPlaying(v); schedule(); },
          replay() { input(); hovered = -1; eligibilityAt = -Infinity; inspections.clear(); activeIndex = -1; setDetail(null); setDetailOpen(false); simulation = createCarouselMotion(configured, model.models, model.measurements, speed, feedSpacing, reduced.matches); forcedS = null; forcedTime = null; isPlaying = !reduced.matches; setPlaying(isPlaying); render(); schedule(); },
          shift(v) { forcedS = null; simulation.shift(v); eligibilityAt = -Infinity; render(); },
          drag(v) { draggingBelt = v; }
        };
        const seek = (event: Event) => { const d = (event as CustomEvent<{ s?: number; time?: number; shift?: number }>).detail;
          if (typeof d.s === "number") { forcedS = d.s; forcedTime = null; }
          if (typeof d.time === "number") { if (d.time < simulation.time) simulation = createCarouselMotion(configured, model.models, model.measurements, speed, feedSpacing, fixed); simulation.step(Math.max(0, d.time - simulation.time)); forcedTime = d.time; forcedS = null; }
          if (typeof d.shift === "number") simulation.shift(d.shift); eligibilityAt = -Infinity; schedule(); render();
        };
        const inspect = (event: Event) => { const d = (event as CustomEvent<{ advance?: number; close?: boolean; turn?: number; probe?: [number, number] }>).detail; if (d.close) close(); if (typeof d.turn === "number") { const item = inspections.get(activeIndex); if (item) { item.turn = d.turn * Math.PI / 180; item.turnTarget = item.turn; item.manualTurn = true; } } if (typeof d.advance === "number") advance(d.advance); render(); if (d.probe) stage.dataset.hit = JSON.stringify(hit(...d.probe)); };
        if (diagnostic) { stage.addEventListener("baggage-live-seek", seek); stage.addEventListener("baggage-live-inspect", inspect); }
        const thumbRotation = upright.clone().premultiply(new Quaternion().setFromAxisAngle(new Vector3().setFromMatrixColumn(camera.matrixWorld, 0), 6 * Math.PI / 180)).premultiply(new Quaternion().setFromAxisAngle(up, -28 * Math.PI / 180));
        const thumbCamera = new PerspectiveCamera(18, 4 / 3, 0.05, 60), thumbQueue = shelfOn ? configured.map((_, index) => index) : [];
        // Card photos reuse the idle quick-view renderer: same materials and light as the quick view, no third WebGL context.
        const paintThumb = () => {
          thumbTimer = 0; if (disposed) return;
          if (inspections.size || document.hidden) { thumbTimer = window.setTimeout(paintThumb, 500); return; }
          const index = thumbQueue.shift(); if (index === undefined) return;
          const actor = actors[index]!, copy = focusActors[index]!, b = actor.design.bounds, low = new Vector3(...b[0] as [number, number, number]), high = new Vector3(...b[1] as [number, number, number]);
          const cssW = 200, cssH = 150, pr = focusRenderer.getPixelRatio(), w = Math.round(cssW * pr), h = Math.round(cssH * pr), canvas = focusRenderer.domElement, full = focusRenderer.getSize(new Vector2());
          if (canvas.width < w || canvas.height < h) { thumbQueue.unshift(index); thumbTimer = window.setTimeout(paintThumb, 500); return; }
          const saved = { position: copy.position.clone(), quaternion: copy.quaternion.clone(), visible: copy.visible, light: actor.light.value, lift: actor.liftLight.value, autoClear: focusRenderer.autoClear };
          copy.quaternion.copy(thumbRotation); copy.position.copy(low).add(high).multiplyScalar(-0.5).applyQuaternion(thumbRotation); copy.visible = true; copy.updateMatrixWorld(true);
          actor.light.value = 1; actor.liftLight.value = 1;
          thumbCamera.aspect = cssW / cssH; thumbCamera.position.copy(facing).multiplyScalar(high.distanceTo(low) / 2 / Math.sin(9 * Math.PI / 180)); thumbCamera.quaternion.setFromRotationMatrix(camera.matrixWorld); thumbCamera.updateMatrixWorld(true); thumbCamera.updateProjectionMatrix();
          let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
          for (let corner = 0; corner < 8; corner++) { const p = new Vector3(corner & 1 ? high.x : low.x, corner & 2 ? high.y : low.y, corner & 4 ? high.z : low.z).applyMatrix4(copy.matrixWorld).project(thumbCamera); minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y); }
          const halfX = (maxX - minX) / 2, halfY = (maxY - minY) / 2, zoom = Math.min(0.69 / halfY, 0.84 / halfX), rise = -0.86 + zoom * halfY, e = thumbCamera.projectionMatrix.elements;
          e[0] *= zoom; e[5] *= zoom; e[8] = zoom * (e[8] + (minX + maxX) / 2); e[9] = zoom * (e[9] + (minY + maxY) / 2) - rise; thumbCamera.projectionMatrixInverse.copy(thumbCamera.projectionMatrix).invert(); thumbCamera.layers.set(index + 1);
          focusRenderer.autoClear = false; focusRenderer.setScissorTest(true); focusRenderer.setScissor(0, 0, cssW, cssH); focusRenderer.setViewport(0, 0, cssW, cssH); focusRenderer.clear(); focusRenderer.render(focusScene, thumbCamera);
          const out = document.createElement("canvas"); out.width = w; out.height = h; const context = out.getContext("2d");
          if (context) {
            const bottom = 0.93 * h, span = zoom * halfX * w, shade = context.createRadialGradient(0, 0, 0, 0, 0, 1);
            shade.addColorStop(0, "rgba(0,0,0,0.22)"); shade.addColorStop(1, "rgba(0,0,0,0)");
            context.save(); context.translate(w / 2, bottom - h * 0.012); context.scale(span * 0.46, h * 0.045); context.fillStyle = shade; context.beginPath(); context.arc(0, 0, 1, 0, Math.PI * 2); context.fill(); context.restore();
            context.drawImage(canvas, 0, canvas.height - h, w, h, 0, 0, w, h);
          }
          focusRenderer.setScissorTest(false); focusRenderer.setViewport(0, 0, full.x, full.y); focusRenderer.clear(); focusRenderer.autoClear = saved.autoClear;
          copy.position.copy(saved.position); copy.quaternion.copy(saved.quaternion); copy.visible = saved.visible; actor.light.value = saved.light; actor.liftLight.value = saved.lift;
          const id = configured[index]!.id;
          if (context) out.toBlob(blob => { if (!blob || disposed) return; const url = URL.createObjectURL(blob); thumbUrls.push(url); setThumbs(old => ({ ...old, [id]: url })); }, "image/png");
          if (thumbQueue.length) thumbTimer = window.setTimeout(paintThumb, 80);
        };
        size(); warmFocus(); setReady(true); setPlaying(isPlaying); schedule(); if (shelfOn) thumbTimer = window.setTimeout(paintThumb, 700);
        cleanup = () => { cancelAnimationFrame(raf); tooltipObserver.disconnect(); observer.disconnect(); intersection.disconnect(); document.removeEventListener("visibilitychange", visibility); document.removeEventListener("keydown", escape); reduced.removeEventListener("change", motion); stage.removeEventListener("baggage-live-seek", seek); stage.removeEventListener("baggage-live-inspect", inspect); control.current = null; release(); };
        if (disposed) cleanup();
      } catch { cleanup(); if (!disposed) { stage.dataset.fallback = "true"; setReady(false); } }
    })();
    return () => { disposed = true; abort.abort(); fitObserver.disconnect(); window.clearTimeout(thumbTimer); for (const url of thumbUrls) URL.revokeObjectURL(url); cleanup(); };
  }, [plateUrl, modelUrl, backdropUrl, autoplay, speed, feedSpacing, itemsKey, debugKey, storefront, shelfOn]);
  const dragging = useRef(null as null | { x: number; y: number; startX: number; startY: number; moved: boolean; hit: { index: number; lifted: boolean } | null });
  const tap = useRef(null as null | { hit: { index: number; lifted: boolean } | null; moved: boolean });
  return <div ref={rootRef} className="baggage-live-root w-full" data-slot="baggage-carousel-live" data-ready={ready} data-backdrop={Boolean(backdropUrl)} data-inspecting={detailOpen} data-shop={Boolean(brand)} data-shelf={shelf ? "true" : undefined} style={{ position: "relative", height: "100svh", maxHeight: "100svh", boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", padding: backdropUrl ? 0 : "12px 16px", overflow: "hidden", background: backdropUrl && debug?.mask !== "1" ? "rgb(190, 178, 164)" : "white", color: "rgb(38, 40, 43)" }}
    onPointerDown={event => { if ((event.target as HTMLElement).closest("[data-ui]")) return; control.current?.input(); const hit = control.current?.hit(event.clientX, event.clientY) ?? null; dragging.current = { x: event.clientX, y: event.clientY, startX: event.clientX, startY: event.clientY, moved: false, hit }; event.currentTarget.setPointerCapture(event.pointerId); }}
    onPointerMove={event => { const drag = dragging.current; if (drag) { const dx = event.clientX - drag.x; if (Math.hypot(event.clientX - drag.startX, event.clientY - drag.startY) > 8) drag.moved = true; if (drag.moved) { if (drag.hit?.lifted) control.current?.turn(dx / Math.max(180, event.currentTarget.clientWidth * 0.45) * Math.PI * 2); else if (!detail) { control.current?.drag(true); control.current?.shift(dx / Math.max(1, stageRef.current?.clientWidth ?? 1) * 7.5); } } drag.x = event.clientX; drag.y = event.clientY; return; } if (event.pointerType === "mouse") { if ((event.target as HTMLElement).closest("[data-ui]")) { control.current?.hover(-1); return; } control.current?.input(); const hit = control.current?.hit(event.clientX, event.clientY); control.current?.hover(hit && !hit.lifted ? hit.index : -1); event.currentTarget.style.cursor = hit ? hit.lifted ? "ew-resize" : "pointer" : "grab"; } }}
    onPointerUp={() => { const drag = dragging.current; if (drag?.hit?.lifted && drag.moved) control.current?.snap(); if (drag) tap.current = { hit: drag.hit, moved: drag.moved }; dragging.current = null; control.current?.drag(false); }}
    onPointerCancel={() => { dragging.current = null; tap.current = null; control.current?.drag(false); }}
    onPointerLeave={() => { if (!dragging.current) control.current?.hover(-1); }}
    onClick={event => { if ((event.target as HTMLElement).closest("[data-ui]")) return; const selected = tap.current; tap.current = null; if (!selected || selected.moved) return; if (selected.hit) { if (!selected.hit.lifted) { const item = items[selected.hit.index]; if (item) control.current?.choose(item.id); } } else control.current?.close(); }}
    onKeyDown={event => { control.current?.input(); if (event.key === "Escape") { event.preventDefault(); setSearchOpen(false); control.current?.close(); } if (!(event.target instanceof HTMLInputElement) && (event.key === "ArrowLeft" || event.key === "ArrowRight")) { event.preventDefault(); const delta = event.key === "ArrowRight" ? 1 : -1; if (detail) control.current?.snap(side === "front" ? "back" : "front"); else if (event.shiftKey) control.current?.shift(delta * 0.06); else control.current?.next(delta); } if (!detail && (event.key === "Home" || event.key === "End")) { event.preventDefault(); control.current?.next(event.key === "End" ? 1 : -1, true); } }}>
    <style>{`
      .baggage-live-root { container-type:inline-size; touch-action:pan-y; }
      .baggage-live-root button { font-family:inherit; cursor:pointer; }
      .baggage-live-root button:focus-visible { outline:2px solid rgb(17,57,75); outline-offset:5px; }
      .baggage-live-heading { position:absolute; z-index:4; left:5.5%; bottom:5.5%; pointer-events:none; transition:opacity 180ms; }
      .baggage-live-heading h1 { font-size:clamp(18px,1.7vw,25px); font-weight:500; letter-spacing:-.035em; margin:0 0 9px; }
      .baggage-live-heading p { font-size:12px; margin:0; line-height:1.5; }
      .baggage-live-dialog { position:absolute; inset:0; z-index:12; display:flex; align-items:center; justify-content:center; padding:24px; pointer-events:none; }
      .baggage-live-grid { display:grid; grid-template-columns:minmax(0,1fr) minmax(0,22rem); align-items:center; gap:40px; padding-top:40px; width:100%; max-width:1024px; }
      .baggage-live-figure { position:relative; height:min(56svh,560px); width:100%; pointer-events:auto; touch-action:none; cursor:grab; }
      .baggage-live-ground { position:absolute; bottom:0; left:50%; width:60%; height:22px; transform:translateX(-50%); border-radius:50%; background:rgb(0,0,0); filter:blur(18px); opacity:calc(var(--focus-shadow,0)*.13); }
      .baggage-live-detail { display:flex; flex-direction:column; gap:16px; pointer-events:auto; transition:opacity .3s,transform .3s; animation:baggage-live-info .5s .15s both; }
      @keyframes baggage-live-info { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
      .baggage-live-detail[data-open="false"] { animation:none; }
      .baggage-live-detail p,.baggage-live-detail h2,.baggage-live-detail ul { margin:0; }
      .baggage-live-dialog button:focus-visible { outline:none; }
      .baggage-live-dialog .text-muted-foreground { color:color-mix(in oklab,var(--color-muted-foreground) 85%,var(--color-foreground)); }
      .baggage-live-detail h2 { font-size:30px; font-weight:500; letter-spacing:-.025em; line-height:1.2; }
      .baggage-live-price { font-size:16px; }
      .baggage-live-detail .description { font-size:14px; line-height:1.625; }
      .baggage-live-detail button { font-size:14px; }
      .baggage-live-close { position:absolute; top:20px; right:20px; display:inline-flex; align-items:center; gap:8px; padding:6px 12px; border-width:0; border-radius:999px; font-size:12px!important; pointer-events:auto; opacity:var(--focus-presence,0); }
      .baggage-live-hidden { position:absolute; top:0; left:0; width:1px; height:1px; padding:0; border:0; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }
      @container (max-width:759px) {
        .baggage-live-heading { left:8%; top:7%; bottom:auto; color:rgb(255,255,255); text-shadow:0 1px 8px rgba(0,0,0,.7); }
        .baggage-live-heading h1 { font-size:21px; }
        .baggage-live-heading p { font-size:11px; }
        .baggage-live-dialog { padding:56px 24px 24px; }
        .baggage-live-grid { grid-template-columns:minmax(0,1fr); gap:24px; padding-top:0; }
        .baggage-live-figure { height:min(44svh,390px); }
        .baggage-live-detail { text-align:center; gap:12px; max-width:352px; justify-self:center; }
        .baggage-live-detail h2 { font-size:24px; }
        .baggage-live-detail .description { font-size:13px; }
        .baggage-live-detail ul,.baggage-live-sides { justify-content:center; }
      }
      .baggage-live-shop-header { position:absolute; inset:0 0 auto; z-index:5; pointer-events:none; background:linear-gradient(to bottom,var(--color-background) 0%,color-mix(in srgb,var(--color-background) 97%,transparent) 70%,transparent); padding-bottom:28px; }
      .baggage-live-announcement { margin:0; text-align:center; padding:9px 16px; font-size:11px; letter-spacing:.02em; background:var(--color-foreground); color:var(--color-background); }
      .baggage-live-nav { display:flex; align-items:center; justify-content:space-between; gap:24px; padding:22px 4%; }
      .baggage-live-shop-header a,.baggage-live-shop-header button,.baggage-live-search { pointer-events:auto; }
      .baggage-live-brand { font-size:19px; font-weight:750; text-transform:uppercase; letter-spacing:.24em; text-decoration:none; }
      .baggage-live-nav nav { display:flex; gap:28px; font-size:12px; }
      .baggage-live-nav a { color:inherit; text-decoration:none; }
      .baggage-live-nav a:focus-visible { outline:2px solid currentColor; outline-offset:5px; }
      .baggage-live-header-actions { display:flex; gap:22px; }
      .baggage-live-header-actions button { position:relative; padding:2px; border:0; background:none; color:inherit; }
      .baggage-live-header-actions svg { width:22px; height:22px; }
      .baggage-live-cart-count { position:absolute; top:-8px; right:-12px; min-width:18px; height:18px; display:grid; place-items:center; border-radius:50%; background:var(--color-foreground); color:var(--color-background); font-size:11px; font-weight:700; line-height:1; }
      .baggage-live-cart-count[data-pulse="true"] { animation:baggage-live-cart .24s ease-out; }
      @keyframes baggage-live-cart { 50% { transform:scale(1.3); } }
      .baggage-live-search { position:absolute; right:4%; top:100px; width:min(340px,92%); padding:20px; border:1px solid var(--color-border); box-shadow:0 10px 40px rgba(0,0,0,.15); font-size:12px; }
      .baggage-live-search input { display:block; width:100%; margin:10px 0; padding:8px; border:1px solid var(--color-border); }
      .baggage-live-search ul { list-style:none; padding:0; margin:0; }.baggage-live-search button { width:100%; text-align:left; display:flex; justify-content:space-between; padding:8px 0; }.baggage-live-search button:disabled { opacity:.45; }
      .baggage-live-root[data-shop="true"] .baggage-live-heading { top:130px; bottom:auto; left:4%; width:min(370px,39%); color:rgb(28,32,34); text-shadow:none; }
      .baggage-live-root[data-shop="true"] .baggage-live-heading h1 { font-size:clamp(36px,3.8vw,58px); line-height:1.02; font-weight:500; letter-spacing:-.055em; margin:14px 0; }
      .baggage-live-root[data-shop="true"] .baggage-live-heading p { font-size:13px; line-height:1.6; max-width:330px; }
      .baggage-live-root[data-shop="true"] .baggage-live-heading .baggage-live-eyebrow { font-size:10px; letter-spacing:.16em; text-transform:uppercase; }
      .baggage-live-collection-cta { pointer-events:auto; display:inline-flex; align-items:center; gap:35px; margin-top:20px; border:0; border-bottom:1px solid currentColor; padding:0 0 7px; font-size:12px; color:inherit; text-decoration:none; background:none; }
      .baggage-live-root[data-shop="true"] [data-slot="baggage-controls"] { left:auto!important; right:3%; bottom:22px!important; transform:none!important; }
      .baggage-live-tooltip { position:absolute; left:0; top:0; z-index:6; pointer-events:none; padding:10px 14px; border-radius:4px; box-shadow:0 4px 20px rgba(0,0,0,.14); font-size:12px; opacity:0; transition:opacity 120ms; white-space:nowrap; }
      .baggage-live-tooltip[data-visible="true"] { opacity:1; transition-duration:150ms; }.baggage-live-tooltip small { display:block; font-size:10px; margin-top:3px; opacity:.75; }
      .baggage-live-swatches { display:flex; align-items:flex-start; gap:12px; margin-top:8px; }
      .baggage-live-swatches button { display:flex; flex-direction:column; align-items:center; gap:5px; padding:3px; border-radius:50%; border:1px solid transparent; background:none; }
      .baggage-live-swatches button[aria-pressed="true"] { border-color:currentColor; }.baggage-live-swatches button span { display:block; width:22px; height:22px; border-radius:50%; border:1px solid rgba(128,128,128,.4); }
      .baggage-live-swatches button:disabled { cursor:default; }.baggage-live-swatches small { white-space:nowrap; font-size:10px; }.baggage-live-swatches button:disabled span { opacity:1; }
      .baggage-live-purchase-status { min-height:16px; text-align:center; margin-top:9px!important; }
      @container (max-width:759px) {
        .baggage-live-root[data-shop="true"] .baggage-live-heading { top:125px; width:85%; left:7%; }
        .baggage-live-root[data-shop="true"] .baggage-live-heading h1 { font-size:38px; margin:9px 0; }
        .baggage-live-root[data-shop="true"] .baggage-live-heading p { font-size:12px; max-width:300px; }.baggage-live-collection-cta { margin-top:13px; }
        .baggage-live-root[data-shop="true"] .baggage-live-grid { gap:12px; }.baggage-live-root[data-shop="true"] .baggage-live-figure { height:min(32svh,290px); }
        .baggage-live-root[data-shop="true"] .baggage-live-detail { gap:9px; }.baggage-live-swatches { justify-content:center; }
      }
      @container (max-width:759px) {
        .baggage-live-shop-header { padding-bottom:210px; background:linear-gradient(to bottom,var(--color-background) 0%,color-mix(in srgb,var(--color-background) 96%,transparent) 85%,transparent); }
        .baggage-live-root[data-shop="true"] .baggage-live-heading { z-index:6; color:var(--color-foreground); }
      }
      @container (max-width:639px) { .baggage-live-nav nav { display:none; }.baggage-live-nav { padding:20px 7%; }.baggage-live-brand { font-size:17px; }.baggage-live-announcement { font-size:10px; } }
      .baggage-live-cta-button.baggage-live-collection-cta { gap:12px; margin-top:22px; border:0; border-radius:999px; padding:12px 20px 12px 22px; background:var(--color-foreground); color:var(--color-background); font-size:13px; font-weight:500; transition:opacity 160ms; }
      .baggage-live-cta-button:hover { opacity:.86; }
      .baggage-live-purchase-row { display:flex; justify-content:center; align-items:baseline; gap:10px; }
      .baggage-live-view-bag { padding:0; border:0; background:none; text-decoration:underline; text-underline-offset:3px; }
      .baggage-live-shelf { position:absolute; z-index:4; left:4%; right:4%; bottom:20px; display:flex; flex-direction:column; gap:10px; contain:layout style; transition:visibility 0s; }
      .baggage-live-shelf[data-inactive="true"] { visibility:hidden; pointer-events:none; transition-delay:.3s; }
      .baggage-live-shelf-head { display:flex; align-items:center; justify-content:space-between; gap:16px; }
      .baggage-live-shelf-head p { min-width:0; margin:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:10px; letter-spacing:.16em; text-transform:uppercase; color:rgb(28,32,34); }
      .baggage-live-shelf-head p span { color:rgba(28,32,34,.62); }
      .baggage-live-shelf-controls { display:flex; flex-shrink:0; gap:2px; padding:3px; border-radius:999px; background:color-mix(in srgb,var(--color-background) 88%,transparent); backdrop-filter:blur(10px); }
      .baggage-live-shelf-controls button { border:0; border-radius:999px; padding:5px 11px; background:none; color:var(--color-foreground); font-size:11px; font-weight:500; white-space:nowrap; }
      .baggage-live-shelf-row { display:grid; gap:12px; }
      .baggage-live-card { position:relative; display:flex; flex-direction:column; gap:3px; min-width:0; padding:7px 7px 10px; border:1px solid var(--color-border); border-radius:12px; background:var(--color-background); color:var(--color-foreground); text-align:left; transition:transform 160ms ease-out,border-color 160ms; }
      .baggage-live-card:hover,.baggage-live-card[data-active="true"] { border-color:color-mix(in oklab,var(--color-foreground) 42%,transparent); transform:translateY(-2px); }
      .baggage-live-card[aria-disabled="true"] { cursor:default; }
      .baggage-live-card[aria-disabled="true"]:hover { transform:none; border-color:var(--color-border); }
      .baggage-live-root .baggage-live-card:focus-visible { outline:2px solid var(--color-foreground); outline-offset:3px; }
      .baggage-live-thumb { position:relative; display:block; aspect-ratio:4/3; margin-bottom:6px; border-radius:8px; overflow:hidden; background:color-mix(in oklab,var(--color-muted) 75%,var(--color-background)); }
      .baggage-live-thumb img { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; transition:opacity 240ms; }
      .baggage-live-card[aria-disabled="true"] .baggage-live-thumb img { opacity:.5; }
      .baggage-live-status { position:absolute; left:6px; top:6px; display:inline-flex; align-items:center; gap:5px; padding:2px 7px 2px 6px; border-radius:999px; background:var(--color-background); color:var(--color-foreground); font-size:10px; line-height:14px; }
      .baggage-live-status i { width:6px; height:6px; border-radius:50%; background:currentColor; }
      .baggage-live-card:not([data-state="belt"]) .baggage-live-status { color:color-mix(in oklab,var(--color-muted-foreground) 80%,var(--color-foreground)); }
      .baggage-live-card:not([data-state="belt"]) .baggage-live-status i { background:transparent; box-shadow:inset 0 0 0 1px currentColor; }
      .baggage-live-card-dots { position:absolute; right:7px; bottom:7px; display:flex; gap:4px; }
      .baggage-live-card-dots i { width:8px; height:8px; border-radius:50%; box-shadow:0 0 0 1px color-mix(in oklab,var(--color-background) 70%,transparent); }
      .baggage-live-card-name { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:13px; font-weight:500; line-height:18px; }
      .baggage-live-card-meta { display:flex; justify-content:space-between; gap:8px; font-size:12px; line-height:16px; color:color-mix(in oklab,var(--color-muted-foreground) 85%,var(--color-foreground)); }
      .baggage-live-card-meta span:first-child { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .baggage-live-card-meta span:last-child { color:var(--color-foreground); font-variant-numeric:tabular-nums; }
      @container (max-width:1099px) { .baggage-live-shelf-row { display:flex; overflow-x:auto; scroll-snap-type:x mandatory; scrollbar-width:none; padding:6px 0; } .baggage-live-shelf-row::-webkit-scrollbar { display:none; } .baggage-live-card { flex:0 0 150px; scroll-snap-align:start; } }
      @container (max-width:759px) { .baggage-live-shelf { left:0; right:0; bottom:14px; gap:6px; } .baggage-live-shelf-head { padding:0 7%; } .baggage-live-shelf-row { padding:6px 7%; scroll-padding:0 7%; } .baggage-live-card { flex-basis:138px; } }
      @container (max-width:519px) { .baggage-live-shelf-head p span { display:none; } }
      @media (max-height:820px) { .baggage-live-shelf { bottom:10px; gap:6px; } .baggage-live-card { display:grid; grid-template-columns:52px minmax(0,1fr); column-gap:9px; row-gap:1px; align-items:center; flex-basis:172px; padding:6px 10px 6px 6px; } .baggage-live-thumb { grid-row:1 / span 2; width:52px; margin:0; border-radius:6px; } .baggage-live-status { left:3px; top:3px; padding:0; gap:0; font-size:0; line-height:0; background:none; } .baggage-live-status i { width:7px; height:7px; box-shadow:0 0 0 1.5px var(--color-background); } .baggage-live-card-dots { display:none; } .baggage-live-card-name { align-self:end; font-size:12px; line-height:16px; } .baggage-live-card-meta { align-self:start; font-size:11px; line-height:14px; } }
      @media (max-height:700px) { @container (max-width:759px) { .baggage-live-root[data-shelf="true"] .baggage-live-shop-header { padding-bottom:90px; } .baggage-live-root[data-shelf="true"] .baggage-live-heading { top:104px; display:flex; flex-wrap:wrap; align-items:center; column-gap:20px; row-gap:8px; } .baggage-live-root[data-shelf="true"] .baggage-live-heading > p { display:none; } .baggage-live-root[data-shelf="true"] .baggage-live-heading h1 { margin:0; font-size:32px; } .baggage-live-root[data-shelf="true"] .baggage-live-collection-cta { margin-top:0; } } }
      @media(prefers-reduced-motion:reduce) { .baggage-live-card { transition:none; } .baggage-live-card:hover,.baggage-live-card[data-active="true"] { transform:none; } }
      @media(prefers-reduced-motion:reduce) { .baggage-live-tooltip,.baggage-live-cart-count { transition:none!important; animation:none!important; } }
      @media(prefers-reduced-motion:reduce) { .baggage-live-heading,.baggage-live-frost,.baggage-live-detail { transition:none; animation:none; } }
    `}</style>
    <div ref={host} style={{ position: "relative", flex: 1, minHeight: 0, width: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {backdropUrl && <img ref={backdropRef} data-slot="baggage-backdrop" src={backdropUrl} alt="" aria-hidden="true" draggable={false} style={{ position: "absolute", maxWidth: "none", pointerEvents: "none", visibility: debug?.mask === "1" ? "hidden" : "visible" }} />}
      <div ref={stageRef} tabIndex={-1} role="group" aria-label="Baggage carousel. Use arrow keys to browse cases, Enter to inspect, Shift and arrow keys to move the belt." style={{ position: "relative", flexShrink: 0, outlineOffset: 2 }}>
        <img data-slot="baggage-plate" src={plateUrl} alt={plateAlt} draggable={false} style={{ width: "100%", height: "100%", display: "block", visibility: debug?.mask === "1" ? "hidden" : "visible" }} />
        {items.map(item => <button key={item.id} ref={element => { if (element) buttons.current.set(item.id, element); else buttons.current.delete(item.id); }} data-ui="case" data-case-id={item.id} className="baggage-live-hidden" type="button" disabled={!available.includes(item.id) && focusId !== item.id} tabIndex={focusId === item.id ? 0 : -1} aria-label={`${item.name ?? item.id}${item.colorName ? `, ${item.colorName}` : ""}${item.price ? `, ${item.price}` : ""}`} aria-pressed={detailOpen && detail?.id === item.id} onFocus={() => { control.current?.input(); control.current?.focus(item.id); }} onBlur={() => control.current?.focus("")} onClick={() => { control.current?.input(); if (available.includes(item.id)) control.current?.choose(item.id); else control.current?.next(1); }} />)}
      </div>
    </div>
    {brand && <header className="baggage-live-shop-header text-foreground" aria-hidden={Boolean(detail)} style={{zIndex:searchOpen ? 7 : 5}}>
      {announcement && <p className="baggage-live-announcement">{announcement}</p>}
      <div className="baggage-live-nav">
        <a data-ui="brand" className="baggage-live-brand" href={brand.href ?? "#"} tabIndex={detail ? -1 : 0}>{brand.name}</a>
        <nav aria-label="Shop">{nav?.map(link => <a data-ui="nav" key={link.label} href={link.href} tabIndex={detail ? -1 : 0}>{link.label}</a>)}</nav>
        <div className="baggage-live-header-actions">
          <button data-ui="search" type="button" aria-label="Search cases" aria-expanded={searchOpen} tabIndex={detail ? -1 : 0} onClick={() => { control.current?.input(); setSearchOpen(!searchOpen); }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg></button>
          <button data-ui="cart" type="button" aria-label={`Shopping bag, ${cartCount} ${cartCount === 1 ? "item" : "items"}`} tabIndex={detail ? -1 : 0} onClick={onCartClick}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 7h14l1 14H4L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/></svg>{cartCount > 0 && <span key={cartCount} className="baggage-live-cart-count" data-pulse={cartCount > 0}>{cartCount}</span>}</button>
        </div>
      </div>
      {searchOpen && <div data-ui="search-panel" className="baggage-live-search bg-background text-foreground"><label>Find your case<input autoFocus value={search} onChange={event => setSearch(event.target.value)} placeholder="Search by name or colour" /></label><ul>{items.filter(item => `${item.name} ${item.colorName}`.toLowerCase().includes(search.toLowerCase())).map(item => <li key={item.id}><button type="button" disabled={!available.includes(item.id)} onClick={() => { setSearchOpen(false); control.current?.choose(item.id); }}><span>{item.name}{item.colorName ? ` — ${item.colorName}` : ""}</span> <span>{item.price}</span></button></li>)}</ul></div>}
    </header>}
    {(title || subtitle || eyebrow || cta) && <header className="baggage-live-heading" aria-hidden={Boolean(detail)} style={{ opacity: detail ? 0 : 1 }}>
      {eyebrow && <p className="baggage-live-eyebrow">{eyebrow}</p>}{title && <h1>{title}</h1>}{subtitle && <p>{subtitle}</p>}
      {cta && (cta.href ? <a data-ui="cta" className={`baggage-live-collection-cta${cta.variant === "button" ? " baggage-live-cta-button" : ""}`} href={cta.href} onClick={cta.onClick} tabIndex={detail ? -1 : 0}>{cta.label}<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M3 13 13 3M3 3h10v10"/></svg></a> : <button data-ui="cta" className={`baggage-live-collection-cta${cta.variant === "button" ? " baggage-live-cta-button" : ""}`} type="button" tabIndex={detail ? -1 : 0} onClick={() => { control.current?.input(); if (cta.onClick) cta.onClick(); else { const id = available[0]; if (id) control.current?.choose(id); } }}>{cta.label}<svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M3 13 13 3M3 3h10v10"/></svg></button>)}
    </header>}
    {shelf && <section ref={shelfRef} data-ui="shelf" data-slot="baggage-shelf" className="baggage-live-shelf" aria-label={shelf.title ?? "Cases on the belt"} aria-hidden={detailOpen} data-inactive={detailOpen} onPointerMove={event => event.stopPropagation()} onKeyDown={event => { if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return; const cards = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[data-ui="shelf-card"]')], at = cards.indexOf(document.activeElement as HTMLButtonElement); if (at < 0) return; event.preventDefault(); event.stopPropagation(); const next = cards[event.key === "Home" ? 0 : event.key === "End" ? cards.length - 1 : (at + (event.key === "ArrowRight" ? 1 : -1) + cards.length) % cards.length]; next?.focus(); next?.scrollIntoView({ block: "nearest", inline: "nearest" }); }}>
      <div className="baggage-live-shelf-head"><p>{shelf.title ?? "On the belt"}<span> · {available.length} of {items.length} on the belt</span></p><div data-slot="baggage-shelf-controls" className="baggage-live-shelf-controls"><button type="button" disabled={!ready} onClick={() => control.current?.play(!playing)}>{playing ? "Pause" : "Play"}</button><button type="button" disabled={!ready} onClick={() => control.current?.replay()}>Drop again</button></div></div>
      <div className="baggage-live-shelf-row" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}><ShelfCards items={items} available={available} arrived={arrived} thumbs={thumbs} swatchColors={swatchColors} control={control} returnFocus={returnFocus} /></div>
    </section>}
    {storefront && <div ref={tooltipRef} className="baggage-live-tooltip bg-background text-foreground" role="tooltip" data-visible={Boolean(tooltipItem)} aria-hidden={!tooltipItem}>{shownTooltip && <><span>{shownTooltip.name ?? shownTooltip.id}{shownTooltip.price ? ` · ${shownTooltip.price}` : ""}</span>{(shownTooltip.colorName || shownTooltip.stock !== undefined) && <small>{shownTooltip.colorName}{shownTooltip.colorName && shownTooltip.stock !== undefined ? " · " : ""}{shownTooltip.stock !== undefined ? `${shownTooltip.stock} left` : ""}</small>}</>}</div>}
    
    <div aria-hidden="true" data-ui="frost" className="baggage-live-frost absolute inset-0 bg-background/95 backdrop-blur-xl" style={{ zIndex:10, opacity:"var(--focus-presence,0)", pointerEvents:detail ? "auto" : "none" }} onClick={() => { control.current?.input(); control.current?.close(); }} />
    <div ref={focusHost} aria-hidden="true" className="absolute inset-0 pointer-events-none" style={{ zIndex:11 }} />
    {detail && <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="baggage-live-dialog text-foreground" onKeyDown={event => { if (event.key !== "Tab") return; const controls = [...event.currentTarget.querySelectorAll("button")].filter(b => !b.disabled); const first = controls[0], last = controls.at(-1); if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); } }}>
      <button ref={closeRef} data-ui="close" type="button" className="baggage-live-close absolute right-5 top-5 z-10 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium tracking-wide text-muted-foreground outline-none transition-colors duration-300 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none" onClick={() => { control.current?.input(); control.current?.close(); }}>Close <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M3 3l10 10M13 3L3 13" /></svg></button>
      <div className="baggage-live-grid">
        <div ref={figureRef} className="baggage-live-figure" aria-label="Drag the case to rotate"><span aria-hidden="true" className="baggage-live-ground" /></div>
        <section data-ui="detail" data-slot="baggage-detail" className="baggage-live-detail" data-open={detailOpen} aria-label={`${detail.name ?? detail.id} details`} style={{ opacity:detailOpen ? 1 : 0, transform:detailOpen ? "translateY(0)" : "translateY(8px)" }}>
          <p data-ui="product-kind" className={storefront ? "text-[11px] tracking-[0.12em] text-muted-foreground" : "font-mono text-[11px] tracking-[0.2em] text-muted-foreground"}>{storefront ? detail.family : <>{String(items.findIndex(i => i.id === detail.id) + 1).padStart(2,"0")} / {String(items.length).padStart(2,"0")}</>}</p>
          <h2 id={titleId} className="text-foreground">{detail.name ?? detail.id}</h2>
          {detail.price && <p className="baggage-live-price text-foreground">{detail.price}</p>}
          {detail.description && <p className="description text-muted-foreground">{detail.description}</p>}
          <ul className="flex flex-wrap gap-2" aria-label="Product specifications">{[({ribbed:"Stepped ABS",frame:"Aluminium frame",softside:"Faceted shell",heritage:"Polycarbonate",duffel:"Diamond shell"} as Record<string,string>)[detail.model], detail.dimensions ? `${detail.dimensions} cm` : null, detail.weight, detail.capacity].filter(Boolean).map(value => <li key={value} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">{value}</li>)}</ul>
          <div className="baggage-live-sides mt-2 inline-flex gap-6" aria-label="Front / Back">{(["front","back"] as const).map(face => <button data-ui="side" key={face} type="button" aria-pressed={side === face} className={`relative pb-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring ${side === face ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`} onClick={() => {control.current?.input();control.current?.snap(face);}}>{face === "front" ? "Front" : "Back"}<span aria-hidden="true" className={`absolute inset-x-0 bottom-0 h-px origin-left bg-foreground transition-transform duration-300 ${side === face ? "scale-x-100" : "scale-x-0"}`} /></button>)}</div>
          {(variants.length > 1 || (storefront && detail.colorName)) && <div className="baggage-live-colours"><p className="text-xs text-muted-foreground">Colour · <span className="text-foreground">{detail.colorName ?? detail.id}</span></p><div className="baggage-live-swatches" aria-label="Colour options">{variants.map(item => <button key={item.id} type="button" data-ui="swatch" data-variant={item.id} className="border-border focus-visible:ring-2 focus-visible:ring-ring" aria-label={item.colorName ?? item.id} aria-pressed={detail.id === item.id} disabled={!(shelf ? arrived : available).includes(item.id)} onClick={() => { control.current?.input(); control.current?.switchTo(item.id); }}><span style={{ background: item.swatch ?? swatchColors[item.id] }} />{!(shelf ? arrived : available).includes(item.id) && <small>{arrived.includes(item.id) ? "Coming around" : "Arriving soon"}</small>}</button>)}</div></div>}
          {actionLabel && onAction && <div className="baggage-live-purchase"><button data-ui="purchase" type="button" className="w-full rounded-full bg-foreground text-background px-5 py-3 focus-visible:ring-2 focus-visible:ring-ring" onClick={() => { control.current?.input(); onAction(detail); setAdded(true); setAnnouncement("Added to bag"); window.clearTimeout(addedTimer.current); addedTimer.current = window.setTimeout(() => { setAdded(false); setAnnouncement(""); }, 2000); }}>{actionLabel}</button>{added && onCartClick ? <div className="baggage-live-purchase-row"><p role="status" className="baggage-live-purchase-status text-xs text-muted-foreground">Added to bag</p><button type="button" data-ui="view-bag" className="baggage-live-view-bag text-xs text-foreground" onClick={() => { control.current?.input(); control.current?.close(); onCartClick(); }}>View bag</button></div> : <p role="status" className="baggage-live-purchase-status text-xs text-muted-foreground">{added ? "Added to bag" : purchaseNote}</p>}</div>}
        </section>
      </div>
    </div>}
    <div className="baggage-live-hidden" aria-live="polite" aria-atomic="true">{liveAnnouncement}</div>
    {!shelf && <div data-ui="controls" data-slot="baggage-controls" aria-hidden={Boolean(detail)} style={backdropUrl ? { visibility: detail ? "hidden" : "visible", position: "absolute", zIndex: 4, bottom: 16, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 4, padding: 5, borderRadius: 999, background: "rgba(255, 255, 255, 0.90)", border: "1px solid rgba(255, 255, 255, 0.72)", boxShadow: "0 3px 18px rgba(36, 31, 25, 0.16)", backdropFilter: "blur(10px)" } : { visibility: detail ? "hidden" : "visible", height: 42, flexShrink: 0, display: "flex", alignItems: "center", gap: 8 }}>
      <button type="button" disabled={!ready} onClick={() => control.current?.play(!playing)} style={{ fontSize:12, fontWeight:500, border: backdropUrl ? "1px solid transparent" : "1px solid rgb(214, 216, 219)", borderRadius: backdropUrl ? 999 : 7, background: backdropUrl ? "transparent" : "white", color: "inherit", padding: "7px 13px", cursor: "pointer" }}>{playing ? "Pause" : "Play"}</button>
      <button type="button" disabled={!ready} onClick={() => control.current?.replay()} style={{ fontSize:12, fontWeight:500, border: backdropUrl ? "1px solid transparent" : "1px solid rgb(214, 216, 219)", borderRadius: backdropUrl ? 999 : 7, background: backdropUrl ? "transparent" : "white", color: "inherit", padding: "7px 13px", cursor: "pointer" }}>Drop again</button>
    </div>}
  </div>;
}

export default BaggageCarouselLive;
