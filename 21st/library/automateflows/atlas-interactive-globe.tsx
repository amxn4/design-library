"use client";

// Use AtlasGlobe for the complete dashboard or NetworkGlobe with your own cities and routes.
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import "@fontsource-variable/manrope";
import {
  Box,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Expand,
  Hand,
  LocateFixed,
  Minus,
  Moon,
  Package,
  Pause,
  Plane,
  PlaneTakeoff,
  Play,
  Plus,
  Route as RouteIcon,
  Search,
  Shrink,
  Sun,
  Users,
  X,
} from "lucide-react";
import {
  geoCentroid,
  geoContains,
  geoDistance,
  geoEquirectangular,
  geoGraticule10,
  geoInterpolate,
  geoOrthographic,
  geoPath,
} from "d3-geo";
import { feature, mesh } from "topojson-client";

import rawAtlas from "world-atlas/countries-110m.json";


type World = Parameters< typeof mesh>[0];
type Shapes = Extract< Parameters< typeof mesh>[1], { type: "GeometryCollection" }>;
const atlas = rawAtlas as unknown as World & { objects: { land: Shapes; countries: Shapes } };
const land = feature(atlas, atlas.objects.land);
const countries = feature(atlas, atlas.objects.countries).features;
const borders = mesh(atlas, atlas.objects.countries, (a, b) => a !== b);
const grid = geoGraticule10();
const rad = Math.PI / 180;
const tau = 2 * Math.PI;
type Context = CanvasRenderingContext2D;
type XYZ = [number, number, number];
type ScreenPoint = { x: number; y: number; z: number };
type Camera = { longitude: number; latitude: number; zoom: number };
type Frame = Camera & { x: number; y: number; radius: number; width: number; height: number };
type Palette = { dark: boolean; mode: GlobeMode; accent: string };

const coordinates = (city: City): [number, number] => [city.longitude, city.latitude];
function countryCenter(city: City) {
  const country = countries.find((f) => f.id === city.countryId);
  return country ? geoCentroid(country) : coordinates(city);
}

function countryAt(point: [number, number], values: Map< string, number>) {
  return countries.find((f) => values.has(String(f.id)) && geoContains(f, point))?.id;
}

// Sample geography once, then rotate the phosphor dots with the land. Equal
// spacing along parallels prevents the pattern bunching up near the poles.
let landDots: XYZ[][] | undefined;
function sampleLand() {
  const mask = document.createElement("canvas");
  mask.width = 1440;
  mask.height = 720;
  const map = mask.getContext("2d")!;
  const projection = geoEquirectangular().translate([720, 360]).scale(1440 / tau);
  geoPath(projection, map)(land);
  map.fill();
  const pixels = map.getImageData(0, 0, 1440, 720).data;
  const dots: XYZ[][] = [[], [], []];
  for (let row = 0; row < 216; row++) {
    const lat = 90 - (row + 0.5) * (180 / 216);
    const count = Math.round(432 * Math.cos(lat * rad));
    for (let col = 0; col < count; col++) {
      const u = (col + 0.5 * (row % 2)) / count;
      const address = Math.floor((90 - lat) * 4) * 1440 + Math.floor(u * 1440);
      if (pixels[4 * address + 3] < 128) continue;
      const tone = ((row * 103 + col * 97) ^ (address * 43)) & 15;
      dots[tone < 3 ? 0 : tone < 14 ? 1 : 2].push(position([u * 360 - 180, lat]));
    }
  }
  return dots;
}

function phosphor(ctx: Context, frame: Frame, subtle: boolean, dark: boolean) {
  landDots ??= sampleLand();
  const { radius: r, longitude, latitude, x, y } = frame;
  const sl = Math.sin(longitude * rad), cl = Math.cos(longitude * rad);
  const sp = Math.sin(latitude * rad), cp = Math.cos(latitude * rad);
  const size = Math.max(1.05, Math.min(3, r * 0.0047));
  ctx.save();
  ctx.globalAlpha = subtle ? 0.32 : 1;
  const tint = dark ? ["#2fcfff54","#42deffac","#a1f6fff5"] : ["#2286b978","#085daac9","#003975ee"];
  landDots.forEach((points, tone) => {
    ctx.fillStyle = tint[tone];
    for (const [a, b, c] of points) {
      const d = a * sl + c * cl;
      const z = d * cp + b * sp;
      if (z < 0.055) continue;
      const s = size * (0.48 + 0.52 * z);
      ctx.fillRect(x + r * (a * cl - c * sl) - s / 2, y - r * (b * cp - d * sp) - s / 2, s, s);
    }
  });
  ctx.restore();
}

function globeSurface(
  ctx: Context,
  frame: Frame,
  palette: Palette,
  values: Map< string, number>,
  selected?: string,
) {
  const { x, y, radius: r, longitude, latitude, width, height } = frame;
  const { dark, mode } = palette;
  const projection = geoOrthographic()
    .scale(r)
    .translate([x, y])
    .rotate([-longitude, -latitude])
    .clipAngle(90);
  const path = geoPath(projection, ctx);
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  const disk = () => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
  };
  function lighting(dx: number, dy: number, length: number, stops: [number, string][]) {
    const g = ctx.createRadialGradient(x + r * dx, y + r * dy, 0, x + r * dx, y + r * dy, r * length);
    stops.forEach(([t, color]) => g.addColorStop(t, color));
    return g;
  }

  // A soft atmospheric edge and a separate floor shadow keep the sphere off the surface.
  const halo = lighting(0, 0, 1.12, [
    [0.86, "#71baff00"],
    [0.893, dark ? "#1cd9ffba" : "#38b9f697"],
    ...(dark ? [[0.907, "#048cff60"] as [number, string]] : []),
    [0.94, dark ? "#046fff2a" : "#8dd5ff33"],
    [1, "#90caff00"],
  ]);
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.translate(x, y + r * 1.065);
  ctx.scale(1, 0.085);
  const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.78);
  shadow.addColorStop(0, dark ? "#15c6ff44" : "#138bcc30");
  shadow.addColorStop(0.5, dark ? "#027beb20" : "#2873ad17");
  shadow.addColorStop(1, "#678bb200");
  ctx.fillStyle = shadow;
  ctx.fillRect(-r, -r, 2 * r, 2 * r);
  ctx.restore();

  disk();
  ctx.clip();
  ctx.fillStyle = lighting(
    -0.27,
    -0.38,
    1.45,
    dark
      ? [
          [0, "#0b3a5a"],
          [0.37, "#05213d"],
          [0.79, "#010d23"],
          [1, "#071d43"],
        ]
      : [
          [0, "#fbfeff"],
          [0.33, "#e6f7ff"],
          [0.62, "#c6e9fc"],
          [0.86, "#90c8ea"],
          [1, "#6ba7d9"],
        ],
  );
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.beginPath();
  path(grid);
  ctx.lineWidth = 0.62;
  ctx.strokeStyle = dark ? "#32ccff59" : "#247bb55b";
  ctx.stroke();

  ctx.beginPath();
  path(land);
  ctx.lineJoin = "round";
  ctx.save();
  ctx.shadowOffsetY = dark ? 0 : Math.max(1, r * 0.007) * ctx.getTransform().a;
  ctx.shadowBlur = r * 0.017 * ctx.getTransform().a;
  ctx.shadowColor = dark ? "#01b8ff88" : "#158abb48";
  ctx.fillStyle = dark ? "#085c88" : "#99ccef";
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = dark ? "#59e7ff" : "#0574aa";
  ctx.lineWidth = 1.05;
  ctx.stroke();
  ctx.fillStyle = lighting(
    -0.22,
    -0.37,
    1.46,
    dark
      ? [
          [0, "#0d6f90"],
          [0.48, "#06406a"],
          [0.91, "#05234a"],
          [1, "#104575"],
        ]
      : [
          [0, "#c1e8fb"],
          [0.45, "#96ceee"],
          [0.72, "#77b6e0"],
          [1, "#4997cb"],
        ],
  );
  ctx.fill();
  phosphor(ctx, frame, mode === "audience", dark);

  if (mode === "audience") {
    const max = Math.max(1, ...values.values());
    for (const country of countries) {
      const value = values.get(String(country.id));
      if (!value) continue;
      ctx.fillStyle = dark ? "#2feaff" : "#1464d6";
      ctx.globalAlpha = dark ? 0.13 + 0.84 * Math.pow(value / max, 0.72) : 0.2 + 0.8 * Math.sqrt(value / max);
      ctx.beginPath();
      path(country);
      ctx.fill();
      ctx.globalAlpha = 1;
      if (selected === country.id) {
        ctx.strokeStyle = dark ? "#bdedff" : "#093d9a";
        ctx.lineWidth = 1.35;
        ctx.stroke();
      }
    }
  }
  ctx.beginPath();
  path(borders);
  ctx.strokeStyle = dark ? "#55def488" : "#0d659c7a";
  ctx.lineWidth = 0.75;
  ctx.stroke();
  // Off-axis softbox reflection, terminator, and a fine white rim.
  ctx.fillStyle = lighting(-0.28, -0.4, 1.48, [
    [0, dark ? "#95d3ff0c" : "#ffffff24"],
    [0.49, "#ffffff00"],
    [0.75, "#102f600b"],
    [0.95, "#0a285c4a"],
    [1, "#081e4b56"],
  ]);
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.fillStyle = lighting(0, 0, 1, [
    [0, "#b0dbff00"],
    [dark ? 0.76 : 0.84, "#b0dbff00"],
    ...(dark ? [[0.91, "#026aff27"] as [number, string]] : []),
    [0.974, dark ? "#06c4ff55" : "#43b5ff34"],
    ...(dark ? [[0.992, "#3bdfff97"] as [number, string]] : []),
    [1, dark ? "#9bfbffde" : "#b1f6fffc"],
  ]);
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  ctx.fillStyle = lighting(-0.44, -0.49, 0.44, [
    [0, dark ? "#52f8ff1f" : "#ffffff4c"],
    [0.48, dark ? "#1fd6ff11" : "#ffffff1a"],
    [1, "#ffffff00"],
  ]);
  ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  disk();
  ctx.lineWidth = 2;
  ctx.strokeStyle = dark ? "#adffffea" : "#197cb3cc";
  ctx.stroke();
  ctx.restore();
  return (point: [number, number]) => {
    if (Math.hypot(point[0] - x, point[1] - y) > r) return;
    const coord = projection.invert?.(point);
    if (!coord) return;
    return coord;
  };
}

function position([lng, lat]: [number, number], height = 1): XYZ {
  const plane = height * Math.cos(lat * rad);
  return [plane * Math.sin(lng * rad), height * Math.sin(lat * rad), plane * Math.cos(lng * rad)];
}

function makeNetwork(cities: City[], routes: Route[]) {
  const locations = new Map(cities.map((city) => [city.id, city]));
  const arcs = routes.flatMap((route) => {
    const a = locations.get(route.from);
    const b = locations.get(route.to);
    if (!a || !b || a.id === b.id) return [];
    const flight = geoInterpolate(coordinates(a), coordinates(b));
    const distance = geoDistance(coordinates(a), coordinates(b));
    const rise = Math.min(0.205, distance * 0.19);
    const samples = Array.from({ length: 81 }, (_, i) => {
      const t = i / 80;
      return position(flight(t), 1 + rise * Math.sin(Math.PI * t));
    });
    return [{ route, samples, distance }];
  });
  return { arcs, points: cities.map((city) => ({ city, xyz: position(coordinates(city)) })) };
}

// Orthographic camera shared with the surface. Raised tracks can clear the horizon
// on the far side, even after their endpoints have disappeared behind the globe.
function project(network: ReturnType< typeof makeNetwork>, frame: Frame) {
  const { radius, longitude, latitude } = frame;
  const sl = Math.sin(longitude * rad),
    cl = Math.cos(longitude * rad);
  const sp = Math.sin(latitude * rad),
    cp = Math.cos(latitude * rad);
  function camera([a, b, c]: XYZ) {
    const x = a * cl - c * sl;
    const depth = a * sl + c * cl;
    return { x: frame.x + radius * x, y: frame.y - radius * (b * cp - depth * sp), z: depth * cp + b * sp };
  }
  function visible(p: ScreenPoint) {
    return p.z >= 0 || (p.x - frame.x) ** 2 + (p.y - frame.y) ** 2 > radius ** 2 + 1;
  }
  const nodes = network.points.map(({ city, xyz }) => ({ city, ...camera(xyz) })).filter((p) => p.z > 0.035);
  const tracks = network.arcs.map(({ route, samples, distance }) => {
    const path = new Path2D();
    const points = samples.map(camera);
    let drawing = false;
    points.forEach((p) => {
      if (!visible(p)) {
        drawing = false;
        return;
      }
      if (drawing) path.lineTo(p.x, p.y);
      else path.moveTo(p.x, p.y);
      drawing = true;
    });
    const far = Math.min(points[0].z, points[points.length - 1].z);
    // Fade the connection as an airport rounds the horizon. A remote arc
    // shouldn't look like a loose loop rising out of the opposite ocean.
    const visibility = Math.max(0, Math.min(1, (far + 0.19) * 5));
    return { route, points, path, distance, visibility };
  });
  return { nodes, tracks, visible };
}

type Projection = ReturnType< typeof project>;
let plane: Path2D | undefined;
function drawTraffic(
  ctx: Context,
  frame: Frame,
  scene: Projection,
  palette: Palette,
  active: Route | undefined,
  elapsed: number,
  hover?: string,
) {
  const { accent, dark, mode } = palette;
  const scale = Math.min(1.18, Math.max(0.78, frame.radius / 335));
  const circle = (x: number, y: number, r: number, fill: string) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, tau);
    ctx.fillStyle = fill;
    ctx.fill();
  };
  ctx.clearRect(0, 0, frame.width, frame.height);
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  const selected = scene.tracks.find((track) => track.route === active);
  const focus = mode === "travel" ? (dark ? "#ffbb63" : "#d35809") : accent;
  const pixel = ctx.getTransform().a;
  const highlighted = (route: Route) => hover && (route.to === hover || route.from === hover);
  function stroke(path: Path2D, color: string | CanvasGradient, weight: number) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight * scale;
    ctx.stroke(path);
  }
  for (const track of scene.tracks) {
    if (track === selected || !track.visibility) continue;
    const high = highlighted(track.route);
    {
      ctx.globalAlpha = track.visibility * (high ? 0.24 : 0.09);
      stroke(track.path, accent, high ? 6 : 4.5);
    }
    ctx.globalAlpha = track.visibility * (high ? 0.95 : dark ? 0.69 : 0.72);
    stroke(track.path, accent, high ? 2 : 1.28);
  }
  ctx.globalAlpha = 1;
  if (selected?.visibility) {
    ctx.globalAlpha = selected.visibility;
    if (dark) {
      ctx.shadowColor = focus;
      ctx.shadowBlur = 9 * pixel;
    } else stroke(selected.path, "#ffffffd8", 5.5);
    stroke(selected.path, focus, 2.65);
    ctx.shadowColor = "transparent";
    stroke(selected.path, dark ? "#fffce0bc" : "#ffba61", 0.95);
    ctx.globalAlpha = 1;
  }
  for (const [index, track] of scene.tracks.entries()) {
    if (!track.visibility) continue;
    const main = track === selected;
    const progress = (elapsed / (4900 + track.distance * 2500) + (main ? 0.42 : index * 0.618)) % 1;
    const phase = progress * (track.points.length - 1);
    const n = Math.floor(phase);
    const a = track.points[n],
      b = track.points[n + 1];
    const x = a.x + (b.x - a.x) * (phase - n),
      y = a.y + (b.y - a.y) * (phase - n);
    if (!scene.visible({ x, y, z: a.z + (b.z - a.z) * (phase - n) })) continue;
    if (progress < 0.035 || progress > 0.965) continue;
    ctx.save();
    ctx.globalAlpha = track.visibility;
    {
      // Follow the raised curve with a tapering wake, clipping the trail
      // independently from its head when the route crosses the limb.
      let start = n;
      while (start > 0 && n - start < 12 && scene.visible(track.points[start - 1])) start--;
      const tail = track.points[start];
      const wake = new Path2D();
      wake.moveTo(tail.x, tail.y);
      for (let k = start + 1; k <= n; k++) wake.lineTo(track.points[k].x, track.points[k].y);
      wake.lineTo(x, y);
      const beam = ctx.createLinearGradient(tail.x, tail.y, x, y);
      beam.addColorStop(0, "#ffffff00");
      beam.addColorStop(1, dark ? (main ? "#fffde5" : "#e4ffff") : (main ? "#fff7db" : "#05396e"));
      stroke(wake, beam, main ? 2.5 : 1.9);
    }
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(b.y - a.y, b.x - a.x));
    if (mode === "travel" && (main || (index % 4 === 1 && track.distance > 1.02))) {
      const size = (main ? 1.2 : 0.75) * scale;
      ctx.scale(size, size);
      plane ??= new Path2D(
        "M 12 0 Q 11 -1.65 8 -1.75 L 3 -1.8 -2 -10 -4.7 -10 -2.6 -1.75 -8 -1.25 -10 -4.3 -11.4 -4.3 -10.7 0 -11.4 4.3 -10 4.3 -8 1.25 -2.6 1.75 -4.7 10 -2 10 3 1.8 8 1.75 Q 11 1.65 12 0 Z",
      );
      ctx.shadowBlur = dark ? 9 * pixel : 5;
      ctx.shadowColor = dark ? (main ? focus : accent) : "#12356f55";
      ctx.shadowOffsetY = dark ? 0 : 2;
      ctx.strokeStyle = dark ? "#041934" : "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke(plane);
      ctx.shadowColor = "transparent";
      ctx.fillStyle = main ? focus : dark ? "#e2fdff" : accent;
      ctx.fill(plane);
    } else {
      const r = (main ? 4.5 : 2.45) * scale;
      if (dark) {
        ctx.shadowColor = accent;
        ctx.shadowBlur = 8 * pixel;
        circle(0, 0, r, "#e9ffff");
      } else {
        circle(0, 0, r + 1.2, "#ffffffea");
        circle(0, 0, r, accent);
      }
    }
    ctx.restore();
  }
  for (const { x, y, city, z } of scene.nodes) {
    const major = active?.from === city.id || active?.to === city.id || hover === city.id;
    const tone = major ? focus : accent;
    const radius = (major ? 5.8 : 3.65) * scale;
    ctx.globalAlpha = Math.min(1, z * 8);
    if (major) {
      const pulse = (elapsed % 2400) / 2400;
      ctx.save();
      ctx.globalAlpha *= 0.27 * (1 - pulse);
      circle(x, y, radius * (1.75 + 1.5 * pulse), tone);
      {
        ctx.globalAlpha *= 2.4;
        ctx.strokeStyle = tone;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.restore();
    }
    {
      ctx.shadowColor = dark ? tone : "#1a72b249";
      ctx.shadowBlur = (major ? 13 : 7) * pixel;
      circle(x, y, radius * 1.65, tone);
      ctx.shadowColor = "transparent";
      circle(x, y, radius * 1.65 - 1.2, dark ? "#031a2d" : "#ffffff");
      circle(x, y, radius * 0.89, tone);
      circle(x, y, radius * 0.49, "#fff");
    }
  }
  ctx.restore();
}

export interface City {
  id: string;
  name: string;
  longitude: number;
  latitude: number;
  country?: string;
  /** Three-digit ISO numeric code for country shading, e.g. "076". */
  countryId?: string;
  value?: number;
}
export interface Route {
  from: string;
  to: string;
  value?: number;
}
export type GlobeMode = "travel" | "logistics" | "audience";
export interface GlobeProps {
  cities: City[];
  routes?: Route[];
  mode?: GlobeMode;
  dark?: boolean;
  /** Omit to respect system motion preferences. Pass false on an explicit Play action. */
  paused?: boolean;
  /** CSS color used for the route, markers and moving traffic. */
  accent?: string;
  center?: [longitude: number, latitude: number];
  selectedRoute?: Route;
  selectedCity?: string;
  onCitySelect?: (city: City) => void;
  onRouteSelect?: (route: Route) => void;
  onZoom?: (zoom: number) => void;
  onViewChange?: (camera: Camera) => void;
  className?: string;
}
export interface GlobeHandle {
  zoom: (factor: number) => void;
  reset: () => void;
  flyTo: (longitude: number, latitude: number) => void;
  focusCountry: (city: City) => void;
}
const none: Route[] = [];
const initialCenter: [number, number] = [-31, 25];
const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max));
const valid = (city: City) => Number.isFinite(city.longitude) && Math.abs(city.latitude) <= 90;

type LabelBox = { left: number; right: number; top: number; bottom: number };
function intersects(a: LabelBox, b: LabelBox) {
  return a.left < b.right + 5 && a.right + 5 > b.left && a.top < b.bottom + 4 && a.bottom + 4 > b.top;
}

// The outer scale stays fixed as the geographic projection turns under it.
// Keep the fine ticks and pin lights off the two animation canvases.
function drawDial(ctx: CanvasRenderingContext2D, width: number, height: number, radius: number, dark: boolean) {
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  let seed = 831;
  const noise = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296);
  for (let i = 0; i < Math.min(1200, width * height / 1650); i++) {
    const x = noise() * width, y = noise() * height;
    const size = 0.5 + noise() ** 4 * 1.65;
    ctx.globalAlpha = 0.12 + noise() * 0.53;
    ctx.fillStyle = dark ? "#9ee9ff" : "#3679ab88";
    ctx.fillRect(x, y, size, size);
  }
  ctx.globalAlpha = 1;
  ctx.translate(width / 2, height / 2);
  const r = radius;
  const arc = (distance: number, start: number, end: number, weight: number, ink: string) => {
    ctx.beginPath();
    ctx.arc(0, 0, r * distance, start * Math.PI / 180, end * Math.PI / 180);
    ctx.lineWidth = weight;
    ctx.strokeStyle = ink;
    ctx.stroke();
  };
  const ink = dark ? ["#86f2ff62","#66e5ff47","#78dfff27","#50eaff77","#57e6ff66","#55e5ff9e","#a4fdff"] : ["#2488b9a0","#0a5d9960","#207bac46","#126eaa95","#077eb87a","#0081c3ba","#0072b0"];
  arc(1.027, 0, 360, 0.8, ink[0]);
  arc(1.058, 0, 360, 0.8, ink[1]);
  arc(1.125, 0, 360, 0.75, ink[2]);
  for (let i = 0; i < 360; i += 90) {
    arc(1.125, i - 17, i + 17, 1, ink[3]);
    arc(1.136, i - 9, i + 9, Math.max(2, r * 0.007), ink[4]);
    arc(1.038, i + 26, i + 47, 2, ink[5]);
    arc(1.038, i + 48, i + 51, 2, ink[6]);
    arc(1.038, i + 52, i + 53, 2, ink[6]);
  }
  const step = r < 230 ? 2 : 1;
  for (let angle = 0; angle < 360; angle += step) {
    const major = angle % 10 === 0;
    const cardinal = angle % 90 === 0;
    ctx.fillStyle = dark ? (cardinal ? "#ffbf74" : major ? "#8cf8ffcc" : "#70deff61") : (cardinal ? "#d65e0b" : major ? "#005388" : "#1876ac95");
    const length = cardinal ? 0.065 : major ? 0.034 : angle % 5 === 0 ? 0.023 : 0.014;
    ctx.fillRect(r * 1.065, -0.5, r * length, major ? 1.5 : 0.9);
    if (cardinal) {
      ctx.beginPath();
      ctx.moveTo(r * 1.045, 0);
      ctx.lineTo(r * 1.067, -4);
      ctx.lineTo(r * 1.067, 4);
      ctx.fill();
    }
    ctx.rotate(Math.PI * step / 180);
  }
  ctx.restore();
}

export const NetworkGlobe = forwardRef< GlobeHandle, GlobeProps>(function NetworkGlobe(
  {
    cities,
    routes = none,
    mode = "travel",
    dark = false,
    paused,
    accent = dark ? "#45e4ff" : "#1762eb",
    center = initialCenter,
    selectedCity,
    selectedRoute,
    onCitySelect,
    onRouteSelect,
    onZoom,
    onViewChange,
    className = "",
  },
  ref,
) {
  const root = useRef< HTMLDivElement>(null);
  const base = useRef< HTMLCanvasElement>(null);
  const dial = useRef< HTMLCanvasElement>(null);
  const top = useRef< HTMLCanvasElement>(null);
  const actions = useRef< GlobeHandle | null>(null);
  const camera = useRef< Camera>({ longitude: center[0], latitude: center[1], zoom: 1 });
  const clock = useRef(0);
  const callbacks = useRef({ onCitySelect, onRouteSelect, onZoom, onViewChange });
  callbacks.current = { onCitySelect, onRouteSelect, onZoom, onViewChange };
  const selection = useRef({ selectedCity, selectedRoute, paused });
  selection.current = { selectedCity, selectedRoute, paused };
  const invalidate = useRef<() => void>(() => {});
  function chooseCity(city: City) {
    if (callbacks.current.onCitySelect) callbacks.current.onCitySelect(city);
    else if (mode === "audience") actions.current?.focusCountry(city);
    else actions.current?.flyTo(...coordinates(city));
  }
  useImperativeHandle(
    ref,
    () => ({
      reset: () => actions.current?.reset(),
      zoom: (factor) => actions.current?.zoom(factor),
      flyTo: (lon, lat) => actions.current?.flyTo(lon, lat),
      focusCountry: (city) => actions.current?.focusCountry(city),
    }),
    [],
  );

  useEffect(() => {
    const host = root.current!;
    const surface = base.current!.getContext("2d")!;
    const scale = dial.current?.getContext("2d");
    const overlay = top.current!.getContext("2d")!;
    const palette = { dark, mode, accent };
    const available = cities.filter(valid);
    const values = new Map< string, number>();
    for (const city of available) {
      if (city.countryId && city.value && city.value > 0) {
        values.set(city.countryId, (values.get(city.countryId) || 0) + city.value);
      }
    }
    const network = makeNetwork(available, mode === "audience" ? none : routes);
    const labels = new Map(
      Array.from(host.querySelectorAll< HTMLButtonElement>("[data-place]"), (node) => [
        node.dataset.place!,
        node,
      ]),
    );
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cam = camera.current;
    let frame: Frame, scene: Projection;
    let width = 0,
      height = 0,
      dirty = true,
      visible = true,
      animation = 0,
      last = 0;
    let inversion: ReturnType< typeof globeSurface>;
    let drag: { id: number; x: number; y: number; time: number; moved: boolean } | undefined;
    let hover: string | undefined;
    let velocityX = 0,
      velocityY = 0;
    let flight: { from: Camera; to: Camera; start: number; duration: number } | undefined;

    function placeLabels() {
      const { selectedRoute: chosen, selectedCity: current } = selection.current;
      const occupied: LabelBox[] = scene.nodes.map((p) => ({
        left: p.x - 5,
        top: p.y - 5,
        right: p.x + 5,
        bottom: p.y + 5,
      }));
      const flightPath = scene.tracks.find(
        (t) => t.route.from === chosen?.from && t.route.to === chosen?.to,
      )?.points;
      const priority = (id: string) =>
        hover === id ? 3 : current === id || chosen?.from === id || chosen?.to === id ? 2 : 0;
      const ordered = [...scene.nodes].sort((a, b) => priority(b.city.id) - priority(a.city.id));
      const shown = new Set< string>();
      const small = width < 540 || frame.radius < 230;
      const limit = small ? 4 : 7;
      for (const { city, x, y, z } of ordered) {
        const item = labels.get(city.id);
        const important = priority(city.id);
        if (!item || (!important && (z < 0.26 || shown.size >= limit))) continue;
        const w = item.offsetWidth,
          h = item.offsetHeight;
        const outward = x < frame.x ? -1 : 1;
        const side = (sign: number) => (sign < 0 ? x - w - 13 : x + 13);
        const candidates = [
          [side(outward), y - h / 2],
          [side(-outward), y - h / 2],
          [x - w / 2, y + 15],
          [x - w / 2, y - h - 16],
          [side(outward), y + 10],
          [side(-outward), y + 10],
        ];
        const options = candidates
          .map(([left, top]) => ({ left, top, right: left + w, bottom: top + h }))
          .filter(
            (box) =>
              box.left >= 5 &&
              box.right <= width - 5 &&
              box.top >= 3 &&
              box.bottom <= height - 3 &&
              !occupied.some((other) => intersects(box, other)),
          );
        // Keep the active aircraft visible at both ends of its approach.
        const clear = options.find(
          (box) =>
            !flightPath?.some(
              (p) =>
                p.x > box.left - 10 && p.x < box.right + 10 && p.y > box.top - 11 && p.y < box.bottom + 11,
            ),
        );
        const box = clear ?? (important ? options[0] : undefined);
        if (!box) continue;
        occupied.push(box);
        item.style.transform = "translate3d(" + Math.round(box.left) + "px," + Math.round(box.top) + "px,0)";
        item.dataset.active = String(Boolean(important));
        item.style.visibility = "visible";
        shown.add(city.id);
      }
      labels.forEach((node, id) => {
        if (!shown.has(id)) node.style.visibility = "hidden";
      });
    }

    function requestDraw() {
      if (!animation && visible && !document.hidden && width && height)
        animation = requestAnimationFrame(paint);
    }
    function refresh() {
      dirty = true;
      requestDraw();
    }
    invalidate.current = refresh;
    function paint(now: number) {
      animation = 0;
      const dt = last ? Math.min(50, now - last) : 0;
      last = now;
      const { selectedCity: current, selectedRoute: chosen, paused: stopped } = selection.current;
      const reduced = motion.matches && stopped !== false;
      const running = !reduced && !stopped && mode !== "audience" && network.arcs.length > 0;
      if (running) clock.current += dt;
      if (flight) {
        const t = reduced ? 1 : clamp((now - flight.start) / flight.duration, 0, 1);
        const ease = t * t * (3 - 2 * t);
        for (const key of ["longitude", "latitude", "zoom"] as const) {
          cam[key] = flight.from[key] + (flight.to[key] - flight.from[key]) * ease;
        }
        if (t >= 1) flight = undefined;
        dirty = true;
      } else if (!drag && Math.abs(velocityX) + Math.abs(velocityY) > 0.0009 && !reduced) {
        const decay = Math.exp(-dt / 155);
        cam.longitude += velocityX * dt;
        cam.latitude = clamp(cam.latitude + velocityY * dt, -85, 85);
        velocityX *= decay;
        velocityY *= decay;
        dirty = true;
      }
      if (dirty) {
        const radius = fitRadius() * cam.zoom;
        frame = { ...cam, x: width / 2, y: height * 0.5, radius, width, height };
        callbacks.current.onViewChange?.({ ...cam });
        if (scale) scale.canvas.style.opacity = String(clamp(1 - Math.abs(cam.zoom - 1) * 6, 0, 1));
        inversion = globeSurface(
          surface,
          frame,
          palette,
          values,
          available.find((c) => c.id === current)?.countryId,
        );
        scene = project(network, frame);
        placeLabels();
        dirty = false;
      }
      const active = network.arcs.find(
        ({ route }) => route.from === chosen?.from && route.to === chosen?.to,
      )?.route;
      drawTraffic(overlay, frame, scene, palette, active, clock.current, hover || current);
      if (
        running ||
        flight ||
        (!reduced && !drag && Math.abs(velocityX) + Math.abs(velocityY) > 0.0009)
      )
        requestDraw();
    }
    function fitRadius() {
      return Math.min(width * 0.425, height * 0.365);
    }
    function resize() {
      width = host.clientWidth;
      height = host.clientHeight;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      for (const ctx of [surface, overlay, scale]) {
        if (!ctx) continue;
        ctx.canvas.width = Math.round(width * ratio);
        ctx.canvas.height = Math.round(height * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      if (scale) drawDial(scale, width, height, fitRadius(), dark);
      refresh();
    }
    function move(lon: number, lat: number, zoom: number, duration = 850) {
      if (!Number.isFinite(lon + lat + zoom)) return;
      const delta = ((((lon - cam.longitude) % 360) + 540) % 360) - 180;
      const to = {
        longitude: cam.longitude + delta,
        latitude: clamp(lat, -85, 85),
        zoom: clamp(zoom, 0.7, 2.2),
      };
      velocityX = velocityY = 0;
      flight = { from: { ...cam }, to, start: performance.now(), duration };
      callbacks.current.onZoom?.(to.zoom);
      refresh();
    }
    function zoomBy(factor: number) {
      const target = flight?.to || cam;
      move(target.longitude, target.latitude, target.zoom * factor, 220);
    }
    actions.current = {
      reset: () => move(center[0], center[1], 1),
      zoom: zoomBy,
      flyTo: (lon, lat) => move(lon, lat, Math.min(1.12, cam.zoom)),
      focusCountry: (city) => move(...countryCenter(city), 1),
    };
    function hit(x: number, y: number) {
      if (!scene) return {};
      const city = scene.nodes.find((p) => Math.hypot(p.x - x, p.y - y) < 12)?.city;
      if (city) return { city };
      for (const track of scene.tracks) {
        if (
          track.visibility &&
          track.points.some((p) => scene.visible(p) && Math.hypot(p.x - x, p.y - y) < 6)
        )
          return { route: track.route };
      }
      if (mode === "audience") {
        const coord = inversion([x, y]);
        const id = coord && countryAt(coord, values);
        if (id) return { city: available.find((c) => c.countryId === id) };
      }
      return {};
    }
    function local(e: MouseEvent): [number, number] {
      const bounds = host.getBoundingClientRect();
      return [e.clientX - bounds.left, e.clientY - bounds.top];
    }
    function hoverCity(id?: string) {
      if (id === hover) return;
      hover = id;
      if (scene) placeLabels();
      requestDraw();
    }
    function down(e: PointerEvent) {
      if (e.button !== 0 || !e.isPrimary || !frame || (e.target as Element).closest("button")) return;
      const [x, y] = local(e);
      if (Math.hypot(x - frame.x, y - frame.y) > frame.radius * 1.3) return;
      flight = undefined;
      velocityX = velocityY = 0;
      drag = { id: e.pointerId, x, y, time: e.timeStamp, moved: false };
      host.setPointerCapture(e.pointerId);
    }
    function pointerMove(e: PointerEvent) {
      const [x, y] = local(e);
      if (!drag) {
        if (e.pointerType === "touch") return;
        const label = (e.target as Element).closest< HTMLButtonElement>("[data-place]");
        const target = label ? { city: available.find((c) => c.id === label.dataset.place) } : hit(x, y);
        hoverCity(target.city?.id);
        host.style.cursor = target.city || target.route ? "pointer" : "grab";
        return;
      }
      if (e.pointerId !== drag.id || !frame) return;
      const dx = x - drag.x,
        dy = y - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) < 4) return;
      hover = undefined;
      host.style.cursor = "grabbing";
      const sensitivity = 70 / frame.radius;
      const elapsed = Math.max(12, e.timeStamp - drag.time);
      velocityX = clamp((-dx * sensitivity) / elapsed, -0.32, 0.32);
      velocityY = clamp((dy * sensitivity) / elapsed, -0.25, 0.25);
      cam.longitude -= dx * sensitivity;
      cam.latitude = clamp(cam.latitude + dy * sensitivity, -85, 85);
      drag = { id: e.pointerId, x, y, time: e.timeStamp, moved: true };
      refresh();
    }
    function up(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return;
      if (!drag.moved && e.type === "pointerup") {
        const { city, route } = hit(...local(e));
        if (city) chooseCity(city);
        else if (route) callbacks.current.onRouteSelect?.(route);
      }
      const reduced = motion.matches && selection.current.paused !== false;
      if (reduced || e.timeStamp - drag.time > 85 || e.type !== "pointerup") velocityX = velocityY = 0;
      drag = undefined;
      host.style.cursor = "grab";
      requestDraw();
    }
    function leave() {
      hoverCity();
    }
    function wheel(e: WheelEvent) {
      if (e.ctrlKey || !frame) return;
      const [x, y] = local(e);
      if (Math.hypot(x - frame.x, y - frame.y) > frame.radius) return;
      e.preventDefault();
      zoomBy(Math.exp(-clamp(e.deltaY * (e.deltaMode === 1 ? 16 : 1), -160, 160) * 0.0016));
    }
    function keys(e: KeyboardEvent) {
      if (e.target !== host) return;
      const to = flight?.to || cam;
      switch (e.key) {
        case "ArrowLeft":
          move(to.longitude + 14, to.latitude, to.zoom, 250);
          break;
        case "ArrowRight":
          move(to.longitude - 14, to.latitude, to.zoom, 250);
          break;
        case "ArrowUp":
          move(to.longitude, to.latitude - 10, to.zoom, 250);
          break;
        case "ArrowDown":
          move(to.longitude, to.latitude + 10, to.zoom, 250);
          break;
        case "+":
        case "=":
          zoomBy(1.2);
          break;
        case "-":
          zoomBy(1 / 1.2);
          break;
        case "Home":
          actions.current?.reset();
          break;
        default:
          return;
      }
      e.preventDefault();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) requestDraw();
    });
    visibility.observe(host);
    const abort = new AbortController();
    const options = { signal: abort.signal };
    host.addEventListener("pointerdown", down, options);
    host.addEventListener("pointermove", pointerMove, options);
    host.addEventListener("pointerup", up, options);
    host.addEventListener("pointercancel", up, options);
    host.addEventListener("lostpointercapture", up, options);
    host.addEventListener("pointerleave", leave, options);
    host.addEventListener("wheel", wheel, { ...options, passive: false });
    host.addEventListener("keydown", keys, options);
    motion.addEventListener("change", refresh, options);
    document.addEventListener("visibilitychange", requestDraw, options);
    document.fonts.addEventListener("loadingdone", refresh, options);
    window.addEventListener("resize", resize, options);
    resize();
    return () => {
      abort.abort();
      observer.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(animation);
      actions.current = null;
    };
  }, [cities, routes, mode, dark, accent, center[0], center[1]]);

  useEffect(() => invalidate.current(), [selectedCity, selectedRoute, paused]);
  return (
    <div
      ref={root}
      className={"network-globe " + className}
      tabIndex={0}
      role="group"
      aria-label="Interactive globe. Drag or use arrow keys to rotate. Use plus or minus to zoom and Home to reset."
      data-dark={dark}
    >
      <canvas ref={dial} aria-hidden="true" />
      <style>{globeStyles}</style>
      <canvas ref={base} aria-hidden="true" />
      <canvas ref={top} aria-hidden="true" />
      {cities.filter(valid).map((city) => (
        <button key={city.id} type="button" data-place={city.id} onClick={() => chooseCity(city)}>
          {mode === "audience" ? city.country || city.name : city.name}
        </button>
      ))}
    </div>
  );
});



// Sample networks. Coordinates are [longitude, latitude] in degrees.
const locations: [string, string, string, string, number, number, number][] = [
  ["JFK", "New York", "United States", "840", -74.006, 40.713, 24750],
  ["LHR", "London", "United Kingdom", "826", -0.128, 51.507, 18320],
  ["LAX", "Los Angeles", "United States", "840", -118.244, 34.052, 9600],
  ["GRU", "São Paulo", "Brazil", "076", -46.633, -23.551, 14980],
  ["DXB", "Dubai", "United Arab Emirates", "784", 55.27, 25.205, 4620],
  ["LOS", "Lagos", "Nigeria", "566", 3.379, 6.524, 8210],
  ["MEX", "Mexico City", "Mexico", "484", -99.13, 19.43, 7280],
  ["CDG", "Paris", "France", "250", 2.352, 48.856, 9100],
  ["CPT", "Cape Town", "South Africa", "710", 18.424, -33.925, 5340],
  ["SIN", "Singapore", "Singapore", "702", 103.82, 1.352, 7810],
  ["HND", "Tokyo", "Japan", "392", 139.69, 35.68, 12900],
  ["SYD", "Sydney", "Australia", "036", 151.209, -33.869, 8910],
  ["YVR", "Vancouver", "Canada", "124", -123.12, 49.282, 4230],
  ["MAD", "Madrid", "Spain", "724", -3.704, 40.417, 3550],
  ["EZE", "Buenos Aires", "Argentina", "032", -58.38, -34.6, 6810],
  ["BOM", "Mumbai", "India", "356", 72.878, 19.076, 13500],
  ["IST", "Istanbul", "Türkiye", "792", 28.978, 41.008, 9990],
  ["AMS", "Amsterdam", "Netherlands", "528", 4.905, 52.37, 5220],
  ["PVG", "Shanghai", "China", "156", 121.47, 31.23, 3940],
  ["FRA", "Frankfurt", "Germany", "276", 8.682, 50.111, 13680],
  ["BOG", "Bogotá", "Colombia", "170", -74.07, 4.71, 3210],
  ["NBO", "Nairobi", "Kenya", "404", 36.82, -1.29, 2770],
  ["ANC", "Anchorage", "United States", "840", -149.9, 61.218, 650],
  ["CAI", "Cairo", "Egypt", "818", 31.236, 30.044, 6250],
];

const cities: City[] = locations.map(([id, name, country, countryId, longitude, latitude, value]) => ({
  id,
  name,
  country,
  countryId,
  longitude,
  latitude,
  value,
}));
const cityById = new Map(cities.map((city) => [city.id, city]));

function routes(rows: [string, string, number][]): Route[] {
  return rows.map(([from, to, value]) => ({ from, to, value }));
}

// Flight time in minutes and weekly air-freight volume in tonnes.
const travel = routes([
  ["JFK", "LHR", 415],
  ["LHR", "DXB", 425],
  ["DXB", "BOM", 195],
  ["BOM", "SIN", 340],
  ["SIN", "SYD", 470],
  ["SYD", "HND", 590],
  ["HND", "LAX", 600],
  ["LAX", "JFK", 329],
  ["JFK", "GRU", 580],
  ["GRU", "MAD", 610],
  ["MAD", "LOS", 335],
  ["LOS", "LHR", 400],
  ["LHR", "CPT", 695],
  ["GRU", "EZE", 178],
  ["MEX", "JFK", 300],
  ["MEX", "BOG", 271],
  ["BOG", "GRU", 381],
  ["CDG", "IST", 215],
  ["IST", "CAI", 138],
  ["CAI", "NBO", 305],
  ["NBO", "DXB", 305],
  ["YVR", "LHR", 555],
  ["YVR", "HND", 623],
  ["HND", "SIN", 440],
  ["JFK", "LOS", 650],
]);
const freight = routes([
  ["FRA", "JFK", 845],
  ["JFK", "LAX", 557],
  ["LAX", "ANC", 938],
  ["ANC", "PVG", 1224],
  ["PVG", "SIN", 675],
  ["SIN", "DXB", 922],
  ["DXB", "FRA", 708],
  ["FRA", "LOS", 450],
  ["AMS", "BOG", 329],
  ["BOG", "MEX", 176],
  ["MEX", "LAX", 520],
  ["GRU", "JFK", 692],
  ["GRU", "LOS", 408],
  ["LOS", "NBO", 220],
  ["NBO", "BOM", 560],
  ["BOM", "AMS", 452],
  ["SYD", "SIN", 836],
  ["PVG", "FRA", 1014],
]);

const audience = Array.from(new Set(cities.map((city) => city.countryId)))
  .map((id) => {
    const group = cities.filter((city) => city.countryId === id);
    const leader = group.reduce((a, b) => (a.value! > b.value! ? a : b));
    return { ...leader, value: group.reduce((sum, city) => sum + city.value!, 0) };
  })
  .sort((a, b) => b.value - a.value);
const total = audience.reduce((sum, city) => sum + city.value, 0);

const modes = [
  { id: "travel", label: "Travel", Icon: Plane },
  { id: "logistics", label: "Logistics", Icon: Package },
  { id: "audience", label: "Audience", Icon: Users },
] as const;
const empty: Route[] = [];
const networks = { travel, logistics: freight, audience: empty };
const networkCities = (routes: Route[]) =>
  cities.filter((city) => routes.some((r) => r.from === city.id || r.to === city.id));
const points = { travel: networkCities(travel), logistics: networkCities(freight), audience };
const names = { travel: "Flight route", logistics: "Air freight", audience: "Subscribers" };
const numbers = new Intl.NumberFormat("en-US");
const share = (value: number) => ((value / total) * 100).toFixed(1) + "%";

function Metric({ route, mode }: { route: Route; mode: GlobeMode }) {
  const origin = cityById.get(route.from)!;
  const destination = cityById.get(route.to)!;
  const distance = Math.round(geoDistance(coordinates(origin), coordinates(destination)) * 6371);
  const value = route.value || 0;
  const time = Math.floor(value / 60) + "h " + String(value % 60).padStart(2, "0") + "m";
  return (
    <>
      <div className="atlas-route">
        <div>
          <strong>{origin.id}</strong>
          <span>{origin.name}</span>
        </div>
        <div className="atlas-journey">
          <i />
          {mode === "travel" ? <Plane /> : <Box />}
          <i />
        </div>
        <div>
          <strong>{destination.id}</strong>
          <span>{destination.name}</span>
        </div>
      </div>
      <div className="atlas-stats">
        <span>
          <RouteIcon />
          {numbers.format(distance)} km
        </span>
        {mode === "travel" ? (
          <span>
            <Clock3 />
            {time}
          </span>
        ) : (
          <span>
            <Package />
            {numbers.format(value)} t / week
          </span>
        )}
      </div>
    </>
  );
}

// 21st passes the selected preview theme in the iframe URL. Standalone Atlas
// opens dark regardless of the device theme.
function previewIsDark() {
  if (typeof window === "undefined") return true;
  const params = new URLSearchParams(window.location.search);
  const theme = params.get("theme");
  if (theme === "light" || theme === "dark") return theme === "dark";
  return params.get("dark") !== "false";
}

export interface AtlasGlobeProps {
  initialMode?: GlobeMode;
  brand?: string;
  showLabels?: boolean;
}

export function AtlasGlobe({ initialMode = "travel", brand = "Atlas", showLabels = true }: AtlasGlobeProps) {
  const [mode, setMode] = useState< GlobeMode>(initialMode);
  const [index, setIndex] = useState(0);
  const [dark, setDark] = useState(previewIsDark);
  const [paused, setPaused] = useState< boolean>();
  const [zoom, setZoom] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const globe = useRef< GlobeHandle>(null);
  const position = useRef< HTMLSpanElement>(null);
  const host = useRef< HTMLElement>(null);
  const picker = useRef< HTMLDivElement>(null);
  const toggle = useRef< HTMLButtonElement>(null);
  const search = useRef< HTMLInputElement>(null);
  const stats = mode === "audience";
  const routes = networks[mode];
  const route = routes[index];
  const region = stats ? audience[index] : undefined;
  const count = stats ? audience.length : routes.length;
  const { Icon } = modes.find((option) => option.id === mode)!;
  const accent = mode === "logistics" ? (dark ? "#50faca" : "#00746e") : dark ? "#45e4ff" : "#0053b5";

  useEffect(() => {
    // Handle hosts that restyle an existing iframe instead of reloading it.
    // Ignore unrelated class or URL changes so the in-globe switch stays usable.
    const root = document.documentElement;
    let theme = previewIsDark();
    const syncLocation = () => {
      const next = previewIsDark();
      if (theme !== next) setDark(next);
      theme = next;
    };
    const observer = new MutationObserver((changes) => {
      for (const change of changes) {
        if (change.attributeName === "data-theme") {
          const next = root.dataset.theme;
          if (next === "dark" || next === "light") setDark(next === "dark");
        } else if (root.classList.contains("dark") !== /(?:^|\s)dark(?:\s|$)/.test(change.oldValue || "")) {
          setDark(root.classList.contains("dark"));
        }
      }
    });
    observer.observe(root, { attributes: true, attributeOldValue: true, attributeFilter: ["class", "data-theme"] });
    const navigation = (window as Window & { navigation?: EventTarget }).navigation;
    navigation?.addEventListener("currententrychange", syncLocation);
    window.addEventListener("popstate", syncLocation);
    return () => {
      observer.disconnect();
      navigation?.removeEventListener("currententrychange", syncLocation);
      window.removeEventListener("popstate", syncLocation);
    };
  }, []);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setPaused(motion.matches);
    const updateFull = () => setExpanded(document.fullscreenElement === host.current);
    updateMotion();
    motion.addEventListener("change", updateMotion);
    document.addEventListener("fullscreenchange", updateFull);
    return () => {
      motion.removeEventListener("change", updateMotion);
      document.removeEventListener("fullscreenchange", updateFull);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    search.current?.focus({ preventScroll: true });
    function outside(event: PointerEvent) {
      if (!picker.current?.contains(event.target as Node)) setOpen(false);
    }
    function close(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  function changeMode(next: GlobeMode) {
    if (mode === next) return;
    setMode(next);
    setOpen(false);
    setIndex(0);
    setZoom(1);
  }
  function select(next: number) {
    const n = (next + count) % count;
    setIndex(n);
    if (open) toggle.current?.focus();
    setOpen(false);
    if (stats) {
      globe.current?.focusCountry(audience[n]);
    } else {
      const item = routes[n];
      const a = coordinates(cityById.get(item.from)!);
      const b = coordinates(cityById.get(item.to)!);
      const [lon, lat] = geoInterpolate(a, b)(0.5);
      globe.current?.flyTo(lon, lat * 0.86);
    }
  }
  function selectCity(city: City) {
    if (stats) return select(audience.findIndex((item) => item.id === city.id));
    const related = routes
      .map((r, i) => (r.from === city.id || r.to === city.id ? i : -1))
      .filter((i) => i !== -1);
    if (!related.length) return;
    const next = related[(related.indexOf(index) + 1) % related.length];
    select(next);
  }
  async function toggleFullscreen() {
    if (document.fullscreenElement === host.current) {
      await document.exitFullscreen();
      return;
    }
    if (expanded) {
      setExpanded(false);
      return;
    }
    try {
      await host.current!.requestFullscreen();
    } catch {
      setExpanded(true);
    }
  }
  const normalize = (text: string) =>
    text
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  const results = Array.from({ length: count }, (_, i) => {
    if (stats)
      return { i, label: audience[i].country!, detail: share(audience[i].value), keywords: audience[i].name };
    const r = routes[i];
    return {
      i,
      label: cityById.get(r.from)!.name + " → " + cityById.get(r.to)!.name,
      detail: r.from + "–" + r.to,
      keywords: r.from + " " + r.to,
    };
  }).filter((item) => normalize(item.label + " " + item.keywords).includes(normalize(query.trim())));
  const motionLabel = paused ? "Play motion" : "Pause motion";
  const themeLabel = dark ? "Light theme" : "Dark theme";
  const fullscreenLabel = expanded ? "Exit fullscreen" : "Fullscreen";
  const itemLabel = stats ? "country" : "route";
  return (
    <main
      className="atlas"
      ref={host}
      data-dark={dark}
      data-expanded={expanded}
      data-mode={mode}
      data-labels={showLabels}
      style={{ "--atlas-accent": accent } as React.CSSProperties}
      onKeyDown={(e) => {
        if (e.key === "Escape" && expanded && !document.fullscreenElement) setExpanded(false);
      }}
    >
      <style>{atlasStyles}</style>
      <header className="atlas-header">
        <div className="atlas-brand">
          <div className="atlas-orbit" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          {brand}
        </div>
        <div className="atlas-modes" role="group" aria-label="Network view">
          {modes.map(({ id, Icon, label }) => (
            <button type="button" key={id} aria-pressed={id === mode} onClick={() => changeMode(id)}>
              <Icon />
              {label}
            </button>
          ))}
        </div>
        <div className="atlas-actions">
          <button
            type="button"
            className="atlas-tool"
            aria-label={themeLabel}
            title={themeLabel}
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <button
            type="button"
            className="atlas-tool"
            aria-label={fullscreenLabel}
            title={fullscreenLabel}
            onClick={toggleFullscreen}
          >
            {expanded ? <Shrink /> : <Expand />}
          </button>
        </div>
      </header>
      <section className="atlas-viewport" aria-label={names[mode]}>
        <NetworkGlobe
          key={mode}
          ref={globe}
          mode={mode}
          dark={dark}
          paused={paused}
          accent={accent}
          cities={points[mode]}
          routes={routes}
          selectedRoute={route}
          selectedCity={region?.id}
          onZoom={setZoom}
          onViewChange={({ latitude, longitude }) => {
            const lon = ((longitude % 360) + 540) % 360 - 180;
            if (position.current) position.current.textContent =
              Math.abs(latitude).toFixed(2) + "° " + (latitude < 0 ? "S" : "N") + "\n" +
              Math.abs(lon).toFixed(2) + "° " + (lon < 0 ? "W" : "E");
          }}
          onCitySelect={selectCity}
          onRouteSelect={(r) => select(routes.indexOf(r))}
        />
      </section>
      <div className="atlas-readings">
          <div><small>View center</small><span ref={position} /></div>
          <div>
            <small>{stats ? "Audience" : "Network"}</small>
            <span>{stats ? numbers.format(total) + " people" : points[mode].length + " cities"}</span>
            <span>{count} {stats ? "countries" : "routes"}</span>
          </div>
        </div>
      <div className="atlas-sheet" ref={picker}>
        <div className="atlas-summary">
          <div className="atlas-summary-head">
            <button
              type="button"
              className="atlas-choose"
              ref={toggle}
              aria-expanded={open}
              aria-label={"Choose " + itemLabel}
              onClick={() => {
                setQuery("");
                setOpen(!open);
              }}
            >
              {mode === "travel" ? <PlaneTakeoff /> : <Icon />}
              {names[mode]}
              <ChevronDown />
            </button>
            <div className="atlas-paging">
              <button type="button" aria-label={"Previous " + itemLabel} onClick={() => select(index - 1)}>
                <ChevronLeft />
              </button>
              <button type="button" aria-label={"Next " + itemLabel} onClick={() => select(index + 1)}>
                <ChevronRight />
              </button>
            </div>
          </div>
          <div aria-live="polite" aria-atomic="true">
            {region ? (
              <>
                <div className="atlas-country">
                  <strong>{region.country}</strong>
                  <span>{share(region.value)}</span>
                </div>
                <div className="atlas-stats">
                  <span>
                    <Users />
                    {numbers.format(region.value)} subscribers
                  </span>
                </div>
              </>
            ) : (
              <Metric route={route} mode={mode} />
            )}
          </div>
        </div>
        {open && (
          <div className="atlas-picker" role="dialog" aria-label={"Choose " + itemLabel}>
            <div className="atlas-search">
              <Search />
              <input
                type="search"
                ref={search}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={stats ? "Find a country" : "Find a city or airport"}
                aria-label={stats ? "Find a country" : "Find a city or airport"}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && results.length) {
                    e.preventDefault();
                    select(results[0].i);
                  }
                }}
              />
              <button
                type="button"
                aria-label="Close"
                onClick={() => {
                  setOpen(false);
                  toggle.current?.focus();
                }}
              >
                <X />
              </button>
            </div>
            <div className="atlas-options">
              {results.map((item) => (
                <button
                  type="button"
                  key={item.i}
                  aria-pressed={item.i === index}
                  onClick={() => select(item.i)}
                >
                  <span>{item.label}</span>
                  {item.i === index ? <Check /> : <small>{item.detail}</small>}
                </button>
              ))}
              {!results.length && <p>No matching {stats ? "countries" : "routes"}</p>}
            </div>
          </div>
        )}
      </div>
      <div className="atlas-tools">
        <div className="atlas-zoom">
          <button
            type="button"
            aria-label="Zoom in"
            title="Zoom in"
            disabled={zoom >= 2.199}
            onClick={() => globe.current?.zoom(1.2)}
          >
            <Plus />
          </button>
          <button
            type="button"
            aria-label="Zoom out"
            title="Zoom out"
            disabled={zoom <= 0.701}
            onClick={() => globe.current?.zoom(1 / 1.2)}
          >
            <Minus />
          </button>
        </div>
        <button
          type="button"
          className="atlas-tool"
          aria-label="Reset view"
          title="Reset view"
          onClick={() => {
            setIndex(0);
            globe.current?.reset();
          }}
        >
          <LocateFixed />
        </button>
        {!stats && (
          <button
            type="button"
            className="atlas-tool"
            aria-label={motionLabel}
            title={motionLabel}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
        )}
      </div>
      <div className="atlas-hint">
        <Hand />
        Drag to rotate<span>Scroll to zoom</span>
      </div>
    </main>
  );
}

const globeStyles = `.network-globe {
  position: relative;
  width: 100%;
  height: 100%;
  aspect-ratio: 1.2;
  min-height: 220px;
  overflow: hidden;
  isolation: isolate;
  outline-offset: -4px;
  cursor: grab;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
}
.network-globe canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
.network-globe [data-place] {
  position: absolute;
  left: 0;
  top: 0;
  visibility: hidden;
  border: 1px solid #ffffffec;
  border-radius: 9px;
  padding: 5px 10px;
  background: rgba(255, 255, 255, 0.94);
  box-shadow:
    0 2px 5px #1d35591a,
    0 6px 14px #294a7812;
  color: #152d4a;
  cursor: pointer;
  white-space: nowrap;
  font: inherit;
  font-size: clamp(11px, 1vw, 14px);
  line-height: 1.25;
  letter-spacing: -0.022em;
  font-weight: 700;
  transition:
    background-color 0.2s,
    color 0.2s;
}
.network-globe[data-dark="true"] [data-place] {
  color: #ccf6ff;
  background: #031827ee;
  border-color: #66eaff70;
  border-radius: 3px;
  box-shadow: 0 2px 6px #00152299,inset 0 0 10px #00eaff0e;
  letter-spacing: .02em;
  font-size: clamp(10px, .95vw, 13px);
  font-weight: 620;
}
.network-globe [data-place][data-active="true"],
.network-globe [data-place]:hover {
  color: white;
  background: #152b4c;
  border-color: #ffffff44;
}
.network-globe[data-dark="true"] [data-place][data-active="true"] {
  color: #e1fcff;
  background: #053349f5;
  border-color: #66f1ff;
}
.atlas[data-mode="travel"] .network-globe[data-dark="true"] [data-place][data-active="true"] {
  color: #ffda9e;
  background: #291e13ed;
  border-color: #ffc076;
  box-shadow: 0 0 12px #ffac431f;
}
.network-globe:focus-visible,
.network-globe button:focus-visible {
  outline: 3px solid #518aff;
  outline-offset: -2px;
}
@media (max-width: 550px) {
  .network-globe [data-place] {
    font-size: 11px;
    padding: 4px 7px;
    border-radius: 7px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .network-globe [data-place] {
    transition: none;
  }
}

.network-globe[data-dark="false"] [data-place] {
  color: #052c54;
  background: #f9fdffef;
  border-color: #0c6cabb8;
  border-radius: 3px;
  box-shadow: 0 2px 6px #07528b20,inset 0 0 10px #009aff0e;
  letter-spacing: .02em;
  font-size: clamp(10px, .95vw, 13px);
  font-weight: 620;
}
.network-globe[data-dark="false"] [data-place][data-active="true"] {
  color: #fff;
  border-color: white;
  background: #004784;
}
.atlas[data-mode="logistics"] .network-globe[data-dark="false"] [data-place][data-active="true"] {
  background:#00665e;
}
.atlas[data-mode="travel"] .network-globe[data-dark="false"] [data-place][data-active="true"] {
  color:#843002;
  background:#fff7e8;
  border-color:#d85e0a;
  box-shadow: 0 0 10px #9c550f18;
}

`;

const atlasStyles = `.atlas {
  --ink: #132742;
  --muted: #627691;
  --line: #142d5417;
  --soft: #183f790d;
  --pane: rgba(255, 255, 255, 0.89);
  --solid: #fff;
  --edge: #ffffffee;
  --shadow: 0 2px 4px #2244710a, 0 5px 16px #2c4d7710, 0 0 0 1px #204f870b;
  --pad: clamp(22px, 3.4vw, 56px);
  position: relative;
  isolation: isolate;
  width: 100%;
  height: 100%;
  min-height: 430px;
  overflow: hidden;
  font:
    500 14px/1.4 "Manrope Variable",
    Manrope,
    Arial,
    sans-serif;
  letter-spacing: -0.015em;
  -webkit-font-smoothing: antialiased;
  background: radial-gradient(ellipse at 49% 41%, #fff 12%, #f6f9fe 55%, #e9f1fc 100%);
  color: var(--ink);
  color-scheme: light;
}
.atlas[data-expanded="true"] {
  position: fixed;
  inset: 0;
  z-index: 999;
  width: 100%;
  height: 100dvh;
}
.atlas[data-dark="true"] {
  color-scheme: dark;
  --ink: #e5fbff;
  --muted: #9abed1;
  --line: #73dfff38;
  --soft: #5fe2ff1c;
  --pane: linear-gradient(115deg,#0b283bde,#03111fdb 70%);
  --solid: #061624;
  --edge: #60deff55;
  --shadow: inset 0 0 15px #38cdff0a,0 5px 35px #0016254a;
  background:
    radial-gradient(ellipse 65% 33% at 50% 48%, #006fb43d, transparent 90%),
    radial-gradient(ellipse at 50% 46%, #092d4a 0%, #031428 48%, #020914 78%, #01050d);
}
.atlas[data-dark="true"]::before {
  content: "";
  pointer-events: none;
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle,#55d9ff60 1px,transparent 1.4px) center / 108px 108px,
    linear-gradient(90deg,#3dbdf518 1px,transparent 1px) center / 54px 54px,
    linear-gradient(#3dbdf518 1px,transparent 1px) center / 54px 54px;
  mask-image: linear-gradient(transparent,#000a 21%,#000 52%,#0009 78%,transparent);
}
.atlas * {
  box-sizing: border-box;
}
.atlas button,
.atlas input {
  font-family: inherit;
  font-size: inherit;
  letter-spacing: inherit;
  color: inherit;
}
.atlas button {
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.atlas button:not([data-place]) {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0;
  border: 0;
  background: transparent;
  line-height: 1.2;
  transition:
    color 0.2s,
    background-color 0.2s,
    transform 0.2s,
    box-shadow 0.2s;
}
.atlas button:focus-visible,
.atlas input:focus-visible {
  outline: 3px solid #468cff;
  outline-offset: 2px;
}
.atlas button:disabled {
  opacity: 0.36;
  cursor: default;
}
.atlas svg {
  width: 18px;
  height: 18px;
  stroke-width: 1.85;
  flex-shrink: 0;
}
.atlas-viewport {
  position: absolute;
  inset: 1% 0 0;
  z-index: 0;
}
.atlas-header {
  position: absolute;
  z-index: 2;
  top: clamp(20px, 3.9vh, 44px);
  left: var(--pad);
  right: var(--pad);
  display: flex;
  align-items: center;
  justify-content: space-between;
  pointer-events: none;
}
.atlas-header > * {
  pointer-events: auto;
}
.atlas-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 820;
  font-size: 29px;
  letter-spacing: -0.065em;
  line-height: 1;
}
.atlas-orbit {
  width: 31px;
  height: 31px;
  position: relative;
  transform: rotate(-31deg);
  color: var(--atlas-accent);
  border: 2.7px solid currentColor;
  border-radius: 50%;
}
.atlas-orbit i {
  display: block;
  position: absolute;
  border: 2px solid currentColor;
  border-radius: 50%;
}
.atlas-orbit i:first-child {
  inset: -2px 4px;
}
.atlas-orbit i:nth-child(2) {
  inset: 6px -2px;
}
.atlas-orbit i:last-child {
  inset: 10px -7px;
  border-width: 2.5px;
  border-top: 0;
  transform: rotate(0deg);
}
.atlas-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
.atlas-modes,
.atlas .atlas-tool:not([data-place]),
.atlas-zoom,
.atlas-summary,
.atlas-picker {
  background: var(--pane);
  border: 1px solid var(--edge);
  box-shadow: var(--shadow);
  backdrop-filter: blur(22px);
}
.atlas-modes {
  display: flex;
  align-items: center;
  gap: 3px;
  padding: 5px;
  border-radius: 999px;
  position: absolute;
  left: 50%;
  transform: translateX(-50%);
}
.atlas .atlas-modes button {
  padding: 0 20px;
  height: 39px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  color: var(--muted);
}
.atlas .atlas-modes svg {
  width: 16px;
  height: 16px;
}
.atlas .atlas-modes button[aria-pressed="true"] {
  background: var(--atlas-accent);
  color: white;
  box-shadow:
    0 3px 7px #1856bc28,
    inset 0 1px 1px #ffffff3d;
}
.atlas .atlas-tool:not([data-place]),
.atlas-zoom button {
  border-radius: 50%;
  width: 43px;
  height: 43px;
}
.atlas-tools {
  position: absolute;
  z-index: 2;
  right: var(--pad);
  bottom: var(--pad);
  display: flex;
  align-items: center;
  flex-direction: column;
  gap: 10px;
}
.atlas-zoom {
  border-radius: 30px;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.atlas-zoom::before {
  content: "";
  height: 1px;
  width: 22px;
  background: var(--line);
  order: 1;
}
.atlas-zoom button {
  width: 41px;
  height: 41px;
}
.atlas-zoom button:last-child {
  order: 2;
}
.atlas-hint {
  position: absolute;
  bottom: clamp(18px, 3.5vh, 38px);
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
  white-space: nowrap;
  pointer-events: none;
}
.atlas-hint span {
  display: flex;
  align-items: center;
  gap: 10px;
}
.atlas-hint span:before {
  content: "";
  display: block;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.67;
  margin-left: 2px;
}
.atlas-hint svg {
  width: 15px;
  height: 15px;
}
.atlas-sheet {
  position: absolute;
  left: var(--pad);
  bottom: var(--pad);
  width: clamp(262px, 21vw, 306px);
  z-index: 3;
}
.atlas-summary,
.atlas-picker {
  border-radius: 23px;
  box-shadow:
    0 14px 45px #294b7211,
    0 3px 8px #244f8310,
    0 0 0 1px var(--line);
}
.atlas-summary {
  padding: 16px 21px 17px;
}
.atlas-summary-head,
.atlas-route,
.atlas-country,
.atlas-stats {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.atlas .atlas-choose {
  font-weight: 700;
  font-size: 13px;
  gap: 7px;
}
.atlas-choose svg:first-child {
  color: var(--atlas-accent);
  width: 17px;
}
.atlas-choose svg:last-child {
  width: 14px;
  transition: transform 0.2s;
  color: var(--muted);
}
.atlas-choose[aria-expanded="true"] svg:last-child {
  transform: rotate(180deg);
}
.atlas-paging {
  display: flex;
  gap: 1px;
  margin-right: -7px;
}
.atlas .atlas-paging button,
.atlas-search button {
  width: 29px;
  height: 29px;
  border-radius: 12px;
}
.atlas-paging svg {
  width: 17px;
  stroke-width: 2;
}
.atlas-route {
  align-items: flex-start;
  margin: 15px 0 17px;
}
.atlas-route > div:not(.atlas-journey) {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.atlas-route > div:last-child {
  text-align: right;
}
.atlas-route strong {
  font-size: clamp(28px, 2.4vw, 36px);
  font-weight: 730;
  line-height: 1.1;
  letter-spacing: -0.052em;
}
.atlas-route span {
  color: var(--muted);
  font-size: 12px;
  font-weight: 600;
}
.atlas-journey {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 9px 12px 0;
  flex: 1;
  color: var(--atlas-accent);
}
.atlas-journey i {
  border-top: 1px dashed var(--muted);
  opacity: 0.48;
  flex: 1;
}
.atlas-journey svg {
  width: 17px;
  height: 17px;
}
.atlas[data-mode="travel"] .atlas-journey svg {
  transform: rotate(45deg);
  fill: currentColor;
  stroke-width: 1.1;
}
.atlas-stats {
  border-top: 1px solid var(--line);
  padding-top: 13px;
  color: var(--muted);
  gap: 8px;
  font-size: 12px;
  font-weight: 620;
  font-variant-numeric: tabular-nums;
}
.atlas-stats span {
  display: flex;
  align-items: center;
  gap: 6px;
}
.atlas-stats svg {
  width: 15px;
  height: 15px;
}
.atlas-country {
  margin: 14px 0;
  gap: 8px;
}
.atlas-country strong {
  font-size: 22px;
  letter-spacing: -0.05em;
  line-height: 1.25;
}
.atlas-country span {
  font-weight: 750;
  color: var(--atlas-accent);
  font-size: 18px;
}
.atlas-picker {
  position: absolute;
  bottom: calc(100% + 10px);
  left: 0;
  background: var(--solid);
  padding: 9px;
  width: max(315px, 100%);
  max-width: calc(100vw - var(--pad) * 2);
}
.atlas-search {
  display: flex;
  gap: 9px;
  align-items: center;
  color: var(--muted);
  padding: 3px 6px 8px 10px;
  border-bottom: 1px solid var(--line);
}
.atlas-search svg {
  width: 16px;
}
.atlas-search input {
  background: none;
  color: var(--ink);
  border: 0;
  flex: 1;
  min-width: 0;
  padding: 6px;
  font-size: 14px;
  border-radius: 6px;
}
.atlas-options {
  max-height: min(33vh, 265px);
  overflow: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  margin-top: 6px;
}
.atlas .atlas-options button {
  width: 100%;
  text-align: left;
  justify-content: space-between;
  padding: 11px 10px;
  font-size: 13px;
  font-weight: 600;
  border-radius: 11px;
}
.atlas-options button[aria-pressed="true"] {
  color: var(--atlas-accent);
}
.atlas-options small,
.atlas-options p {
  color: var(--muted);
  font-size: 11px;
}
.atlas-options p {
  padding: 5px 12px;
  font-size: 13px;
}
.atlas[data-dark] .atlas-brand {
  font-size: clamp(19px, 1.8vw, 27px);
  letter-spacing: 0.17em;
  text-transform: uppercase;
  font-weight: 780;
}
.atlas[data-dark] .atlas-orbit {
  filter: drop-shadow(0 0 7px #31d9ff77);
}
.atlas[data-dark] :is(.atlas-summary,.atlas-picker,.atlas-modes,.atlas-zoom,.atlas-tool:not([data-place])),
.atlas[data-dark] .atlas-modes button {
  border-radius: 5px;
  box-shadow: var(--shadow);
}
.atlas[data-dark] .atlas-modes button {
  font-size: 12px;
  letter-spacing: .045em;
  border-radius: 2px;
  box-shadow: none;
}
.atlas[data-dark] .atlas-modes button[aria-pressed="true"] {
  color: var(--atlas-accent);
  background: linear-gradient(to top,#2eddfd28,#00c8ff12);
  box-shadow: inset 0 -2px var(--atlas-accent),inset 0 0 0 1px #50eeff26;
  text-shadow: 0 0 16px #7eefff77;
}
.atlas[data-dark] .atlas-summary::before,
.atlas[data-dark] .atlas-summary::after {
  content: "";
  position: absolute;
  width: 15px;
  height: 15px;
  pointer-events: none;
}
.atlas[data-dark] .atlas-summary::before {
  top: 0;
  left: 0;
  border-top: 2px solid var(--atlas-accent);
  border-left: 2px solid var(--atlas-accent);
  border-top-left-radius: 5px;
}
.atlas[data-dark] .atlas-summary::after {
  bottom: 0;
  right: 0;
  border-right: 2px solid var(--atlas-accent);
  border-bottom: 2px solid var(--atlas-accent);
  border-bottom-right-radius: 5px;
}
.atlas[data-dark] .atlas-route strong {
  letter-spacing: 0.015em;
  font-weight: 650;
  text-shadow: 0 0 16px #57e9ff45;
}
.atlas[data-dark][data-mode="travel"] :is(.atlas-journey,.atlas-choose svg:first-child) {
  color: #ffbb63;
}
.atlas[data-dark] .atlas-stats svg { color: var(--atlas-accent); }
.atlas[data-dark] .atlas-hint { letter-spacing: .04em; }
.atlas-readings {
  position: absolute;
  top: 42%;
  left: var(--pad);
  right: var(--pad);
  pointer-events: none;
  display: flex;
  justify-content: space-between;
  font: 13px/1.65 "SFMono-Regular", Consolas, monospace;
  letter-spacing: .06em;
  color: #b2edff;
}
.atlas-readings > div {
  display: grid;
  white-space: pre;
  border-left: 1px solid #52dbff6b;
  padding-left: 14px;
}
.atlas-readings > div:last-child {
  text-align: right;
  border-left: 0;
  border-right: 1px solid #52dbff6b;
  padding: 0 14px 0 0;
}
.atlas-readings small {
  color: var(--atlas-accent);
  text-transform: uppercase;
  font-size: 10px;
  letter-spacing: .18em;
  padding-bottom: 6px;
}
@media (max-width: 1030px), (max-aspect-ratio: 5/4), (max-height: 600px) {
  .atlas-readings { display: none; }
}
@media (hover: hover) {
  .atlas .atlas-tool:not([data-place]):hover,
  .atlas .atlas-modes button[aria-pressed="false"]:hover,
  .atlas .atlas-choose:hover {
    color: var(--atlas-accent);
  }
  .atlas .atlas-zoom button:enabled:hover,
  .atlas .atlas-options button:hover,
  .atlas .atlas-paging button:hover,
  .atlas .atlas-search button:hover {
    background: var(--soft);
  }
}
@media (max-width: 1000px) {
  .atlas-hint span {
    display: none;
  }
  .atlas-brand {
    font-size: 25px;
  }
  .atlas-orbit {
    scale: 0.86;
  }
  .atlas .atlas-modes button {
    padding: 0 15px;
  }
}
@media (max-width: 820px) {
  .atlas-hint {
    display: none;
  }
  .atlas .atlas-modes button {
    padding: 0 12px;
    font-size: 12px;
    gap: 5px;
  }
  .atlas-actions {
    gap: 7px;
  }
  .atlas-viewport {
    inset: 3% 0 0;
  }
}
@media (max-width: 680px) and (min-height: 560px), (max-aspect-ratio: 4/5), (max-width: 529px) {
  .atlas {
    --pad: 20px;
    min-height: 600px;
  }
  .atlas-header {
    top: 19px;
  }
  .atlas-brand {
    font-size: 25px;
    gap: 6px;
  }
  .atlas-modes {
    top: 58px;
    width: min(100%, 365px);
    gap: 2px;
    padding: 4px;
  }
  .atlas .atlas-modes button {
    flex: 1;
    height: 37px;
    padding: 0 9px;
    gap: 7px;
  }
  .atlas-viewport {
    inset: 103px 0 176px;
  }
  .atlas-summary {
    padding: 12px 18px 14px;
    border-radius: 20px;
  }
  .atlas-route {
    margin: 10px 0 13px;
  }
  .atlas-stats {
    padding-top: 11px;
  }
  .atlas-sheet {
    width: calc(100% - var(--pad) * 2 - 65px);
    max-width: 350px;
  }
  .atlas-tools {
    gap: 6px;
  }
  .atlas .atlas-tool:not([data-place]),
  .atlas-zoom button {
    width: 39px;
    height: 39px;
  }
  .atlas-zoom button {
    height: 35px;
  }
  .atlas-tools .atlas-tool:not([data-place]) {
    height: 37px;
    width: 37px;
  }
  .atlas-picker {
    width: calc(100vw - 2 * var(--pad));
  }
  .atlas-stats {
    font-size: 11px;
  }
  .atlas-hint {
    display: none;
  }
}
@media (max-width: 370px) {
  .atlas {
    --pad: 13px;
  }
  .atlas .atlas-modes button {
    padding: 0 5px;
  }
  .atlas-summary {
    padding-inline: 13px;
  }
}
@media (min-width: 530px) and (max-height: 559px), (min-width: 681px) and (max-height: 590px) {
  .atlas {
    --pad: 18px;
  }
  .atlas-header {
    top: 15px;
  }
  .atlas-viewport {
    inset: 6% 0 0;
  }
  .atlas-summary {
    padding: 10px 15px 12px;
  }
  .atlas-sheet {
    width: 225px;
  }
  .atlas-route {
    margin: 8px 0 10px;
  }
  .atlas-stats {
    padding-top: 9px;
    font-size: 11px;
  }
  .atlas-hint {
    display: none;
  }
  .atlas-journey {
    margin: 6px 6px 0;
  }
  .atlas-route strong {
    font-size: 24px;
  }
  .atlas .atlas-modes button {
    height: 33px;
  }
  .atlas-options {
    max-height: 29vh;
  }
}
@media (min-width: 530px) and (max-width: 760px) and (max-height: 559px) {
  .atlas {
    min-height: 340px;
    --pad: 14px;
  }
  .atlas-header {
    top: 12px;
  }
  .atlas-brand {
    font-size: 20px;
    gap: 4px;
  }
  .atlas-orbit {
    scale: 0.72;
  }
  .atlas .atlas-modes button {
    padding: 0 11px;
    height: 30px;
    font-size: 11px;
  }
  .atlas-modes {
    padding: 4px;
  }
  .atlas .atlas-tool:not([data-place]),
  .atlas-zoom button {
    width: 34px;
    height: 34px;
  }
  .atlas-sheet {
    width: 167px;
  }
  .atlas-summary {
    border-radius: 17px;
    padding: 9px 12px 10px;
  }
  .atlas .atlas-choose {
    font-size: 11px;
    gap: 4px;
  }
  .atlas-choose svg:first-child,
  .atlas-journey i {
    display: none;
  }
  .atlas .atlas-paging button {
    width: 24px;
    height: 24px;
  }
  .atlas-route,
  .atlas-country {
    margin: 6px 0 2px;
  }
  .atlas-route strong {
    font-size: 20px;
  }
  .atlas-route span {
    font-size: 10px;
  }
  .atlas-journey {
    justify-content: center;
    margin: 3px 4px;
  }
  .atlas-stats {
    margin-top: 8px;
    padding-top: 8px;
    font-size: 10px;
  }
  .atlas-stats svg {
    display: none;
  }
  .atlas-country strong,
  .atlas-country span {
    font-size: 14px;
  }
  .atlas-viewport {
    inset: 9% 0 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .atlas button {
    transition: none !important;
  }
}
@media (max-width: 740px) {
  .atlas[data-dark] .atlas-modes button { letter-spacing: 0; font-size: 11px; }
  .atlas[data-dark] .atlas-brand { letter-spacing: .08em; font-size: 17px; }
}
@media (min-width: 530px) and (max-width: 640px) and (max-height: 559px) {
  .atlas[data-dark] .atlas-modes button { padding-inline: 7px; }
}

.atlas[data-dark="false"] {
  --ink: #082c4b;
  --muted: #355c79;
  --line: #237db52f;
  --soft: #0a8fd413;
  --edge: #349bdc70;
  --pane: linear-gradient(115deg, #fdffffed, #f5fcffdf 78%);
  --shadow: inset 0 0 16px #4cc9ff08,0 4px 16px #0861980f,0 1px 4px #164e7c0c;
  background: radial-gradient(ellipse at 50% 47%,#c4edff 0%,#e6f6ff 40%,#f9fcff 71%,#edf6fe);
}
.atlas[data-dark="false"]::before {
  content: "";
  pointer-events: none;
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle,#1a72aa64 1px,transparent 1.5px) center / 108px 108px,
    linear-gradient(90deg,#218ac51a 1px,transparent 1px) center / 54px 54px,
    linear-gradient(#218ac51a 1px,transparent 1px) center / 54px 54px;
  mask-image: linear-gradient(transparent,#000a 21%,#000 52%,#0009 78%,transparent);
}
.atlas[data-dark="false"] .atlas-orbit { filter: drop-shadow(0 0 6px #018bd231); }
.atlas[data-dark="false"] .atlas-modes button[aria-pressed="true"] {
  color: var(--atlas-accent);
  background: linear-gradient(to top,#1183cf21,#2e95e409);
  box-shadow: inset 0 -2px var(--atlas-accent),inset 0 0 0 1px #2584c72b;
  text-shadow: none;
}
.atlas[data-dark="false"][data-mode="travel"] :is(.atlas-journey,.atlas-choose svg:first-child) { color:#c15005; }
.atlas[data-dark="false"] .atlas-readings {color:#103e64}
.atlas[data-dark="false"] .atlas-readings > div {border-color: #1269ab85}
.atlas[data-dark="false"] .atlas-route strong {text-shadow:none}


.atlas[data-labels="false"] [data-place] {display:none}
`;

export default AtlasGlobe;
