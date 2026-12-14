'use client';

/*
 * Gilded Marble Wallpaper. <Wallpaper> paints an endless gilded marble wall behind its children. WebGL2 lights it live,
 * and without WebGL2 it is painted flat. Every prop is documented on WallpaperProps below.
 *
 * This file is generated as one module that imports only react. The long string at the end, BAKE_WORKER_SOURCE, is the
 * code of the worker that bakes the tile, with its packed texture guides inside. It is data, not code to read. The worker
 * starts from a blob: URL, so a strict Content-Security-Policy must allow worker-src blob:.
 */

import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';

declare const tilePxBrand: unique symbol;

type TilePx = number & { readonly [tilePxBrand]: true };

const MIN_TILE_PX = 128;
const MAX_TILE_PX = 2048;

function tilePx(n: number): TilePx {
  if (!Number.isInteger(n) || n % 2 !== 0 || n < MIN_TILE_PX || n > MAX_TILE_PX) {
    throw new RangeError(`tile size must be an even integer from ${MIN_TILE_PX} to ${MAX_TILE_PX}, got ${n}`);
  }
  return n as TilePx;
}

interface RowRange {
  readonly start: number;
  readonly end: number;
}

interface TileMaps {
  readonly size: TilePx;
  readonly rows: RowRange;
  readonly colour: Uint8Array;
  readonly relief: Uint8Array;
}

const COLOUR = { r: 0, g: 1, b: 2, finish: 3 } as const;
const RELIEF = { normalX: 0, normalY: 1, height: 2, cover: 3 } as const;

const NORMAL_ZERO = 128;
const NORMAL_SCALE = 127;

const HEIGHT_PAPER = 64;
const HEIGHT_PER_TILE = 95500;

function heightOf(level: number): number {
  return (level - HEIGHT_PAPER) / HEIGHT_PER_TILE;
}

const RIG = {
  ambient: 0.45,
  minKeyZ: Math.sin((5 * Math.PI) / 180),
  keySpread: 0.12,
  room: {
    floor: 0.12,
    glow: 0.18,
    glowSharpness: 3,
    window: 0.66,
    windowSharpness: 6,
    windowLean: 0.2,
    pane: 1.5,
    paneSharpness: 80,
    paneLean: 0.4,
  },
  lamp: { irradiance: 1.6, spread: 0.08 },
  foil: {
    f0: 0.91,
    coatRoughness: 0.18,
    satin: { roughness: 0.48, lacquer: [0.22, 0.44, 1.105] },
    leaf: { roughness: 0.22, lacquer: [0.015, 0.13, 0.6] },
  },
  paper: { sheen: 0.8, roughness: 0.45, lampRelief: 0.5 },
  shadow: { taps: 8, reach: 0.01, depth: 0.85 },
  knee: 0.8,
  hue: 0.5,
} as const;

const MAX_RELIEF = heightOf(255);

const NEAR_TEXEL_REACH = 0.5;
if (RIG.shadow.reach >= NEAR_TEXEL_REACH) {
  throw new RangeError(`shadow reach must stay under ${NEAR_TEXEL_REACH} tile, where nearTexel wraps once, got ${RIG.shadow.reach}`);
}

function swizzle(...channels: number[]): string {
  return channels.map((c) => 'rgba'[c]).join('');
}

function float(n: number): string {
  const s = String(n);
  return /[.e]/.test(s) ? s : `${s}.0`;
}

function vec3(v: readonly [number, number, number]): string {
  return `vec3(${v.map(float).join(', ')})`;
}

const VERTEX_SHADER = `#version 300 es
void main() {
  gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;

uniform sampler2D uColour;
uniform sampler2D uRelief;
uniform int uTilePx;
uniform ivec2 uOrigin;
uniform ivec2 uSize;
uniform vec3 uFar;
uniform float uFarWeight;
uniform vec3 uLamp;
uniform float uLampWeight;

out vec4 outColour;

const float PI = 3.14159265;
const float NORMAL_ZERO = ${float(NORMAL_ZERO)};
const float NORMAL_SCALE = ${float(NORMAL_SCALE)};
const float HEIGHT_PAPER = ${float(HEIGHT_PAPER)};
const float HEIGHT_PER_TILE = ${float(HEIGHT_PER_TILE)};
const float MAX_RELIEF = ${float(MAX_RELIEF)};

const float AMBIENT = ${float(RIG.ambient)};
const float MIN_KEY_Z = ${float(RIG.minKeyZ)};
const float KEY_SPREAD = ${float(RIG.keySpread)};
const float ROOM_FLOOR = ${float(RIG.room.floor)};
const float ROOM_GLOW = ${float(RIG.room.glow)};
const float ROOM_GLOW_SHARPNESS = ${float(RIG.room.glowSharpness)};
const float ROOM_WINDOW = ${float(RIG.room.window)};
const float ROOM_WINDOW_SHARPNESS = ${float(RIG.room.windowSharpness)};
const float ROOM_WINDOW_LEAN = ${float(RIG.room.windowLean)};
const float ROOM_PANE = ${float(RIG.room.pane)};
const float ROOM_PANE_SHARPNESS = ${float(RIG.room.paneSharpness)};
const float ROOM_PANE_LEAN = ${float(RIG.room.paneLean)};
const float LAMP_IRRADIANCE = ${float(RIG.lamp.irradiance)};
const float LAMP_SPREAD = ${float(RIG.lamp.spread)};
const float FOIL_F0 = ${float(RIG.foil.f0)};
const float SATIN_ROUGHNESS = ${float(RIG.foil.satin.roughness)};
const float LEAF_ROUGHNESS = ${float(RIG.foil.leaf.roughness)};
const vec3 SATIN_LACQUER = ${vec3(RIG.foil.satin.lacquer)};
const vec3 LEAF_LACQUER = ${vec3(RIG.foil.leaf.lacquer)};
const float COAT_A = ${float(RIG.foil.coatRoughness ** 2)};
const float SHEEN = ${float(RIG.paper.sheen)};
const float SHEEN_A = ${float(RIG.paper.roughness ** 2)};
const float PAPER_LAMP_RELIEF = ${float(RIG.paper.lampRelief)};
const int SHADOW_TAPS = ${RIG.shadow.taps};
const float SHADOW_REACH = ${float(RIG.shadow.reach)};
const float SHADOW_DEPTH = ${float(RIG.shadow.depth)};
const float KNEE = ${float(RIG.knee)};
const float HUE = ${float(RIG.hue)};

int floorDiv(int a, int b) {
  return a >= 0 ? a / b : -((b - 1 - a) / b);
}

ivec2 reduceTexel(ivec2 wall) {
  int drop = floorDiv(wall.x, uTilePx);
  int y = wall.y - drop * (uTilePx / 2);
  return ivec2(wall.x - drop * uTilePx, y - floorDiv(y, uTilePx) * uTilePx);
}

ivec2 nearTexel(ivec2 t, ivec2 offset) {
  ivec2 n = t + offset;
  if (n.x < 0) n += ivec2(uTilePx, uTilePx / 2);
  else if (n.x >= uTilePx) n -= ivec2(uTilePx, uTilePx / 2);
  if (n.y < 0) n.y += uTilePx;
  else if (n.y >= uTilePx) n.y -= uTilePx;
  return n;
}

vec2 normalXY(vec4 relief) {
  return (relief.${swizzle(RELIEF.normalX, RELIEF.normalY)} * 255.0 - NORMAL_ZERO) / NORMAL_SCALE;
}

float heightOf(vec4 relief) {
  return (relief.${swizzle(RELIEF.height)} * 255.0 - HEIGHT_PAPER) / HEIGHT_PER_TILE;
}

float heightAt(ivec2 t) {
  return heightOf(texelFetch(uRelief, t, 0));
}

float occlusion(ivec2 t, float h0, vec2 dir, float slope, float spread) {
  float texel = 1.0 / float(uTilePx);
  float reach = min((MAX_RELIEF - h0) / max(slope - spread, 0.02), SHADOW_REACH);
  float stride = max(reach / float(SHADOW_TAPS), texel);
  float hidden = 0.0;
  for (int k = 1; k <= SHADOW_TAPS; k++) {
    float run = stride * float(k);
    if (run > reach + 0.5 * texel) break;
    ivec2 offset = ivec2(round(dir * (run / texel)));
    if (offset == ivec2(0)) continue;
    float actual = length(vec2(offset)) * texel;
    float over = heightAt(nearTexel(t, offset)) - (h0 + slope * actual);
    hidden = max(hidden, clamp(over / (2.0 * spread * actual) + 0.5, 0.0, 1.0));
  }
  return SHADOW_DEPTH * hidden;
}

float ggx(float NoH, float a) {
  float a2 = a * a;
  float d = NoH * NoH * (a2 - 1.0) + 1.0;
  return a2 / (PI * d * d);
}

float smith(float NoV, float NoL, float a) {
  float a2 = a * a;
  float gv = NoL * sqrt(NoV * NoV * (1.0 - a2) + a2);
  float gl = NoV * sqrt(NoL * NoL * (1.0 - a2) + a2);
  return 0.5 / max(gv + gl, 1e-5);
}

float schlick(float f0, float c) {
  float m = 1.0 - c;
  float m2 = m * m;
  return f0 + (1.0 - f0) * m2 * m2 * m;
}

struct Foil {
  float alpha;
  vec3 lacquer;
};

float paperSheen(vec3 N, vec3 L, float NoV, float E) {
  float NoL = dot(N, L);
  if (NoL <= 0.0) return 0.0;
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  return SHEEN * schlick(0.04, H.z) * ggx(max(dot(N, H), 0.0), SHEEN_A) * smith(NoV, NoL, SHEEN_A) * NoL * E;
}

vec3 foilGlint(vec3 N, vec3 L, float NoV, float E, Foil f, float a) {
  float NoL = dot(N, L);
  if (NoL <= 0.0) return vec3(0.0);
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float NoH = max(dot(N, H), 0.0);
  vec3 metal = FOIL_F0 * exp(-f.lacquer * (1.0 / max(NoL, 0.05) + 1.0 / NoV)) * ggx(NoH, a) * smith(NoV, NoL, a);
  float coat = schlick(0.04, H.z) * ggx(NoH, COAT_A) * smith(NoV, NoL, COAT_A);
  return (metal + coat) * NoL * E;
}

float roomLobe(vec3 R, vec3 axis, float sharpness, float a) {
  float blur = 0.5 / (a * a);
  return blur / (sharpness + blur) * exp(sharpness * blur / (sharpness + blur) * (dot(R, axis) - 1.0));
}

float room(vec3 R, vec2 key, float a) {
  return ROOM_FLOOR + ROOM_GLOW * roomLobe(R, vec3(0.0, 0.0, 1.0), ROOM_GLOW_SHARPNESS, a)
    + ROOM_WINDOW * roomLobe(R, normalize(vec3(key * ROOM_WINDOW_LEAN, 1.0)), ROOM_WINDOW_SHARPNESS, a)
    + ROOM_PANE * roomLobe(R, normalize(vec3(key * ROOM_PANE_LEAN, 1.0)), ROOM_PANE_SHARPNESS, a);
}

vec3 foilRoom(vec3 N, float NoV, vec2 key, Foil f) {
  vec3 R = reflect(vec3(0.0, 0.0, -1.0), N);
  return room(R, key, f.alpha) * FOIL_F0 * exp(-f.lacquer * (2.0 / NoV)) + room(R, key, COAT_A) * schlick(0.04, NoV);
}

float rolloff(float x) {
  return x > KNEE ? KNEE + (1.0 - KNEE) * tanh(min((x - KNEE) / (1.0 - KNEE), 10.0)) : x;
}

vec3 tone(vec3 x) {
  float peak = max(x.r, max(x.g, x.b));
  if (peak <= KNEE) return x;
  vec3 each = vec3(rolloff(x.r), rolloff(x.g), rolloff(x.b));
  return mix(each, x * (rolloff(peak) / peak), HUE);
}

vec3 encodeSrgb(vec3 c) {
  return mix(12.92 * c, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

uvec2 pcg2d(uvec2 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * 1664525u;
  v.y += v.x * 1664525u;
  v = v ^ (v >> 16u);
  v.x += v.y * 1664525u;
  v.y += v.x * 1664525u;
  v = v ^ (v >> 16u);
  return v;
}

float dither(ivec2 t) {
  uvec2 h = pcg2d(uvec2(t));
  return (float(h.x >> 8u) + float(h.y >> 8u)) / 16777216.0 - 1.0;
}

void main() {
  ivec2 frag = ivec2(gl_FragCoord.xy);
  ivec2 wall = uOrigin + ivec2(frag.x, uSize.y - 1 - frag.y);
  ivec2 t = reduceTexel(wall);
  vec4 colour = texelFetch(uColour, t, 0);
  vec4 relief = texelFetch(uRelief, t, 0);

  vec3 albedo = colour.${swizzle(COLOUR.r, COLOUR.g, COLOUR.b)};
  float gloss = colour.${swizzle(COLOUR.finish)};
  vec2 nxy = normalXY(relief);
  vec3 N = vec3(nxy, sqrt(max(1.0 - dot(nxy, nxy), 0.0)));
  float h0 = heightOf(relief);
  float cover = relief.${swizzle(RELIEF.cover)};
  float NoV = max(N.z, 0.05);
  float roughness = mix(SATIN_ROUGHNESS, LEAF_ROUGHNESS, gloss);
  Foil f = Foil(roughness * roughness, mix(SATIN_LACQUER, LEAF_LACQUER, gloss));

  vec3 paper = vec3(0.0);
  vec3 foil = vec3(0.0);

  if (uFarWeight > 0.0) {
    vec3 L = uFar;
    float run = length(L.xy);
    float lit = run > 1e-4 ? 1.0 - occlusion(t, h0, L.xy / run, L.z / run, KEY_SPREAD) : 1.0;
    float E = (1.0 - AMBIENT) / max(L.z, MIN_KEY_Z) * lit;
    float diffuse = E * max(dot(N, L), 0.0) + AMBIENT * (0.5 + 0.5 * N.z);
    paper += uFarWeight * (albedo * diffuse + gloss * paperSheen(N, L, NoV, E));
    float keyAlpha = sqrt(f.alpha * f.alpha + KEY_SPREAD * KEY_SPREAD);
    foil += uFarWeight * (foilRoom(N, NoV, L.xy, f) + foilGlint(N, L, NoV, E, f, keyAlpha));
  }

  if (uLampWeight > 0.0) {
    vec3 toLamp = uLamp - vec3((vec2(wall) + 0.5) / float(uTilePx), h0);
    float d = length(toLamp);
    vec3 L = toLamp / d;
    float run = length(toLamp.xy);
    float lit = run > 1e-5 ? 1.0 - occlusion(t, h0, toLamp.xy / run, toLamp.z / run, LAMP_SPREAD) : 1.0;
    float near = uLamp.z / d;
    float E = LAMP_IRRADIANCE * near * near * lit;
    vec3 grain = normalize(vec3(N.xy * PAPER_LAMP_RELIEF, N.z));
    paper += uLampWeight * (albedo * E * max(dot(grain, L), 0.0) + gloss * paperSheen(grain, L, grain.z, E));
    foil += uLampWeight * foilGlint(N, L, NoV, E, f, f.alpha);
  }

  vec3 c = encodeSrgb(tone(mix(paper, foil, cover)));
  outColour = vec4(c + dither(t) / 255.0, 1.0);
}
`;

interface WallView {
  readonly tilePx: TilePx;
  readonly originPx: readonly [number, number];
  readonly sizePx: readonly [number, number];
}

interface LightState {
  readonly far: readonly [number, number, number];
  readonly farWeight: number;
  readonly lamp: readonly [number, number, number];
  readonly lampWeight: number;
}

interface TileRenderer {
  readonly maxSizePx: number;
  setMaps(maps: TileMaps): void;
  draw(view: WallView, light: LightState): void;
  capture(view: WallView, light: LightState): ImageData | null;
  dispose(): void;
}

const UNIFORMS = ['uColour', 'uRelief', 'uTilePx', 'uOrigin', 'uSize', 'uFar', 'uFarWeight', 'uLamp', 'uLampWeight'] as const;
type Uniform = (typeof UNIFORMS)[number];

interface Gpu {
  readonly program: WebGLProgram;
  readonly uniforms: Record<Uniform, WebGLUniformLocation | null>;
  readonly colour: WebGLTexture;
  readonly relief: WebGLTexture;
}

function build(gl: WebGL2RenderingContext): Gpu | null {
  const vertex = gl.createShader(gl.VERTEX_SHADER);
  const fragment = gl.createShader(gl.FRAGMENT_SHADER);
  const program = gl.createProgram();
  const colour = gl.createTexture();
  const relief = gl.createTexture();
  if (!vertex || !fragment || !program || !colour || !relief) return null;
  for (const [shader, source] of [[vertex, VERTEX_SHADER], [fragment, FRAGMENT_SHADER]] as const) {
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  const linked = gl.getProgramParameter(program, gl.LINK_STATUS) === true;
  const log = linked ? '' : [gl.getShaderInfoLog(vertex), gl.getShaderInfoLog(fragment), gl.getProgramInfoLog(program)].filter(Boolean).join('\n');
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!linked) {
    if (gl.isContextLost()) return null;
    throw new Error(`light pass failed to build:\n${log}`);
  }
  const uniforms = Object.fromEntries(UNIFORMS.map((name) => [name, gl.getUniformLocation(program, name)])) as Gpu['uniforms'];
  gl.useProgram(program);
  gl.uniform1i(uniforms.uColour, 0);
  gl.uniform1i(uniforms.uRelief, 1);
  for (const texture of [colour, relief]) {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  return { program, uniforms, colour, relief };
}

function upload(gl: WebGL2RenderingContext, gpu: Gpu, maps: TileMaps): void {
  const n = maps.size;
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.bindTexture(gl.TEXTURE_2D, gpu.colour);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, maps.colour);
  gl.bindTexture(gl.TEXTURE_2D, gpu.relief);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, maps.relief);
}

function render(gl: WebGL2RenderingContext, gpu: Gpu, view: WallView, light: LightState): void {
  const [width, height] = view.sizePx;
  gl.viewport(0, 0, width, height);
  gl.useProgram(gpu.program);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, gpu.colour);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, gpu.relief);
  const u = gpu.uniforms;
  gl.uniform1i(u.uTilePx, view.tilePx);
  gl.uniform2i(u.uOrigin, view.originPx[0], view.originPx[1]);
  gl.uniform2i(u.uSize, width, height);
  gl.uniform3f(u.uFar, light.far[0], light.far[1], light.far[2]);
  gl.uniform1f(u.uFarWeight, light.farWeight);
  gl.uniform3f(u.uLamp, light.lamp[0], light.lamp[1], light.lamp[2]);
  gl.uniform1f(u.uLampWeight, light.lampWeight);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function readBack(gl: WebGL2RenderingContext, gpu: Gpu, view: WallView, light: LightState): ImageData | null {
  const [width, height] = view.sizePx;
  const framebuffer = gl.createFramebuffer();
  const target = gl.createRenderbuffer();
  let image: ImageData | null = null;
  if (framebuffer && target) {
    gl.bindRenderbuffer(gl.RENDERBUFFER, target);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.RGBA8, width, height);
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, target);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) {
      render(gl, gpu, view, light);
      const rows = new Uint8Array(width * height * 4);
      gl.pixelStorei(gl.PACK_ALIGNMENT, 4);
      gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, rows);
      const stride = width * 4;
      image = new ImageData(width, height);
      for (let y = 0; y < height; y++) image.data.set(rows.subarray((height - 1 - y) * stride, (height - y) * stride), y * stride);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindRenderbuffer(gl.RENDERBUFFER, null);
  }
  gl.deleteFramebuffer(framebuffer);
  gl.deleteRenderbuffer(target);
  return image;
}

function sizeLimit(gl: WebGL2RenderingContext): number {
  const viewport: Int32Array | null = gl.getParameter(gl.MAX_VIEWPORT_DIMS);
  const renderbuffer: number | null = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE);
  return viewport && renderbuffer ? Math.min(viewport[0], viewport[1], renderbuffer) : 0;
}

function createTileRenderer(canvas: HTMLCanvasElement): TileRenderer | null {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
  });
  if (!gl) return null;

  let gpu = gl.isContextLost() ? null : build(gl);
  let limit = sizeLimit(gl);
  let maps: TileMaps | null = null;
  let frame: { readonly view: WallView; readonly light: LightState } | null = null;

  const redraw = () => {
    if (!gpu || !maps || !frame) return;
    const [width, height] = frame.view.sizePx;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    render(gl, gpu, frame.view, frame.light);
  };
  const onLost = (event: Event) => {
    event.preventDefault();
    gpu = null;
  };
  const onRestored = () => {
    gpu = build(gl);
    limit = sizeLimit(gl);
    if (gpu && maps) upload(gl, gpu, maps);
    redraw();
  };
  const checkView = (view: WallView) => {
    if (maps && view.tilePx !== maps.size) {
      throw new RangeError(`view is for a ${view.tilePx} px tile but the maps are ${maps.size} px`);
    }
  };
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  return {
    get maxSizePx() {
      return limit;
    },
    setMaps(next) {
      if (next.rows.start !== 0 || next.rows.end !== next.size) {
        throw new RangeError(`setMaps needs a full tile, got rows ${next.rows.start}..${next.rows.end} of ${next.size}`);
      }
      maps = next;
      if (gpu) upload(gl, gpu, maps);
    },
    draw(view, light) {
      checkView(view);
      frame = { view, light };
      redraw();
    },
    capture(view, light) {
      checkView(view);
      return gpu && maps && !gl.isContextLost() ? readBack(gl, gpu, view, light) : null;
    },
    dispose() {
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      if (gpu && !gl.isContextLost()) {
        gl.deleteProgram(gpu.program);
        gl.deleteTexture(gpu.colour);
        gl.deleteTexture(gpu.relief);
      }
      gpu = null;
      maps = null;
      frame = null;
    },
  };
}

/** A far light, in degrees. Azimuth runs clockwise from the top of the tile, so 315 is the upper left. Elevation 90 is straight on. */
interface FarLight {
  readonly azimuth: number;
  readonly elevation: number;
}

/** A small lamp at a fixed spot, in tile units: x right, y down, height above the wall. */
interface LampLight {
  readonly x: number;
  readonly y: number;
  readonly height: number;
}

/**
 * `'pointer'` is a lamp that follows the pointer. `'wander'` is a lamp that roams the part of the wall on screen. It glides
 * to the pointer when the pointer moves or presses on the wall, and goes back to roaming when the pointer leaves or rests.
 * With reduced motion it does not roam and acts as a pointer lamp. A far light keeps the lit tile exactly periodic. A lamp
 * does not.
 */
export type TileLight = 'pointer' | 'wander' | FarLight | LampLight;

type SurfaceLight = Exclude<TileLight, 'wander'>;

const REFERENCE_LIGHT: FarLight = { azimuth: 315, elevation: 40 };

interface PointerLamp {
  readonly x: number;
  readonly y: number;
  readonly presence: number;
}

interface PointerTarget {
  readonly x: number;
  readonly y: number;
  readonly inside: boolean;
}

const POINTER_OFF: PointerLamp = { x: 0.5, y: 0.5, presence: 0 };

const FAR_WEIGHT_UNDER_LAMP = 0.7;
const POINTER_HEIGHT = 0.35;
const MIN_ELEVATION = 5;
const MIN_HEIGHT = 0.02;
const MAX_HEIGHT = 10;
const FOLLOW_MS = 55;
const FADE_MS = 140;
const SETTLED_TILE = 1e-4;
const SETTLED_PRESENCE = 2e-3;

function finite(...values: number[]): void {
  if (!values.every(Number.isFinite)) throw new RangeError(`light needs finite numbers, got ${values.join(', ')}`);
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, v));
}

function farVector({ azimuth, elevation }: FarLight): [number, number, number] {
  finite(azimuth, elevation);
  const az = (azimuth * Math.PI) / 180;
  const el = (clamp(elevation, MIN_ELEVATION, 90) * Math.PI) / 180;
  return [Math.sin(az) * Math.cos(el), -Math.cos(az) * Math.cos(el), Math.sin(el)];
}

const REFERENCE_FAR = farVector(REFERENCE_LIGHT);

function lampLit(x: number, y: number, height: number, presence: number): LightState {
  finite(x, y, height, presence);
  return {
    far: REFERENCE_FAR,
    farWeight: 1 + (FAR_WEIGHT_UNDER_LAMP - 1) * presence,
    lamp: [x, y, clamp(height, MIN_HEIGHT, MAX_HEIGHT)],
    lampWeight: presence,
  };
}

function lightState(light: SurfaceLight, pointer: PointerLamp): LightState {
  if (light === 'pointer') return lampLit(pointer.x, pointer.y, POINTER_HEIGHT, pointer.presence);
  if ('azimuth' in light) return { far: farVector(light), farWeight: 1, lamp: [0, 0, 1], lampWeight: 0 };
  return lampLit(light.x, light.y, light.height, 1);
}

declare const periodicBrand: unique symbol;

type PeriodicLight = LightState & { readonly lampWeight: 0; readonly [periodicBrand]: true };

function periodicLight(state: LightState): PeriodicLight {
  return {
    far: state.far,
    farWeight: state.lampWeight > 0 ? FAR_WEIGHT_UNDER_LAMP : state.farWeight,
    lamp: [0, 0, 1],
    lampWeight: 0,
  } as LightState as PeriodicLight;
}

function easePointer(from: PointerLamp, to: PointerTarget, dtMs: number, reducedMotion: boolean): PointerLamp {
  const presence = to.inside ? 1 : 0;
  if (reducedMotion) return { x: to.x, y: to.y, presence };
  const jump = from.presence === 0;
  const follow = 1 - Math.exp(-dtMs / FOLLOW_MS);
  const fade = 1 - Math.exp(-dtMs / FADE_MS);
  const next = {
    x: jump ? to.x : from.x + (to.x - from.x) * follow,
    y: jump ? to.y : from.y + (to.y - from.y) * follow,
    presence: from.presence + (presence - from.presence) * fade,
  };
  return pointerSettled(next, to) ? { x: to.x, y: to.y, presence } : next;
}

function pointerSettled(lamp: PointerLamp, to: PointerTarget): boolean {
  return (
    Math.abs(lamp.x - to.x) < SETTLED_TILE &&
    Math.abs(lamp.y - to.y) < SETTLED_TILE &&
    Math.abs(lamp.presence - (to.inside ? 1 : 0)) < SETTLED_PRESENCE
  );
}

let bakeWorkerUrl: string | undefined;
let workerFailureLogged = false;

function logWorkerFailure(): void {
  if (workerFailureLogged) return;
  workerFailureLogged = true;
  console.error('Wallpaper: a bake worker failed. Workers start from a blob: URL, so any Content-Security-Policy here must allow worker-src blob:.');
}

function spawnBakeWorker(): Worker {
  bakeWorkerUrl ??= URL.createObjectURL(new Blob([BAKE_WORKER_SOURCE], { type: 'text/javascript' }));
  try {
    const worker = new Worker(bakeWorkerUrl);
    worker.addEventListener('error', logWorkerFailure);
    return worker;
  } catch (error) {
    logWorkerFailure();
    throw error;
  }
}

interface BakeRequest {
  readonly id: number;
  readonly size: number;
  readonly rows: RowRange;
}

type BakeReply =
  | { readonly id: number; readonly colour: ArrayBuffer; readonly relief: ArrayBuffer }
  | { readonly id: number; readonly error: string };

interface TileListener {
  onMaps(maps: TileMaps, final: boolean): void;
  onFail(reason: string): void;
}

const BAND_TEXELS = 1 << 15;
const UNSHOWN_SIZES_KEPT = 2;

function previewSize(size: TilePx): TilePx | null {
  const quarter = 2 * Math.round(size / 8);
  return quarter >= MIN_TILE_PX ? tilePx(quarter) : null;
}

function planBands(size: TilePx, workers: number): RowRange[] {
  const count = Math.min(size, Math.max(2 * workers, Math.ceil((size * size) / BAND_TEXELS)));
  return Array.from({ length: count }, (_, b) => ({
    start: Math.floor((b * size) / count),
    end: Math.floor(((b + 1) * size) / count),
  }));
}

interface Stage {
  readonly size: TilePx;
  readonly final: boolean;
  missing: number;
  maps: TileMaps | null;
  colour: Uint8Array | null;
  relief: Uint8Array | null;
}

interface Entry {
  readonly size: TilePx;
  readonly stages: readonly Stage[];
  readonly listeners: Set<TileListener>;
  best: Stage | null;
  idleSince: number;
}

interface Job {
  readonly entry: Entry;
  readonly stage: Stage;
  readonly rows: RowRange;
}

const entries = new Map<TilePx, Entry>();
const queue: Job[] = [];
const running = new Map<number, Job>();
const idle: Worker[] = [];
let started = false;
let poolFailure: string | null = null;
let nextId = 1;

function workerCount(): number {
  return Math.max(1, Math.min(8, (navigator.hardwareConcurrency || 4) - 1));
}

function startPool(): void {
  if (started) return;
  started = true;
  try {
    for (let i = 0; i < workerCount(); i++) {
      const worker = spawnBakeWorker();
      worker.onmessage = (event: MessageEvent<BakeReply>) => settle(worker, event.data);
      worker.onerror = (event) => failPool(`bake worker failed: ${event.message ?? 'its script did not load'}`);
      idle.push(worker);
    }
  } catch (error) {
    failPool(`bake workers could not start: ${error}`);
  }
}

function open(size: TilePx): Entry {
  const preview = previewSize(size);
  const stage = (s: TilePx, final: boolean): Stage => ({ size: s, final, missing: 0, maps: null, colour: null, relief: null });
  const stages = preview ? [stage(preview, false), stage(size, true)] : [stage(size, true)];
  const entry: Entry = { size, stages, listeners: new Set(), best: null, idleSince: 0 };
  for (const s of stages) {
    const bands = planBands(s.size, workerCount());
    s.missing = bands.length;
    const jobs = bands.map((rows) => ({ entry, stage: s, rows }));
    const firstFull = s.final ? -1 : queue.findIndex((job) => job.stage.final);
    queue.splice(firstFull < 0 ? queue.length : firstFull, 0, ...jobs);
  }
  entries.set(size, entry);
  return entry;
}

function drop(entry: Entry): void {
  entries.delete(entry.size);
  for (let i = queue.length - 1; i >= 0; i--) if (queue[i].entry === entry) queue.splice(i, 1);
}

function fail(entry: Entry, reason: string): void {
  drop(entry);
  for (const listener of entry.listeners) listener.onFail(reason);
}

function failPool(reason: string): void {
  if (poolFailure !== null) return;
  poolFailure = reason;
  console.error(reason);
  for (const entry of [...entries.values()]) if (!entry.best?.final) fail(entry, reason);
}

function sweep(): void {
  const finished: Entry[] = [];
  for (const entry of entries.values()) {
    if (entry.listeners.size > 0) continue;
    if (entry.best?.final) finished.push(entry);
    else drop(entry);
  }
  finished.sort((a, b) => b.idleSince - a.idleSince);
  for (const entry of finished.slice(UNSHOWN_SIZES_KEPT)) drop(entry);
}

function pump(): void {
  startPool();
  while (idle.length > 0) {
    const at = queue.findIndex((job) => job.entry.listeners.size > 0);
    if (at < 0) return;
    const job = queue.splice(at, 1)[0];
    const id = nextId++;
    running.set(id, job);
    const request: BakeRequest = { id, size: job.stage.size, rows: job.rows };
    idle.pop()!.postMessage(request);
  }
}

function place({ entry, stage, rows }: Job, colour: ArrayBuffer, relief: ArrayBuffer): void {
  const bytes = stage.size * stage.size * 4;
  stage.colour ??= new Uint8Array(bytes);
  stage.relief ??= new Uint8Array(bytes);
  stage.colour.set(new Uint8Array(colour), rows.start * stage.size * 4);
  stage.relief.set(new Uint8Array(relief), rows.start * stage.size * 4);
  stage.missing -= 1;
  if (stage.missing > 0 || entry.best?.final) return;
  stage.maps = { size: stage.size, rows: { start: 0, end: stage.size }, colour: stage.colour, relief: stage.relief };
  entry.best = stage;
  for (const listener of entry.listeners) listener.onMaps(stage.maps, stage.final);
}

function settle(worker: Worker, reply: BakeReply): void {
  idle.push(worker);
  const job = running.get(reply.id);
  running.delete(reply.id);
  if (job && entries.get(job.entry.size) === job.entry) {
    if ('error' in reply) {
      console.error(`bake failed: ${reply.error}`);
      fail(job.entry, reply.error);
    } else place(job, reply.colour, reply.relief);
  }
  pump();
}

function subscribeTile(size: TilePx, listener: TileListener): () => void {
  const known = entries.get(size);
  if (!known && poolFailure !== null) {
    listener.onFail(poolFailure);
    return () => {};
  }
  const entry = known ?? open(size);
  entry.listeners.add(listener);
  if (entry.best?.maps) listener.onMaps(entry.best.maps, entry.best.final);
  pump();
  return () => {
    entry.listeners.delete(listener);
    if (entry.listeners.size > 0) return;
    entry.idleSince = performance.now();
    setTimeout(sweep, 0);
  };
}

type TilePhase = 'loading' | 'preview' | 'ready' | 'fallback' | 'failed';

interface SurfaceFrame {
  readonly maps: TileMaps;
  readonly final: boolean;
  readonly light: LightState;
}

type FramePaint = 'complete' | 'incomplete';

interface SurfaceHost {
  readonly lit: boolean;
  paint(frame: SurfaceFrame): FramePaint;
}

interface Surface {
  setSize(size: TilePx): void;
  setLight(light: SurfaceLight): void;
  point(target: PointerTarget): void;
  repaint(): void;
  dispose(): void;
}

interface PhaseTeller {
  tell(phase: TilePhase): void;
  tellWhenSteady(phase: TilePhase): void;
  stop(): void;
}

function phaseTeller(onPhase: (phase: TilePhase) => void): PhaseTeller {
  let told: TilePhase | null = null;
  let waiting: TilePhase | null = null;
  let frame = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    waiting = null;
  };
  const tell = (phase: TilePhase) => {
    stop();
    told = phase;
    onPhase(phase);
  };
  return {
    tell,
    tellWhenSteady(phase) {
      if (phase === waiting) return;
      stop();
      if (phase === told) return;
      waiting = phase;
      frame = requestAnimationFrame(() => tell(phase));
    },
    stop,
  };
}

function mountSurface(host: SurfaceHost, onPhase: (phase: TilePhase) => void): Surface {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const phases = phaseTeller(onPhase);
  let light: SurfaceLight = REFERENCE_LIGHT;
  let lamp: PointerLamp = POINTER_OFF;
  let target: PointerTarget = { x: 0.5, y: 0.5, inside: false };
  let wanted: TilePx | null = null;
  let shown: { readonly maps: TileMaps; readonly final: boolean } | null = null;
  let failed = false;
  let unsubscribe = () => {};
  let frame = 0;
  let lastTime = 0;

  const paint = () => {
    if (!shown) return;
    const final = shown.final && shown.maps.size === wanted;
    if (host.paint({ maps: shown.maps, final, light: lightState(light, lamp) }) === 'incomplete') return;
    phases.tellWhenSteady(failed ? 'failed' : !final ? 'preview' : host.lit ? 'ready' : 'fallback');
  };

  const tick = (now: number) => {
    frame = 0;
    if (light === 'pointer') {
      lamp = easePointer(lamp, target, lastTime ? Math.min(now - lastTime, 64) : 16, reducedMotion.matches);
      if (pointerSettled(lamp, target)) lastTime = 0;
      else {
        lastTime = now;
        frame = requestAnimationFrame(tick);
      }
    }
    paint();
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  return {
    setSize(size) {
      if (size === wanted) return;
      wanted = size;
      failed = false;
      phases.tell(shown ? 'preview' : 'loading');
      unsubscribe();
      unsubscribe = subscribeTile(size, {
        onMaps(maps, final) {
          if (!final && shown?.final) return;
          shown = { maps, final };
          schedule();
        },
        onFail() {
          failed = true;
          phases.tell('failed');
        },
      });
    },
    setLight(next) {
      lightState(next, lamp);
      light = next;
      if (next !== 'pointer') lamp = POINTER_OFF;
      schedule();
    },
    point(next) {
      target = next;
      if (light === 'pointer') schedule();
    },
    repaint: schedule,
    dispose() {
      cancelAnimationFrame(frame);
      phases.stop();
      unsubscribe();
    },
  };
}

interface PointerTracker {
  remap(): void;
  stop(): void;
}

function trackPointer(
  element: HTMLElement,
  locate: (clientX: number, clientY: number) => { readonly x: number; readonly y: number },
  surface: Pick<Surface, 'point'>,
): PointerTracker {
  let client: { readonly x: number; readonly y: number } | null = null;
  let target: PointerTarget = { x: 0.5, y: 0.5, inside: false };
  const aim = () => {
    if (!client) return;
    target = { ...locate(client.x, client.y), inside: true };
    surface.point(target);
  };
  const onMove = (event: PointerEvent) => {
    client = { x: event.clientX, y: event.clientY };
    aim();
  };
  const onLeave = () => {
    client = null;
    target = { ...target, inside: false };
    surface.point(target);
  };
  const listeners = [
    ['pointermove', onMove],
    ['pointerdown', onMove],
    ['pointerleave', onLeave],
    ['pointercancel', onLeave],
  ] as const;
  for (const [type, listener] of listeners) element.addEventListener(type, listener, { passive: true });
  return {
    remap: aim,
    stop() {
      for (const [type, listener] of listeners) element.removeEventListener(type, listener);
    },
  };
}

function watchPixelRatio(onChange: () => void): () => void {
  let query: MediaQueryList;
  const changed = () => {
    watch();
    onChange();
  };
  const watch = () => {
    query = matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    query.addEventListener('change', changed, { once: true });
  };
  watch();
  return () => query.removeEventListener('change', changed);
}

const pixelRatio = () => window.devicePixelRatio || 1;
const serverPixelRatio = () => 1;

function useDevicePixelRatio(): number {
  return useSyncExternalStore(watchPixelRatio, pixelRatio, serverPixelRatio);
}

const PERIOD = { across: 2, down: 1, drop: 0.5 } as const;

const MARGIN_CSS = 160;

/** iOS Safari blanks a canvas over about 16.7 M px without an error. */
const MAX_BAND_AREA = 16_000_000;

/** Chrome stores lengths in 1/64 CSS px. */
const LAYOUT_UNITS_PER_CSS_PX = 64;
const MAX_STEP = 256;
const RATIO_TOLERANCE = 1e-6;
const SCALE_TOLERANCE = 1e-4;

const FLOAT32_SIGNIFICAND_BITS = 24;
const EXACT_PIXEL_CENTRES_PX = 2 ** (FLOAT32_SIGNIFICAND_BITS - 1);
const ANCHOR_SPAN_PX = EXACT_PIXEL_CENTRES_PX / 2;

declare const deviceStepBrand: unique symbol;
declare const repeatPxBrand: unique symbol;
declare const phaseBrand: unique symbol;
declare const bandBrand: unique symbol;

type DeviceStep = number & { readonly [deviceStepBrand]: true };

type RepeatPx = TilePx & { readonly [repeatPxBrand]: true };

type PeriodPhase = readonly [number, number] & { readonly [phaseBrand]: true };

export interface WallOffset {
  readonly x: number;
  readonly y: number;
}

interface CssSize {
  readonly width: number;
  readonly height: number;
}

interface CssRect extends CssSize {
  readonly left: number;
  readonly top: number;
}

interface DeviceRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

type Band = DeviceRect & { readonly [bandBrand]: true };

interface BandDraw {
  readonly view: WallView;
  readonly light: LightState;
}

interface StaticPlacement {
  readonly repeat: RepeatPx;
  readonly size: readonly [number, number];
  readonly position: readonly [number, number];
}

function deviceStep(dpr: number): DeviceStep {
  let best = 1;
  let bestError = Infinity;
  for (let k = 1; k <= MAX_STEP; k++) {
    const units = (k * LAYOUT_UNITS_PER_CSS_PX) / dpr;
    const error = Math.abs(units - Math.round(units)) / units;
    if (error < RATIO_TOLERANCE) return k as DeviceStep;
    if (error < bestError) {
      best = k;
      bestError = error;
    }
  }
  return best as DeviceStep;
}

function repeatPxFor(cssPx: number, dpr: number): RepeatPx {
  if (!(Number.isFinite(cssPx) && cssPx > 0)) throw new RangeError(`tileSize must be a positive number of CSS pixels, got ${cssPx}`);
  const step = deviceStep(dpr);
  const unit = step % 2 === 0 ? step : 2 * step;
  const lo = Math.ceil(MIN_TILE_PX / unit) * unit;
  const hi = Math.floor(MAX_TILE_PX / unit) * unit;
  return tilePx(Math.min(hi, Math.max(lo, unit * Math.round((cssPx * dpr) / unit)))) as RepeatPx;
}

const VELTKAMP_SPLITTER = 2 ** 27 + 1;

function split(a: number): readonly [high: number, low: number] {
  const c = VELTKAMP_SPLITTER * a;
  const high = c - (c - a);
  return [high, a - high];
}

function twoProduct(a: number, b: number): readonly [rounded: number, error: number] {
  const rounded = a * b;
  const [ah, al] = split(a);
  const [bh, bl] = split(b);
  return [rounded, al * bl - (rounded - ah * bh - al * bh - ah * bl)];
}

function roundProductHalfUp(a: number, b: number): number {
  const [rounded, error] = twoProduct(a, b);
  const nearest = Math.round(rounded);
  const underTheHalf = rounded - (nearest - 0.5) + error < 0;
  return underTheHalf ? nearest - 1 : nearest;
}

function fold(offset: number, period: number, n: RepeatPx): number {
  const span = period * n;
  return ((roundProductHalfUp(n, -offset % period) % span) + span) % span;
}

function periodPhase(offset: WallOffset, n: RepeatPx): PeriodPhase {
  if (!Number.isFinite(offset.x) || !Number.isFinite(offset.y)) {
    throw new RangeError(`offset must be finite, got ${offset.x}, ${offset.y}`);
  }
  return [fold(offset.x, PERIOD.across, n), fold(offset.y, PERIOD.down, n)] as const as PeriodPhase;
}

function staticPlacement(n: RepeatPx, dpr: number, phase: PeriodPhase): StaticPlacement {
  return {
    repeat: n,
    size: [(PERIOD.across * n) / dpr, (PERIOD.down * n) / dpr],
    position: [-phase[0] / dpr, -phase[1] / dpr],
  };
}

interface Edges {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}

function shownEdges(box: CssRect, viewport: CssSize): Edges | null {
  const left = Math.max(0, -box.left);
  const top = Math.max(0, -box.top);
  const right = Math.min(box.width, viewport.width - box.left);
  const bottom = Math.min(box.height, viewport.height - box.top);
  return right > left && bottom > top ? { left, top, right, bottom } : null;
}

function visibleIn(box: CssRect, viewport: CssSize, dpr: number): DeviceRect | null {
  const shown = shownEdges(box, viewport);
  if (!shown) return null;
  const x = Math.floor(shown.left * dpr);
  const y = Math.floor(shown.top * dpr);
  return { x, y, width: Math.ceil(shown.right * dpr) - x, height: Math.ceil(shown.bottom * dpr) - y };
}

interface TilePoint {
  readonly x: number;
  readonly y: number;
}

interface TileRect extends TilePoint {
  readonly width: number;
  readonly height: number;
}

function visibleTiles(box: CssRect, viewport: CssSize, n: RepeatPx, dpr: number): TileRect | null {
  const shown = shownEdges(box, viewport);
  if (!shown) return null;
  const repeatCss = n / dpr;
  return {
    x: shown.left / repeatCss,
    y: shown.top / repeatCss,
    width: (shown.right - shown.left) / repeatCss,
    height: (shown.bottom - shown.top) / repeatCss,
  };
}

interface Axis {
  readonly box: number;
  readonly viewport: number;
}

function axisOf(box: number, viewport: number, dpr: number, step: number): Axis {
  return { box: Math.ceil((box * dpr) / step) * step, viewport: Math.ceil(viewport * dpr) };
}

function lengthOf(axis: Axis, margin: number, step: number, edge: number): number {
  return Math.min(axis.box, Math.ceil((axis.viewport + 3 * margin) / step) * step, Math.max(step, Math.floor(edge / step) * step));
}

function startOf(start: number, length: number, axis: Axis, margin: number, step: number): number {
  const quantum = Math.min(margin, Math.floor((length - axis.viewport) / (2 * step)) * step);
  const from = quantum >= step ? Math.floor(start / quantum) * quantum - quantum : Math.floor(start / step) * step;
  return Math.min(Math.max(from, 0), axis.box - length);
}

function bandFor(visible: DeviceRect, box: CssSize, viewport: CssSize, dpr: number, limitPx: number): Band {
  const step = deviceStep(dpr);
  const x = axisOf(box.width, viewport.width, dpr, step);
  const y = axisOf(box.height, viewport.height, dpr, step);
  let margin = Math.ceil((MARGIN_CSS * dpr) / step) * step;
  while (margin > 0 && lengthOf(x, margin, step, limitPx) * lengthOf(y, margin, step, limitPx) > MAX_BAND_AREA) margin -= step;
  const width = lengthOf(x, margin, step, limitPx);
  const height = lengthOf(y, margin, step, Math.min(limitPx, MAX_BAND_AREA / width));
  return {
    x: startOf(visible.x, width, x, margin, step),
    y: startOf(visible.y, height, y, margin, step),
    width,
    height,
  } as Band;
}

function placeBand(band: Band, phase: PeriodPhase, n: RepeatPx, light: LightState): BandDraw {
  const spanX = Math.floor(ANCHOR_SPAN_PX / (PERIOD.across * n)) * PERIOD.across * n;
  const spanY = Math.floor(ANCHOR_SPAN_PX / (PERIOD.down * n)) * PERIOD.down * n;
  const x = band.x + phase[0];
  const y = band.y + phase[1];
  const anchorX = Math.floor(x / spanX) * spanX;
  const anchorY = Math.floor(y / spanY) * spanY;
  return {
    view: { tilePx: n, originPx: [x - anchorX, y - anchorY], sizePx: [band.width, band.height] },
    light: shiftLamp(light, [(phase[0] - anchorX) / n, (phase[1] - anchorY) / n]),
  };
}

function shiftLamp(light: LightState, [dx, dy]: readonly [number, number]): LightState {
  if (light.lampWeight === 0 || (dx === 0 && dy === 0)) return light;
  return { ...light, lamp: [light.lamp[0] + dx, light.lamp[1] + dy, light.lamp[2]] };
}

function pointerTarget(clientX: number, clientY: number, box: CssRect, n: RepeatPx, dpr: number): TilePoint {
  const repeatCss = n / dpr;
  return { x: (clientX - box.left) / repeatCss, y: (clientY - box.top) / repeatCss };
}

function largeViewport(previous: CssSize | null, inner: CssSize): CssSize {
  return previous && previous.width === inner.width && previous.height >= inner.height ? previous : inner;
}

interface OwnFrame {
  readonly box: CssRect;
  readonly viewport: CssSize;
  readonly scale: readonly [number, number];
}

function axisScale(shown: number, own: number): number {
  const r = shown / own;
  return r > 0 && Number.isFinite(r) && Math.abs(r - 1) > SCALE_TOLERANCE ? r : 1;
}

/** `own` is the computed size, which offsetWidth would round and a resize observer would report a frame late. */
function ownFrame(rect: CssRect, own: CssSize, inner: CssSize): OwnFrame {
  const sx = axisScale(rect.width, own.width);
  const sy = axisScale(rect.height, own.height);
  if (sx === 1 && sy === 1) return { box: rect, viewport: inner, scale: [1, 1] };
  return {
    box: { left: rect.left / sx, top: rect.top / sy, width: own.width, height: own.height },
    viewport: { width: inner.width / sx, height: inner.height / sy },
    scale: [sx, sy],
  };
}

const FLAT_GOLD_LINEAR = [0.62, 0.43, 0.13];
const DECODE = Array.from({ length: 256 }, (_, i) => {
  const c = i / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
});

function encode(linear: number): number {
  const c = linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055;
  return Math.round(255 * c);
}

function flatTile(maps: TileMaps, room: number): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(maps.size * maps.size * 4);
  for (let i = 0; i < out.length; i += 4) {
    const cover = maps.relief[i + RELIEF.cover] / 255;
    for (let c = 0; c < 3; c++) {
      const paper = maps.colour[i + c];
      out[i + c] =
        cover === 0 && room === 1 ? paper : encode(room * (DECODE[paper] + (FLAT_GOLD_LINEAR[c] - DECODE[paper]) * cover));
    }
    out[i + 3] = 255;
  }
  return out;
}

const FILE_HEADER = 14;
const INFO_HEADER = 40;
const BYTES_PER_PIXEL = 3;

function periodFromTile(tile: Uint8Array | Uint8ClampedArray, n: number): Uint8Array<ArrayBuffer> {
  if (tile.length !== n * n * 4) throw new RangeError(`a ${n} px tile has ${n * n * 4} bytes, got ${tile.length}`);
  const row = n * 4;
  const period = new Uint8Array(2 * n * n * 4);
  for (let y = 0; y < n; y++) {
    const dropped = (y + n / 2) % n;
    period.set(tile.subarray(y * row, (y + 1) * row), y * 2 * row);
    period.set(tile.subarray(dropped * row, (dropped + 1) * row), y * 2 * row + row);
  }
  return period;
}

function bmpFile(pixels: Uint8Array, width: number, height: number): Uint8Array<ArrayBuffer> {
  if (pixels.length !== width * height * 4) throw new RangeError(`a ${width} by ${height} image has ${width * height * 4} bytes, got ${pixels.length}`);
  const stride = Math.ceil((width * BYTES_PER_PIXEL) / 4) * 4;
  const offset = FILE_HEADER + INFO_HEADER;
  const file = new Uint8Array(offset + stride * height);
  const header = new DataView(file.buffer);
  header.setUint8(0, 0x42);
  header.setUint8(1, 0x4d);
  header.setUint32(2, file.length, true);
  header.setUint32(10, offset, true);
  header.setUint32(14, INFO_HEADER, true);
  header.setInt32(18, width, true);
  header.setInt32(22, height, true);
  header.setUint16(26, 1, true);
  header.setUint16(28, 8 * BYTES_PER_PIXEL, true);
  header.setUint32(34, stride * height, true);
  for (let y = 0; y < height; y++) {
    let to = offset + (height - 1 - y) * stride;
    for (let from = y * width * 4, end = from + width * 4; from < end; from += 4) {
      file[to++] = pixels[from + 2];
      file[to++] = pixels[from + 1];
      file[to++] = pixels[from];
    }
  }
  return file;
}

type Backing = PeriodicLight | { readonly room: number };

function periodicKey(size: number, backing: Backing): string {
  return 'room' in backing ? `${size} flat ${backing.room}` : `${size} ${backing.far.join(' ')} ${backing.farWeight}`;
}

const POINTER_WALL_PERIODS = 2;

interface Period {
  readonly key: string;
  readonly url: string;
  readonly size: number;
}

interface Backdrop {
  show(maps: TileMaps, backing: Backing, placement: StaticPlacement): 'shown' | 'pending';
  has(maps: TileMaps, backing: Backing): boolean;
  dispose(): void;
}

function createBackdrop(element: HTMLElement, renderer: TileRenderer | null, repaint: () => void): Backdrop {
  const kept = new Map<string, Period>();
  let shown: Period | null = null;
  let pending = false;
  let disposed = false;
  let applied = { image: '', size: '', position: '', rendering: '' };

  const apply = (period: Period, placement: StaticPlacement) => {
    const next = {
      image: `url("${period.url}")`,
      size: `${placement.size[0]}px ${placement.size[1]}px`,
      position: `${placement.position[0]}px ${placement.position[1]}px`,
      rendering: period.size === placement.repeat ? 'pixelated' : 'auto',
    };
    const style = element.style;
    if (next.image !== applied.image) {
      style.backgroundImage = next.image;
      style.backgroundRepeat = 'repeat';
    }
    if (next.size !== applied.size) style.backgroundSize = next.size;
    if (next.position !== applied.position) style.backgroundPosition = next.position;
    if (next.rendering !== applied.rendering) style.imageRendering = next.rendering;
    applied = next;
    shown = period;
  };

  const keep = (period: Period) => {
    kept.set(period.key, period);
    for (const [key, old] of kept) {
      if (kept.size <= POINTER_WALL_PERIODS) break;
      if (old === shown) continue;
      kept.delete(key);
      URL.revokeObjectURL(old.url);
    }
  };

  const request = (maps: TileMaps, backing: Backing, key: string) => {
    const n = maps.size;
    const tile =
      'room' in backing ? flatTile(maps, backing.room) : renderer?.capture({ tilePx: n, originPx: [0, 0], sizePx: [n, n] }, backing)?.data;
    if (!tile) return;
    const url = URL.createObjectURL(new Blob([bmpFile(periodFromTile(tile, n), 2 * n, n)], { type: 'image/bmp' }));
    const period: Period = { key, url, size: n };
    const image = new Image();
    image.src = url;
    pending = true;
    image.decode().then(
      () => {
        pending = false;
        if (disposed) return URL.revokeObjectURL(url);
        keep(period);
        repaint();
      },
      () => {
        pending = false;
        URL.revokeObjectURL(url);
      },
    );
  };

  return {
    show(maps, backing, placement) {
      const key = periodicKey(maps.size, backing);
      const period = kept.get(key);
      if (period) {
        kept.delete(key);
        kept.set(key, period);
        apply(period, placement);
        return 'shown';
      }
      if (!pending) request(maps, backing, key);
      if (shown) apply(shown, placement);
      return 'pending';
    },
    has(maps, backing) {
      return kept.has(periodicKey(maps.size, backing));
    },
    dispose() {
      disposed = true;
      for (const period of kept.values()) URL.revokeObjectURL(period.url);
      kept.clear();
    },
  };
}

type Scheme = 'auto' | 'light' | 'dark';

const ROOM = { light: 1, dark: 0.32 } as const;

function inRoom<T extends LightState>(state: T, room: number): T {
  return room === 1 ? state : { ...state, farWeight: state.farWeight * room };
}

function watchDark(element: HTMLElement, onChange: (dark: boolean) => void): () => void {
  let dark = element.closest('.dark') !== null;
  onChange(dark);
  const observer = new MutationObserver(() => {
    const next = element.closest('.dark') !== null;
    if (next === dark) return;
    dark = next;
    onChange(dark);
  });
  for (let e: HTMLElement | null = element; e; e = e.parentElement) observer.observe(e, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
}

const WANDER_HEIGHT = 0.7;

type Wave = readonly [amplitudeInViews: number, periodS: number, phase: number];

const WANDER_PATH: { readonly x: readonly Wave[]; readonly y: readonly Wave[] } = {
  x: [
    [0.3, 27, -0.98],
    [0.07, 11, 0],
  ],
  y: [
    [0.22, 19, -1.14],
    [0.06, 7.7, 0],
  ],
};

const ENTER_MS = 400;
const LEAVE_MS = 1500;
const MAX_STEP_MS = 250;
const IDLE_MS = 3000;
const SLOW_STEP_MS = 50;
const SLOW_STEPS = 6;
const SLOW_REST_MS = 10_000;
const MAX_REST_MS = 320_000;
const HEALTHY_STEPS = 120;

type Hand =
  | { readonly kind: 'path' }
  | { readonly kind: 'enter'; readonly from: TilePoint; readonly ms: number }
  | { readonly kind: 'held' }
  | { readonly kind: 'leave'; readonly from: TilePoint; readonly ms: number };

interface Steer {
  readonly target: TilePoint;
  readonly hand: Hand;
}

function drift(waves: readonly Wave[], seconds: number): number {
  return waves.reduce((sum, [amplitude, periodS, phase]) => sum + amplitude * Math.sin((2 * Math.PI * seconds) / periodS + phase), 0.5);
}

function wanderPath(seconds: number, view: TileRect): TilePoint {
  return { x: view.x + view.width * drift(WANDER_PATH.x, seconds), y: view.y + view.height * drift(WANDER_PATH.y, seconds) };
}

function asWanderLamp(state: LightState): LightState {
  return { ...state, lamp: [state.lamp[0], state.lamp[1], WANDER_HEIGHT] };
}

function smooth(x: number): number {
  const c = Math.min(1, Math.max(0, x));
  return c * c * (3 - 2 * c);
}

function mix(a: TilePoint, b: TilePoint, k: number): TilePoint {
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
}

function onPointer(hand: Hand, inside: boolean, aim: TilePoint | null): Hand {
  if (inside && (hand.kind === 'path' || hand.kind === 'leave')) return aim ? { kind: 'enter', from: aim, ms: 0 } : { kind: 'held' };
  if (!inside && (hand.kind === 'enter' || hand.kind === 'held')) return aim ? { kind: 'leave', from: aim, ms: 0 } : { kind: 'path' };
  return hand;
}

function steer(hand: Hand, pointer: TilePoint, onPath: TilePoint, dtMs: number): Steer {
  switch (hand.kind) {
    case 'path':
      return { target: onPath, hand };
    case 'held':
      return { target: pointer, hand };
    case 'enter': {
      const ms = hand.ms + dtMs;
      if (ms >= ENTER_MS) return { target: pointer, hand: { kind: 'held' } };
      return { target: mix(hand.from, pointer, smooth(ms / ENTER_MS)), hand: { ...hand, ms } };
    }
    case 'leave': {
      const ms = hand.ms + dtMs;
      if (ms >= LEAVE_MS) return { target: onPath, hand: { kind: 'path' } };
      return { target: mix(hand.from, onPath, smooth(ms / LEAVE_MS)), hand: { ...hand, ms } };
    }
  }
}

interface Pace {
  readonly late: number;
  readonly good: number;
  readonly rest: number;
}

const FRESH_PACE: Pace = { late: 0, good: 0, rest: SLOW_REST_MS };

function paced(pace: Pace, dtMs: number): { readonly pace: Pace; readonly restMs: number } {
  if (dtMs <= SLOW_STEP_MS) {
    const good = pace.good + 1;
    return { pace: { late: 0, good, rest: good >= HEALTHY_STEPS ? SLOW_REST_MS : pace.rest }, restMs: 0 };
  }
  if (pace.late + 1 < SLOW_STEPS) return { pace: { late: pace.late + 1, good: 0, rest: pace.rest }, restMs: 0 };
  return { pace: { late: 0, good: 0, rest: Math.min(pace.rest * 2, MAX_REST_MS) }, restMs: pace.rest };
}

function runs(s: {
  readonly free: boolean;
  readonly onScreen: boolean;
  readonly hidden: boolean;
  readonly resting: boolean;
  readonly hand: Hand['kind'];
}): boolean {
  return s.free && s.onScreen && !s.hidden && s.hand !== 'held' && !(s.resting && s.hand === 'path');
}

interface Wander {
  point(target: PointerTarget, moved: boolean): void;
  roam(on: boolean): void;
  sync(): void;
  dispose(): void;
}

function createWander(box: HTMLElement, surface: Pick<Surface, 'point'>, view: () => TileRect | null): Wander {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let roaming = false;
  let free = false;
  let onScreen = false;
  let hand: Hand = { kind: 'path' };
  let aim: TilePoint | null = null;
  let pointer: PointerTarget = { x: 0.5, y: 0.5, inside: false };
  let clock = 0;
  let last = -1;
  let frame = 0;
  let pace = FRESH_PACE;
  let restTimer = 0;
  let idleTimer = 0;

  const running = () => runs({ free, onScreen, hidden: document.hidden, resting: restTimer !== 0, hand: hand.kind });

  const stopResting = () => {
    clearTimeout(restTimer);
    restTimer = 0;
  };

  const restFor = (ms: number) => {
    stopResting();
    restTimer = window.setTimeout(() => {
      restTimer = 0;
      sync();
    }, ms);
  };

  const step = (now: number) => {
    frame = 0;
    const shown = running() ? view() : null;
    if (!shown) {
      last = -1;
      return;
    }
    const dt = last < 0 ? 0 : now - last;
    const next = paced(pace, dt);
    pace = next.pace;
    if (next.restMs > 0) restFor(next.restMs);
    const ms = Math.min(dt, MAX_STEP_MS);
    if (hand.kind === 'path' || hand.kind === 'leave') clock += ms / 1000;
    const steered = steer(hand, pointer, wanderPath(clock, shown), ms);
    hand = steered.hand;
    aim = steered.target;
    surface.point({ ...aim, inside: true });
    if (running()) {
      last = now;
      frame = requestAnimationFrame(step);
    } else last = -1;
  };

  const sync = () => {
    const steering = roaming && !reduce.matches;
    if (steering !== free) {
      free = steering;
      const held = free && pointer.inside;
      hand = held ? { kind: 'held' } : { kind: 'path' };
      aim = held ? pointer : null;
      clearTimeout(idleTimer);
      idleTimer = held ? window.setTimeout(letGo, IDLE_MS) : 0;
      if (!free) surface.point(pointer);
    }
    if (running()) {
      if (!frame) frame = requestAnimationFrame(step);
    } else {
      cancelAnimationFrame(frame);
      frame = 0;
      last = -1;
    }
  };

  const letGo = () => {
    idleTimer = 0;
    hand = onPointer(hand, false, aim);
    sync();
  };

  const sight = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    sync();
  });

  const stopWatching = () => {
    reduce.removeEventListener('change', sync);
    document.removeEventListener('visibilitychange', sync);
    sight.disconnect();
  };

  return {
    point(target, moved) {
      pointer = target;
      if (!free) return surface.point(target);
      if (moved) {
        hand = onPointer(hand, target.inside, aim);
        clearTimeout(idleTimer);
        idleTimer = target.inside ? window.setTimeout(letGo, IDLE_MS) : 0;
      }
      if (hand.kind === 'held') {
        aim = target;
        surface.point(target);
      }
      sync();
    },
    roam(on) {
      if (on === roaming) return;
      roaming = on;
      if (on) {
        reduce.addEventListener('change', sync);
        document.addEventListener('visibilitychange', sync);
        sight.observe(box);
      } else {
        stopWatching();
        onScreen = false;
        stopResting();
        pace = FRESH_PACE;
      }
      sync();
    },
    sync,
    dispose() {
      cancelAnimationFrame(frame);
      stopResting();
      clearTimeout(idleTimer);
      stopWatching();
    },
  };
}

const REST_MS = 150;

interface MountedWall {
  place(n: RepeatPx, dpr: number, phase: PeriodPhase): void;
  setLight(light: TileLight): void;
  setScheme(scheme: Scheme): void;
  dispose(): void;
}

function sameLight(a: LightState, b: LightState): boolean {
  return (
    a.farWeight === b.farWeight &&
    a.lampWeight === b.lampWeight &&
    a.far.every((v, i) => v === b.far[i]) &&
    a.lamp.every((v, i) => v === b.lamp[i])
  );
}

function sameBand(a: Band, b: Band): boolean {
  return a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;
}

function mountWall(root: HTMLElement, element: HTMLElement, canvas: HTMLCanvasElement, onPhase: (phase: TilePhase) => void): MountedWall {
  const renderer = createTileRenderer(canvas);
  const backdrop = createBackdrop(element, renderer, () => surface.repaint());
  let placed: { readonly n: RepeatPx; readonly dpr: number; readonly phase: PeriodPhase } | null = null;
  let uploaded: TileMaps | null = null;
  let asked: Backing | null = null;
  let seen: Backing | null = null;
  let changedAt = 0;
  let restTimer = 0;
  let paints = 0;
  let showingSince = -1;
  let drawn: { readonly band: Band; readonly light: LightState } | null = null;
  let canvasOn = false;
  let live = false;
  let viewport: CssSize | null = null;
  let room: number = ROOM.light;
  let unwatch = () => {};
  let wandering = false;
  let everReady = false;
  let failed = false;

  const restAfter = (ms: number) => {
    clearTimeout(restTimer);
    restTimer = window.setTimeout(() => surface.repaint(), ms);
  };
  const computed = getComputedStyle(element);
  const frameNow = () => {
    const own = { width: parseFloat(computed.width), height: parseFloat(computed.height) };
    return ownFrame(element.getBoundingClientRect(), own, { width: innerWidth, height: innerHeight });
  };

  const host: SurfaceHost = {
    lit: renderer !== null,
    paint({ maps, final, light: raw }) {
      if (!placed) return 'incomplete';
      const { n, dpr, phase } = placed;
      paints++;
      if (renderer && uploaded !== maps) {
        renderer.setMaps(maps);
        uploaded = maps;
        drawn = null;
      }

      const light = inRoom(wandering ? asWanderLamp(raw) : raw, room);
      const backing: Backing = renderer ? inRoom(periodicLight(raw), room) : { room };
      const key = periodicKey(maps.size, backing);
      const now = performance.now();
      if (!seen || periodicKey(maps.size, seen) !== key) changedAt = now;
      seen = backing;
      if (!asked || periodicKey(maps.size, asked) !== key) {
        const rested = now - changedAt >= REST_MS;
        if (!asked || rested || backdrop.has(maps, backing)) asked = backing;
        else restAfter(changedAt + REST_MS - now);
      }
      const showing = backdrop.show(maps, asked, staticPlacement(n, dpr, phase)) === 'shown' && periodicKey(maps.size, asked) === key;
      if (!showing) showingSince = -1;
      else if (showingSince < 0) showingSince = paints;
      const settled = showing && showingSince < paints;
      const painted = showing ? 'complete' : 'incomplete';

      live = renderer !== null && final && (light.lampWeight > 0 || !settled);
      const frame = live ? frameNow() : null;
      const visible = frame && visibleIn(frame.box, frame.viewport, dpr);
      if (!renderer || !frame || !visible) {
        if (canvasOn) canvas.style.display = 'none';
        canvasOn = false;
        drawn = null;
        return painted;
      }

      viewport = largeViewport(viewport, frame.viewport);
      const band = bandFor(visible, frame.box, viewport, dpr, renderer.maxSizePx);
      if (!drawn || !sameBand(drawn.band, band) || !sameLight(drawn.light, light)) {
        const draw = placeBand(band, phase, n, light);
        const style = canvas.style;
        style.left = `${band.x / dpr}px`;
        style.top = `${band.y / dpr}px`;
        style.width = `${band.width / dpr}px`;
        style.height = `${band.height / dpr}px`;
        renderer.draw(draw.view, draw.light);
        drawn = { band, light };
      }
      if (!canvasOn) canvas.style.display = 'block';
      canvasOn = true;
      if (showing && !settled && light.lampWeight === 0) surface.repaint();
      return painted;
    },
  };

  const surface: Surface = mountSurface(host, (phase) => {
    everReady ||= phase === 'ready';
    failed = phase === 'failed';
    roam();
    onPhase(phase);
  });
  const wander = createWander(element, surface, () => {
    if (!placed) return null;
    const { box, viewport } = frameNow();
    return visibleTiles(box, viewport, placed.n, placed.dpr);
  });
  const roam = () => wander.roam(wandering && everReady && !failed);
  let remapping = false;
  const pointer = trackPointer(
    root,
    (clientX, clientY) => {
      if (!placed) return { x: 0, y: 0 };
      const { box, scale } = frameNow();
      return pointerTarget(clientX / scale[0], clientY / scale[1], box, placed.n, placed.dpr);
    },
    { point: (target) => wander.point(target, !remapping) },
  );
  const onMove = () => {
    remapping = true;
    pointer.remap();
    remapping = false;
    wander.sync();
    if (live) surface.repaint();
  };
  const resized = new ResizeObserver(onMove);
  resized.observe(element);
  addEventListener('scroll', onMove, { capture: true, passive: true });
  addEventListener('resize', onMove, { passive: true });
  const setDark = (dark: boolean) => {
    const next = dark ? ROOM.dark : ROOM.light;
    if (next === room) return;
    room = next;
    surface.repaint();
  };

  return {
    place(n, dpr, phase) {
      if (placed && placed.n === n && placed.dpr === dpr && placed.phase[0] === phase[0] && placed.phase[1] === phase[1]) return;
      placed = { n, dpr, phase };
      drawn = null;
      surface.setSize(n);
      surface.repaint();
    },
    setLight(light) {
      wandering = light === 'wander';
      roam();
      surface.setLight(light === 'wander' ? 'pointer' : light);
    },
    setScheme(scheme) {
      unwatch();
      unwatch = () => {};
      if (scheme === 'auto') unwatch = watchDark(root, setDark);
      else setDark(scheme === 'dark');
    },
    dispose() {
      unwatch();
      clearTimeout(restTimer);
      removeEventListener('scroll', onMove, { capture: true });
      removeEventListener('resize', onMove);
      resized.disconnect();
      pointer.stop();
      wander.dispose();
      surface.dispose();
      backdrop.dispose();
      renderer?.dispose();
    },
  };
}

export interface WallpaperProps {
  /** Edge of one repeat in CSS pixels, snapped to the nearest size the browser repeats exactly at this pixel ratio. Default 320. */
  readonly tileSize?: number;
  /** A lamp's x and y count tiles from the box's top-left corner, and the lamp stays there when the pattern moves. */
  readonly light?: TileLight;
  /** Like CSS background-position, in tile units: the pattern's origin sits this far right of and below the box's corner. */
  readonly offset?: WallOffset;
  /** 'dark' lowers the room light, so a lamp carries the gold. 'auto', the default, follows a `dark` class on the box or any ancestor. */
  readonly scheme?: 'auto' | 'light' | 'dark';
  /** Text alternative. Omitted, the wallpaper is decoration and hidden from assistive technology. */
  readonly label?: string;
  /** Classes for the box the wall fills. */
  readonly className?: string;
  /** Styles for the box the wall fills. The box is as tall as its children, so give it a height when it has none. */
  readonly style?: CSSProperties;
  /** Shown in front of the wall. */
  readonly children?: ReactNode;
}

const DEFAULT_TILE_CSS = 320;
const NO_OFFSET: WallOffset = { x: 0, y: 0 };

/** The endless wall behind `children`. `data-state` on the box turns ready once the full-resolution lit wall is on screen. */
export function Wallpaper({
  tileSize = DEFAULT_TILE_CSS,
  light = REFERENCE_LIGHT,
  offset = NO_OFFSET,
  scheme = 'auto',
  label,
  className,
  style,
  children,
}: WallpaperProps) {
  const root = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const wall = useRef<MountedWall | null>(null);
  const [state, setState] = useState<TilePhase>('loading');
  const dpr = useDevicePixelRatio();
  const n = repeatPxFor(tileSize, dpr);
  const phase = periodPhase(offset, n);
  const lightKey = typeof light === 'string' ? light : JSON.stringify(light);

  useEffect(() => {
    const mounted = mountWall(root.current!, backdrop.current!, canvas.current!, setState);
    wall.current = mounted;
    return () => {
      wall.current = null;
      mounted.dispose();
    };
  }, []);

  useEffect(() => {
    wall.current?.place(n, dpr, phase);
  }, [n, dpr, phase[0], phase[1]]);

  useEffect(() => {
    wall.current?.setLight(light);
  }, [lightKey]);

  useEffect(() => {
    wall.current?.setScheme(scheme);
  }, [scheme]);

  return (
    <div ref={root} data-state={state} className={className} style={{ position: 'relative', isolation: 'isolate', ...style }}>
      <div
        ref={backdrop}
        role={label === undefined ? undefined : 'img'}
        aria-label={label}
        aria-hidden={label === undefined ? true : undefined}
        style={{ position: 'absolute', inset: 0, overflow: 'clip', zIndex: -1, pointerEvents: 'none' }}
      >
        <canvas ref={canvas} style={{ position: 'absolute', display: 'none' }} />
      </div>
      {children}
    </div>
  );
}

const BAKE_WORKER_SOURCE = `\
(function(){function e(e){if(!Number.isInteger(e)||e%2!=0||e<128||e>2048)throw RangeError(\`tile size must be an even integer from 128 to 2048, got \${e}\`);re\
turn e}var t={r:0,g:1,b:2,finish:3},n={normalX:0,normalY:1,height:2,cover:3};function r(e){return 128+e*127}var i=95500;function a(e){return 64+e*i}var o=85,s=\
7225*o*o,c=s*o,l=65536,u=8,d=32,f=393;function p(){let e=\`\`;for(let t=33;e.length<o;t++){let n=String.fromCharCode(t);\`"$&'<>\\\\\\\`\`.includes(n)||(e+=n)}\
return e}function m(e,t,n,r){let i=t[n],a=e[n]+(((r?l:0)-e[n])*2/(i<126?2*i+3:256)|0);e[n]=a<32?32:a>65504?65504:a,i<126&&(t[n]=i+1)}function h(e,t,n,r){if(!e(\
t,+!!r))return 0;let i=e(n,+(r<0)),a=r<0?-r:r,o=1;for(;o<255&&e(t+(o<31?o:31),+(o<a));)o++;return i?-o:o}function g(e){if(e<2)return e;let t=31-Math.clz32(e);r\
eturn Math.min(11,2*t+(e>>t-1&1))}function _(e,t,n,r){let{cols:i,rows:a}=e,o=(t&-2)+1,s=(t&1)<<7,c=i+3,l=new Int16Array(c*(a+2)).fill(s),f=c*u,p=new Uint16Arra\
y(2*f),m=new Int32Array(u),_=new Int32Array(4081);for(let e=0;e<_.length;e++){let t=e+4+o;_[e]=Math.max(1,(1<<18)/(t*t))}let v=new Int8Array(l.length),y=new Ui\
nt8Array(i*a);for(let e=0,t=0;e<a;e++){let a=(e+2)*c+2,b=e&1?-f:f;l[a-1]=l[a-2]=l[a-c],l[a-c+i]=l[a-c+i-1];for(let x=0,S=a,C=(e&1)*f+16;x<i;x++,t++,S++,C+=u){l\
et e=l[S-1],i=l[S-c],a=l[S-c-1],f=l[S-c+1];m[0]=2*e,m[1]=2*f,m[2]=2*(e+i-a),m[3]=e+i,m[4]=e+f,m[5]=2*(e+f-i),m[6]=2*(i+f-l[S-2*c+1]),m[7]=2*(i+a-l[S-2*c-1]);le\
t x=0,w=0,T=0;for(let e=0,t=C;e<u;e++,t++){let n=p[t-u]+p[t+b]+p[t+b-u]+p[t+b+u],r=_[n];x+=r*m[e],w+=r,T+=r*n}let E=(x+w)/(2*w)|0;E=E<0?0:E>255?255:E;let D=h(n\
,g(5*T/(6*o*w)|0)*d,388+3*v[S-1]+v[S-c],r(t,E)),O=E+D*o;O=O<0?0:O>255?255:O,l[S]=O,v[S]=Math.sign(D),y[t]=O^s;for(let e=0;e<u;e++)p[C+e]=Math.abs(2*O-m[e])}}re\
turn y}function v(e,t){let n=p(),r=new Uint8Array(128).fill(o);for(let e=0;e<o;e++)r[n.charCodeAt(e)]=e;let i=r[t.charCodeAt(0)];if(!(i<o))throw RangeError(\`p\
acked guide text does not start with a header\`);let a=new Uint16Array(f).fill(l/2),u=new Uint8Array(a.length),d=1,h=0,g=c;for(;d<6;)h=h*o+(r[t.charCodeAt(d++)\
]|0);return _(e,i,e=>{let n=Math.floor(g*a[e]/l),i=+(h<n);for(i?g=n:(h-=n,g-=n);g<s;)g*=o,h=h*o+(r[t.charCodeAt(d++)]|0);return m(a,u,e,i),i},()=>0)}function y\
(e,t,n){let r=new Int8Array(v(e,t).buffer);return{...x(e),values:Float64Array.from(r,e=>e*n)}}function b(e,t,n,r){return{...x(e),values:Float64Array.from(v(e,t\
),e=>(e-n)*r)}}function x({x0:e,y0:t,cell:n,cols:r,rows:i}){return{x0:e,y0:t,cell:n,cols:r,rows:i}}function S(e,t){return e<0?0:e>=t?t-1:e}function C(e,t,n,r){\
let i=(t-e.x0)/e.cell,a=(n-e.y0)/e.cell,o=Math.floor(i),s=Math.floor(a),c=i-o,l=a-s,u=S(o,e.cols),d=S(o+1,e.cols),f=S(s,e.rows)*e.cols,p=S(s+1,e.rows)*e.cols,m\
=e.values[f+u],h=e.values[f+d],g=e.values[p+u],_=e.values[p+d];return r[0]=((h-m)*(1-l)+(_-g)*l)/e.cell,r[1]=((g-m)*(1-c)+(_-h)*c)/e.cell,m+(h-m)*c+(g-m)*l+(m-\
h-g+_)*c*l}var w=new Float64Array(4),T=new Float64Array(4),E=new Float64Array(4),D=new Float64Array(4);function O(e,t,n){let r=e*e,i=r*e;t[0]=.5*(-i+2*r-e),t[1\
]=.5*(3*i-5*r+2),t[2]=.5*(-3*i+4*r+e),t[3]=.5*(i-r),n[0]=.5*(-3*r+4*e-1),n[1]=.5*(9*r-10*e),n[2]=.5*(-9*r+8*e+1),n[3]=.5*(3*r-2*e)}function k(e,t,n,r){let i=(t\
-e.x0)/e.cell,a=(n-e.y0)/e.cell,o=Math.floor(i),s=Math.floor(a);O(i-o,w,E),O(a-s,T,D);let c=0,l=0,u=0;for(let t=0;t<4;t++){let n=S(s-1+t,e.rows)*e.cols,r=0,i=0\
;for(let t=0;t<4;t++){let a=e.values[n+S(o-1+t,e.cols)];r+=w[t]*a,i+=E[t]*a}c+=T[t]*r,l+=T[t]*i,u+=D[t]*r}return r[0]=l/e.cell,r[1]=u/e.cell,c}var ee={A2:{x0:-\
.0029296875,y0:.1181640625,cell:.001953125,cols:117,rows:174,tone:[70.02,90.71,103.61],lumStd:10.307,ramp:[[58.56,80.72,93.15],[63.34,86.25,99.22],[70.25,90.7,\
103.82],[80.44,100.67,113.12],[92.8,112.3,125.57]],rampZ:[-1.015,-.493,0,.973,2.13],axis:67.7,anisotropy:.168,wash:\`(::::gBmYjRrmLcM:Dt@uh#k/4eM]Ntydaz|m!+qQe\
b?3b}}}rO==aHDKh+HW=6|)bWp9dCK@9!?]P!ms0lc?HKydliP:Xeas;ozVq8jEoxbWp@grPwIQ%Ik,)tNQ,x_H+kp#KZE=3/)Kx:k_m2[geQx)Ry)u{*@hG!*Mw7QWC5uDa8)y/e%P8gGe{k4gleFh+epk}wdP\
KgpipZfW[}Cg|=I*R2+C|@Pd?JL6Y)p:b^0x^oCn#WX;qS{nQ:N9%7y2zZS@or=[rlWmk2jhCg^=7[}8YYp@d%aH)QT:2j/|n@+7b{7rJXE^qxyV0k1tdN@lA.O7DJxwFAFh6eL-3?uo!^EqdYWx_ahA(k=p(QJ\
0E5=}f@t8KI@5/70ltw2oh2(?@u[{U_G(y3^|VfNLLEE040,2.+|%#M{fQI}r0L_NE*E|sCy.*HU+q#W0dAR{+#VA75+Q?^l3.zN-26bFr^i=q7*bxWH}OmTmIR:/(Z6kS.h5ryshFL}oA.E(v04#(BH!A6gI2M\
xPHG-]G[:OY?PC#./^Sbs0Gdc3,{+!4W}tL*9?3@*z%SSC#M4[QtITC*7r4PuY]62)sa{p)A/rr[.#0fC2svH=whT[AecbLBPc[:mL4ut]zsI4rc4nGEKj;Mf/rpF8NFl,4nW?-|.9-!K5K4C1I4;}WYB6sSlQ/\
goe84j+V(KZ;8h{wE4pe,sWq.{[E.7DuC6:RtIvpP4,P3tlEW@[++V!^3DL|_f5f(%ZZ?.]1vM3ao2j:%=F^dX2QG/uZW9)a,,Knd,:Irsd_(Qj0HbPO1}DNr7ULt|0-(k_#tU5e8Ww]6v3.+CGeb}U]eE^-K;w\
l;j*2Ewjl18?Yh0Np8kpFbfMgLYjIZIrjz@dG#VH+/K(76*Ip[-lnxi2h|_^d=MT%f4.@mEkUsNfknx?q!v%}B@SRA#+[p0@%:Dny(L6,+:ZSo0O@mXWor*4;E]2F)0K@h_?oxHhZ[]4I+7V[,ANSoYbSFtaAK{\
8d1]]PSZ:U@*Z*uzZ}eGFJ=lfC)n5+y9gI-.SppP#wn:X4ig,J6Er59@lxR@ll?vPZKV.!X+21^%kiL@{%R?i%8)#NiL(I6zw,5.Yt2Uu[mUiviH=b.#V}(+D]dzO||Q2S4A=xW8zx9c.W(DrKT[ICykx)!)aMI\
^MWLZBjWED{kvXNZ.RaX*m8V}9+^K+DCz{[%7gIV=CoyfY2b;fgYWFIb,]FphP315ceQSrim,a[^G-/a%D?;(--C}j9}1|l?9^Gz48V5vBOEQw8/{dn{ILgBFYjxsDNAl(wY%wsG.ybl-t{EtYfL#qmKB)9[t(0\
@LRCaEj1HU0vSXCa4ffQ+gQ7*p%,trQB558qb46sY@axAZ6:^?(*%L6d5/A6.rIGmjEix0Dn%gN2a([7qW,He6f/{|5ftj?l=zHM,RmBT:@G(|cmy9yWOLxD%Jj?s89^jI*F5tf%VVvR4SF|v^ZT]!e73wb-bN+\
BH-ECURs/LW*q%0wwY1rd92v_ZAk/f%7ULgG=|R3#USF3aC5[%(I(KB/2-bcSZvm)tJGMr]fmZiP)P@3t(%{#BTulCkKE7OrYMt?y3HHSA=1?)T@fe27/BJdZe#.ll3qi69ye[nM65?H8hoto]zoYLKfEj=Y5vh\
aKlF_2.Uz7L=)HGTEf1LOzE4@nTB(HP-_xI:N:}y*(-o)1BsX^,^exTSn%dQZjkyc0^)F/-iIHW.;ALg{puUjuWqzo^*|,j2pEU_t5K*bcR9B|]J%tx%x=[QiY:m.U8](5+n1D1:b6t%6]RN174x;VYgY4Yhqc5\
qJDr0L39*WXyC*=mt][=[0|HaIJl.NcTHt,@ey8wf^m!oa!qu^Bi+}BRBcDWIt0}DNB%dF]5eq*6]?mT@A^ZVf9a9}fCgiJ:M/%M8xIIrN|[3C14[U1j6CLCD2LUFs,Lvk1a0cD3@CxQCK,g]?z3T.KR+Vvw2}k\
RjeDrmN[C4EAx{L97uqI]h^3=y7f+%|)7052fpyUT8yi(jTp7@!-yP.s6%4}0wW87+uCG]aw=}eIbsFLYr(B/f)f.|,EfoXP!fux}tAX4)qM;Tp@3n{Z8RxvGCjPLBGH@jwmQ{M_x?EYOtHqbijg+Bik.tDi#ca\
i2x+vR]b;7;Lj}WSlEL:KLV+yY8jq=nui38WGY:q4(,+}S:uc8n?RM!72f#vOAzV*EI=#[|!W?OzQotK2mD|QApILZz}m{H;L)I8o;X,RoVHcYOSwZbY!YOX@%=xVrMcb=03h7@KS7C%tOkTpevqrI#h3bX%5RN\
X9u{2*q}NJ_Mziqj2le/Ny]oxho?xiJZmL/+G2IO3TAO7Nvs,_lbtHBzt6ykOlB;+648_LE3i2zL)|/wNwgFt/blr/^rHM8Pp1r@y}G%(cN=*J+7mhE[x}ET9%#(NDG0C|.RfN)*J40BXg[@z1V?kdurZ9CO_@9\
#aL]Z+p}+7pT3ue++sw.KXWXnND4V}On|y.-(|aYL+hV+_%(,U@sa00},%m9gi[(@G%Oilhki-.(0#pU8{)7Jgzh)Z1o@/TONFbtfQcKfD+yg%7tTn.,eH8aPfAxs-b-jC[LnYRzXcA#dFUO.]BImIe_4/@u%]6\
PbY6McGVZ6?C*+N,Nb!o^;u-L3-!KUw/J=oLKA?gma63HRPtOa[_^c7nk]PhmxmSuKoerp/e:hOOL7_DDRD-wXxw1lT8}s;=j[{4JjHD:hz,z#X[}Dom/:Fm%OjdIhiN)39A1Wn/PAhNT/X=o,Lnm9;a)e[M-d]\
QmJ{0LdzZ_kgLqXv^Pw+##L7LPjIboN0A[(m1UWc=03aS]Q!@p5VxY^bZ5.e7P!t*0lz{7.F)3qb-jYNl9#YwNcIet,aZR#RWC?x|iU;20rhjT{4,Co6uS-FWW[5.*P:lgOAx|]jV}:Zr(/uih3sSxq|u=\`},A\
3:{x0:-.0029296875,y0:.2431640625,cell:.001953125,cols:117,rows:177,tone:[106.16,119.06,121.9],lumStd:23.088,ramp:[[50.94,67.05,72.31],[75.8,91.23,96.38],[106.\
21,119.06,121.94],[116.03,129.28,131.25],[122.04,134.76,137.08]],rampZ:[-2.281,-1.235,0,.435,.675],axis:31.4,anisotropy:.067,wash:\`(?qsn?noiB{_{hvYIhhl53_wjpV\
7#g2V}}=*9gK50}?k.w,KaxCobGema6Vqc2^UYG}9WM]]Zg(3eMY9|,3eeqnjh=X,qW(LnzZSB(EDdifZTUQXY-(IWRMs.f%Z08x{V5jpV}xIU#PwbsMk1O)F0EWqZf^D*EmZAOw;2}G:6^HgO)Q#6D/u)aLrk]\
vur?%8sbj^_!oG/U^x6Fi9G2G_JM=%{D^5]MgkR)1]VLkFD;5ptJ+Dw2EcB.RxcE5vlK}r%O^fGM;f{26E+5.)9hO/2E=6:OTh^QL/8.o2QXsG8PliPaQJ(0bsn3)@^aM|,4L[Vg%/6#pBAQklxDqz@IR0rKe#w\
39JnZeYfpdH(*xtZ6{(6Pa3gCs7rqT2=FyM}xQV+]WR{e1nZ%YWaK|3K)V?o{Ta/=rp6p!@(+nt3=o996V%}bRbe/j(_c7uQ%=UB(mwoDpvT2N?_4dL6EV0moXr@jimzxB_UJ2rh#Bdoqs*-1Ez%SmSOb8r/5*6\
{lo*3NJJsvR#]3gB{m7jmzs#5#xLz5gGyYP/Nl]u?.Jidcl|Rz+z#%V-zf(s6.m.+ww7IvR#%oYUvheznIk@dRM9ih%i?LM-Ex??pxmN77PrIiIZ/h%kll9RpUUL[Oe#VKWQcA1%D.l_V^8[Dog?{s1FLt.l%Ac\
?Mjfv+b2A/5Y6g;0[oxF3h}7C3CWRfJAoB;P?ETbTvjT(_^4z1v_CSo#B5s:U-d+:y^6ggA}t?R1NQ8k1awgDHfva5nv?ie?l?0/zy.V%KYV[Rb@*r:=Qs2zVLb(ye9/uHv=iV3APnDnL0B-1@5bU3!H?Gde:[1\
n%NjY#Co+|c!S0=*3%[P8so:LMKlysUfOoR/{HXi0L{mrY/;L*aQb4THi@F_R!xoAoOB)-GNtM7wkeS|/{_k79=#9MZ!t?x)e0ZDUbKubc_vjbfObCKa?#p404f87(BMVMB*LEP1(t!Y}NG6|?ic_ZHLtzQX7z+\
Y:uSdXucjOYs^%z/k0CFbYv/moZ79w7-4|d%=bP+puvB21r{BaAJ:OOdEFY6bN2vzJp%;2M%Y)00Wm[ItD{zSTxMduky1w2w7G8)GlSDFpd{N/KYD!0Q18ZRW#mf=2j5QJYb|Gq(R@vv+ga%4{WEyU5Rs+{%tf-\
[d)0(=P0BmQPE[;rzo}F^fndxCq31zPV})hH3BqY]ml0F[;%s_6Xx2@:^Fkijw#I%k8^DBHC^e).Ss-Ut@zn+8#HXou|s;*GORY}3k:4y#T8juDfgP?GUrCC-TiGWd%+Z4Ic7kJT%kxAzYBZPk_3O=*8Utm!,Hf\
#Dbl]8mihM7[+/m:a}(.17,4x.POB4{b7)Fu#qeqIFxVIOKZYzcT/(n,5v8MN9tmQNvAj?uvdlmw[6l1c,1ED4O}?qfcWFgMe%2*U6{v%0g5g8yZAdHX(?UzjDbSpgbA]i[Su{w*fYkkU{Tv(K[/o-d7DyObhI_\
YTPMjWB(7/zD3C|TY}CN{!gBk({0e1X8pPkaux1?Ne?5Y6+[T#t0riS5r}@|xS2U,BgU*-T@E}xRu1-,q]T-PH^8XUmm|xSt3Cd1mpgD3BmJr^gmxg6MQ%;eqmfb}^iodO7j0BvgepqD%ouzE2lMFZcloDq?P^T\
P!Xx^;dCiC]G%iD#qet^m_SFC8dVNRaVyB|IKGGY8vt/s+fRJV9vCR[.:s;]PfA^+)}o[#ZiF2*?it?EJX.[geF@FWps?MvZ((alm%f8vkS%:}QOrGK2d;3A[8grU.(klH6Dl}Lci5/Y+:/cz+#R!257%#[,cmq\
0,QK+PWiqau3a:T%)G^cY#qVUWm)dS+Sz0t7F9H2.ZqDGE4WYI@1HZP+3TL(@IN;[dJR?DNbtX57S;ujT#J8lLPLHdkWvQ5JNLt|yy36e|;?o!w{Kq{,%|y}7!T614DDG^Ocpzk6Dxd^F1QdBl*RMaQBa?eS-Pz\
;*^9/\`},A4:{x0:-.0029296875,y0:.3720703125,cell:.001953125,cols:117,rows:177,tone:[175.8,180.59,169.92],lumStd:13.2,ramp:[[144.6,149.82,143.98],[170.89,173.45\
,159.14],[174.3,180.69,171.92],[179.09,185.64,178.11],[182.52,188.87,183.45]],rampZ:[-2.257,-.514,0,.381,.649],axis:75.1,anisotropy:.363,wash:\`(:NXUWLw4cNK[Rr\
)70Dq*5wzY/W5EdI26c1T5?i}se]T{cDm,N7ow^z@dP?ucxslnKae!7LL@x[f:cTs3}BW6-]qH+V?Xoa7xErLcT_qqjzQ_CB[K;Sw#J|vXdB+CUc/PppXXJnzr{k%z6)eA{w,s7!0u%1|;S*X5/cCkv3=np{{U;\
K(VwfSb^kvESzof%BHQop)mDNxW=@sE{,R]1zh8)FoMy@g!}u,dz5{r(9H;c3rxXj_KdOOR!^sf-uLPAadLVwS1l=P;vkYfNnNLLj03Nyh0==Kdj7,D6nq*bri|IS/fzugOl;,do5wV[cjAT}wElwQ1my5s}1=j\
MvfgmH/D2/)h}konr0CT5%2i9{ZarU]HA|=lktc^0|FNs_Zd!{R^l[2s#n{VFa6|!WM5n3+E5IPlA:X4s=,UU)daM{f}a:Bn+;M88/%[pK+dr%sxSBWsZ7l/TjP%DAVRjSu^EC_9bP/#1c}ut#(bq4v639#;|B/\
JCyjof=@FE67nn_92R87V-J%iIJJ45kePS|2w@S?^XSF7rvGI4yFN^TUBnXBed4Hb|;Lm+kl4E+}d?ZVf/,x8#uFGfPgtSPe@=b]bb|=QhTh,AiJs+/p*FD}-8BBQhg}NoL,:A/|7EC}@h^l#wsuS/^AuRmyDid\
Sza|2tdLsVnqDv*Rh!5JyZ7}],C5+{}(AB={s#f*|Z6#M{}Eqn,T+J];WCXgp}-%^)B*Qo,TyjsjO=Z/ITMoi/2fo=R7AE6Pa6|H{G]umINU{t3L0jkxQ%UL:BlXf=exGgI#/m3Q*:akxl,wbf,v?p!q[[(o!Hq\
J^cC!;n;2C/(_Y2zIZg+nKDj2,I.z8?W-,XZE_O6z?Xm];.VwpBifzQzZl/n|j+)/%-h/g)@OD|{[v7o5i%|q:qCbR#T=Q^@Fry-%CrTg|Y(t@}rxNn-QQ?sUJZ[nkB*A1Yl^c)+21xz|3VWB2{oo[mZJw_%h:x\
HA=w6N/+]WXEQ!lcDKsOyMy=!Q?cYWihi}7gX*:N0;(!Fd9]0Qd4fEf/Xt:uUn|nnT.Z/NtfpQ-Vp(Jq!0|ki2tn{umAKAyNh|]HHzjfIrX+m#uX-f!_(9,}-|z.i)JXoY=;[THFkztcA_=xnXZPI.H1|hmK-=L\
:L}^dHMJEF5U+3Opx=[iwiW^Q_(R]V_h{hinl}cGf4Gnwx{b_1KSg]|ZFMNKe5T7=l;yFKIaHxz].oFNE,8hndr*xx:r?QrQ%_Q=^p3g-4vFTN#A-s.CdgTz^}xNs{ZBkOeMn8!H8_(7AG-6;?ub.j@^u__-ivM\
Z52ACO:wka;hU7tbyGgNPX|iBV%q+xDXWu)=ars@VMQ/o.dG:/o,ZRj+vBwj_KPMrB_/=@jarbK]jMsp}u{L|TmkestiXppENL;eWL)s0?c:XeWoG5H!]yyP_|I9K5ne{_2yO9}FgBuvamz4U2d@,q,qFEtPRq3\
^_MO(.LmzX+JdvcYCDMXwI9@K}pBal#q,YkAk{hcZHeu2FyjC.3+{*qLHT+OMIRbHN0y5Z]x}Dg)3^^=]joE=XsL}8)5N8;,pWaV6dnV^QMs6vIYD=-yjU9prWk|Va];=PlfzruZ@4amDBea-]xoge7kb5BsMpA\
{em!]5-bUFQ@{N[jxvLRl//[v.ga_yF_0JG2:[y]/ufJAi0bmwPK4Pn6RtF+tP|L!sHg82!jaNgeI!wDq(_Mhp]WAtDTxy[x547YK8P1Y#XK5QYrxTGrCMVvXI]]#4rAzy#c;Q4|:V@u+34g!}pyl}NtK5cCY?e\
bO=:d){U=8(#Lg33)qup(:huuQ+Ia;6n7^y0+r2k};a0n(E6@bDI!TP-gx8WOlGM*_NHB:@ntyq}]xLbxhcb-QKC%_-W^T2LSy?13B))=:o0tuLmnUeym0L@JW]{2#sn!cl,X[BJQoezymgzC95=y^{lAriWz}|\
Gc,5*7wBgeUGu],!W*EJIkMWW4fpiL6(xIZLf[Q7u^RTbH5yH;o[*pHi.ww%j7fOkcUe9D=Hj.znUpW._LvMpIGyx7K0(IZ/dU20I.,pNgkq.:tWF:4%{MigA1ijzV2z;z8.iO52MMlw0V6l{H,]5;P4ivo^wvv\
wt#?*tXPn@uYupjsu5i+ke%ddWWc^O?9Ge8r,Ad=Y2|lat]0d2jEU==fq+RjP0)OLdXEI.rO(w_4ys70eh28AEMgR}_cpvH)7:mTM{NhU0@QeSW9El9G4sWe7Q3l0NAvOVg0V-|?#XingjR^-9m1KCqG?2nHbnA\
I__hVq8ttK!_jIK@#7f2+0Lk8(OuP2(kHYL4xxIY9((.?@+Q3UU}O}sa(#r3%Iw#ogOARlwgmczUoADOPm[X}[WfZCT,h=N|]@K?c@wu(dtZ6fo462;Q:Gf#tZrWLCp,mj)y)PR*k6}.!!/4[ON.?|2Bw}r+:\`\
},A6:{x0:-.0029296875,y0:.5791015625,cell:.001953125,cols:117,rows:235,tone:[95.3,111.75,117.4],lumStd:13.925,ramp:[[69.12,84.63,89.51],[86.53,102.13,107.72],[\
95.49,111.64,118.07],[102.49,119.8,123.75],[116.72,131.4,134.01]],rampZ:[-1.932,-.672,0,.544,1.418],axis:99.7,anisotropy:.276,wash:\`(!!tL:4A6ne}+q[7pCU,xh[mNm\
.P}v8Bz}^W!EtRF51dw(]ci^87(lh8#or5d*L3o@pk.@odIDVVyjEm3%,VR.[?l[iO{xmyC:E,jN?AZ}K-OSUjH73te8dl{*tIy3w8TFUPS@qYCtI}0M8]g=ARAPGmWCO0*T%#zP@;G^HPv/rlWd.DhfAULP#q[\
@p2}3XxS5VZKtR6QI,ptsPqNaEHVUgu5^o|AeK6YQR9RPfG07o}[?V)L8,*Xz_#hZ{GakVdC6jMp)l83D#S;,+vhY4zS9xD^sEa7Uyg+K;o/7:TUtxzCn}l/gh{=WVrCcsol]R6_x7g9ma3u16H^EA-@|GEa,i/\
qJBn[GiH:*M3ANY}V+SjcKl(vbv@J6wR@v+FIw(Z^I{c[yjZ-CxGH]elnjG]{O8J)VPuV?TkIZjviO;bOx09-79REAkqvQ6M9{NN.Qg8jlML/({(P]uY)Wg3d/%l7cxrO(wq3QQ}k|0)WEY;dDOon%a?+B6ijA#\
f;dT+gny4){ESXT8aNHQW/=[qp!6,9j@YO(!P0|L%.j57K6X6)2uKOl9N/s6@7{nH=s!v++D+!0*siuMb=xX1aD?/M+6PhbnuO@;!;cV,^f@mV+1]8F1P1gZEhF}|PFloPM[ZnT;P8D_3dZxK*N^DiWokWT/upB\
C:,-}^g,9E4Sg.x8dO%S-u;u:H{Ofq(NliO]KU=iMEFqQ7l8wTX^szE+qyFw.Zy7NY@5Pf_}yj)fs(LM:fKc{;lvOqM_c@.mYsYYk!/x%4aujbbI]F;U#AN6:-MQu]KEEO%#-mo[(;Dk,w@Z3YE+6LSWHq}ZznE\
-U^@;T+QwVvrH7=cSYcnn;aT[urGl|4U-h3W#bf%RrW2nFIQf6Dji6_I=jM@}E5aZ^VZ]0rQ]FFMyiD!6xAHad]wj8RXdaatTD42y5w:8%hcTNeG=r3OT^08q9@u!=MY{FOxuop9dwk_=uBr?TeN2)gL/r^h/2,\
s05!gBzpvawFADO;(nm]RWW3Y:sm=@}6C[|JoL#}b5[7RZn(mm_oeeozlw%m^C2_1#?lpmK^AkC=7}#6/n(yuL1?-R;NC%;f55doKc)FWwAn_8_nSktj.(W2l68HrI5Ar[QjuW;wzF*L!Zv!Ur1wIO]_Ejobcjq\
jr8aN/*2/{1G0AFaJ6__f16Mwe8J}yy_jx.M%g:1,/6N9#4@iLpG@-g#03lu;yNIE=/r!o@,yZ^c;Mxz}RTkMmwu5!?t+eogm2K:V]inmf^j7{QE_!jdt.4N]uaJ:4XaGtlk7)}}E8S9Nk[72P3eOeNjMSsI}e_\
a0Rh]/D6Q#Vy;X/+l?bbDu+zqT:uLl-6.t=sZ.L;?2{%r2x7e;-r^Wb(IgOcG%R?7+gjlzkwqvHX5F_Fo7AU*o#b;UG)IQ]UHnqExnnWFP{dSfiQ:9Ni2nI+8]}.}s)2S!#!AW|fjz-Mv+LIK_=kav6B8D3d6H)\
NTDfguo8bUh^eqUEzSom}/TLAvKy_UH#ft_+FG(Gc^j/u%qGn/|A@POwiC;m?L+=:?Z5wgr{2zLAdG52{bTW@;/GVLq),8DS021R5N?RA!]D!N7-arGWXK{EM^zS]tgRo.b%Ax{(s;eRG!r(}VpR@GnA4[VNpXe\
8bT^x2ojiH681SePHBRlVNaH3(j}6fy%O6ZpQ+Q3yG3M%2cE+gbwc2gtkC+;Y:+S(_VCd/M(|et:]EO}M?q*J5:zRRg7/Ve4Uiro!Aqesh/+TN/M}Tc:26=HO|tl8wq4%KcG@B^VKu4(q!M?Hi?BX5MFziBZix{\
PCEbJ!qDE2]}6/:.iq5@p)h2Wa78%Qvi(Mn0%,yIRy+Aw;l{lsbvfxHr4Wl8Fn1ySC5UYs0[5+B!xEI-mo?%!42UZllrhzIr2bqDITlMoI_JxD^EWDG;0Kk@8Of).|}UcYTSJyC/@{,M]HzBbNCGXZ([vK*?tJj\
TC_lsAQYmybAe_s9Vz(0V/bpe*E.q7s?NN}L#+9G],ZCkcEW@:[30Cdx:3QMdoa:BNl)_d{4sv=ba@B%Gy:u@nH?AeU)+Yw_mylDp+D}QWABA#D}I;LU2SqqUf70UIxGE]u@o?@a[zjZSw5e2.A9=IIm5A-W^qa\
[}jJ%%(LwVNRp.n5[YWauGlad)]de0TOY}Ux(gu^[*OZAd)Q{mPu(Z1BE[EC(?x?bYjzM=IN5+]?u}9pm@MjrMqz1KU1D2GVl{R:Q-O]DjauoZ738[X}Vufjh^v6MwPO#yQwwSh6Pa4P[bNvp(nKGP+kr_Da6IZ\
.;kfUy^sSuTOuGtDa)fucD}DaYRG5jb0i)ivZH7cTzRUZQcl?2A0*Z*F=4i1b/WDpl+ek5{6oupAlCLN^pNk82llm[XJUT/{4J.y{dPX-jF!Zx;gKKU9]9V;VHZ#bo5(quJ#3]+/86OvULI5ymVH3pbyfJnpo9U\
HL1Ee9/)FutmA;nbWx5WXSPj)5/HfY/KQIP;4l(*F8TD7Y,h/YTN,+cTp*n6{pS8p-_qK;l*}jX)_4fxVwRTXlB8J0s/wMbcR_pAgHnU{P^7UyKETggS%y1wrUWD#fjSd#C4lkbpG|A8%k3x_NLw:A^^YEc/YA3\
}_@tSOU+G(5@Q8=l^Vl0VsaW#5}#jXeeU^f;9,zJmr.M//gULaad6uC%Ye+ZNjd8=N+)PlIOx=tm8kpT,-z+X-4PQ1DE!fF?Fd}YNq?1wl(SZY8s*aDm7@tM+C8SQ*XZ;B^,ETxepnor@6U7Q*7r@6TXengF/I)\
xyoA}iOY}U%Nj[E@Q;S1rxCTUD]t5l!_#Tmt;u*]j]uBe0jY8oX%I,jO1hk{rhjf:%-[B=u%r=gf2(B:Mk05PSBs,,0zH@HSlqAQ72|qODE5^x*5MzdbO*xlBTCW!;5Ex1spc487ad_+^Z9@ikF?-Xe|IGQc)k@\
:ZYsHE445KuDOYUl|6b}?guGz5tv#|xge%#3-t=Zex^2_-8xyyl.oI%8Asuz(1*wr5OeHDKLJFsTP|0*?cKI8!@/2-(xnIy/v38PH+7z|^*9:GrVs?oAe2]n^-VvwhwQnUd?g2SC;i=j0L5=Bqh@EFVsPI_r)4J\
?z|XMfXf%N|quy1;%-Je9P#_w9DLDYfs(}E0N9TR1Pp{]ooLIf}l9fZi:i|5[sQd3|Lb*rKLd?:jj]6K%F5)5et7k3DW|DPp.W[{rwNGGLf(jr)Oh!}yv}-dY;B:)%;abr*yG=2_xxLKNl4sdLB2Dic2/6ZHM%5\
{4/OsWf=)A;lhT2_GJn,YTxp/giZI*T^cU01PF,Tm;No8pL1W][saYU.+EV:0U0N+[UqD{kB5zIg)6et1gJIVqsm{.)E2Ul:T5*Qi7*N@#YQK-D:FsCxOV:;qi^EiCS^{sHFHZJ_[,_3dOx.?F(f1u.Z46pSw5-\
s,])hQkKr-esb*cduNo:G]f8I9n#Lh+-sM3xRF3I53lBM{W!Yk}QwEW={9;Xx9x^cc|4F2#[SaIOl5ui|Td_kv06p]KQ4X.vf6=-mj/Ud,BvAMcbt/(2+J]5G92Qlbz8zg@|+H^u.lHdE/TY;zdrONvS?S2tJpp\
wePnx(@CM*Ixs@)xj.YTf^tY)m,to;m:-f0aQBL]g_gc/EuJ%:4.?z.@fE)lFW.-NiWq)+TPwHSU9?v_Nu-_KukN!AD9jQx?pBce;.o-jE9.!(Hur*PEN9QteW9ElT]!?.%Kq0Df|pXoaktt}^RqGfQQ61rVcm?\
^0jgDERf1/7Kjs9reqZmi4OzpJszgOgAR3xQR,y7TZN=yI_#J4),c@Ekqea)YFravFS[31i=!n=.D]6lJE#cSp(juoeQgBBJfL8E5s2o#s.tCtVEuUbsC-FP5}E7tbkz6{I1So3Sv?//+l)Otm])pa?|B|?YZ,:\
({F}Yfj3E@.P*k-f20I(iobNb]T09otLwYOR*vdpjBsJ0/++YGwj1O7n)L;i9^izc2_0kLhqu}+NY=-TXV%GD7KM?cY)O:N6u*.}8T)eGnigm^%.uit@^P;:xX!0hTR!{D]./:2q?s0}u2kn+,27lCNaxPWl=7W\
n+/plU!;)]*KrCN_kf_t}x-z.uF@;C[Z=o9M!RvI_[{(#:*XjYq5S=eL50BjcX!%sI@iY.F])T(KSlXv5yePY?Jb1f:yVZ]+zW4WI7YMX!MyXIo-AI18Ja;w%TmbMGhPSDLPBLhlRl])MnXO=opB[l1TfTt/K%2\
yM#CV|#;14E1G;+.vkEWluIZ4tNoYYn88+f}c=yzGwxM=g*%y%5WezsY@=48PJ=:lV*B%;1wi|7{k:GPegg^}##w*AtYf.Q-0(;qVMI{=9a:!1.HGPR4,.i+i/_w3WOBKrm#CCvGuqMXv{82ww3;o:Y#k0pkD]Q\
%t1MoPoQ[qd50UB[G%}EOWKmC1-M5:uc(MWE4XDKvlnaDsXruWYcrg_.lZH^gk#8eOJOVN]SgZ5_rq3VVMr!kS[!q!NmqlqxGG0q)3]m3F;Px5!urd;kkHDK%U;S9J5;*[B._ZM.bHvIjuHu#A,sDah56/G06Y*\
dDk(fW(a_26(+%-_#zY02-jm9,k?6ssTO]6IqE)GIk]s6J4sj)E(QX?CYA[mp6Z)[S6ZZ@qvf5rr-q8AJZRba(%pa}0F(sBbrS!gb9@)sVUoa#z5W60^m@jpv9m%051P.W*rT5lKm@Cw8[KIiq+RawMeg?olhmk\
]D^%r24Kqt+t(8%pd3Jan0wa-+HxvCvlIPT9WbVje=)qDL*Kr;eivUo_7WH?|gR;nypVviD4TECb8[XD4E#!^r.^4c1XrYIb-B3%eGNdilx_U}JR8iBJ{DgG8C8:aR3laLfX+PjSN[}PGw]1BV^^E%g^IA;pQ%M\
48B,9gZ@HYzNquCMYt}z:}Cx7ERzW9CX:\`},A7:{x0:.0302734375,y0:.8525390625,cell:.001953125,cols:100,rows:184,tone:[174.45,177.7,170.75],lumStd:10.148,ramp:[[146.01\
,150.99,149.06],[168.28,171.43,163.85],[174.01,177.86,171.02],[176.95,181.33,176.12],[179.95,185.06,179.53]],rampZ:[-2.622,-.616,0,.346,.688],axis:48.7,anisotr\
opy:.252,wash:\`(!!!+8*2W*;-F#8gnW3I(Az-u{be@!X/t^nnP[+Vu;}}yQ1NM}QnO5Y,2w-unklJpSDaQ?dRfx!,rxFfXx361}dM,0;2)quv7W2sg?xAF^zC+=,u:Hs.ilYAE#vC_p@I9iMF*R=Zbzxci,b\
8^+zP;c-IR1slz7]IRsxiXLk{To]TYwm=Y%v4Wa6x]iZpoE|bn9wQwONf@Jjm=2MG7)GV4gs!;EiR2@Z^cnH0c*KEd,P,!q}Rxz+t}Px3?D3BNw-Kx{aEaS0ZTb|Vj9au|,kI9s]L7Y0-3mJBJ)D7n4H4vg*Q;I\
UHY=c.Dtp{y2qTg.oacB0ge(e#/,cPoCZHwd90[7/rN9arQU@a]{N9v(mbopJZ1HJOK[MEm!/VT22[7,-EsR4_5,Ym_1oX.Dzx15LUz=9O.]K[(SuViBwoW|cCs|eoVtIzd0Ymb5n]d}U*OG*UHeA0CpwTP{guH\
NzI+:lyb.bo^tU@faeP40r,uQBw8,E*^)b]SOfFp+j0zg3F?Zai|-41AZtak0Q|)F%38;w*5a4rP9a/f-?Kp]lvCl0-VS/gQ*[ge7}K|OR4X2F{bpCBW@pGiZkihHWw0zcf}_.{lG/O4/k+5A?BlV:1*OCR|1oq\
|nn47*M=37HREAF}5sk%1#4?rnUJz%MYj3#Ek2ZsT,Y9@.iFD5FJW=E[l;c:pxMHj);1SL%QgGJ-?}P{;#|Az!4y.5-L!KF+mg{zL;+-Zpo;1WFD/VF*F/jZXy0#OCkAhnH9#muWW-G0sDL)^4lj*2-+!(6gO[9\
1@kfZ=5-2djOYgOI9XmqDmTwX%0iCw@rRTB#+XsI2k_s+5=8mhI@.kK=njseTuXwJjpwXBM6@jnmSfJ5o:vwGxCMU[8{m#*4a7J[_JiFJN0CXE,?8b^26eDE@Wkm+XB{/W}od:;P[wOE1bWEiBqkegcCIUpw37+\
T/c-#s[z]ueF?Zjae;:xBoxY#V[|J{#;Kck9Fo3cPl09C;Ttp/;v{R?9PiBpxb!Evm)lj^m]kS@Q4Gla41?t.VLf=hdt?z;e}4jkjKN)PQ3-dR(OupYLMDEufpWZuzu%4H4|Mzav#_Ns-/A;6q1W,u*+w%1tAk)\
PI55hcE(Z6snTOslh}WzugkGPxI^O!UKcNr),J{-#x[Mm2z!j1-J5:u,/MfAf21Ma?4{}AhhAbgGaiA%UBRB([u1kiBg@*u5Q*qZTeQ3|!Yp)]lA:()2JaDFa@{Dyw;UPi(vN/;2FdHh3])^gDiZN{r6RO9p2of\
}A8Yl56h=Jt+7bH|Z|SDi4J=]u6FcWACZ]Z3@]{1dDwMY[%r]nB6vAXs4%cm1+/Z27+Gre5n(wuPw2d=BmH.]/23h}^r]N=Cz-)VEH(8[qGZ#A/pESppI!exM+D0=+2nKWLZw-Q),ftbplNORL|Ne7mp]rPj7kQ\
1o{^0fh}@{u+ZF5y*2ZHdV9L1M}5bZ[I@7ga(FTuZvmePJukAo]PnKipGI[G5h*:-z5rhgR3%MN?axXr.Z8oRh{8w(.od.J6[{NaK4c^CE|okzL,laYHzvdPCw+s_rvvReyC?-Q;Wl]{18T?r3[A-FPI^B]WcZ!\
lgC6CDg00o]^6jYhdGrP+FSztibvph?;e1WYFzEIP9t+XB7fBN9qG,L+nnx*bbcnMnrcDMmIfJLuT*Oudrg;os7Iu?=1b1w=w;^:]eD[r;[snHGMP[tZkb5wTGbl{X1mx3+9N(}b2zQw?)8y5mvdgTs|@4j31_:\
]Uz|{Vw(2e}C[6I4SYi8HZHgeM2qxeZJRQ0zm6!1;c84a+W]et:i1}Kk+)iC,i5|tQq{22sK]N0G/Lzxt!_P{/+UXl*v_n7s5R{Tv/j+36doEcUB?)To4x1BJr^2.shA/{ESQE.%mW^J*ty[pa[.jf8G;aXQD^F\
]2!:5#44np)Fq{pLy0|mwUy)^vFRWH2Tu[TVU+v9Ksr9^%0O_xFH^Ok@r01x.t]gCsZ}zBO:Uhb211InxEULsz=5:)kj2bT:0xw-a[|hZt7_;C4Am0]0VYh6bCaR_gfu}j/VJA-flN^xY?qfJMpB5jM@m(qsbD]\
(@k0G2Ab4+8:uJU*BS+F.[+#.(?NwOC+BCA-]jO@ILULd#s;_bc7aKg?r8.[wLb5A0*3}}SMvD;e^@dZo/j^A!r]k|QWF=u;L[;tX^SPGypPU9;fQI4OlIXfp^T0,SuQlHTLvDC227q]aVVbt2)/xS{0Q#svw6@\
bJ))GPgY-j7Jr6^r}_3Lo/=c(}!rJj!,{qvb51Q7k)T!|g31{os{gCDWy8NjgZAOHDy-;rG[gj8Nk{9z8xz*P}wj_,N|!DM-l-!926]+!Ma0D]_rphL^11prY8Db{LZ^{6HSB|ZMttT]y8);vY/_-r%,n7OW#Ra\
-|2;1F%Lc_;ebUdzU%hbHqFWQHg/_Xj+}(!*;{GXm(;CTA,tD(p,^5,YbnM5QCo[Gt((Ee#G3vtc6!,QBDfa^JsvbW|R9%08xUBqWeb_C}6B,o(0}bYRqGKmv43GKmVQsn)2QPxJuw/0n;VSlDcQy%@=9Yz8g_@\
dFJ\`},B2:{x0:.2158203125,y0:.3681640625,cell:.001953125,cols:118,rows:157,tone:[113.57,130.17,139.17],lumStd:6.776,ramp:[[103.36,119.32,128.16],[109.32,125.46\
,134.19],[113.7,130.1,139.31],[119.97,136.38,143.55],[124.07,141.78,148.86]],rampZ:[-1.562,-.677,0,.906,1.637],axis:74.1,anisotropy:.054,wash:\`(;1%G8uuAL{AbI1\
pbn6OYYd@]i1;xRmx(1N4_W}4D}}}3HE?ev!uKozS[x^7|22lv9nWw:xIA[Z:OeMYF0_mc]o)%tgq+a0.U!A!^NJs3LD_l1p%2Rm0_9s9m,1gR*0G%;}zXXEF*)5+QU6=-ep]-.uee,|L;G4^L1/wTOtT^Y)coV\
EQSI9)80xy7%jy{/8TH)E+WEYb=)znOxL0bi;c|afrPsOS+N/o12s!Mm.s8/*}U/K]b0/MH271+i=F.ERD2NXfUJm.%lgL%nJ%6^9Q3CzuAwJ)+-C/MQ#=2i;#y+[On*Ak7R!uTdJOy*+XA^yR*Mkft3_/8h,Ow\
*APb_rjKq|Shck9%(D=k}bF_DL,t]3s9vD0p2Z0=|Tk7+P/[w{NAZ{6yPSmJQNc_R3u]Ha}yn0:LmCA_+ntV2;K/Gdzw^DQHB=/7Pq_DAxLVMC!g7%P;k5JoF4BF:JyF!mP4j;L%x3d?78NTe6VrcuW%4zQ-wnB\
.XBZzNvj9C3(6GMV;L5wafjtfR:Zs:tT4tLXBemUI;h.7q@V+SOpoWC2AKk#Zrf@Bkg{SKRhl_DW={@(0Fwulm:THZT)Jo/K1#P*gT+;_^N.#9#Lk,CKym7#2l1U(=TS.X],!zE@se]jkMzCVcSuQcF1*phy{ll\
?pha_.^vczenXI[1JdPyntcnO*v3!]6{Ko1RwH6]*j[{,i^2+L%*+%yAbXExU8k9Cw5!n5v#i/XQv|Z5rWPD!YPE^cu3P^T::55T_G5Y|p0xLq7{p5fYz6Qp,}torS(THwQ.soUVsp=qyqd.qI#uP-Q!7?Z!x=5\
YUQ+?t0.Vek8!4|XQj0EB?Zty85syD|f19*7j8J1m6Hh;VorsM#GY*CjWoHCi8}Q}JITZ]WDOc2(h)w#n|n+YvLz,gwBL5/(jHvoO+us1WU%[3F%3Mfq97B7?Iftn3yD}YzrHyl!w(LEi]xU6bpNu[#maZ#[,0t\
^ww-T14KNb[;v81!}MjN1Mbwt+hGplBnVI(UepnS1QMC(5^js,[rF74/xc|3Nybw=I3QvB@jt}h^-%4^{AfSP@]OxSA9br*..N18kk[a=UoF?[{s=80j6vueAI:_w)G3=!.u=v{:}S%=w_GAtGd+(H%vaJ2ZH41\
yh4)x=*e.w/o1Q1GR#|jgeCheXOm{EK?^rblHxe;C5iD,P7{%b0[VRbZQd[x6^0{C79;X7zc@Da#nCvs*,d::5mP1UCo7FIru+4]96JE!j]x/F=__w=BXS#f!dmb:V%]l1dKf,+Cks4r7hjZVy=:CQ*5z1PAi_e\
@-E)mZz+4j]bb{mH[f6/AEsc*W)|h8(jUtTtB4[RCps}RK_RQJ#PZI}EGT%I.}c8cOPb:|3XK^It[Bi]eSxxv2_t[O%B)qqM?SDJ?%zL=D1l;^FSmq*AFa#16e_8ZPx-vA9l*WUi.LQ16lGc0S|)cmrK5T*W{ls\
*p)f{m.plv+LKk*h5l1c8zwG%fe(mh@i@nLqxtyI--#F0m:%_Q!nFq,ZaFQNt%8[HpdCi00+nJJ_xsNI!)^cavAai#_,g*LLu,UzUVq.6?}?_sYZ7r%3%JiY;.Qw:!Tu@[9][Abl]{T|I8,WH6%#Sc[QJ7kyc]V\
@:UJJef0Bx[y:)/Nh%[3l/LTjRo@4KDrUK4CvM8(F3?xsjtU}[osXjR{JuT;!0+dG0|3|RoDodL93R9!N3{;k#i!W7xyu4FhP)O]@p]UGMElt%UxhVco6DE^|aM]:)!8yLm1}L%LDX,?43ZN#FXwe6E=oQD}nR:\
#)0g%g?e1!h)K}Uwaob83T!7+(}oE[aDFq9iC]vTPC@I{0TGV5O3]E{Np7FlY+#c:Oz6s=LKhz-Aj@TY#5]BsU5+Jm4Cjv)/VC?uUiW|U[-Rr0.6aUb.yt+dPFcfDPVPCoaOm.:*;8dK[HZ(2.D)d7mmh@{VoT_\
/RQwns+1d0)OM}XL|LGnhQhb5nO_+7D(.UBAlqprx1i[_?4qEq;dwgS-SN!Ut?{QE3wp7hz1v@6pWQkO2vzDo(Lg957mNsIsL5t20Tm}0qnDPF-?H4B1cJ-!XqhILR2vRw5l4!f7n__7Zc#6{@-]xWLW9QVEV4b\
^ngR;?]jpYeh35Zm9#^.[0!XtrJiB4D9BkjZqMQ{Lzs_TwM5a@W{r0ic.rs.-QPp;QFp0)h/ENEIxkyGFJcfDUd*Qp[L9}#da{ABq}*NCJ=%4my|GFmNvT]OnNPlMY%OcV}e4}w)t0}rF@!8m#V6r_aN[Dit4Hz\
E/d.*9CG(gPehL3PdN(:4/unxrpv-hbd@eEK8apRdCqNzJTVy]i^Zr-jhgp:Rt#R^GrkjRo*A5n+U1mq5KnsmV@K*=GL:6J[8P8bHCl,bIR}T!HeMJK4%Esp_fQ@csY]?H;h3@q|XVHy?nF#Bi?k^-|n%-L+rG4\
uGS3mFu%(D/S^+dTsk06P,|{_bs-Ch3;pujjYql7q%cA4C[(%B(qcd(WP}zqYe1fCPz(vO=1)s]#kA[Z(eDfhIq]aN[kg6D75aJ=j9UhuoL26?mw?3w_xe9k?4iAs8Wt.,YX3;M%ghd5=ZhXd)ClwB{I*Of9?+l\
!UU9RDlZ(Ato1frY(OLR[w:0XdVqE#|;T%o_E0-AZ5DYqD_Wopj(GSTN5%[k-hc{lrqn30lozq|KmYUMoy-Z^5c:O%YhE#PAE7-naAR5W:7)Y#]=w4fSDcsr#=S5#V1VYinU/V-dW%eCxEwiO]XnaW]8g@LM{f}\
;:*bYQJ3%?.W#rN+]1THGh^KEuh?Tz]5*#@@x4mZhyt|ugo2Ea7nA}={|/pO%d}f/xt%}y?38.%6i1d_KaxJ^,XK|*hkDCpMxoac0em8VeGJN6h;h,U3rDWtw*j0x|^[hCDe[guKGJ}i;X#/5Hpy;sfV|j[IWmF\
4{.|17+LRq7|gfW*YB!FzaC}.]O*mjTXK^hkfwgih;+NkPE}#=Tl:+ddf;GI7wTvPC)nIR;Oe+4?1]B7j,nHTH@SF:S3Zsny!zjl2V_zJs}kajUO}eS:G3*FgdwtE?s/cVJhjJUZRcWIXxXizbI4/qZk0#f[,E/\
Ow])7j=JEZq%9d1iJZL^XXH4I*UM}@kioa?W!So@kdP11g?8Uq^e7bHc=*q}jT)psqMb6.MkU]XUn8[|b=.kT3)%O*Y/=1j**E^o5c;1itsjIf;S^{vl%FH)n7QQy,TX85*x(+Sk^YdrBb5y:Hq-FY|1G{tofG:\
K|v*VL=nG6EQ!vtPB,ZRFw]FF2Kz7ygte=]fZO;trD%S=IvGQZG5y(BXCiGl-{Bw[@4_Gq/1SHea0x?}iFW[+ro59^_Jyo.A+@PlXk@hix:n9k(b@M#X39jbN\`},B3:{x0:.3076171875,y0:.5458984375,\
cell:.001953125,cols:71,rows:127,tone:[102.09,113.68,116.46],lumStd:16.4,ramp:[[65.23,80.75,86.65],[82.35,97.12,102.35],[102.05,113.68,116.5],[112.13,122.34,12\
4.59],[121.13,130.59,133.69]],rampZ:[-2.059,-1.058,0,.536,1.059],axis:112,anisotropy:.131,wash:\`(:c6QaSQU)tpw7f5K770dlOoUmQfqk*pI13,iv5-p-/TP:=1zDC-f5gG;u^Jp1\
-/U^Hf-i#1Ab8S[GqQh.DWRURe%3SLWMAV4(9}ZL9DTwz7}b4h(s3%jVQNM{I8}C;vBUPp2nLM5I2VrU(w^;0,XJBbgy=b_VIH/rraWIz+@hnyd:b1XT.Z9VSvVtVXywTCzYy4ks1lkJm@2fO?vyc:dSWkg(SZu\
uh}W4RmG}LgG58Ad(Z#.X{8x5yq!FOlaEThdE;Gd^z(voP@}Il3=t?f28)+ElD}1KRtzigTl*#^x{j2k.r|+*JohTHt5kFEe+.p_g6^PIHhan9nFBRj*a#r%uO}X7DVmGHcb8-ai3jZ!5*s2[M7mtWh%f1%)N=S\
u+?w89hXyfbq*IQ{gTYWk,9b2EzYNp5aS[r2(P(,O19P]O{7XcV2%()OI#rh15AoeZ3oAquNEvWUEKJV=s_b!+t+}/3Z})HeZS-;VF@fd@a;21zVXA|--H9,HNg8ofVBu60dn7*.}G(GN_i5EnX+o9v!Xy8NrV(\
?n}g@|n6Q-Rj=J_-x*p,t9AL{l]v)/iTu%RM7M/y)}YiW|5hNqlZe|e4|^NV[!nf7R:d:gbyWG#@{1Wywj7MVk;N*797|5STHR|eW?Czn3?QaOVicJ9A:jZ_BLD]RXrp:ZJ,o%Y!qg[Bo+A1Agbs;_1CNZfVq(9\
AHo,79[6hIb}4@^1N1GOv3pfyF|eJA/^l}XvW7Z!Xl?W-s6_d-VXUpPGLuq0ImEpDcNrb86ksM]M=M*Iz1(oC{Z!1^d,-dE0N#FA77nx[0.=bUZAP4S}2Yf#[%R;?77Fe9[)b[p[fxbM5;:(5BQ,^P2.{Ia(IY!\
Hb:AYcoaZ5N0^+D-uC+k6:^)8Kd^pJbp.p-6-1,+_=ktjwVWo91KVb{D-+v@C=WH0K)iRUqI./[t+l^p4LeMh@4;68|/3PnkzfD,CFtYj|EtgHf{XhMK9Hd#W:OAz+VVo_{i)C5?xIq!Q)KQJStC_D|Xe9N{S0V\
MKL9v6iRlmJ{*14qPtF%*?Li1.Bx;wi)G=.=O8h/7b@%wGK,C|gJ57b)p:d1@|2O.:u,(XB1;Ra-jk{s=4^R81s#jurZrdZ4jT+^%LZ(1ft:W^v=3l4*ojwi%Pl_DSEZYzD|Zg1cjv#w+XIsy3c0u:o+7.C91?{\
9@U2!d(*id}=9e;qYFs2cEs+VlP:u0/l4PW.xz@%ykeOmbj51cDJS)+;frK-wl@|b,i^nNDCpqF1SJ2zQ/3Pk(S3?#)}*T*Z?dV?.(]q(R1c{6^LYQbc)iGvHvbbrXUh-g,PvYQ5v01d{n,E4]:KnV*DU96lD{j\
INw(Ix{4@2tgVXpV2*Lk(;cuNLXT7YhW|3dtyI_Y!r:v;Ls1L4o+JZOPw:Jhv|^JmGBRz}|ud2AnEX07Ct96oCu:(+)HkNQnf0*wY-nm8pDIBg@Cuh\`},B4:{x0:.2158203125,y0:.5791015625,cell:.0\
01953125,cols:80,rows:145,tone:[110.55,130.49,144.62],lumStd:9.523,ramp:[[93.18,112.53,126.27],[101.84,122.4,136.73],[110.41,130.63,145.5],[116.08,136.84,150.3\
1],[123.7,144.86,154.28]],rampZ:[-1.874,-.885,0,.624,1.401],axis:97,anisotropy:.225,wash:\`(::?4UKoV@lcj[ouhvAd5Wb,t*y1V_aToh_i2)imjYu2d;1s]@N8ra?J-Wbda*OV]C3N\
+Ef5X7v-epiG1d2rte=#=f=rH[1*K@7=c/mCW=t(,n9W)8]1y33hn)N_+Y#7M@?,=i4C3J_{86SsPJ23uLiJur)plvT=}!xvTp0v#?[?-,G)S!Y2%#yC9[2l(=eht(i2#^#P[FDszpr.vT[#OSor5*.g+/aL!B3\
HqpVQ|JN@C+r[q,5?^R#q?*z/}%p7==,o/v@#e:WlP|g71!!OsnkW]j2bFb=S)70Ipw8FR?ckwYYbYo8IOR/HKFpLSB?kbf*u7sgWx0o^SM(Nw-^OOc^NhM8-_;I#stxY.,J(G4*pL:zzZ]_v/ms58B7q(WnHR?\
GLo9Xd)X!;l,k:I)=(IOey_S%SUgz.,h%YJhEdF[Qz*+V27S[fwm^O/^3fU;{g[fb(}+{|R2zAG6)00+l3+]QHjs=M2iS-C0BiMnA0Up|[/*CCFvBFt+SR;}*xZK21yWuWr37in3BB5Z9s1OZi:d:o8CL^UB9iF\
oJ@oMW-7atzCmYn%^2}()!N1nt-*7+=,lzF#M4u_wU??^r65aVbhWc.U6wRpsP(]O]QGebvF:p!/HIcRQ%Tk-N3b*t7z]G2FENm^9p19VeD/|m5h2Q4a,CG7U@=GSliaerHj!tr*)]E48DL-csu2GSohs[]ha;5\
QZ#57O9dd5Z/hj9yx|d0pivE_@STU#:P.KXg#E{J(rAE?Q:(Z@uHX)1!_yI#4L#PEhz8Nk)@pGluro-+0g,O=I*)U@#=mLkFgvj:=pKAERzZtJ+!sie@oBq:8z|UOS8=Su|+q5{39U?2qN?-UfXN@Z**-Z-IBeq\
0g20xO8-1fuC0+,Ih+cZMVS37=]o|-{sk*s?uf_!gO%1EGuV.H.efe7y3zmfOa+Z1N#J2Pl2X{HT0,KgX408T=X?w?uMnqYT/OQ3xW*}R.mGoU3PRa7^kC[(3mhO?i,9Dj16?u2?{K*n/bBd,3dQ:O{8zRHQ;ns\
a%|_}R_oyT2-6^0O{cNp{DJ?#)7nh^.59H6aU1KdS!?xLe[}Hy;UV)q,{|l.E%+ul8{#S-@2FAWu1j=)l}cFb|;wx?8bmTk*6#zShn!|UZL73w0}mfmMov13J)uwq:!Y_R#@%Yo9eCHS0#5m)E3V7KPSlj^I.l7\
EYAv+3^S(_QaWBclz6Jt1si?Cg6gT+U2!Ac=Axj[K9q*+|jq.*}{IXuLdY#y.QjK)He=pYd}4C6Na(ycBFvq=Q)xQ^O,0#r49/6}U%![:LeSUDVU2b;VK6tTVs[%%M1({*Zi3VVd%sGz1=+cg:q[!pZt{yX,:16\
1K9E,9(,rU8,vI7ww7/_/(uXJbE^:xjql2_Mx3FIKAeh.^3#TnwDU?[TtG*6tZ|siGfPI0-]DJo!PLU50Kk8}e{0rYrWpnV!j+pKfP+QPI4-V7]%1H*R+K%XO-Qi9o}H?j})-GekVAOzPvZf4C|1m_#8A,yg+_u\
Ec}IMTsq}6[OsHNS9o.flDz,^XBBg#qK?^9j-@T*g*3Xk?S:uKd_Uk|m7DG3*P;^a[dOqKOx,Ye}u3wCBUrSVkB4pc{k8YS5ck0KdoK!f5pFGP:A(20ZgY-JBMsp4E4+7uL2B_nrLk[}J!pM42]X[zl#OH4tNDl\
U[i@ld%oS[aP|dq;dq!l,(HP:LozD--}]u*O./q{6Ctb}R)@QZvnlAym7a(^!?;R9N-]3^ag0Nxygr;@Z=_kum^J.t)4c{rFG1)GUtk5dF_yKA.EQj/(LkpyV:p^r}thacm=|@tZ{v|=%wNDQ+T;xL_NW%?*Kkj\
tnu3B=g(KA,rhn,S/pHH93w]GraIIQXIGNh*I,r6ubG0LYmAHxWr=IBVjoX7UfXA%8u/zUc?mI!T*pUuDC/T047A[.dP|09FI-uA|;3)(kKy|0Ea]d;S7a}#B(:ZP4(0CqrIbumywaI7JU|}J?4BZB.SsX0F;w0\
PbJuIj7cwb=|bC,UTEqLqh[-c1.eO=HRr:Sv\`},B5:{x0:.2158203125,y0:.7158203125,cell:.001953125,cols:118,rows:125,tone:[123.25,132.16,135.8],lumStd:13.391,ramp:[[99.\
62,112,119.64],[113.76,124.88,130.64],[123.59,132.2,137.06],[134.26,141.39,142.78],[153.07,156.71,154.79]],rampZ:[-1.529,-.587,0,.69,1.888],axis:158.7,anisotro\
py:.242,wash:\`(+I@r[rN3MJ=)_NH4W8LsHNPa!{td;dF9B:|q*pj#loOx8bu)j?80V41Fm/B(C|HN7I4x0Fwr[/T.?a?eqqm]71_c}I9=xw/y?VezhfyuvddkAacQwmFSubcpryQhm(CqjQYeBxS^j:in!7]\
,t9_{p;bE2Ml,ex{tG+n[7J]F/|I.lv5DeE1{c)KRiuM8B,}SavGQ6AP]Mrhd-aKDL62tpA+/.fcfK1c%:b^gjA=Pb=G}y)*w82bb#Cz-.+9lX%H6]kIHX2V}j5Z^::]VG_Ci1B;P?1:4@%7ynq^spkU2Hn?qwY\
*1jdP#)Rxj*GCj@128(eS6^x}2|Q8E_nJ{RXVgMzk[}ntLr^j0Y,1WDC%(6b9y*C#fRCi;jZV=qMwJ5msodliFbLa)!}9KPD8E1(QZ){-n.kIVfiDqO#yG+y^{Ru2t4/.A(PDKFWj?q{tb23^hd5veyQP|5AcqI\
XRoI}ZN#Q3oRUBQYMBn;G7X?6)muAHp9]vVz;8MP-!{EPp[CEw60XaW]yL010ELIt=-Mn94-5*nhd)q]el8]g;vvA!P{6PMP?.;%2@w4yMH7vo0]^:u,:+/Nsl+eoi2U@x*QF,}b^spaR?bes}!WP%pjkH@^9Bn\
?}8FTT);YB@jQKSM-sSXDRu2ZQ!})c9klDh9ioD!ZAxf9qrT,Mj)(q-D7k5Z[*qHQsJlt7_m5?#WiohP_[2S4c+{wtnu}nU/7{}7VpB4rP:F]?=9);IY@JXk;#O!6M;(pcMQX3]/8mm2%x/qw(|d-zDzoNd|%*+\
!hu%DZzUilU0h+AC,^{yl=#{q4H840I-#)f3]}AG8yP.btL-ric3GZ}g;je!=vqA9OzVKGI.cyOX!f|8eI9@t})(o8EIBMZqW,TwlTE1gw/b]RTIsUS+)#s^89%wyPHCc3QX#GI1A%=HYN^XQW+8wIB0@FthMrN\
lGB7nutv|wCd)_GCSNcQ/NlPOpOvRG@g1latBWnTF(f.?yQHK[27c/t{aL)QfSF[:J+{1VDmOqYPo1u[e?_L[ZU[EN.NYH}JS;eC9xBM1/n/Ss#X*u++UM%c{vtwA1!Ib6a4klk37-ffu+-=.6Ua#=v|Mmb*TM|\
y;?0kot:Lh43D|Ak-mZ!._l{5!BU7X=sJ4[eklsu+g7/*!vb3dGbU#lH4piJv#jFd#_Xzy0hSaN?8EZlyhTWFs1J9]IbGl2zT]Ir3eoD22_zu,6u%J_+CDqG0hKDsTBsTs,1vdG,2bNV()gP95{;2K8DO@xIGh|\
n7u_=EWAAaE;R5EdUS?ZUJfvp.Nys0_30o72^vT?,3,I89v68.?]q5.+RYotbmZtM=gY^DIUEk_-+PY@E]liOD4u[8s,eoVnvSJt.0%+lH7!-LMIz0,l]21y{{}u8d{y?(e#R;qy-U*H[vcQK(^!4%2?W%#QT}E\
p{Hsn.G4ysG/aZDrswIluD^W8E%Of@JS%SQuK^6.B@i+5Zc-20UoyJMXYIIT8Sl8uQjkiv;xj0dkm?z7n)}(Uds4J-s3[Q=ROK-0@JRGG!F?kV.H76]g?H}RD3yLK578Y4^F6;xoUnMa-H%X6X(@zaTmEl6_]3)\
vSMk8sw=7s!rPkH.8Wr}LJA,8#t].qnvbIxyFDDLKTWUE^X|H]beobDMT|{F4Hv!zMNC2oA,9G,8#U7O,Xx0wzb(-]{kfJHIDv0mgO@#h+gQz^ad;W}=.R^(E}y%g/D3/z0?U5QCAXTmDsJPX}ZIdNqk2X6ITy:\
A^7;iE(Fw*TXbw}ycD82xfz=%AOs:EF|!5Ea8Rd/bvAgYq:qCkU/jJ|^,%b+t_ujH^5--nCi/wr-uuR.e}|h9^#ZOn?c.]Qu7U-T}|Oa@|xi!!-d#6lI3ZTI3=]xZJ4J-/cl?yxHgiw:,782NY=2Izgi}jFFJB0\
4J-+Wpi1M=7jqVj*eX0A9b.y(S8jQIt1%BU|I.01YD9,Wubw5}w[DpO%+OSm!RRMUt{,LsR2N.BlC_2f2p9uhAT3E5ER)7pz)I%_aGKVF:33YCYBTf-.:Up43iI,}CO-8i?Eg#6z(46003m]G[bKle#wRYdN3KF\
w@dkCQUz9_mBnHYojKqljc4Fo!{-t]Jo6NCWlNk;9BC!vLlXJ3J|L}oLvHOEO/EuO2,;=S|S]3n=Uf0noCL-qB^cbJwH,-nBD1#qN8B3L,V}aW+)zH]_KDAvnBCx*Z358.3Q6pUK%M_U-V0u(D+hSU7xZ_P?#,.\
iO1zg#O42z8f\`},B6:{x0:.2158203125,y0:.9501953125,cell:.001953125,cols:118,rows:113,tone:[84.78,104.88,119.71],lumStd:13.198,ramp:[[61.96,84.26,98.96],[74.11,9\
4.99,110.29],[84.56,104.9,119.74],[95.5,116,131.05],[105.81,125.26,140.13]],rampZ:[-1.599,-.756,0,.845,1.561],axis:93.4,anisotropy:.674,wash:\`(:;ExfUJ)ylo314Q\
kAil03Vv%u|j0SYDnuR/)scy?WU9kPSUy2Z1:D7F+SuY!J2^*]GA}XM-ryK}^jMYwRP9F9C,L?UB.GYsxtnK^Wscfe?vIMwOYK[U0Vu?1h4UBBgl%S9vtYfi(/jDN7ZcaB^T=,j89ceH9Be*xW7-7Nj^#=}rV3w\
:^*TB_Mkhz/]}mr;DMIMD/xH6v.KP{5pI4_0+TRFRcq%#WUn(]8}t8[AL8O==sTobGow-AQ(9%k%7TY4zGHRy-j^EtTMamjKm!?k+q/]bD5p={RVkm-uUpL?uf=PUA%@mjX/is)J](L0Gne7vTn0D)^y.C2VGXZ\
ZVekEpAkLtG(kchyA/Ou%Bg;#QYBz-c[o1A6{ATp)fFR#r#vTknmRH+gVGL{iT.W@J.r}iil*9Ou1wEXJ1]){Itzx]o{,hH}ZxD9}iaU@,f:Wzk7k(2IadaMIE1ybku))BR,w;:hU76H9^}QJ|+U.MAu/s%z[ja\
02vmcRoy_m#uQ*5I]sZUwyjDC)iGJmxNHO[#r%;25Rxd{|}QqjX,KIo!_TZ(yTEb[WZX[*BKyz;8Z8xq(1tXdQ(z}(mW6%8cVbjbs])/m.8]}SJ[zH+q+#h,/7[^H9w|TufK0oUkeo;?iarnn}tewCH,JE6PYxt\
jd49;VT[u6xKh;QkOdz4v6-*qjee0U|-[_8yF=g^%0zSmYpssqT;A?C)i^([CdvA}]A]5gZFuDv^+)vi!)U!.4Wdvhppo]ko[{27,^;TA.QY+|_5*UogqZxUGuvLZhD2JC!;ZV#R3]j*{8^[yI)si4*,3z4|{CN\
ne7wAjJLPqqtMqd^})K2^_v^{ApTf5WECy)4*JoX(Mcx58m,KZ4Kz.q.)4_ligl[i+.qN9zx%oFV9IT[71o*]|A@t_U|s7?uH,gN+//*9=ikuyf(Vm(V(exC*H)(;?m0|r}ej5oyLIli*d/2@H.U0W33ie/FZn;\
T]:{btOB5ajevwP.F@VAf!ia-.-1=Ts?pC4sh?81)}z,8a8X/A-.fmkZ8P^(O(rRAkRE_.ck]^Y87WWC,7iX5gwb{rVcG^objdDVkO.xN#-l;x0f:H6u/qnrnV}EQ7;Z.sbyI-+erfV!::;Z}6Sk8{u#rg8cj2B\
iT%jB?;xXLg!R8pKyn}^n?P+[Z6.l;K:weMX}Nx=Iq3Rrf@@x_iv-BZn7,T1ZqRQ0}br7IUe{y9hZ?3|;)UI/;W9%x%DWXO@sd-86Q.+JB4EQ-o*Jc3m+i,Y/_qEy!DfIm8;zwi527ST^L,/ahyWT?8l^%#Q6MR\
R*2MdlgC1@c6/(B@Pud5Lpq3V:AFqnw89*tY{qtXOTi6JkEnF}yFtl9.S*r/yBW1MmQ_c{u_yM_,}|ok3z1:L=74bK.7pvYS0@@}cTlMn*o(Uk5Fwyc}+[V)ec1pfrfd;F!jul]0h2pVPBDrBDdo17vq7:yg5@7\
f_GvHEdvntH:=.lGmFvda57W0r6l7x%XIL.y5_rUyJs3!{zz}s4*5C-;*D+^+2L4ZA)Le*JGggt=Zfy%_wweYZouJiw4}1Hj{5PT7t2QAcq|Z*GG0J1Wzv5u.u+bBeT(i7n5V{Q8NFmD%jmT!rc3xNU{^JQRErG\
YAs)H{g@@Dr8I?uDqAt39FH3q}B=1aneD3hkkjlntOzC9;=(0A|{ql@CSCiQxi)(n*mzlUf}+d5ZN+67b)[1gXb#lPy#Y7=yv,+_Q%-tgqiEh{2xFA]i*TK;jV1]1Zg6}uK@6},+VbP;i.nPwa_qhqy#KWE/HYH\
suo%1tv+WTOa/XphuozCswXBC1Xz/T)eq067y5ctg|eJMYElSdPChNX.BD;NhT[.;.UC0ZdF.M1j2hkV|)e366/[,rxc_U^BNlsimUFzm%-qMK{R1xy^loys0W4XXyP=UCVSdGupLbfynJC:c=avN1AR,+Z!n!u\
75ZD-V9:+RMyt9:a0f/%Hv]cR[pEM*yt*%?u;vgq:R{S]7AK6Y_VvLgQ@8XY54*qW,HKIGGQ|xlUxi0eG8iZ39rJO;Q4LJtrGd8NOM\`},B7:{x0:.2783203125,y0:.9501953125,cell:.001953125,col\
s:86,rows:155,tone:[58.47,75.02,79.11],lumStd:13.406,ramp:[[43.14,57.65,63.5],[49.34,64.41,69.5],[58.46,75,78.78],[68.74,84.33,88.7],[85.88,101.29,106.44]],ram\
pZ:[-1.242,-.756,0,.719,2],axis:166.4,anisotropy:.195,wash:\`(:;EsnGO3v+Bu0fe,LJf!743;Tg6DS?F:}t@ShA=6efPLMHcPfTlM]BPHJv{DbeU6;|i)N{p7(fLr!FyyeVUwIkzDB;ZU8OTEE\
BQ(=Pkz@bf*mZzj@[Fn6Y2Wsx]c%xA[NI+R#NGOZsUXefqpRMXc6!U4=[9GwEooWfy!L.:emi4#6%_JVHDUTB]_p=m3whLsvebx,=*+Xk@;}yhrFWx8GYL#L3i(0uzX0Be57MSU1qKC*:RnS,!eQYR2;JJr(*tB\
xizpISAO8H{ue|OX4iJGu@(p|F_+aXmorSR-z6t.fQosQt__39,L%K_-lWT*3:z@R4.mmMYK_G+NX-I=8hFvyVhXlq/_z{l7Lg!R2G9)FDS8(bstBEGsh*[*kl[#)fpSe%w50r*,W_;W9wbR_)*F%1SSrKuE8ZC\
fR)N8(0gYuIv@MqCfz5:U%{/5YVg8/ZV6LRrp,=f0@jSlMm?5K(c_znNULRV.YA}Su9;om6#MJQb/JOg{yA5!o*ty+jVTfty2iSk@,/|1=:IDBjzvjcH.+LKOkE#EHsleH6Lcff]Dk9KOc-v1QaqtgEq3+bfBye\
/3qfU6)aoyV#JqzVycQVF#,?+WwzbljS[Ql3I:GeIjtZCF!WI?FDBWOaTnobW+Aphm{y)JxF}7yMh17,ejcctn4JVF(*M{L_7@!LRgMkY7ovfDlbtlt;:H5)4f4?owzfTuna9m{_Xe*tnc^i{,IelUulcyyM^Do\
ow?1Mf2[VzE=!:nTVi5MyfBnVv}geRo.;CW+t)q=E9%AgS;e,M@X64u}!UAm:UmJhchDy]OBbiN?iN%dG;tDhsjQmm8WDNrB6n*C)U,t2n)F)vk)a;.EU0X*CZHk;J121HeW_0k^mI}2{;W*;#TpKhW9YT9Q/R4\
{b@=y9dz=bn|{Wwic_qkXlT5I%}*yvPWhq%LTW*z-8rU;J+=KWh0QbcL5u0eaV^.Fi=Ye|sE2F}.mmGEqjZ2Gb(Q[uDKLy7WCmCx}Zhe|t_ag6n8b*1Gj+3dD{C@FhhKpRs-F1Vb7fVe5b(ci4bUBw]tR#Sf7]V\
rS9pOhbEQ9uiCHE0xI9Gvo+11A}1}%rSH5:0GNDy0xlG#6Z;25bwyYglK:[*n:E#H:8{d*Ey=KT_sNyJ.#Mj8V7CR^+lb=mvL@vpNwQMJhrbTOqdqv_a[kAQ9FSg:#^5ItPaUoQ-qL:A1Mab;5vA0r.OOR]{f/3\
:1kI!OEm@{[GLZj_9R7dASJEK3.jd{4QFF@4S)5;DlA8cA%9fM(Ig2bYz=qk/,D8wh@%lXaH+R3Z{EPHaY==8X]=h8u3sT,_[N[bs_DxV758glJN9TBr6,R@YoCig9*BkwaNEUf[{y9+mRe/eLLhI#9EG@9MH_Z\
X/W_GHd+C-J@FW5E4s!fIYw8)o_VMs2w/DpseHzB|e@.;UfhwPai9X-,7q1T2W;XB;LZBr@_tjX0Y#LG2Mg7i#SsC)-?z-Q4HYVquw(074Kiv4(,q]m#{0Qf(/h{^nxmg?bCc;iOd)nSs,0r,75Zfc.4J4bZyt_\
,[ewG+(Sa,I}Em#w^|!MikqZjv6h:x@a,Wnge;)c4okVi5Guk3R@%|P6#ZJ#n4CHJESgT!)rD|PFuW:?,c:p3DUGubnT@%lzW)3rxg0cOfT,n%vn[FeXDvuzH%-2iD(/{ezAWV{Z:j]OR?-2wM*p}b}C}ajImlR\
y7I59P-qKaxsvh3c5w#^JAf_|cb]vaCG/])YLz9R+kBzO/jW{er8p6SSuBt0lq1KUBCa[oq^4*Vn|OcM]Wy96hrT^/3Bt{5JTi]Z2oXs|0T-|Ty*VU76.(S}=)@kclBV(sJiZ{1Ad5Z0[H{@3O_6hyC?.QICT1u\
FzE.il%eVX\`},B8:{x0:.2158203125,y0:1.1025390625,cell:.001953125,cols:118,rows:182,tone:[96.74,118.68,133.76],lumStd:11.584,ramp:[[73.76,97.76,113.97],[88.37,1\
10.77,126.23],[96.78,118.68,133.67],[104.36,125.96,140.89],[114.54,135.44,150.57]],rampZ:[-1.844,-.694,0,.639,1.471],axis:90.1,anisotropy:.183,wash:\`(!fEf|eFn\
=9m)|m]G:cOfBLEUl9J!{B%wG;@eNM,0%q]F)%}{HaJm62V#cAbVG3wMdPsgH0S1t1N5]GY_^?XT:(:z_3m#u0r.yjD{Oj5,k{NEzv1T4KYP{buV}ew(+,+%Z3UAq]^Y9%jXnG]oShQ|ZA_]JD[pY+x3^O7obqL\
:RxVvR0}mkR9[S.{fIS)%O9.04RYKD8iRSG}@otw3teikR@@IiGYdjg(:{([}aFIXU!+8|wRz=^yh);Z!W+a,29NL2kLfYuIO}JE5yI9(KvjXB[hcGwPlHrwq#_^FwY{!bbjwGGe|nuTBEUynp6z-qse/i88Zd[\
:]nNXei-h+yl)tK@p.7Qr{%t12lSG0J0d51wWfzJ5g)cZ9W#p5UCyd!sIedp2-c8ZfuNIRxemv)2haR|,q5C)DSpHKdfR%RiUKy]|k-ID65b5d|)N6z.TU})AI,!WgN7gp,*v)aPw9,#,@hCiohZ9ub]}H9!pW^\
Sw_WS_KxX+300pHINSDHR)KzynrtGGaC?VvzvjolP8{!D3mM[fG%:LhRG:Y)TL+-un0)B6kX))D@*Qh(Ss6ZS{)eT8HkpkR8zPg3eF|9zq1shv9je6K]+KfQ*ifNGK:OqAp}x0Hdl2_XPPn.6^CV[I-V[{)_ZvA\
(//VOH6K_p|jELAp,S+AiOwlGL;il;i:/1aLT-VC1dAx,GaofXKu8.2Ee?GavBYX0%|?RW0j{tvLfs,PdQKJ.t3l9ttr|k|,!Lz:P^?pJM]tenU/LyVGUp4Nn@j5kqd@/7c|rjjsoRq{8,@76W!3K^,m%/rLjsN\
1DZ{H#qCqfhyN+m}@,PcvFxGaKWDDUD:ZIEr(%=ru*cMojvdL;ZMB*@7u4^+b9F{FH#vi=b1dYOH1QR{-IK,1xDI8*I%rs*u5uJkjS|,!3?Hj[CMDDu0oPd1?p2oY|W[upq(MCwCZzSWCMFA%!pGSW1XnLw(x/3\
Oplae,QirmSd2Pm7Xn@roP!l*vEsBoM_dkmD/G]/eTtQh[LFt{t8^br3+9GNOUq=wB-U4PYDaCcbVTjSzFllLhR%mKc)x0H@i_)+z6^;75I?+aL+W01t{.mmKXoC-MH9_iNAk?S.drG*g?ctb(D7%_aS5UjOvvn\
U|Ho/Pb[,iW.TW*%%@0BnzJL?g.59kQm[LT);qhaZ;mv=sr+?2)gY[le9Tj4TWzO!j{;D+%tpw;xDNjRbI0iiC.(U)M8T(BwO,?5y=BCbuhv)TRx)F!GqRq@bs@0L1Nj?PKTgw!QX=4}CT.duCV#nw*gcniODIy\
ww7!SO3VN}3J.j/RXBKgQpzud]2:{M-zN*,C)pvZ3Mb#k{G2%z^#m7bxi1@dvu^lgffL{l0/w[aeI@l(xD[{u7_8Vkg(qK66@S6}d@BK{8QJ{6e4+3ch5hv1o#ae4_o^vnQJ_Sb4#?4{(tsv]X-9zKE!|hCw;Mc\
sTVzkK#,U:Pz;2^DNx9{*[J-l|x|*[VbUsZNGIf+eQL}^OWE;,982B)+?#,/OyI-0!kx|3K[59tT!VdG?//#@7OAFEfH%zVf0We?wzYCR@4kg.gn)B9,{eE9R+8IP0Ik/]9pQe8Ujl6/|=:sgf]|E+NH_8#Z@(r\
?(v]J4^Gm/vY^FC4+Wdxgump|.Vy_uEG+5?hO82j@)k3iRDGkwnTr1mSuhRlcj7kz/XH@4cd.F{w4qegxC;QdHhtBvhNC6[s}IM(*Yh-hu1e!O7hz=FLPQ6}HG)%iCEmANFb@D61t341Q+bP%DQ2gbTpB3I(YDb\
EQ@1bY8wyJ_9bTpWF{Y:KA}dKuhh(kGt?.PDKE8B,sP?}Xi.[.dgU[pg3KFA*SQVY?9?*}YRkiKe__xJP0?6?l?%yNU,N0)f3tp9mBh0EyOctbC=sX,s)?muzShO7v51h=qD2c_T=Df9mEgFwgjrUriXN;}hOPk\
#=-:DXCk;|dcFHaXip_0|^Z/yYGba,=7eHc9Nv.qeJdnjH%TZhUhp{g*WZ}qf(H=XK{Tl[Tj(#}zyoAjYX,W.5cL;W%4VwLg?f?t%7mznb2!Zu=,dOByyawNKgUzB!?bxxgElb;)6+mCWUFQ(1VRPAS39OUA*zs\
)a|o1q^^A+)U+4si-gTfLr[s6X12b|,r6Ja;5yEu8KwLDMIKvJ=AGN?2Aqz0M)zyGfFU(ZTpt^etAXI%?:{=@wi.PT5EOY5J[qfCg!FSK_PBAc=0BlLh@3_6|[l(qUGbAa2armRq+V-tTM3iIZ9bf5h51%OXyJW\
BJ4VlMlUi{Akjr8M^bC1;@Flu#vkn)-#[=HmcJ64+z|/:=5+Yc^s(#}#QdCPOs]MV8!Wl,RAMe0[+.0ObboGs%kJ8XEB?48HLtxUc5{^JNsHBG5k_Nzw*N)%X*l7K6Kkv?3ju;9El0p!)]0ft.!T[Z81y#g),ME\
:wVNZ;L/?,oD}:.z,?B4:_HZ.?bdwXs4it/D6V[{O*50PaH,nIGV(%:r/QM#|)HN:E.FgaO+]!h=u/4{}Rnds}IBhpGaW@|XhHB{hRwDL0gmuf2r71c;9|]Xi[#)!yZ.HIvRkl38Ng]C-H%2b|[Qr!@(z#C2S/*\
u6V8BX0St.vZ/INlS/S%pXt)ZF!Kpc}ufyF0,!U1PPbq.t4R!fWgI0l_Xs392)}nv!7Shq}-P):PC!XL=+TlFAwtGCHy((x}}L%@wqqk5JBMgFGEO6H;+;,/Z3WPo{O]suC:+iz.GsU5dg8_}#[@[J+;c{lfuQn\
[{l80;q)}|YQv%Lm?M0ZsaBYm#uDxJfI.)={2=g+PGt[uffMPP1DyC8.6:1ke3:?GUvRC,=7qU-?j:;1+WC%#(VP6?8=t+gap8n7wl34Hc9%pasrI]9L1WD8FnjmaA#74+Ei{^Sez4kmig^!lNe+x]_*U7h?4X_\
H[3_/dp}Nd_t=l90I{};BvK!7ll]g8m+2AYy85iaOB,6FA@P0Z+P_Rva,jy8o%7x:P!*#e,8tul!-j._ARyODbC6)dH_u_w5kh6-/z49mJ#IqF|XTt:O^](kLgBJ3{#?yjBG}oDHJ:QevObC*NO2jcCF=c)Mx_N\
sXu+Q9[FHj#22a@)1RE8pIW3FX)1z.Vs6T?Q#=*ptJ1Cl0/g[[7jwXq6kN1wa]0afN,HD|.gh;+%r;YKVf,uX5jg:h*#-eDVuV^^^^a9eyz+k0+]agVBar4+uauYeDjcKYlU(?)qMvpEAYti,GKjQLGk-pWShtl\
Xn^Sb5L.jHhAEx)[1Vn24^:j5?tBK.X3:sWI9]G5S4Ftp7ndmf{/Y=-YjJH4fBm!0:==jMLLBQWOVZ?#b97F[;|{_z(#1)yQ4QNzq6[xGe,1Of#Z;985=/sVXnZPGRh3]G+[6yG:_@xA;d+g#0YOmr80GSv[c3(\
-Rqx-D#QX7*YnW;5c6D8Ml?c4I-rmnthd)tixLOU:45fuBg!6LA=j.V;*^p;}bHUzf##/*C[8*Gc;rWRX[FD(lcX7UghKbBWKO9CcK!11l+l/}f|2db14eO{/B7FV-[TeJe%1Nq@dxyJw/UHKwvtg=kv/.hcqdt\
_HE|KiUNVX1!qig{a]m9aZmRhZau5oapPa1DJgIA+:acu=pbvR:-t6M_^XE;cZT3|ANaZDorNRh%9WSr8:MhGPA.{88^#9;IR;W^3Nu(Ua]@oYldSxdM6l?!s--ofuJjK?.M=O.6s:L6aP17X}96tF?XVQY[GvF\
GfAGEQ{.[BbUh96ie1NH)*M_.4E0mjMI@X=i*3}*t2J4wgUVyFB_AMLJ;[bTK#H+YcLxTSo!j5}h;Kth9zJj42|w0](n+Gnbg-]wAUqaWO0!M?kyRSwGj[sX*SRM]}9[V[AvF54%C!@!*-dqR#o-qKw=u|0FS-:\
;\`},C1:{x0:.4365234375,y0:.3681640625,cell:.001953125,cols:148,rows:150,tone:[90.26,112.64,128.42],lumStd:12.018,ramp:[[68.72,92.43,109.86],[75.13,98.16,115.6\
6],[90.17,112.66,128.83],[97.07,120.56,135.22],[104.25,128.09,144.14]],rampZ:[-1.707,-1.221,0,.618,1.243],axis:102.4,anisotropy:.049,wash:\`(!!!+8/2:I_0Et_jl,u\
%DU%mw3S#%;FnZRHGGkrez^C,b+:C5iMUN]Iv:oxvLU1ge}z]#.z.ttd,T:eO*d*B,X0S?Kv0OO5*HRus5*,Oyo+.-5k[BlX2mFJ(26|kY#v}1Ayzr*?Z2-H/nj5.S6,1i0q2QfL8Alw4p-r%E5TXV3^:!+*5PE\
_?#OcP!.q!K6Dyte^b@q3!@;DAY-aWsQ8ZPVs,n|D7tLnZn:R{_*%;WEWVB1P?PQPVpq+RysDL|)GvD8t|{W1-F-HcFZ{5I!bejQ{cMW6HX/;8#NS8[/A=xd/,ApYh.l?4lwTep4}J5k-9YhM48*+#!g/=rBoZ.\
!):Q7oGXH{(*VF69E@,HI3a_y|uMB%{vy94en.zdebA5Do[)DKA]Ur#Ub27M9#1m(?n!/A-/_/xqB_5B17W,;*isDKqsTc;o-VLv=q3e7po6Btvk;iK*2%(960n_1+pc)W[mEBi}J{6Z=fl2_!@Y_o1=RiVBL,|\
P1AKP!5{_cBKqUr!G]/9Q3lQrR/jr?oaI}6}@_0}UrpVohe;qOL,pbu!aGTyXo-Jz9SCz._Z#s=pNJ{ee]!Tkmmo(*55B5/}5scTpeMFUOiaq91G8Xts1t1VBaC.^Uz.MX^0?![1r0(i4;qPW0ZCuJjBV36=psQ\
RhnoiUc9W!t=rdb=wDpH?SA1nNnLqTUDY18kIk.ZBV^j:6TErv{LC,R^*Ln;)ib1_sS=jN6FJaLuyTJlz!W29!Ze#|(kg:pnOSro?;%7C-vCg;BF_*}(vnodHI6OQrYNvUcosQaudD0zm0nu_*m}39giUAj53IT\
03AscJd1+XrqJSV]MIqQ*VC7*lBd!PI=sJTe-e%YWU3:A?Ev=x1vzW4?+2++[*D()=,C)3CsDyt#Vi9#fDNsf5%vn7IaTKkhW:oN?5vLm;gBYQ.}U7a:50xf0|7z--AWEpdFsp7baT1(BMy21T8KnoSiA-S{,NQ\
m^#Mh}ch%OXSA5v?:;lxD)m(2J@[I}eIJDB]4Ad[k1/N^I6zyKitC[G|)%sLXQ7m4inwofWwcR+fgAXG@o(b/anlL2;:ISZhBWG,.nr23]En_ym8pUCb0AP]GdBqW)z6rf{_^kI}/qJ5wk)^@=4xgLe%9vM^8^n\
pP,voRWxsz%P;u0J7N0fTwt-4aq5qRy]b}Hz.};h.9@7]CaNlKVvNvNq%:oo!1|p;a[;Hc-Z*n]3lBrZ{hGIl;rgv.)UV-_2x(t.7R|Lh+u2/_p-77zlk%uHnhh3r/-;2%Yw3ud%.v@8+pBoe0W6jJ{G_ZL(|Dt\
MDO)qYrWz,No=8.Rz;B#uValS+=U-_=XtBU4OMjmt]J{%*wjdRMl2[#yok{wW=t-/qyMpRJ?=44x]5vS:kL5}743*T@o,)raB}ErNIDhA@y8E_![-SzIKOEP.q=7a?[fq3qX.cLU(=-R!VlR!QP6GseFrVQbz|e\
-XWlwVWC(E}4Z@ESV=DE7m:}q5=:*XP||)b7X#PfUHXN20C:uu;hNPrWX=k?M:p2eRk{,C73pstI,+upuzm75C5mu*Q?d)|6aft9ttvr=PUrc3e,HrOx!%%2HjWkAWrB}IBeT@*8Sbkg0!bq]=K1!/ZmUAXBqxz\
d,,p+|gL__-T8.({k{##C2gOwh]san_Kk0Mc;8n?)^0S;=xOn[7pxN3[PaJj.;nqZIIACVN=[k+mB**YxEpGSk2krU/:*tUowha/l8M8{,DUf_@AJL4J!lJfjGHtUKu*{55+P#U%=tvM%6*aBaMW-XbVA,m8C+)\
3MJ)b:rK;:Wac7cS@t*67+}]p@=7Z^hSY95^2d(n?|P%U+%4%!PMuwG==PK,yMHY*Ulg4,vd:#pSS:.g/N%mr#0qa)}YdmIZxgZ4gjm_jrbE]}.{rU;[fw.cyjk(O.WK3MI/H?XrXL9Kj,b_UvUSF#lEq6^b!Tn\
-5fht9eZ{FI:L+(Wo,]%4VNibs];.%6ne6:?@3USB*C|vrXKqNVBl]x/1]^mQ:e,UGU!V-4-@i?bUk*srU8g.i[+eJb0?QyJgaWodn7eP4p+zu+:l/KwkTM,SyW90=t*oc@;1Tn.Vn#XbA!{fmbv7L;(q.02p:n\
JbE[)|cph8-+t,S)B[mP/GP!ZjlGSER|wfe.J-V!3M5(AA4D9;Iz;y(hoFYQYniq?rq=Suzs]G0daX.)11]pgB|CY;n.l6iOPIBxaIe%+Lwm{Z8DA3()d1[XAB5-5ZYa0(1:MyX7aB|A9NC1@@?tB%_T=QNlvji\
010r;#B;6O!C8df^FVPoF9.s%vUnNwfTA|XE*6{!BeNMu*GJA:;[=KS]nL%fB}1op?v4HV%2@69(07O+U+Vnz8#B[URR:ZK|;Ds)9J..ix!^Wm0.S[rs?H_jEo6x^/6?{,/P]}8Gbp,M3K]%uZmYjr+-zJVAjk;\
H2Q6|T*{#zoT:Jj9BBI!ewlh{Q!}70Xd23lu*KooEl9OUrcm)!E%M_8;Zgu*D!)@8S5jp*h^O:HYCrs;Ng,YW5f8{^]fLUty_[/}jD|*KZae(iv?I%5n4W5pqP1h8.:OBj/+0*3/o;@@cx{x?=|Zn)sCT/xS#,I\
E:B3tOAY}.k4#Z;Zst}}Su@_8GdL^{kyfe:hE@[0NAv+6r,5S{oaa%0;M?HWp^ONAGT*RY7MTjBa^sf31-?gYh;NYKKjwJM@zwQ4M{,(;,/6#+OO[Ir,T;dVkmI)a:@#:|0X{;;1:cw1!hZzR|gM6Y]E8dR!pEJ\
/G8ApCq=|Bi@qlbV^:f5|4Ibp[X@y?5]K)p!+A}PXtKAU5;OznDIuR3;n:g|4cANUjhu@@P[5;Bg#nUQwCG:zoR6?m_kSF-[+(q^zs:O[*j]N.i*]VSJ98j{GZLW,zBN:W9g4;*CCd;M#]cH2(+/43UV.Nw.9s{\
qoI^m42rWWvmMKMYd#FQ!vY+q{7zf)y#fKl.=9[1-qD3FN1_}!+urWRVfu)w!_]I15k)rNI*SQF{BLyBya4t(pw0mWW*Q-EMkhhzJ*OwC(?=-ShNT^nzoN|anA^mbF==H[QEzd.,2nr+ady2-jtRvXAnHF:X+GM\
=Vi8D78nmm=4O%B.l2GbGAB=qq2WukW%A(]us}iUPLpmu-fPUC)^q}GLWf+g);O%O;{}SvJIW?EN:RU);rehXD.nkGK/D[x[Her;g1pH1]8G}6@XZZA_Imdyio3-UX3S6kE3whunU;I*S%!i[DDRo{onT.=1API\
rLWYhXz1gw3/LycI#XM+n1UQ^MHMh!]D6nIN!Sj[FEhyqAjo_;t]tEoa#AaIwXx47Eq|?ajX.8h+9[L@z24DGy.B^DNeIw1|qk3=pSR-M2ZULP{z3i]c)6f]Ur_*aZNs!!,zj;s6v8DP(tWhVd6sjM8p1S}{(9k\
{-d]HQ1^6qPMtMQUWnc9}7m@8-SfNHXe)Jmq}zyDSF+*vgx;0-l9,CZR2b(_u@Em9zId[#j6GKn++3nw8lC2GvI!alq_gDKvp!=wS:5*g65yiPW2SgGl@#IiK7*^,!?8T}y!*f[gVF1a1QhG9X_?(r^w!opn=q-\
}e;gYfL=6-bkLC=6m!Yi;rlHc]l;DPIu-cc7r}K/YfHDI.8bJ2)7wKX:H%7O^Xglv)muM^ED_oL^-2kvu=U6Rt^!B9.+2H1%j2ntv)*ZzS.us7{Q47(9gA]2jvUie1XrOEi1:^4VS8p6v*O,z3M]f}-K[9hpN(l\
[K*M![oE*Kny8M5YhGi(3%H#9=n[(LMhclh(o0#y/p^0(Yg*1Aa(8NrvZiZY^;[*;ySMW;bJ[%|qtD,]b;4R5l|0_EA5k%{/1,5t{7E3[9EhI%g6;MnYo6Oo]N}m*E^Knssxr(gWV4P8(4*/yEtOv5;{c40*+y+\
Q#?oeo9I6fv5yL_6|3S^%YfTSPiETw%Oz#byZ).Xk5|-NTiQKfGDy64bdDk:Zs8llb2tR,%4N2QhJ2=hhl))#2,t[*}8r/*cLT}7wZx*7u#E_a*Sh%k18]1P7LlA9H|VqG)?OJb*q5Yw+zoyZRV{hyaouK]XB}M\
CN!}6hw7d3_+x*1+}2KCX|M9f)O?Lk7^Zt.!xJ2tuqNwHaq2(;/(y2pZgY{c()8xN)3Sh-%ShT\`},C3:{x0:.4912109375,y0:.4892578125,cell:.001953125,cols:120,rows:218,tone:[146.21,\
159.07,158.7],lumStd:13.091,ramp:[[117.26,130.64,135.36],[135.84,149.51,151.75],[145.86,159.2,160.75],[158.32,167.3,164.49],[168.31,172.34,165.01]],rampZ:[-2.1\
31,-.733,0,.674,1.133],axis:105.4,anisotropy:.516,wash:\`(l9@)1SyP|u,lu][}i-w,XHvqh!LM}N+a3hMiTeWG9f3_@Yw{^@XpGL_IS2]g147dKm|5uUC5q@MTt;3w{1a^xH8x7+XVZO?10,pFa\
*r7oeVs7,F698YaY93}N[N+0@F]KqA,)s|Sj5M@E{%Y1SxtYP)XI)DQ}94ouWi3HU;67}/((r_DF0C2aD:8,|z+:l7D/GDOyud{K+mF*QYV5=?s;Azs5W72KeD+KgpePD=)-4hd}i9gL5k5!^aU;;*,MhY]yC^8\
hqJOqQ9TndT%tZ:NG,l2g#o5E2s9AQoX8=q@WV03nC^|2bAlF(;}MV{qEZ9Ghw{{;J7DPS^%GlNR:7{pwHp*pG0xFqr-y4*uc3JN+qx1gQaR[jGIny(wQz*:xzWc%3dm_{6hOFWdu?Dlvabm%0Crg^S2%vq8V-w\
-dF)N[R8[Hm{Z-j1LX92r1TKi{RZVShmVzkz#4@99+4md^e*092FpWK,*B_#.neqG|g5ldwF@;oHc*?PTkyL10xDiL!qh+c1sXQG%j0CQmj2#WbW#h3gaJ_SxA=4wF7u_-52We--YKp(Wk#75UnzHVxQBnH1|2j\
Nvc{V)!9fD/0@)x?lOgl54UO,64Kcg!6E??hFEnf=O?,bRDh@8/woIAj3AW7v:oAoO[z5{U]]/s#JSWETj(#qr3q6DZ5Xd^TCAlqBxD80e0;VkwMTTcTi)?M39:l@PrPr?AW.,Wyn|n[6S@V)^[Ug3nSD_l495F\
%dq_EzTa]gz+lUNZ*_^(R^;o#Vx!_ctdP.)6LV)#.CPb-P7_Gpg_0#WfLI/zi{54AW%3go|a(q+5_jv7,+:yTo^[X)XnL[emzRpp1tUr6+[h0r/f,abna;/+)e#G65i!f.1.L?CPCSG_E+,;)wf/N:Sx;1#W_^s\
M6:Plh}G.f0|^|J[=?YaVjfl|2=MCkGX=86We0Rwr%/kZ5E7#-,zO201t=YE:BAOwWyTKXd)MYvF2h*74mxsj6|)b*9R%M_r_6b.5hBD{@2ma9T2.cJ8BB]G!:Q10XKX#Ssg;R^g8KPi5p(bYyTavl^SJL5z9QI\
R.D|yMfE-.iY|z{#q+u2CzF|dVF{strE]bF-2EhZ^QPTtl{,yMa6!CKmQ[7XZxH=@6%b}h8w-W]zPbv9We7-G6K_d9{#HyJe87+7|XN@zRCV,V8[Qg)TalJF*ZdR,{kh:)%v1hDbGS[^ex7^C[j8}EsXRFvh(Zz\
-Co^5wu2u7;[QL-IjYTI;Jdd4z1sZ{50+IY[c#hX}A|@NwD8qVFW!}{G.TgExt*qs2q[w*TRwVA0HXcg0Gp;Hf7SSA;7!UyBPo4T}gx:5YGY}ITC;](^+ys3F{[1JaUd%}z[5FULiKq_Qn4bp7s%y;|,XL@iHxO\
ZslUaKu+A2*5nsMu{/{N.{z-Geu(Nx[_HLJ(WY.yv/Kgty{*C/GAWM1Gi0#6O9s_2pR8OmoSd[4{bShVWxJPaCUo}]!SeG,P^qM4vEsri@A6(He(*x]N-5ff{U?pR^+{#krx|EumC9E/%c(9V}s])%t6Gc^ju3@\
xeJ@OjgfKsMc?4W(b%MAcIy-X=+.TIPfZ?tA|9:V):}SZ1ZzS=E/}Lxp7=k8Nsgb/+c3jT^iT4m*my3Fvma1c/aYfq@U*y0Xw-r7]D-hPWep6vdk,rT47Ogkk-C1y[8y^MtSJ8TS(QJx(vfBViS2@=#Cl#S9F,8\
VJ*GK3OG)bh1!d/fOOX9i58Nww|GIpX2B#lWPfIb2hw}KXoU)u|!@n7FTj.Glw^5dj7*K5C/_YuG)YTrFMjpwq#cLGRqgOaNcle@?%DFk)K!]4|Qmiu94]4TJ2Uw*!L?9gL{-+2W[k4YC;1Yt*Pi6K}+v]jcNR*\
Gjt=kGHDKT7B9m=P0ueDM((_EvYA[{1#oBl8-=ccgXWp_lpxyGPG}8TQoHpbe7rMss(QzPJSdNGg92w]UVSH1-|Ge/1TmZhLc*D?zIR+(b(Pr%*f,/B(Ok(-3i;b8uGYYcB0SQO3-@8=sflo;fLlfAw5s:O}+7}\
=EaZ.MZ)]3p^+2r59_oLa:V9c!.8N^bgfOgwAXZ.Lx)W)Y?qx)Ei9AN@0OjN=g*:+mrRHKPs+,qMC|5N2x98h#5R8Uhqr^05;go?pA2.W=n5FW+B=u64lcAKI5e49nf6j%CsQxoN05uUDwJq#?)-k|luxXti.]V\
Spe7L#ho(/cSFk[L_S.Q(ZOMOUi}JHR|Htu0t|Ax]iI+padcfTNFV2f,SaF^ZML:l[QI,DbL*PwnHauYqF=R^Ii-+=Z9B@(-_9NM;6EP^S]DM24a{ZBREnJ4@|}?h1#i+XH#NG4#?#2?Ly:oc[wQ055k4oLs*}z\
xjs;!XBx-vF6}g8QhSoU{x7tJ{wbSGV|vX.m4@tq%d[Jw%ds67X..fY39=7flfk5#Aa09S@xc]f0zIleWo7v/YK[Ou2*EKio]EX=EAlk]#51q;5B{[1TzX[NW,*[A]pVPz:_!WAB/5F#.k08_Go,wORmr6}J5W1\
;x9q]XFOL|eo}C|(6T;Hislfj1jtbnBfAa](RcjmFXV![_HB4bt}:OIfH.=!B^/*%.0q,i#Ndr]8Eo/-|?+cWxM40%URVXcU@f,cCQ3SBpF{fozAJM}A?_I|43e7e4UwebM#3ArJ#7:34Q4mIBf38qU7gl3T;MM\
.4OvXFaR0^(!@WlfFWu%PMhiBj%Sz[Ojx#wFY^a-ku,Tc7z4Ml^-mr%pTJ.txhH;_4fV7YkB]hFddtPp?_}odJ0*2@SyXYS+?/T_soqPt|;byy#[EqQS34+3id%d?alrFaY5X/JdDCGm||6d6RS8CQt,p@TMO(0\
2oh?PPlS874@w]32?Hkzk%toj[xGEPI}CD-wbPVSuG9AD+#ji!.s4wA+LDx#s5IX+tPy=qmby=E74t;[H4-dh#MZ{74EBNXR|FoY9|kv;#14FZf6*b_+;la,9v.wmB,k*!kL/^m.PA;qT=r+VP/LXt.IskcL+n]\
};C_(5n*JzSzx;WOYAB_Q(.J*IC8[;h*_=cudO]3lkiEBBwJAnx36.js#2jwb(AB]L\`},C4:{x0:.4365234375,y0:.6474609375,cell:.001953125,cols:148,rows:193,tone:[124.91,142.33,1\
50.99],lumStd:4.64,ramp:[[116.63,133.73,142.06],[122.76,139.22,148.81],[125.03,142.28,151.08],[127.7,144.54,153.91],[133.32,150.55,160.19]],rampZ:[-1.867,-.589\
,0,.521,1.802],axis:108.3,anisotropy:.215,wash:\`(!!!!5T*t)ZK6LW,r32#%hJwO*f}@OvXm*r#OuG)R[wiI+uu+4KPCfO)|t}}oPSV/}Fz@tP1e6,T@HYtz(9]M)?QjQCI5gygHTsNHl@19H=myS\
.e3@!EXv#DdRH!|MuH|4D=@TL+_qm]Q@68H^l*5@KIPn6Ch,1GD=u-R.t0YHeIw2!09Wt^[#h!z[0z(#OuD^d:|4;1[1RGzO,i-N||n{33ci(}DuDFx(H0%ct}U].aGQ.1KQyGtNC=0QLGOO2o3-8*LXpZu9:_I\
9][qMk?Qg!#*G]9UdLrOKarEPTfIx_cyvmAc8@Be6Mo{65:d-;;N^up?YBx:n.g-u8n1P8g*#pqlzs:r^HoEU.q...-|n:]6Kkw4VWX2Z[6iz9b9p}]kl*X]t@{C_24z#A1);pGZ(7rXn@bSn%S-HpxbEpCi(!;\
xQ!6[])8XY!(RZ*p+D={/;=XP?Z9Lpv!|4hoIGp(P(T@33#u5^tOl?@2CI^dny[?f5cPjw4j(Z_gH7IV/s6{tBxoB44)1ziMnR}Gi?GIywE@ibL!}GvGwOCpRck9sna47g^5]p!hhWe{BA5)]ThTjN1shtT5h_%\
WykR:h8E=S6jd2LzeD4b)-%iOQwt,m,P3YoI1;MAqWvyUsM{,4=1eCTWiAA6_{w::L8WXXZ%Eo-OFQ!A6-_]9Z8uAsMCfKI/22M1dp=tl0{q|ks}!%@0Hm4i?c?CDD=U,_FO;YDsyU},,0RhJ[@V5J5|j37kZHJ\
BQwq#oXXL=(e6cLe_.TjYRQ7:z=PpHo))=_bX=@h._M.)wZoB.5Su68,ibCUfvBWZFO),w)}g(Ag?mJ{H*.nx3Pb6K1tu+*1h)VMC0}N/Gs?Gn*^Di(!@en/=TZco7a2U7TQ{8UaTd7f,Yye)R*8v2JtyjjB20y\
iYShNCY8{Zu{QnZB,+h9T5y/xsXfi#qcib6{!_zAcJgM9XjdG#_@]cYm3nCh]zE(-mnxi=f|mU*Ix;+la=96sGE%nlv+C=9xWY9kHX+Wp**rZ-2x(mr4R%nte5()0zWr%+3)X3EBawxtAPM,iJuTdVxa?jwkd,9\
1oY!v^RK94l(.nf,jM)cfMW.:54Q%:0/z-n_50Q,A_%{v.eI/7{,d)dr^;p.zjUF%WiSZ:=In9:K|?wXWdJRD-}Etk,8qVu!P:k5jG:(XGc^K.f4Oj#asUcT^hW%^ekFs,-eOswKre0-TT^/Wv(Go4M[L!Ka(Uz\
P!uG%mLkyPVt;S);M;@j%jaX+RTa(5;Dp1RD17fn#A5K}fI-7564G1z#{/TWYEOT7CTB-)S^UOU5sl1Fk^!GcI/P:=I7fQV7{6+/z%ju6N#p([%o.[^z1I.A?fb#Jz-KHO|.?=6T,9nR2gfxOR6pV08K8{:0.j5\
@IKc(o^eq.sns9KJqK}m%#=,2@]P;xw{7tq?Ku,Lo.IpBK!#oF2o8G6A!wo/DFoejESrdAkBdvtVM^B1fVBM1keQs6%cWxNqw].77H)t_Py)ZBEJxZ^7d[gMr/pfvxbx5qGo]bM0%3)NLFpSW]+[)F:TyyzG3Zu\
#k*sV:2,*B@Z9{!1i-NB6r}}blx(5OkpFuytZ/bZhY!P:Pp5MT9C/}C:|O_GOxSd*kPsB!QVu)AE!HDZ=3!isnyQ/48TnX{X]hckf0xq^hYd_q1;td6MXmVI-Q1uwzeb1G8?-XhM,/ugM6Xvg,*AZ;[jCTM9Lnx\
2lQ{38uq]uVUP=.H8(l*8SegY=UpSDi5j-2]?92wysqsljNliqsQb0%gbLB,{Y9iGd0AL/5%pv0oE_8x9%Ss#@@O@Nzv?Tb6{GodaAxAz9s*!W0?w2Xn[qMR,U_JK,|(l9|c!}rhv7Ia+-7*}1+FToIW!}Ng*97\
[%.VpNsDem7.ip.%P,JQu]ZeD^TU=LCvOI.w;]uD3S^y#(Cra!ZVR*AabtNGamn2c2SrsocS}T:5:371vE;1P53j,syaTWCF[mRnTDaQ1UnOw9=pcRWb=5yqxe[PdS*vh=-64%*|?3e9X{0v;-DWvr3Vi]I4hcz\
;Ir5t#A|.JxC}|d67XISoliL]d|EPs;p5_aEkP4w#_H8M:7dQ]Ir8qb%qpd:zzOl_woRH4)j3?J3uVdZEJxCwXdY)Q5E!j^oCF8I@aE9VwvA|]%X]=5!-Fg2-8#1E54iAj-;RAJuP]!2B:1IBWi(D#a]ObxF4};\
JYEo:izV%^V_X.CtW|X){E,]A1Ck?qs7%lnAhT}I4;7ql:iQs;8b,AGiGe!IWnUe:RJnF2:1tnvUxsQ=Vg%up!eejPhCg/,U77zK8aIEd++Ia(oXn*:Q-ZS6Y9)%ff=%}sbj!Tf9:G8!F{XHuUCH6zKN,Pclsix\
?}adC+/arZH#(h(n;.,HgN1w!2c{h}LT%aoCH:RTw/4.=x-v]XGs.5);1+V#oy7OCbQ[:2@Gs=W/D73wBZ*dMgqnRYb2-;-P%)#,Ansogs:!I|7gw*jjBKN}t11ghLwAID-9.|};Mj_l1jns-E)kUC9kL)}h@ij\
#dW=Io(AY4RuGPWk*2j9Fn_%J*}KXQ}5gJ2H];A4b{utm=8rLIg9aPv6;e|v0:Rq+|f7#kO_mCp39g[kS[%+o}Tm.Lvl=tx)=M6K!8tHA*;D={HlAUt7P@[vZ@fO3Y)pn0c5kV@.O,!f|suOj^bD.0nY/?h_Z?Q\
}^e;Z1d%u);jf1WJlfOBf:%hfuKszWEkTsPB?8YO|zZ0:P3ZP/OCR@wA,:ECmKW*UCeKKX[7[QUFvD?hT4G|)jEvRQ+Lm[D4Z6V8NtMkzB0S5kh6)N)5@8srF7TppZ(cXJf#[8^9+[/evBtlm;!L;R)a))VGgCg\
E=VJ0UBn55Zuz@#!rB^XAxtT_*]BdHJRnnLW;AqvK}Uv3?IAdu*}aoO[F=4Z}!73evl^wa[NJxQp*%WrR]Zftn,9:LP^}.QO?cM.BL|I[*oVX3m(;E.b_EVA;sJpiESR/Vd*WqCG=ImH)_vPGIIvgZKq5S^B#,[\
iRvLTqxQRZgcD[)GC*Ly!a!Xo}-EvPZ/iFL|QC!+wqs5Kgxd|plgiFgFReAJs}Sc.=kJ0{)=*O^!3wKRM)Z-UpqS_J;=^zqo1rUo]ofeQA1Cb{ZMa/Ea05Px,/6%XOxQC(I1(dz:!6bOFe(Ntw?]dzm[K,HMq[+\
d-N/_5BhG2U288iAX-!UTn|F_v^!Pqe-r*sSJGB#/zWh;dG*1aAd.G|wv)|Ds.G9/R4HQ)nB}nf5xrX)YTvC?mR@Y2mJA^SKK}[{|rPQiSW#5WtRGq|h/WWN!*B3#oKNqM|AO^=VO5To[]7,x8EU6SKNg|q{.BA\
dxP3u-:C!O;DVa(-ArZ1Ahb:F7UZ|U_r|cyA?Mkd%kS%5*U?pi.5:0+{8@)0u!-*G9G7j6B;aXz^pq!k0t89D72yK;J[7-GGp9rySHfz}Fz50GI:pJx|qdbKsMG{{2x{w,to[f]Z3iQnXyzfOsqOU1(1HWkoDUT\
EL;Y[;-qB=.62Sw[u?]lRMyvX27syjP:J}{Yc}%O|)5.2Pqh[e8[o(;3z{3Q)+?q^:4BuBwBK?mF4xxa]%F{2/A^,?mBQO!s@@{Q3Wn:ZuAP#3b3;,q_[COWLiIYxMdSNQ=3}b+7hC^K,MUePcYAZ?H@Lery8y(\
0/Jy/|:?rU{8Tph-VV^VIai+BEx?.@-lC_pi,D5Z:|14G!Fn/_m}U5_DwjDnmav@z{R(^[6(:5m2@n7(+nq--(c5;DQCP4DS|sMJHtLAdN48!D4f/4#]B7TsR)k|[2OYB2?ZuPUJo^Y:hfxc?|LdpHiBL27+4RC\
{v7xF%1Vr}}w.,Td0asPTcj8MBC2i7X{?rUn.N?02,UHeukUCDFn|s3H+nhjubm1MyTLYmBW_cw5TN9Em6rnGg(kgN-^WO3qIEyNmWs#AXs|68iLj/Q}U;I7cuEJ9.yro0IkTUUN]-u4Cc?^DDV#A#)inMXXAm*\
hqQyVJ{,+a]Ny[;7#E5:6l#H.V7Od%.nekovnL?8(vO1-Q.uJwFtp-ZB/T,{)Ds}o))Q1M:s,Fo%E=xzKfZD;)ab1;KNRk7rtW:RzWyFCuAP5u!v^I!TM]t1Q}7U,f*yk]pYE#Lq^W|)fu9}xCk*A4n?-tl#a?g\
pzG*ims%hg?l-DiJqq/0?cbPHNIdc7A#?[ZZ=!=qaDO2XAg/z{Y7^/Nwx%?T{jxZp:cG),2J}gz}ZBpn[{Vm5BGzWY{BYGY|0Lt}Y[Ov3MPuOc0nQ5eRfT4#2W@zb%YJG=Jw)HVv{*cfz-S1d?-7O[|s-e)jT/Q\
)EpEApHHl6(_!{R}-4[d|+E+3!XV1#[2^rO{8:RP!(|[vCNh+R0b7ubNL]T]/\`},C5:{x0:.4365234375,y0:.7841796875,cell:.001953125,cols:130,rows:184,tone:[100.69,123.25,138.36\
],lumStd:13.785,ramp:[[78.72,101.45,117.19],[93.9,116.08,131.19],[100.54,123.25,138.62],[107.55,130.42,145.49],[127.04,149.52,163.39]],rampZ:[-1.585,-.512,0,.5\
12,1.892],axis:79,anisotropy:.334,wash:\`(!!Lj(l4lfM!7+Ufy*B@4w^y,)%6rjVew{G6yebuJV}g9([]?sw;4%kT_uwZc_|}W;UEa7#=pv]:c3#QVCQ:kPk6jVHjv6bfzq/t|Bu?ih:1C-f?in/{Nw\
=kZj7|y,kJ+4QOuT6uEcv9B.G9BSz{QXfIXI-C92ZYEL8@y94Oh:Y^mizD2(F6CUv,0UOA)NYVhHM_?s?q]2S3ev/^.3}?7m||iH%X9w=*H]qBN2z#F{N,IZw)Y0@1+#W|kFE7K4s:P*4%t#;i[E(ZIA!}aoa%x\
%Z?#GAbE{Ygy(SC6E:]wO;Smz0oJN#?)eFFZ@oqH[b+OzGR9(Q(k@s93Qr+-@etJ8*-=+R.mAR:Mp@Qje%!9Dim[b88AJR:I[V==n?i/}^p9g[7NVo+c;a8vE,A7x+dlYqY3yQI0[Fu^g;Fbs8[9tr3mbgUv%Si\
]765nQm4i9^G_%]vM4CpHE^ATBCia|A|I%#!HRd.VUH*-?Yb)58B/Z1Z!mnMQyZnSTbxw3){/A8ThdZ|vIDnaS*8uVMz^!-WN)ECj:4p^EW0mTR5|IVbxP7|M8:b%uKo)-+K2lW?Wh[V:mpGKqC}}]*C]3llnS|\
iNtTCDF*)Wkf7jl)qvaDC{m0h|yC3B-?KkG.L)[U)pyS2:grE*rtptVo=7B-;GB%K[]ZVRf}ttJ@|_d2b=G^;]J-vA9jaejdn;jNgiNTIO;ip,*utJRH^G^?v|TWotPGf,T.-+4ka4YcQEx@|MQh83F#qK1@A|,\
zjG@}!0[!)1[;LD2N,@Kw{T+7TK691aRtVdv1kqq8SO_US|^][G6QMwQ?Ztq,YL6|-cuUZxT?pz{6-.z^-dh7/vWjHNyCI6m+={n8H@H220)IkGI[vE8#N@Rwt3G:[dRf9QWYQhElr:slkRcygX6enpWZE@D2X[\
gmEF7SZo13|/GZO1Dbh6g72tO*_CT)1i5aSD6+E{.EjTyg))ArYSG(1,8+v8cU!+8e.-dFFpQa.5k-s]gVcP}qNtR!u0BnWS0.e=;Z:g!+,z23JY^*6j6D%bQ5/*^/_I=0wvvn.**OAXa;!P|@aW]Q36}D,1zc[\
qk@}?EzUh{)L.wZj4(ZDyD(g%][bk1yoZ!-=wsTTw4CZFv:XIoeF4e8R%{/QQeRG9@W/GgYkG=FAC;VKxRf;4=tLr3j,Xl,XUarJB.7yBRxpODGcmggW,QGoiegJ14hwLFa=@o,H8WyLSarr3=hc.2IoO6YQeIb\
t^-{dBqY7SrN_bRi#e,v[g.#)@%qJ[8rp{XhM2_W}9?xQLo=?m/0*(Vm*^{SX+S3xV7Y]5GeN|b!r*pTSmWSQ1KWHH;9h*CPu*?p;RU!n3+B_W4i0Vii6KcKRv#IDlAzyg[}@54Yjs;]{M18)m^tGzIT=Bc2D_M\
g)3!vZ;X#4hbOmP5?]7lJg(vC=/aeFjiSOO*P[wCXux,hODJH0;K!f27^vxurjKT{75fxRVxMk|kXO#ey.UO_1csTHosEN|G|*?Q}!LZ*2(:4Fhw3W!N1QMq)Q)/Istk|6DZGZN9CWd,eW3GM^5H@T{RB;?9tWp\
-G;k@a?SqD4!i%l/IV|kU@NTx/pkq4Lcvn..p,BuVLD0-UCJ{^Pc9RN{ilo?;+@{cd-4|_4J{W.,=i?}[=ju5^(X)9tzaTyQ?y/BCQOku{QGF9QBnktfpNw5SGzW!v4CQZ(V@lT5czJoqN^J!;5vV31Yqi|harz\
UWk#r*1JKax.eQ#CninVent7@b7:XMA,wZ5AA+-R%u/[ml5J*D/)yx9xRN8Lk%=kYgM]o:vMozB---E2msm#VEVz21JUhT7vMARW4O6:r#uz@;h_^h/@R+8g%exK#2k2X)CW/O:[M1TJZXtvIin!;*?Ounq[qln\
WhsH*.lS*CB9;-,JWB.x(Sk%!hlQu?dU%:vWwC]X7i;0_*c:oT|;ys_(AR-Mn?:;DAq7t]^+-}C1NNja{YY9/KEj-?Km0AD[WirNukLRzY2?2An9YGb2EH^trINHC8O!3pXIRFhE+*He0znbB/(edr2m6hmZ@em\
R?b2SHap#7yW;O-A-Z]kW9uVsw4VWjn9*KsM1op4*+dr0ITe@i7Kuy7vq#rz15d,)!4j-@)V48K[5|R-Ew|{IqtBNBp(mz-zU!]l:xCtw6eBI:H0]vHk{WjWUSkfal=6!?[cF=c+X])},fB|O0dV7cObhmb/iW?\
ubEUNF^O8s@!Of#BA1YoIvxsV]h^MX@gGX*a%N+UgQnZb}_-hj8.Q38?i|5vPm@#CxAs_rq9_1av6PNHf#8j1eCl..Fc@bg#Hd,Z3|mo}]?IQoD?wF,ScDBc}UF.Aw0KfSx#%;3m,qIIM!gK{OBNGZ^UR{OA3KJ\
]52f}I;xhq:kaH(DcEw*2DOQC76|A?WdfXxD{?s}:3JTh80*u2Ph9c{U!(.3E4{Crj-sP@5!UB5TBrkQ46,H(NmV=jy?D7QRfM;,Y?MmPp7#!U7SDP[FW6xFIrdJf9rk5|pfh}huW]Vl-cSPMD)+/cRRpsbNVpb\
=|RlrOm,TPyd3ZAIGRDUw.FrM|I(:6d:pL!GiRP{8s{k/8xv47)ZtZ[nt52I:@tWC6K)jE5f%{hk^:8(lFX(Yic3XD--NhMp4?8J(l^9#//CgSA.@LfEEPaph8}oY20IYs.|N@=nUvF9uy/),h/]MyW(-aGTIcG\
=uJ9ZoJkrJx#/YwZAsfkzO@//+Jx8pi-KJSc0/^%bd,{Ih5]_@_7(%HPsUE@o;z5Zj=Uk5XnlfoMwTJKD3dZU]j(%S=Q:FZ[UCkxhf}k4As(FN]fx9%CMa6]Dl-oqQF1@7yIuCrS9[x(;UKhPD)P3.QVFsY@ppI\
KUzM+!j[Yo|@Y#+QR:sKZ64Gjtv2T-OjwMd:,x4ujDR}b:TEX.sgmyXYK(/Bnb!x5EtlVMD{10pYc+mTt%NT39I;Js01+%.)SnS^8OX}4.rhCZ%yEJi]f*6wFz8UoYM8/5MZ_4Rjv*0CBu_g4*dWoEoCq;B@!{e\
T5rF:UiQ}}RIHkdPWhcd?=;l56LSNDRqkdR28y}WN57f|vF/F1r4S0rQqiAM_y1aIMZz6pB:XWdlFqCTH23EoX(i*g}Oh%Pos_L4eHteFd}Oi4_KD9COAD?=1}n-*zRZiA%MRNv9|Q=+?xm/SEV)R,/PsFJ|BI@\
Mq{Nnr^*Y8YopX+XGl|HE)w,+X2={Ww=ZeDv6sgb31:H4]RNbHB{i=|C-J,,}Td4HNbh#;H@a(rs/,{m=bapbBE6;x4T_iNFo/=/H]ZELGV=VXQRXE!P_%=^3hXWQj]|gTVv;}^3vbK2CCVIgZ4S,cpwlmrc+nR\
^fD|Qgere%d_h-H0b^}Tk[/@Q7r-Si^2wzvNQL[WoNyT}WSH}UN{!g8#h%:b(S30avy(J;Wzdbr.3Hhbs[XV(dNd5f-GX!4vVGT22WkC_yP%EWml@w^*^YZ2sXLlO4PtOI88rnr}=o!)A|{,H3|]-8))T]MQiRL\
H;zenycYQYtJ;Jde;=jkZIpcXH1I7FyF7=CPOp!VSO5@*Bfi-emo73u:Uv}{z;XwDzw#LE]QB?/59}SO1;[ZRmNO#Y!8BJJd]=Oy:M#LaoW55z;3kZZ5r1%0H0EWi%oEk;KdvxVirrFiTJ[:K-ZpTF2p5b8ODuw\
4Lo(ti*D]@.Hjf@UEgPr}86wG4MkL:-O=^/=6D-Y_@t}[(Tyb{:5y.KYFHzSQ+PFis[YhPr;!,YzAg1pe,_L;9VIWk#r;z3Xd*p(U={}{J7ZGLbxSC]VMF%2BpFXoaC_mN*d}#c1l_VV-vAIR*NT5Vegc^}?(Xc\
}g.:K8Qm#zIvn^%4XI5R5q9(I#Zy595g|?t.C#K(sVu,O3NTIOFM],U+}^?ZWO7qw,k)ncjkH5f#5ew+)R#+C(Xq,C(,kB5vznvRS:tbbxX@=yO;4lGCSr?52MwoR;Pav?*OkuoT-pV{YXzI|hN;C55o3gY=@f]\
P{=opq9^Cc[0K#n.p|x(uaSetIgY;5.ce3yc%k8F;9e\`},C6:{x0:.4365234375,y0:1.0224609375,cell:.001953125,cols:65,rows:118,tone:[118.73,136.84,146.53],lumStd:13.286,ra\
mp:[[85.29,107.57,120.24],[109.89,129.58,139.06],[118.82,136.78,146.15],[129.78,147.29,156.01],[135.73,153.29,162.04]],rampZ:[-2.256,-.572,0,.805,1.251],axis:8\
5.5,anisotropy:.494,wash:\`(!3MNZv{Kcc*}2yhncOhz#Ag8I^mq,0KBP!Z8G(xseoH%/3@tE}G{iy#URXR)3Z^2^5qmcwOLrSL+DDVpONa6#atn;T1!5G0M(x@5WtMG-5rr!=u^Bv946K:D@NkgMfN!ByV\
V}MPS6}|F*gQ|8*}VYh_ffJBc!%,]5/mdSKdmYt/5Q,Jsq0H.=r.}iCXgDB|%oLQb8i?Ev6.):!-mbwF}LjT[Ktcttp,mV.*l/Sh]x6u%jdx48[@ppxg1Km#^[M:m:HPU}k_}9@z-#(gTof_/BWj#ZI}5]/+[:c\
qWGQHgK04Mn6dwmM_6dqxwHDV4Y[@-z3aepW2EncQD+3-zXzOY(Noc6lL*#EV%q]T6@2xFuHz.r,6Zme*eCP)kI[V=.sZgf}n,[%^_zu0%r]eoGffxygbph-tL%*MQkLDh.v^g1feJX{W32Uv8)!4!|Bwg_cjm8\
t,k,l8[pnQO|q3rXm+:SDl3Y=_pYl7xcU?YS*f[Zh8tEuy2ffb!Q@]I*}3LG:{4@H,/CcNI,Poj{N}4lVs-)H4P*CHRLI*7I/8:o]O78)*ajr3IBK0Un)tcVw-=}#8n22vc+v;!^fOl(^)ryWH24D|v,QVUA{v|\
WFW:{j*zt#q,EJE3*.UqmPe_R]Sn(k{cF0d3bo|LsFvPrhy9VCYW@{+)C=KjD7mK4BO?xDz7x*pSlqVFHugg;HH*EPoj)1L(D[A9g*|_/AR:@j6FC_Zx*69.E=UwUpPvl67(::OTxQ-::E#dX8S*A5MrtRmlB8(\
AW}}y570jV#-8NV0xM0])x(ufu*lpmcjq-LY{x7u|+veYGj4vTco/C%JjG}({S=omM|vD6ztkD*FRBF{,Li=)|lWTrr/2]U17,me#e8U^5jSX0Pd,e{r_d?h-jePvObjeD?e!fnCm:KVO4ym%|3*6X._-6YayX_\
;]fgvA#sg?_(dfXOTwhgFuumF{P.Uk_U/bdKLz1Dfao)=Tn(W#5A86q]Cq];gb!zCpo9qaEz7!=.yNL+M2UxE+|wrslsAm_qip^wccG}An^)q=.HMk09p\`},C7:{x0:.6435546875,y0:.9814453125,cell\
:.001953125,cols:42,rows:76,tone:[120.55,142.51,156.45],lumStd:11.588,ramp:[[96.07,116.22,130.57],[113.78,135.96,149.92],[120.07,142.54,156.52],[128.74,149.62,\
162.38],[132.87,152.89,165.91]],rampZ:[-2.198,-.558,0,.652,.938],axis:132.3,anisotropy:.265,wash:\`(;.sL3eC3p|ak%p/O@,/A+*;LIhcs!}=#+U/a{G=?aFcDi:crxS_NHhFQdf/\
./r80%N!iBfwpOZqRg]kGd]0mRGW5@HsXp|Gx[28TaKYI;tV}/}cUs/TYor@ew}i/nevT_Tj-7L)#g4eKGz53n}7^2YB8}xHElQD{gH9u@??_p(5c{N59Oq{_%866-%^_AYD22d5}@cD,]|35:RlB!UF/S3=NiE\
7yU,r;3?c5h6;ztr64@68V-}l(A!M!Ck18l/2j4(Kh=hllQ8b@}e,K@z[#7N53?NgkUjplw*vVriZV!)bN%6q7Mt/Sq2ChVG[g(lkNn/|ji;f5mb{!9Z_|w?N[+[G^l@I0b}PHTGim4(xJaG_m[dfE]H2u7bVi8\
]@1!}E%VQ?z3H_F/Wwvebq|EKWbK(KCPDXor=U@fe|YJ6fieS+naG;((_(b/?8qeMN8w_Bu^*P5uWF%CCbHHX\`},C8:{x0:.5537109375,y0:1.0498046875,cell:.001953125,cols:88,rows:126,to\
ne:[61.89,77.54,84.71],lumStd:6.86,ramp:[[53.78,69.2,77.86],[58.8,74.01,81.61],[61.89,77.52,84.23],[65.47,81.17,87.27],[78.61,94.48,99.44]],rampZ:[-1.188,-.495\
,0,.504,2.42],axis:81.8,anisotropy:.159,wash:\`(+I@ejU5Z2fNrAKV(N6vL(mt|/VHfsvW:}QTn6-6JDu}}x+mcOu-Jf/px_dRa+.APYZQ5ygR{gQ{!zZ3q9dw0*k7u*[J*a9-H;!.Yg7xB/CnSSz+\
/#JrB8%;*+MBydM=8vZ=*S?G{wmh6hAXVI.7-aijROjMf1oT-g|Wrm{.2{i{1RpktysNd[b(]CO[}:V[rUsYhCrOwOPK]chCkT3ny8o-O[vrhrynarvI9=a#LAoKTlmPc17hV_tfwqkiBi+45.Yzr6=tLj5^b=k\
|A%mrN%Fz3|#):8ccwKjT[#ek6.}vDSv18zLa*e3/JDC41Qb5pz}Wl_7W)%y}t5aQ+k6aOeS!U,=||J}S-SR+ea?_YOzFR-*2K6!mFt?Iwn#XBiXAJLo7r(a(35nUjOHv6robh72coX;w-;ne|z;52Jmuy+PFse\
qo)w4s%k+h)NSx-pVtDv5D{*Jfh.bo?fVFe%0NvA2ZVmkx5Gk}kMU4#ejJ1bZfGAo+jkHe|t}z-FB|Ebo!)Xv#WZqgzFW/6Y2zf:_7/4W90DdQyFd=d-dh5XK(^R8E_?n2l{+wjF^#c?uwuszh^67rT9NiwBnP3\
d)eMC#Rm8E^lfs=11sDN[-9kivcl)-?_N316d+qiZ5P|VPMHvY}7*u]}cbGxzAHY2?)]^tnS9Jc/YYl8^#ve+_],IiZVHKcpOcxIcF%fGZx1wXSeykD4uy62DkPwM1/sizlZ,as.:lpc}u^O4w!(+2@=4MFu,C0\
!rL=KS;[7g;ZTRzdGd5+palzQj8P=XUlHiUm{zp+MH^l}4+yJ221:4U)GnQ_a:n_g8#c;fEqc;G-wa(3MD*M|rNoDPQbFgORqXJ%yq{Qp^a7-]FT#:_Qx;(+QupWg2d.^**FC9p(wD{L@I|3!sT{7A8I16:?Z;.\
KYS-_-^A15_veFtxh02/1{%TYq42f%b}GHOWMXtq{qNItoZP.c_G)D8^4)HioxqT?CV]}sC{ytM^Q723zuQ=*7PJeK%dzRAPhoeG/-A4?sp:5gZ6hGr32tw7^QW#qn]p6ZLfW5{bhJ7{rPd00ef/UR[5Pt|.nwo\
-J/mXY%R!nC^sm@JW,;mg}TdG:_XdBnX*[a2yzGo)p/[TUdNcMnXj*qTeRuGp^a4Tx2kH5pjbJ|Q(+y17n:D,.0njAhbq}CE_sgkfnohTujfnU!670Hn7+luT.[GI;0zc8+wp4Lp{-SY3?,hr5jS#SW1_[Pr.rf\
B[F7K497:o%c5!IVbOY#d6*37J#=^^_%N.1raFhY!!EGq13tW%:.iPE|oRSMm;KIW4}VdJVq-z:9=ez;nY1Zrycxmcd:g*I.claE@U2}0[Y.#j|Pg%i?j{Y8hDX{@S0geqEhe?6t))_4B+a*HTErhAaHrEuuvyr\
.;oKCgEG{X4j95@^mQJ+Mdt3g579t.AASFf!9i)!.RUkzqw2VqyTvoaa:;Xc^3e?z?]k|hCrnb=+^*cLIq:w;[Vl|:6z(E7u,?82Jk1K7;XuzE{tD*+yoeSP*g|/2=|vop^,vItZm_,HB]mZK89+Uatwpj*,dWt\
ViFhZwlJ:*!2pTFxWpd17U+l?*^%S?JfB;3!(UT^RyN82_]cE=}/u9*tsto|(y_9egoit@dYM9{gA]xYm2#Y(YbVffDM49O|eL+rFsE[+{xyjxJ94x?m:/PTv;iAmzZI)=TGJ?i/8,zFs^lb2{;dI6y3-XkTB:u\
Lb}2n?jyp6I_vMy7;[3%!u/I5F?|i/-KPGM#RZELKaX;gi}V9Cjj=lUE#P)[C*Tlg3zW^zUb[\`},C9:{x0:.4365234375,y0:1.1337890625,cell:.001953125,cols:148,rows:125,tone:[127.95,\
144.84,149.45],lumStd:24.831,ramp:[[83.57,103.03,116.12],[95.95,115.6,128.22],[128.13,144.88,150.64],[150,162.78,164.4],[160.04,172.33,173.36]],rampZ:[-1.69,-1\
.192,0,.746,1.134],axis:77.8,anisotropy:.167,wash:\`(!3d/YQ%aFvtl_(eF2D+vm3RGdD[fKw^nff7LkKbmlPt_s|I|fno7}}AZ{3W,LNmciHDk)ciTb+_Za3zUdWR/?WKEeF.dpjlq^n]YI496*Q\
pgIaHPx@X78?InMaeC1m3W.CB7*HOYIqTT1o,Sq/3K?574!(%yM2NgeS1s9).hjI2u/HnI+CbT__teT}#,6F|^Q+nyzc|f,^UeStZ{4I-n}L+O|0ZT-GHMz[fERv+}sewjf)D69d:8s{C:RO@rpt}RQ:}:nVhWf\
h}QB3tQfWrbwnV87gwyIMj6Zs3us[?Z1D1z,WHv3_xeGV,1].+{xf{m1[wK|k7B,;ul4VyvzdG8_TvG[jLxN4lFc.M32R(?[pQ%Roq+7sKP#)WagG%E,YQh-b,l-1Z2SOFGwq%U6,?H4;BNORcTgnVLWo?cN@iG\
};mhC*G.#baRLDoWy!]igW%%dwTbXFFy^9/[35JlomzP=69bwQfyUX-!}LPFw)Oez0X68X6sU/NzsGz7R[rk]gl0FFsGT]O^TuP2NlW#0lKHruoTE4:1B.dMT_-ebkG#u}WxNN#mvF?;*pvp/wfllb-,^)[w/%=\
dTXKU%1?QVf0yu}W_WVX?0ni3ZnTh4p:@nJU?]b%r95wL4aguK9cp}j(3sYZ8}u4(pG5MGwPw_kKuYZ,-X]t#acY);AH7)ioqn?.?cF)%ZQb:^-dJzAI3xR=N%=[aVP_HR5swC)z9at#yTy_=xdtnP2h3A1v5=.\
wuH5yUi@r5_v=q;X]2cM@6*4Q@2D;wY:)SsE?x;DT;|EYr0{ITxG3._aJge^O4bc4x86ye}r1k1?yUb2TU/r}dpn*nV/K7U,[wG#T!-,}cK=x{Q7%=6J%TDv.28TmI{*fZ4OIG0U61DPO^Q4On:}K^1XMh7@-Ys\
AA85|4%xiR1c3?%tc,Xp@w#NjVhREVrYG58(Lv4tWEMBwyYFWkv|:+;{PG9MIDc9zwxJB5DHWRwUPdhmsS4hpMLoKb%}q;*l(ZFoBBVD-_ZJUn*G9A1./rb*-Y]-XgNZZh}v?)t:Z}NikP)?bdX?yxiS!DI53%0\
NN;).OCM#Hc%nH47e:fsN_MBjb(*Uirh)y:jCoINCdD{u=r6O-kHD]2br(MzPcR%bDd)yIxS68_Y;dT35=e_R@Bh}{fjxd=HS0{(8+5:XE#sk@s7RfW*9Nq^jnjaOYBn9O0rY7?GVIjHnyKapTtXGK:_^i2TM!8\
+yXqBkHK/I/A#RF8QIWw_ga!er7JBNTyE;aY-Pf=eu|*C}?xHhFoA{wl,TLURrul-hGyg@HEg2IV*nu6[/z*n.XragW}6j(9)Y8cCE_%M-23E}f75;:Nu1xiXj=0nLnRo|yxDCWBVa27}Y)+*8/r2{M1u+KI8PV\
6L8RxR,rSm[7os[tjiU#j;xe(7_y^|h^.pIjXrw0x!AsmuC.YJgzEPabUWF5JRB4tHv1f-=er/WUsV-}eE/tS]t^0=cp]6]WW#o3B:uVQ#;BCMGa#{_H1%*b]x9CUGeJzeIU9YI;@f!guo6/-/YLmXz[EGi]-cm\
a=+{ob+l@y)f#YATkUVa^!}#oz+|?3Hhn:gF!hK9D:}]k1P!4?x=yCK[lfV1T|]a-4=90l6lvK2Ay.79n:(oyz,rJ}|?DCWT(9.{nJ#OEvwn*1LocoVbm,nl%72vt6wo[oB,JEojGSolv#R+iqNP}/Mf,fpT{Oy\
Ff}h.k#:bAHu-v1)b74NV{*Ox?x\`},D1:{x0:.7158203125,y0:.1279296875,cell:.001953125,cols:148,rows:269,tone:[81.41,104.76,121.37],lumStd:7.636,ramp:[[71.54,94.2,11\
1.8],[76.19,99.74,116.89],[81.35,104.74,121.59],[87.29,110.7,127.19],[95.86,120.28,136.41]],rampZ:[-1.343,-.661,0,.759,1.979],axis:116.4,anisotropy:.057,wash:\
\`(:;EsnIyMbegAVTK(a[y;^]do#lN|EPlGspTsVa}zr*6|O])%_dJP/ePlS^%}}niB)v2BJIZu*rL{L[L%hH!n!-i7h;N.DY_PsI=t6Y,IZ7*AGf+^3r79,V02nS[IQx]efO@h7GhpyQsqU.aU*L|]*]Q_FfmM\
qy}SSv^|c@o?Kk|+sXCPA!um1-bW.FV-4b=6z*1@{KZb%|IC2@6vR3fA5f#;]nuO!W8n@X+JBP:bPaT0D.P,.!TTi?t[;2jEV+[!^t}KL_807#H)%-{W]vm[1uxR=%UI5%1mX0Chbp1RLS{{(J*Nbh2+)(L!w]n\
xab*{Z}Vtp22Jch=4}s#M_@UA_S5}8buL:z)fh?wD08K4YoqBI!WANsg}^Xn2lNX4MeKedlrx+QvTEvAS7-;GEt+A+q.?IG|GG-cU]5X[iVeo+gM0)^GIQr7Dxj?T)Y]Zra-{M/BqZH7%C9W|mFN2e-{)|ci;Jf\
%spK-L(=f+icm+Bcha3I?9/RgHOUPtBAKs=%d1#iZz%w)5/Yf/EAfHK}R-SVn[6{k4_4v_e8k.Hhp*JLfM3di}FAW^HI84Jlgw;zfOvV:C[o.qtXaEu36uLDp=h|Kpv|c#,6#}5C2^G[H*gG^G57;)JAdMcE(V*\
C;V2ROKX*.[A%19Kbz,ZA4_Cz3J3s2WWbT}w6w?{S.w1dMsig@#%md4-0Ii/Rj/;Q.y11NYVKjjWRRvWRy)s@7?n?Uz!v=nAc2HQWcjF_1ZB{V3j9Ae!n1jIK3YpTP-D71gsSqe5T]8M,mB169FgCa;KcrTJwN1\
^3NgE5!rk=6Hj^^x;.i];3{9Be_WKO.!pC=|{yKX%9qUGAhdSeL{@@?,I/qODn[3Ib)j?wzI_3b15wSRRvQc|!o09stjtG%vVJw,)UQ_[w]Zh8fBl_]I%^IWyl|5xjC7pscK5YzdMALx)9n!:P{C-dkvd8uBM+C\
L#l!w36lrB!JJ]m-g9Z]L@@U}vvvNyJpk]q5LXycq;XWJQM_/iS,.{;9@2zc+D(5qRiDjQ#C1jv.?%h5eCNnMiE68N@bA58BE?;POikFqP?jJ101hH*Jvs0qCS|16Vl0![)_VS5-YgMNb]f8oX^pM5;?#)wSw/Y\
B7u%6;%QgX4yc8h]d=DAL%gb)Kw[*n2f2TSxqB_+m4oC[_Ta;?rJHORn6uBN(AQW.FICgaa.a30SrRDZ1Bqv8bF;HMm44#U@ls1_HiOVUBcjkxAKC.LCD_T?phbNaivD5p%J4.?bu)51jCK#X+C8(eByA1PP/Y]\
oGD0cufQA|5q,]zBFMvMBpEhIe[_FoM}T_oWF/HV]Ahv;sN39{hJ8KWJ-et):cVrrD!c:c%hBo85R_%F(^tBwQC8.qtYkmCbwqqT/9TU1.,1)X2vX#XTOBz{Sq7Vy{6t=xK8%0{yx3wAE7TyQGRTv]oP7?K!/R|\
aDer64Wy|-:STigf2q#UV8Fo=73pdfZ]7j[,F@[,Hd|mU;jABA.;0kJND4k8uKEy0FMOQ8EBJbRc:@hLe5N%2!z/xZ?-(K]9c(85j0:Rp-OC|z8b%g1B#8GA5o:I)]p+.MN6)HUocywxyhrBwuuo%sFcOdVy4T-\
r@Ga(axC|-nah|0lF62oC.L}(nnhS^UeLYpGK,]M]c{CMz1|FEUbelxWLLx3yUp/wO)4}R7w(katqOngUuUAXOf4E--3H}a5jaKo,8x!6mlQW.N+(5y2yoFW!BJgHnh0sQ_MtJv(Ch,Q,91pbBX0c6=J_*P|a*Q\
US+:BhttytM5X2z#7z?kF_RPvGDQzX]IK8+[zgSWF+k2jBw95:9=%MZy1CN.8(*J0{yRX)-ts-LLr=*n#]RM4/-qR1SPI}w)pm)3.cFaYdUE=ujayo9aXnmjr.wCZsxs7VephXZ0w+aFDWg:3j;S-qtOqx+RM[7\
J:KJp{Vm-e2%E{yO[bRgW]v7/VLFy(e)G_IUMXYa^6%e,aY6-*m%5Yd5prYw*w14LP=2v5KjxAM}AvABnpthGJ^=;2uNG,nRiiwZc:7y(@zl.Kvno{ZpzF}eTppOkv*3]+*h.3.gOF/IUzN3YR?2HVh#50cNUs9\
Q4dk)ue.ksSJiNn/0y4{xljK9yM=rOQ7o+)DH#i3^5RS)KBCPh|SWaFa;Mn!GKhYIGC)eOLzs9^F9UrTGvM)^6fR5jSTPdNC9#F7l;OW@y}I{]GjyZumVi*S8cw2YCLh%yySS*AXFcDGtUU=XcbWkv6ZS7m0p.v\
+oHPS1[*DedjVX7s^8)DM-sc5xDzGG)xZk/{QBqtCNj[xNvNT2EZNSSio7IIDO0yGn5B}-xIb/jj7@*OodIs8iW3lbCjdn2tvJ3R{I;QG?LX,Rh3un3s}_=^pu:?^R^CI}:0{qpq6cqyOBivtWDjUOdM.I7Fma!\
M5I^7G%g3l=-HgsU9UBabCVhjU69bl^6Q)}iQCw|{-x^bDc0+y#)|4/UfyM6)jX]2cyP:mzN11fxh,L+3Qqb@NZa?OEE66#LVnz_AxiJOed}Phqx@RqtU@d4,8XY9/MXXaxk1I7l=/WzWuc@_OiMUkFprg/3r.=\
Gb)qJ-QL-BN1F0)DFuNy(}^Ncvo?co+GFgCo8Vc7F/-LfU0Q,+?YCKv1/YpYdNd(.?5N![%.0d}nj[+}SbeWB/2D0hHBI)Xi=uHp^D*+527zU2Qr@{^C1n1B(jK!yaBQSx)xB0L:ox!+9Y9HOW9*0C)d{2)h@m#\
e6Hfg%{#a/u6UMGJzRM4bvSon-Iw)xpPwwy!yp@-zEL%8w0pe,%#(U:o^gjqFw0rW1wj=jHfSqwQ{?S}nk{i]e(@CHZj@@C95}4Yt5p^bQA!!?LvrEjkjAe%cf7o2d4Aj8PDk|*8H3;6e7qP5x(KD=YCR]?=}##\
|GOn3oPhb}i6}_c9|xPcaIloQ,]POy5|5%03=6BIVV:7*!oH!)yyxE2:mTL|,HUsqseGH4x#1.VigdSdw*E/P!jmb(Kp_4m9799^Q%X-(lxel=YOZc=v_PU6Tsisi;]n7SLF1.[?xwl!Jy#Ri8eEX5W^{NLR{kL\
C*K9gSWE((dhj9v(zne1WC6Q8#JJpgl%P+,!w)lOuV}F%]/-;H}F@eQf%jLqv?+PYg+lXA9S|:DJoz@4-q99OD5oKfh7ji!UDzbn!ez.=,4j8p-?G@r/@;3e)67G*80zsF?-)mO/%hMzE-cs_]-3O-;mw9Peb)T\
x=1GLwm]rzIOW7u?2q6%t{bJmsb73yhHW7Xl;Ss5Xhfyp7D1AHhtG|N+I+blm:c?}hR(Ff+Vh_aN_^zr0[ehlRGk%I|/QOey/Hhe]9.]hi2mah?Dt.rwbw{PTTPnp^RU%4+i/!nYK)oFKgCV1rLo[Cch+uOA{83\
QoQ=6ZX3/@Fe/K1EFJXp5Q,g/uJdP^)GW7[_@S3VB[x9RFLg(Ed{Vvr[tu7Yk.vEUKOzMoA=/{+qHF9tpxNpl!K5jKx;^b[eU9JV4K:#lY#^|v4Bwh7f-H6p:*SzsNryE1a7i;[[56rc@qv14(I.mG^510Yj.@w\
}pIOOXWr/sgi@*LXj!MG+#t2TFX29+#,YA!.HmCz7Czj=H#uM3,D^/,a([0SSz^m.d{FlckfRjH,)w0b5i7r}f8|MmY=R88XL}u9:d-p74aj4g,4jmjwYmu[)R#@s7lmEa1vFZcw[!LQ.IcGHOH]r}T=t3T+a6q\
56Z*yKPtJT7!K^{+|Bk82mA0j3[1or=-Jl_S-JGG7npCHI+]e2?FgItY4._vts/dB0imnKrnA{uEgqnYmMt259j|=rX*R6+*x9a:}#!zgvqRIsCgw:Ro7yqEd%/]RQxu}H^gS3@^c/O5AB)7PAYM,nL{y2n!V:d\
JUPrX(:(1UR%boA=@MMJ#/?/;,ZP.O:#@-C_b3uQ|5paYYTD,dj+xYp]P4!{6l[Tj2Hl9PXwfVmClj/Emhnq{!m.?16[36ioOK+V*DLf@+OLoNu{Vm@DdVT?M/tRnMhJ}*n(XG:,WC]9husx0];jRcatC|2%vze\
q#%L8bP|4P#9SNI}BmbXFwZlRam+GwBS:]L(_J0!u}yJHzzAyeJh6|u(MV/rk^%1HXz]1,uNeaS]OW=rxv[4nyKC!979=Tza9XOYO:HJ.nF!@V5-Sj3x8kX*3em_6eYZHX0stSTf!POTw@+BCcH--K{g+;+Xim8\
s*Vz(!R]:o7CHffVIoPcHlh38X]k;tmx}pItYT4a(68NZaLQ7^j{(yVVJ*EIMp#/z%0Zl/fEW88lpQ:3d,Bm*Ly:r]WJGY.qjn-@)*@cx*hA;Aam_Qod/N?_.hJJUwG[zQ8VT#h^0ba7E)3hIH)gZFFadK]:[a[\
/l+UtoL9HA}#[xIp.#3x2ku^aY2Yac@shw^V51A3)!zBD|*gd/=c0a@*l)H.ws:.ew7]9LyS/DUjs)Fg}.(re)R_)j5hz}NZ5+OikXT1T_Bcw%0vn?Lop|?gFLb{,JFY-sFiZc0w3m3,mtL4fP?p:8OTbgEC-(e\
R?#fhSX0QZQefzP]^{rw,-X/r9:8f,pZGV*D8qd4mVgLl6lo(Fx%dAi4,^OF7TM%L9yZ0T@4DD%:k,QW.,::|]6g6*%@8fcAZQr|#P{}8Ing8N_Wk,Ragafl#6zk)Uwbb1LkF6K;H++eCK9cv!m1?/ra_/8?h6a\
dc,kkTp){Ao41M|@FWtQ(xdESZ[.qk7JP4A-Tq]%-JzEa{OYL)kXg.*V0e@w?/daUIDXBD6|BX%q[a;Z4nss/7e!,jecNW]9V{S2oj=PV{M?J3?O){PROk3c!}WYF7{su?Rv-nh(LaC/M39]WBMQxocg^f-wHhy\
A[m3Vl+17spF_}uoJPj(dJVH3+O-gbO1lhy[Ib.gdjxP#qpozETuAA5[S:F!QI!tOX7fe=+p}1%;lGOtx7F=eMcui:S26l*vcLgye5EK=O71l^=^s;7(X+/st2oH|,|J2wb}B.{6^k6f4EY:ZJV=[f4;Lp4K+;X\
tEaF(z|ANd:d?bxeYGX;nSbowck/yyU]}sUcN}b%Io5BVMZA,2@w+o!}=H!/]}}z(i.nGdcyb#w1){Od{*Sr0VLI7ACFM0]zVNqf5*Q)bj?2)Ds^HxRz)mr|xiCx:27S1NZ[8Ly*rWkPTw2vPBKD0:)ctnLmo^3\
67zK5Jrn2u|8d(g+KQEPU%3#vNl/G}e/M5,j{J^X{Gm+;C_@42k{%Cg;!fVkR:D|xqh}ZLhe;DR/GBVGMjCSBs6aAlYrd_]i,7!SKA;0#(0)lE8L(BPaE4|F4h*H^*:tT+xe7}k;b9J(gG(^]L1}IxRhJ8V|AFW\
Rjzl?LwTm1GxDb-Y6gbTJ_%9d2/]g(W**kbuq{zcbsFo:*[G5CFPZd(D/H!R_knp2d]%Z:[Inb=7|=Zf@.DF+8y!i+TnNjz8Nk5]ypSFvuvfIx|=Eb%]IS!4HINXXF;[P4C/W,+dVZS#!j0Ybx93nSH{gmPZM72\
kZ%P)2yMSZwBa59vHodE(kz}%W-Vjnw/)/zv_,?OeAfRvSi;xkkQxv-5iBQ%X#P8ZJ#4QeEN4}OY_oxBqB^@=rjEHKquRdn@#CG2ll{aFDs7/I7Blw//gqTG0GW1q(#?t%Y.|DjA:4=PR3SN!vBkHt=Rq%E@t2p\
=!rVUcDI{4ar4Y:CR]0TZpz@.prwJU.zsz]E2+VJuX0IqYX-h*H^7(6R=-J[(avX49?Oi%H,OzR|_!TxD4{3AH,uULQMr#y,,_f!Yo3n04FxQUt@k.@B+F*,hfcSh*lE[{8}(r;[Bqs16Xsu{92PCVdG#ogn-9z\
vG{cCfK.jj?.e2ODjMn+tlD@wAMM^Ql%0-y6gjx.22%E{wD^nPZtv3:#*Nja-Q?6iQXDVnUMCs*mI({#9NaPxDUqn2WzQk8UAacxxN(R{x!hoCCqh(]z+Vq:{PrFq5iG1{|ka/2kK}(3QUrVLFgohrUn2PIsg89\
gs]s}+D]kqbaxY-=wj-4ZQ^wKnNJe{rM6hKpW@uS:qz8_K^PwLeX@nWtDje+gKGmIoPuke,#A%pBSLceUSd0r/.y[g8Gf|genv0av0CLC:fhDrCmT#.Wuu)LpLf14MJ#8L[I6y2JYO/@7b+{w*Ya1.U2^RFPm{)\
+7i*T=%]Q1[/Y55x4D]wNGuFw/[|Zp23zISfD-Os[(*QbaCau?75OlK;o-(Tft=]G{X.N)?{BTq)j.|4]^IqZ8_pUQ[1uMN4HK[+xOI!_j}LsqD:jt9#/QWMSy=9Ex:d|r*GPyRX7mUGfF?,5(0^j)%JFiP{k(8\
W)hRCOi!Q]qcOc2ko@IH0-*I6IH?pN0Q.UqP%.qL-++Xi@X-|HFso37eAKG,T-G,s/yWT82DpAJU{Qma)B35%L;e:19PHtJs^;b;.44hx6^7R|ZpKsr)SD^kD,71T=T0M6QdQz7rrPw/!!=u(npG-.yvd*4^y@Y\
;-I%tw?OF{Wf+m=({7Xrg}l78G[0A@Ld(zSZf]3@#9CeroWsAol%tnH!-Ke/ObCEM:eC9EIy]^O0rSn#b%?|G34(Sr#h+iZL;0htqoq[f/u+emYHfe]hOww=YuT,g5Nr!aR}GwSQ|srPuZU4xITMp_|LuEx})HA\
F|u]W/(z/vC0r^ThPHL}kGqfETP_F*(PNhtGi@yE%h:uQqE;n4sapr6Dt8?kBMOHCV{c{70x-GPc:(NqH_}]uG%#E%c%PIx}Xfd_HvF3poOR,7z=AC3[ON;.yQjkln!mK9R,ksN;j:(@HPRWYPOR,4|c/}[u;(/\
wi#(g{Z(G%T{,O_YEx.bRB}Ek@5BB5jnXbT|Eame_OV^%m]3VEOg-5@LnZq)Ip@|!nZpV?ENbkIhIH7R|6+*DV/K_.K?qU/X?f/tya.FEf^.RaK@g(Yfy=ux#fLD9|C!R?.VMmA[YE3#*#TIypyFermaDtFGy35\
9XY5OO6ZcI0Z}eiD-V#hY+_(xt7BV-ORuboxVe-jtB_X[o,voo5CY(:0f6_]rVawmk2IZ5hw}XF]kgS)4^/)6n1^M}pHkRlh+lIO9-]ZzQ6b+lF}I)B3G7T!P%u;+vxv(SM!9t@9Y*TqonAj#uRj*/;EqADo^?_\
k+rW(?.zB{+y(^Mg:1#5leyQrQ@^4.W/y_T,gM9=:zB%aXGSOw(88H|?vVoE[C]#fFD_u1JITsCZ7ujMkU3y4q;3AuU2Frq/=yMDnik;7Bma,2wrfjU/jGTx@}vPI=W,%smPB)F5Vs](O6..H:HIe:1hIj^4G*H\
147Kwg}7B=oUe;Ed1*dOoHJ5iuIVKviO1!G5C11[g+v62!a-nrhQNG5X}ES-|919(TjqF2#I*6hXgGs^bKVOV6:nR/S@i|GdS?ZegmI,%hY)P_4/sX=J#j%8Va1y7xEWk]]6{O=19:lb-c{L*b0^(0ff}aE{#YD\
}]hzp)G;J_G3_YZqe@;uS9liGgDTsQ,F{a9QQ}(]0LQANiQmG)-w:M3gb1IdI=O3f@;QZSG;1SvIaOv0{Ab!z5GjXySqLv[(6pgUek{s#^x)8V{rT@O,O%=vClC+n1uq[sMQ.ags2[S;V{)eBO]3D?.^c%S|/5N\
s=WQ4a]*XtMz]9VOQk%9ml!Q(_P()y%uroG1A(FH)3Q+ks.PLsiWK}reA?r=q-hxTlQy{tT)F-EJM;Z*G-o;e}ycKWXw]YUb_br4tV5)b+TMC:2#j*0ma!v/?EAB5n;vHpb*UK)CYjc^RV8QkL+0PU(o.u*F??Z\
ko0i%p{ws2}osWTSx6N!c{)W_M{;)3*1d7KDeV?c1Yv?vge}#-!]G|PujMXO1nlE[U/[y+ag!JuVaBDR@l/Op#-IKqr^/gVKpT%LkLYCJ%XaS(W2B|]CMU^Ngo92!eh1s@xHga-=r7t.E8Bj{(S8hK!d0#N#Ev%\
*V57AbEnL!ZF.,WV7%zfR(V7|hY_}.qdZb2H5dr_l=G!3S(IyG^hW*_vX4!M[2c1pjr#yUDqOrKZU,-bctN#1^OVqF=Un:8^Qj8O9WRLI5m|,LRNedc^w^G}B!IT1x8WI0OT1XW)9Cxsc#1@jJe42A=(yLy.!MG\
{3Q5uB/Zqd]1L1=|*;LPe}%(GGhON3EXvw2/@1;r#5X(l2glE_uscf;#21Agm+OlP:@y,Vg}cGLgkSKJyy0qy_oRgbqeJid3x_zL#X6c{*9b9|x{W]NnK.APJBWi#2pjpPSPT*{/n.LktbI/,eqm^:DuHr-!ubG\
|@G+ZE^yh-ZX?OLR}e2O,3Hu0Hni+QUBvscXYBRH#SdP])|=I;0+U*wvmToxkFf3oiF|3m@4uL)sA^CVkJUcoE?6KK8NrPKiQ{E/+jhE9dH+DrGzrtC#;Fdo1sg;xcBU|[q3D%fGeP5)l9+Hbg7WIhM[0_.N8OP\
warGHe^gP%eY^g41eqtWYM}mbp4/7:XlElCbj;NDnT|35nv:oo@I5+QhaBP;mflZH8WpC:[v,nZ[Nc:oy#%|wS7uRmI_)*V#dLZ0H9vY)@mYzO;0*LVoKjg;.*o{vT0_lqr2f]}kVwr=7GY=j2CIDmM@6\`},D1\
b:{x0:.7158203125,y0:.5283203125,cell:.001953125,cols:67,rows:122,tone:[98.83,114.53,117.42],lumStd:10.05,ramp:[[80.28,99.02,104.83],[92.23,108.87,113.6],[99.0\
3,114.42,117.34],[107.25,121.92,123.78],[116.5,130.46,131.55]],rampZ:[-1.575,-.566,0,.749,1.606],axis:31.7,anisotropy:.192,wash:\`(::::PaBP/0,fxq_phbl|ebE@ciGU\
({Ho!DeC9F+Ne/fl+W3I^ETuKKY0R.qTKxAFi!B.{NsX*a[,@h6D4^@tvk^6aH[|Nr8rUGdd/B+OHC]:Da0!,ljTK1_RgVJR:NkNde_m.+t3kevMaGa.z7*#)_kdhGz(o9Ei1Hh9*9BH7z^0hwTw%eXH(s3+F(5\
ElmB%yqwl===}XJfjYiZ1+K5[|M,d_F(33zdd_uap?/t,UH6Z(_w.r2(%VDKHB@+qXR]V3ZtVq1x*5m%vYJ7p)=uQl0aXBtx!Sx1jlX]@poZ8Fk3bkY|dK@TljWA9:00JKQi+8v+/87@JkoPOTOkwC?+4I?JA],\
CXv@oSG2OC!-kIzQ{112RT_#TE}OTyq5!pcv!1InJfaa_Sj?piY#c?mzG.ayQI5*P5%3,L4^x[c=g=fZd.H#3IYQbdJQWVfI3D(vDv-DnK]@c4bqoq,9!g;/Dye1BA-nRZTutJ=X,P.N|_y9FzEu7l9oanogB2m\
iQe?FZE)j*z}f5)O8kSV#CO(o?1tq1M/4X:;O^Geb7uPYlc(i18B(HXuL.wn:C3Je}S;gWtkD|-4+UfLA72W{!WfaAI?Vq|gH4-{ciBWtI#Y6PK1]@7C2QlzB}qyH:g7HZ/1%hY-%MaWzW^u!!(im|?h3VfuHuQ\
#cMr6OG^u(d[vUg.#hane@}_U4rT-qiok1G1a65I{Y=KW-6Zn9|KL=6-qR)ZIY(b-[e0_;|CAN!gRzGv]pwli|VqY/Gg3W*jym%r:C3%o(hY?W]6:Xu%Ml;HryDOOM[w:0B-}N|QoBBNhM.u4z5]S{hy}9+uWU{\
==9wO9647!dvZcoc(fM.=%|a.nW*wRt}Eyt3q#iY,SVPRh]Bd{}=r+I!}PegI?Fty#(sJ?QM|;yXw_KK@QKI3o9dN;,(-AA:jeoQ_(Y1!R%xFus{@X{qOOB0hmE:JRtsmyCo_W+Yqg;Jx5FH}Tid.|Gd_H*-SLi\
PlX[lfnlv-_Vu}=G^veozHx=uKl[%UEp._q*,lQ)Vt!jA=Hs1;@G#0I1jI52fz}_rOocWXEKal3LKOyPg(}ydBzj3Pu8-V*0N5:?0{WvRqeK)oT^!mj*gSpN.lRB0?-EhDnD.(*u2wu.+s_By:5LR:U?y9lq6A%\
Yd.6y{TSib2DO#u9z^8:}vKWEy_:Q(Lw^hOTf1q*}Vq9=5;|Q^@U?(h{@{6nJkUt|lthJ5q9yLJ?9^WO91u6c?+mrA-3=dyJE.O)vj1ifg}S@X%YvSFT-ByTAmm%fN%A7N4/=Z!::.}dz^3y|0T6kIV%ga1Ajgs\
[fkLi!-DT+-A:kWVRTgvjqAX#g#=L4RQ%lRy@cYq^mU*ybqn9?barGB(hT-e.v?!|i:MPI*b{@\`},D2:{x0:.7666015625,y0:.1279296875,cell:.001953125,cols:122,rows:114,tone:[83.73,1\
06.61,120.49],lumStd:15.87,ramp:[[46.17,68.71,82.6],[70.8,93.72,107.68],[83.78,106.73,120.46],[91.19,113.5,127.4],[100.08,121.5,135.57]],rampZ:[-2.397,-.821,0,\
.435,.962],axis:92.4,anisotropy:.295,wash:\`(D2__XvL0j7=hps2{e_CUgZ98K]P?gacHn@Sf2=msH|^n76/9[_^V?V:r3rM0)Y1{YiH?A?iVJ!w]Y(m84nyJ3SOn1B]x7!#l]8q^V:,P=81Paa7+yp\
82Ea96XqMw{l()D_.;5S[XoHu|xd_:1*^zK7X/^NL=;{,Tf=;_,^,3230?T-bVu9SqN{MqpzH{G(u/3{i5zR+*n=h{SSb;0dYzPbF[h8%OovDc4grw)G6)%Q%BDBTtAw5Y#E2yK{|F}kWR.[bl#=-jKHUrj_D}H\
dx9=Pz2g8mP)7FQvrZKB/ejivv9|2,fx2Y@CXOH@C!MY;dw+dwZQY[,+Z?rt4_Gc5xGN#}|f^Osjn%Xuwq:mP1{@EX52O2Sm*MtYeKF(08ON[/T;cXcZ6nP#x9]^Bo7lzNl_jL@RG{BFs^#w_:|**jM(K#FSc=N\
(Z]z/Nx-tGIGo.q{z;3cc%l:.%9[IlT?3j/)PwChJbCM{4=GDEvF.|i,%A;DUbCM#]j^OTdYf}2.i=C]51)UuS2LE]S(N5!_n-P,a(xl1/{U=)Ef%5yT=KWWjR;T555.N4}=!u0e%pMNhhySzn=SsH(Zi#v*@CJ\
Hl:@XyVnU4^D;BR?V]i@)#CUW)0qd3M0Dwz=]ZJMa_Zkei-GggOwitqjTUkrfKaSN4%#KvpC|#j7-PL!vf[f^R8A}(EK|PguWsB|kczh7zACW/B2q%P@4s.m;(#C{fpa0Wkb1,@LM9wEW70|Y2?pbvR3hrD5hC9\
50ku=tn0FYcz55_qNl]V8/.I)=ZI]vy;Si};XGm:2*]EMFn4i+6B];#]}nD6wIlftwX5(c])6Od7AC=|PwTa:6(Yp3vOj4!=fGU^s=;VHH2jGz3W5[AR]Jdtfdwe{1N|{4p;ZT3nmHV-Jw7soW@k[6Fr}eF7%B4\
|-%H02*.GF0/-D:LOu[RN[Yn#TyV{P2[9:Uc83cnXdm#Cm0*,UH(F}]=,NenR7@8m_GuD7svnN7wS)sYYW,vd8WNr+e}vyQfdL8G2#{;r{(5Su!s/]99B|.xJL%F:){-R*}ur9Mz%pMGo*pTCZN[t;v-s3?BQnx\
W83/q;HFXhli+hoS@W+J3UD?H-aL{IWchcXg?9)?%Yo46bEaVeSqmvoO=Q8O8jm4d-X2+R7nVG;a*EkUHYI-MZ+C-J))R;h.yB.0,2k@CO(vWet_-%pqgx*n3wCq}Yqve8Z?gvTQISy7@_Et[aFcg74%kH*0O}s\
w_gG?]-J;iu}hh8sNg(12tVCYxPXo0MP*:0#r_j/;KhCUe;!5u43szK(+m8*VFG@OQ32IZ5G3Yd1%|Z(!@9.X4=,nRo=KGTy_z:Xso,i}WDv:qJNVjBQB/#x}SN0-gFqY7WqD#[qF!7(:Go;L#J|x#zx#W_W8?_\
z.radZK{-K]TfLl83_{Ea^qR^N7iV9bT{IXvIt[3{,W8gq|VMDrdn3aWx:gtE=p;q0]%.YANDNF%npS!_I9mWGdR6fbNYN*4iti?=PH3)#3JFRa;L+MM2;;yVy:q]2]iOd{A8-(zYIKCG#(EPj@6V+i^kj_,J]9\
w!Tea5A?G.XI@{Poaw=ekt-l(Sa;}BF;mU=}3R%@7Hc{vnE7;+Q]:N(T+NU9**d_ApRtuq?5LX]5[i(J9=Z[5acREi%uDBKHoPRjIcSvB*3*Y,M(=??Q8RkK^zbff]ZJ[?d/p918hW4iXe*efhERu!_UHh]%,CW\
xO,3}|h7bIeo[WVkmt5WHBGyxYg_Qmcr;6TlXMf?sGK.8amd7:!S|VdVJ{y8V[}Mi{?/cygUzzAA=HY:tO{}7J2RzwckBWPM?8gYA7?qvpp9./^Iw?7]5[B/+ueFQuP.;18WEZGDRko[K;xi3*iRx^2p[;73wV;\
D[Q,@;cF)VR}zWiQwWc5iDg)MD{BDj?Znc}}8Pjr@JJ1u?msm4J(Z;L]tnGdR]BLx9z=VJ}5(dJnsoK1G:QiGI9SrEfEtXC1Sb2e_4ymwf[Qp]3Lt=gEOW=55{)5PPJywS+C/Q,OEJv*7F2Z+\`},D3:{x0:.71\
58203125,y0:.4970703125,cell:.001953125,cols:148,rows:200,tone:[76.24,97.5,108.95],lumStd:7.669,ramp:[[68.49,90.35,101.97],[71.05,93.5,105.27],[75.88,97.51,109\
.62],[82.64,104.26,115.57],[93.65,114.88,127.33]],rampZ:[-.952,-.564,0,.868,2.276],axis:125.3,anisotropy:.344,wash:\`(!DtMO;ee3ALqe,=P;@LCA}UlyuObp;N8#7Iyn;7(:\
7d@H-^i,=Ypr4qza@4IuYYolmxjex0qiCN(j[BP=qYfVd7tH+UUgoB-Kze@^IQB:{BPBYNH-LRNOxAS[@=%^HTl[hNDmQz=[2tn8?A]KdR[wNHkIg!5CP/*iG8(y=kG|N+PpR4xtYJQg];vw/wBr6OH0tAB?^P=\
1^ft49zDj}QYBQi010Cw=QG,+37VlrvG-Kb8qX=B=c|:?a2){xN%wNm5}40/-Q]krAY-sCa.vIn.:}G|b-SeL)|sv;Bn5Fy3r!SXMFRN[KN*x)oL)YXezJ8;37+B!0*|-5f@+2vx4/E0iHN65e]P.Hpd2HhXMC)\
=ISk=O3!vI|_,DjD/s++Rt*L4qDIsrqHcyg*TyAWD.=y;a+Jw]-n:mb=axYpUx@QUJ*j{iW?4@uFXdeIFhnLQKRv,](YA,8Qq222]q{jDIomE=Y40PWG=0:jH:m,HlqvM}v,K1+5GE4LBMdFEP5efUC-rXY2)23\
^eNbhQn#_V2j,XPkpW^@QAj5zclByD+UTH5umzpBOc(?9zzv:@fJ/EoP{FC.9w!tG#3Gy)O2-se!d91_YJ8K(AMfOY)[l#xg5U2%Imrt*w6^EI_tsYO+(8kI1(1bU6o-YDY]#ek6RSrPdgNa9kklU|)tAZ?7x)v\
6NhlAPjc3al9GhrL%i9pO12cEbmfoV%XV;8eB^=t{bH/IU5?1fQNFOTU[B^owA}Xspfc0)tZZcE7EZ*YFCySL^3Zd0EG;xMAZlPOAPVXMdmV3Lr#cXWb1a_vb:UoX@iU|,|-fw0D-(#cUYK9LJ!eS2!}A?Vlc-f\
*AstVDQ!IU{]Rsw04E5C-gxgRGY5}@PmP(4JZH|E*88OQEy}=uT9kBhO[!X2[_ab2j}WO[CJByu0+Ky(Yf=S1{L?PZtCZpgIW*xG5w.E,26jO.ieFd3W*}+%j7gmldPnp6|s]K=_a7bZWBv%7c,@1*k/TB+0(a?\
gSiJafbENH6IzQT#R.c!7C,N=)HC*[9c783IroQ9te#N.?Jngc%94p?P(WcCgYr|},Nqt}ZLIJUYgE{jrB[kBPUEC}/t^kfO(fj1h54D||NJE=J-L^0dQgkzvfzM!S],q=o;5eEolKC(@Hr77ET8x^El(Fy#CVm\
wH^z^}^0i#ugXNAC]IB.=F;X2lxL0vI]rfe@1!5M,?Z5]w#)Y[9g2l(:JV0Uv=4EsctA2)S]^A1D,sX2?4e3^MQqR{Nc7Ga(JxP99mQF7jT+7KP@%NsKZPUCaRV/|:T|4ng{h3]rJLH6^@q(BCfU6BfS-PdC:Z2\
^8)C?+qjoB,x%]FCc5u,DpC%o[kn}XK:,R]b/}@sicntp}Ga!].IeP1ME^DSb(b_^8n.kWanZ=5.eWn@+qp^{7]gxIdP3bA-vFWBE=Vh0PjZ-DFBCi%f*]4AX*#zaihZPTcW^8)2p*y|Ps}s5)sE1I:nXT}1b?+\
DaVAdY+(b)#L!9LC7QLfK5Xb9p9oDkyNu,J#!WGEdsN1:!p-UJZJRO@0,MXOe8ZFsjrN-M5C80jJ+/y-mPK?O@]07/79yutKXKC#dQwx)Mvf;E,-2Yh.-|mI5D{P4xRp0A.f.k}eB=ZmYskNIwxSiEX49k:QCUP\
u#?X|t0/R%@6atJbiH#8d[:]M|gx!FR48^o*xjTQ%kxv@3AxqhEINrC8cFgmpU|]X-*8|=Z)t?ivwKNdC?[%UCuwmH%JJ%.D*I2}e)BtUsvo|t16c;R4J=XwYx^HLw6(]m*(nwr1[}FPPeORl7;+2uCy=CmlMo8\
)7-VN/pL]htxO5jho0,5ff,0/62tINoW/Z8jPcZhCou-G8N*]j_yJsMB]*1H:m(;Vti7CWnAH27yd,}O3s)WOst@21s*j:n3C67Kt;@vi@bP*FWg@P0.1jq#GNPxe^R]NUK:W,Z=2LiMJs!(I5qx6dhA,(/9z;;\
kC3,Nb{Gdc2gTE.XR#qU9zH0}v7ZWr#QR4N:).{hn@5jU*?v1)d/M5_%d]oZT+y3/-W+Y=7qVq+#Z4b@XF5;Pa-_h!B=_11I)MRCEZE),a{X-QDFf=*uJUW}Lk9T/#pd%amYkZyNdT2,9WHYzHuU6EO84QwIsnN\
mE3ERnspa=GH*u)XBSSvF2Cnsd7UQ^?f13z%tWmSy?[.ZGQ![^s0)QrAR}]a7|C:CC|e|!%z_o|ZxU%PAMvZqiG-f=k?8#@D,e#0Cj,4j4d#!BQMvIQfatM1#jtJUwz8C7.rEOEn,e9KAE^!;oEr,L%{B}YW=tZ\
TD;4WHB^lVB;lCl8e-GbGnVAa_EmsXBRB+AT7VaeIrj1BPxtNy-9+6{^*(c7lN4_wcNG1My?QyD{m*YqF?pt3@VKJOW*Lyhhbjjc(}@vRgzO?td8_J4KAQ]vzc-/rGkK^t.vVH2|uWZDnA5W%H8=S?aRqQ};+f)\
,0zH-V};zv:tRroR@A0mOg+oi;8SvkQk%sr7[0CuwhcFOUAr@mtl#ES)w0!c_%*3SnTlMH6cKu*zdI{]rnVqv!=_L|GA,vgR+V3N1/;9.7m?rTArAm73%gzQUg|_F2o}2qRi:LP5_NO;[1bhGd]6uo)OhT-k:xT\
{p]R|Owsn_lna(g9j?pfR)LLSHqR{:*SNsqPcOfeIXVP8ESC!Vij7*o+vyVJ5;aX3=P+WeKb!y.RE^-(^7diSJ,t_8N!0k_YgyG{B^#!Gy{Ed.^WSJ^1nOwppf:@{f+%LFA%PXQTrpoI,8p23Mo#KY,duT#Q^^J\
|j,e?yYgl;Ro{2WNPnU?*z7;A5@Lfs|++zySak,p;b4dU!q0g1vUg(h.#3c8X-O)lmH*s#MMdGoVP]tuQ.u+{URgKoCCm|ez=Pmx_!T-LU.DO0yrA#CeU#2A=Y-#ZY.z-we%HydRFV!RmtT[*jv0uv}]M@L|,9b\
I=:ggY=(UZ\`},D4:{x0:.7158203125,y0:.6181640625,cell:.001953125,cols:148,rows:203,tone:[99.8,123.24,135.81],lumStd:27.106,ramp:[[56.09,77.94,92.99],[72.56,94.9\
3,109.9],[99.72,123.24,135.64],[128.13,148.9,157.26],[133.56,154.35,160.72]],rampZ:[-1.638,-1.021,0,.959,1.155],axis:80.6,anisotropy:.37,wash:\`(+ZMoQxJ72EU{Hg\
FMv.b5;:pkF0r#+9sWCdQNI9a;f4tV}}}}}}}}}xl8|FZz}9ajTaScZrc0#GsT5[CTvhjU3tfvcV2]:o),N6|G)nGAjX)rKWg+2E_-tX]bsL0@GR_OUIlCa,xn3]g/uw),Qc6NPq}}HbM1Vd2wot%AxKq6FpOlY\
C+=qLBj*,78zgG_T4ivoU?4Nm4YUB8Hfk28Tem6JWk9Px0X[22_I*hhI5CQvG%G!6C{YjlruO,G27@Ti3LXtV[GUd){eJBqN;N/f{fYx^xJgP8+28_I@/gmT|P8n@tsXsoz;6ZK][o*P{quZj.pi2JWX0F6H})r\
#[*.(exYJ}ZA@.Tr,vX2wkf[o|Xf,/%157p(t7[1u#ri7I6T#{YR(E89w1uMe1FqdWSde%Jp:4TiAhho%APpB7;6/CgD5,17JVEpSSu)E0ZaH_*)PK[a{qz5)tQa^c|b?WCd[oI]h6Fv}J1%QU7]Xy/LI-e_C9,\
ZWYGWe{V+}%:WWkddpL@nw;t]s?JsH[]O_cnyYHyMx=K]70/_v*tsB#H{N@%@0Coi.|(bMC@.u+Ds5R?Wg@,=Tk+eUVr7|Lm*8]p*hfE@!!8Yw*xFFDTwi}Ba:W(k}lzWbwuvrVos!d(iL%|7(rSvD52G=6*8c9\
x|Fk,#tCkFP{;*yckFW8I447d-J99-=)6WjixT%Y7@,gcs[/+)?s0bW8nLm*k)t8Aw2yCJ]kI/!fXL--r8H61z@zZ]JdW+ERgB4YF2@io*N{IOMgF1.jc2xXt?LaO.*sbB.1KZ]256a+|I7}H7s4@qg,z4_a_uH\
Sshd=Y+85O[VFBu-{lzohue#,K;-w(Y#y|VRwq#G=YYt[}9T3KW;BAd=|JTDfyNRneyMpmf*4hfHd+v#Y2gOi9u([qt(w8qW(8uWpD](1|.%.=vnJ1^i;*[pEfZs:sHbAn3{66d6@^9,g9H!+H*F!%x}56NgvnT\
K3roa7?mTnoDwDsGQZ!]Dm(b7Sv]tFDV@#aozIQgO!5:aE]urx/W:K!S]vp+t^7pf_|9-:eh8o41h}wi}.iLR#xK|:,NXefU{?cx4d15BsJ[uFX.{sd2a*yPHGLq:]TqTvrHl0AvQNjDzc;l;oX^!3x@t_G*_)C\
ygUatg=91ibr5f00,4?RQ|NQJk=#F8(*6CxHSJn2Ey+^r-a)=%Ppy:DM?:*3;|lQ7d/cYY^NnA@D59@MnND*9^_/od45Pi/Mm;wQYL{/^)S2LJ2},7{KFf]lH!S};zcWY6i3Q//MBHqOBz(u4c7%B0bT;Bnb}(4\
O}PS2GPQj!({R}/*;=Bdq5lj#PEf,z)C1Y.cFET;X;94oQHKT|v6W:F49zlS5c;Z^JGjR#]O57my.2tJb]{,9perLZ%q6Il.DTuFQ79UgC?=EGiB%L#vP0#sdieuZ_M(}[V:wh(%5Zj,YIuU/2*|qu||vmDj!Rd\
OW7g.5+r1+CVU;aHv{B=P^yWo@,6l^kkO{Qe3xr,oT]R8aB[{^-P}/CLTUS0fou[2o,o9)B0BwV;}v}s.Z@*5dXH,21KN6xLn-J}a;_7S!IYHdKTr3:]}bD3wa8yYo4RlCB+tNkshhnAZEZ6iHj;s(ho2dohoOi\
cOB(S?7m1H[#.?jqgpQX2+0mooAb/qN,6!0gc,#Mbz+),pDsq.v2+cNO(.M5AT*FVxiPD6XNq]W#k%t-Nv|.olBDPdhIR!+xSRX9+dhdns]|lC(piE:+z7X9M/XCXEUsVP%},ENu]!bo=QW-3Gvfjb.|)1{h@X|\
w//Lc^73N|WnizXndKZ7}-oJ3?8.n;pzmXGb9eXj*_n|0W/v/@?YoP!U!h2%Lc{t1q?7tM7XJyHOL:dn:O,k/Rmq(VT-]Vlv-KXPOde:_PyHJmzJ#9yAbL#2@W++0so@0uAV)Emee^L01fRzdQ=pkFpE9GV/Mmn\
ZaZ*=#!^v;S%|X{^}-xJPOnqUXUa.M.vN3]9,.F=|)K=Cv;;kkF]*aXYhFoA^-dRRMjn96J8*kzUGbE/YxNpXrQwxK.]:YKPwg5Gs-EjR{h/Wp2KX7TiodW|/DAy%])of15#:,78%%Xz}/0YLi!C%*gR.fqyBAZ\
uA][v{8bi]jRoFcU,?lGAhKE9:[,_]R:B_hadI{1)hwsgp]8u[8%JX4/j;W+:LUTyLu6s}U@6PFV=4QGGutT,Ss:t|WX7:\`},D6:{x0:.7158203125,y0:.8720703125,cell:.001953125,cols:148,ro\
ws:136,tone:[88,111.63,125.46],lumStd:5.722,ramp:[[78.56,101.5,116.04],[83.88,107.13,122.06],[87.99,111.64,126.11],[92.36,115.75,128.96],[97.9,120.37,133.36]],\
rampZ:[-1.722,-.759,0,.718,1.569],axis:158,anisotropy:.147,wash:\`(+WiEot.Wxnj)(:_53_qNExVRIYR3,eQM5H5*d2L{To-.G+k}}}}}}}S[F/T|_g=5SRwhmnX%2@.UH?jDj!HxMxGs{!qW\
sdTS-C-?=hrpxN^.744xpN1gHx%sRIaH6Jr=0!wVFVAkz%qmzkE=TTV.+xT}nEvk1|!8.+qp9P#hhBm6._]W?gV1=CzbptPq%_Jvo5Aa?j[PXN5s}A[+Xzq_4[.5iYXoYhZ35hkhjRef7.tE//ddi;rX2WrjG]h\
[hgGyKd[@j/;rmxKIo0xeU_u6x^65@,QYZD{joU-]bmF(9=BxhuPPbg)amDY(woBS%E7{JQdcPh2V+@;[E-5:_7;A*^}#1nA8XfQ.k0WYj^w-lp=tIcW9Be*sa:..Pw%W5Q;f^_hWV2PcjJJre=5SK%PZ4Gj4gF\
9zx]J{_2%k2p/uihTRLr?pyiUduRrtBXNF/D{g^T,[|gTA]DAh-oBgHBIMtyR(x0b*f7/TVK30wEP;FgW[}NFws!iHB?)?p@I+84vhQ3OSmi:GEQFH2/V[RxKgnpUJT(u+O}hQed@aiwV0A{yiYgP/J4fkD!#*N\
ld^F9(TygB_/j!)D#K%D_1]yvt)E*s}j%ph|.}RqKuYQj)?c9M^nH4[eN+y;7,0]?A3,#gb+MwPGsif_XIWXJ-p4CtP.+N@Ec!ketGWOc%T@nZoap5sRHMW}(hXe[8N4,G1p%MQatwf_x%}BtjlDcp2OiciJ*!@\
tmby7H@^/H,F[G^plgeP.cFZl2A,F3Hi]=]3Z?P*)KVaZ9d1V/vF{Ognr!wmMV]iRH1mOk;^rBs]LG8DKqHcJI1eaI=/mw=Vr|z8Xv:FLe7N3#E^.{d1/z7qYx![u?j{Q1y4j/fE{:]By8:4miLdYZmDXyg0Vjn\
*Y6x)U!exjM@Xj}bN00uz(DbvT-;N!wU_NZhs!o5O)CJ9G%^KBK7*cRq]I1j-d1Cvf9F689KMP)G8sKNcONM3(h0geMWY!MLy8o]UZhg1qQYf,1V#uTL3K67Om_eNb13DT#bW!8yB2x=[b2Li(N|]XI--1R:Vjr\
gz1O59ok5mC}fy?[xzBlzSNH}X(_j{Iodhap!+Df!jZl![.K24TU/KC69=fM2ueyt?%d%OpxFG08A.pM67#1X*nLFw=|WXR6*I[@m54mQBcMhUGlP%?|Kpl.YQXD[5:[?GP+_?yadH!u#K._}@23-eY*9|vQLs,\
cI_7W/=|l4U9T+edVvLTLh5oSW6-7YAkV=P5F+bwqV7m^p/R0HU,eN)Dukdw+p_%g8m3B%vg)ws5k}PSvU|;dA^(!0]q)w[vtH)-)5(X,H|AaS3z!,2i}T(cCu1+_?4:0@;+?vW:al#U.oc0#vdY0k;1WAVNdUA\
u5k4jn_hy@rQ;c!Y:v!5TtENMZOgaidiMhR)rM26@0!K9(g2Oz[7DrT6reAgjZndtHa[Qtrzj1Vdr68UE2o8Bsxqi[.In*lxA/nqqJF%Yi,:gYW3md%D0NrGQQgqf,b1-F0]b8M^u1%7F*r6bE(oq-QU7VNq3^x\
[;!#_Q,j}y.})m;kn+))wkSe@_(/L^][_/.C%EdxT5xDCTcCO4Kqh-=b;:Zf2g{,=3(R[zX*l(JDWHi.E}FEo,ec*aoK@KMP7G|3g2CQK2r,UP?BY{8ZhqNwFlDar{Q^+{Lj@D,P1-F3]?g3,46-xae;4Q6ra,7\
F95m_k^p:h/IP^0kEK%k(%ib*?DQMZ,^f;DX+F2N7AmDBt3V#8Z)9/j2N,8q#%G(vq:k8N(Piz]X(EmIYj^.lChO|pdk_wV}iydW2Vrm)PsDO/B3|Q4h9f:V3W3VgR:lZ3n+g=XyT_D@Fnf+QbrjU+WKKufpme7\
*x[,}HuoxF%tdoiJ4hf[La,+U,i}/y6aphu=*hdV97-a[d%V_0WD1S9(Z5^2yHa|?M@S19%m==Q8=pJFj(_{Wkj^@4;Y+#6ISQ7/*yrt#m)Z8owMJf}i4.qGK48#hQ6hh0m#S?aLIuSc8x0N.g@R5VqIrjeF{OW\
8_[0=qmJ+.F7n7^e24SVP+QQM[PIc}-HY*(^pcuFA5|X)95HpXIV9x}x5yNdbDUW;,P.SF[G_=pbBb(TZHId6o)WOE;vA00W}XnuEq1(((R)L7a{vp/+vIOqc6wUXeEZj#R{pvuj*ytw[bR^O(aUOI[1Ro1?HCX\
JFf^AgsJ[b8kfIBZwI-m,tCIRAq9-nGC*nfGaCc0A*5}z:E9)b6a6Bae]kUdpR6X(+dp;.slWT=0}OFIB5-dYdvb[FK:P.?6:-g)F^lbZ76k!(qZUKO%%PtP,4/ITy3u17T^vXSsFS64l.suy1.ft@H[YT/BjEo\
(uT8P*RoW6).MrNlU_elFiI)M)5?ipk3^zT.,{!GB.%On+1Z@jbMEPdP5zN=[%*6TnJ/V]v{kouhBbjI9xvTR,toWH?#@vgo!I/g.1PXP3Q%6eEye6wtNI^BaUWD5CT(2E56mrG=^vzXL*lwB5jHYEz_W-+tYHk\
^;*J2({Y:4h9wPbG{G)195qxg{XLiyJ9|Z|E!992G1sTY2JujEh6T@{16ey-t)Ziqd.}%ur_nl5rBJaGL}g_-RK!EJi=+nIex3CDD2-3(f6_5D8;{E(%j-@#LNF9aS|zq}!=-%o/)jF8NJ2g.J:lfU4^Ml,/scb\
!gYI%X7=3LUS?I{]J-xgEA!=TV@PMFcMdughG|9Z{]c?u^LeGRtak(S?7r_P)WZDs_s403.W:a)a%[E0Yy){}PC(584Bk{8i:U2}L|jVD}xaLVn=iT9eZ##X3qzDVxQK@sF6UkC92tglbIji{0JuQ|Q;JynqRd)\
hopd0qVSdyChg^1zvtRa10:OdiZ.gObFEwSzxoKmkE632_u,ze|K,8z9kfF}cIFu3P332,!!1PYJf/K5LVy%1yuL)qGzmSp-9;?xnXoXfuy6|IBHcu-)5y0LDZjQp2/T6YT(Es2EV=XtqsD}Fh%(*MTq%nRr:n[\
%{bzIT:f[[:)Txv_S8zWW;AmByQs(Ong)q=|4h8No3!6cNWcx4@.og48lm|XNOm/,ze4h|6NC?=n[LRA=[[1_6@6i+RKJ[;.TtT4S6P3taXA?WW:!kUm:wv;;;tZZdq#Dc2Pf=jMgcxwT.|*y)R(%9o922rMnuJ\
(j;#J(e2wzMpSPEW|EdYm7(fcyYlPY5x|*tQcDO!m_1tm.D;rvAG#u]8wis+8qvx{X@@g:,Dp(Uk?{uV@T8S3TwS)jAis:Z[3y2Fl}@Dc2=fbv|EO+ScFh]zROccTes*1b__s8|;=N0dLwTRq{W(umVQB?vfP1h\
T[62)Y.@k-)v{a.-_wUNFb#Y93sb7u*s%K!#RA-@P4I.OMALP6:ik,B,?Tkuei3NC?FavvSL8]|nv9r:#%L7]sR@4#DJZF@ALY.xh26uD6]L:xb|]^MqH}D_9JfH1k@;wCR*K7z#-(hV,APv^@#mOy086:II=KV\
@wq.@N*vc_j[s6KJ/E0tGQrZhts(zp@10U%U?+PKLW-hz2/\`}},te={A4:{x0:-.0029296875,y0:.3720703125,cell:.001953125,cols:117,rows:177,sdf:\`!o:W1!3]o9Yzlko.SDuyb-Ke2As0\
|=OycNPc=cX|0l_]05IhG;]p]fv8?{uK.c%PsJjyn%q2o;fQOZI5r2!B:Xl4SSg,?eMc]C-LJxF+27pLG8dYMoyHXvP?Xke,8P@5+we*6Mz]rnuq7e?,1RDWjeN;udl,0x^@0?JvAdX=t;ztA--+!_Kfi=4g[Ys\
qvZIjCKLN)lLcBiM@VU(EQvf9@qSFx;DecoLk;;MyA;@.Bc0,!Q)5yA^?#7KQqK[Wwt10,s.?6h9XeES{BU!jr47lIb%:9?KmC^*R4Hf,HwoljvzXegsf;r)Wu|oPS*YFw_J[,=pu%u(f1PCCyU#FefQhZf|.P!\
|wBenF*BdzTPsxozob;oKHK#H+f!jEc8RuWg.AZLZI.5JZBYFWaVW2r=+XI#tT%8gkk2FvmC%^.PI_KN!YJ*LT:e%/d2l/]%IZu]R6J;NblO=D?Iz/ZDfg.iBf31EgfaBtpZX[W0RjNSW^8Mp!o1nk3Ti2*4!1H\
yBS%NwpsN)9Xi-t]HV^6gaRAt2-lhx3m3.Zce^xDDX:02R?mzAlAs,!6jSn2VMo:{@W{p|}PGEo}1bZ#QQ3YV6nSs:3;0}h(ldLm%{{rL{)-PTbxqIaU=g,{iEKv7Cw(|v!?5%3UTvr4h@gn{)ZYGA{%xJhrrX]\
A.fWd#}A;=t=Ek!CKh@7*A8(34RqF)]R+fzZaan{f%CP/N+y,[klpKbk82f^|qD|[tWcmLohUX%Y;c?Z@t086=Z^r6MJ}QN7Oi1l3Y{74_E}y_]#f-#.ayPR=b-P01MMCDAK,y5Gyu#_m^7zlZG,SlOyvN2e.Uz\
US/M7w,sColFGSh?Uh%hUgEid_dp_xY0Mmi^G^PHmG)hVV|0).OXsEUnnHFQpF{Illf[.cR!kKuHB|7b:N#=P,jRUv9h]O^xx,=,C3VT^C@R8v(sX5yD:z82(JvT;wC0)l-g|Wa7H0kQMgHtmL*rd_[ja8ME[W]\
Z:);Cb|{h5w@,M-cB6[Ar}vm4:Sm5E_6tt/tsg;JB9yoe!yp#e+w,[sDCR5;Mix:8++=%seZVnsve7%hYL;?MZ]9Umsa/dO?2mKyDMq@vj8=?{I@.AV+,V]NeHwGP@8-s6t-D^Z^Pwj2[{_;+vEwuQV[-1L%YI,\
v62W#FNi@hD:^U]VRhe-yYHmAAoY-J]VxW(tP+=GF?,jI7m)3:F}a6L4IMqhLk.u=J_eJ|.{YsmveJ9l1{#8+rMhvrVV;SV=4ASB]dwxJ+0%rBb3CAMhC#OL/h{tduk0=/cGmyr2ARh;w{J31^zP-Yy3zhzxYv7\
XH4m@*JG()q(_olvH*N)/pkL5|QZpzvJX@MoMLF4CGhM+z#vVAmYGrF#5hCI_Z6cQDs,hSqB)a7bRMY8G9HOlFHAEI:Pf+0ahIx7K*oD!rGFM=3aFZ-/:{a)n21[9ZJN}L_znx37Z{)L%25,wQnW;=(7n0d!9(R\
=_(t%;%fK9xLXprBzJGeNO:|-s*/_c}?Mny.5i^oy7!W0u!(S8=Y{g@mmsKW7V!oY!SWRH9jL)]m?XGSxVopka{;:SEImu#aH4d#;8kc6QWjgLIYSqYil){/3XM1?09p%!ks17=BX]MS1IHMY;%mm{A8m!{9k.P\
fq?*}CLKSroFvSM10y0;_gXt[ngj=z}PM.CnG![dJV1;9dR)9.cGgWY_.JOahM)PfpW)tX@+3Iy%AZ^8bfctDDZ]@kt+kmoiku?W3eR@gTLSdGR4SpTcnfErbOD*b29s|kdu)22J4T2e|WahiP_#y+zVyEV4x=H\
G;0Vwx(AvR{P{+{]?-04YuE-5):!}}Sr*i8)*WBdZNWo=FA1=aRxF;+Hi{BC2?:BS99)8h}}H0Y(y])VB[0Sw8zlK0+R|oO[rLo|1w+rKY,:#X[ru[||?OTEtvh!^F%{|LEGk@=QIqvS]8ePt7G.9*u=vGK|N?g\
Wq].vP[vxf/jG^MztVaUFw]7!.3+yA+@HE+x;hdWjdMe!fn6}Q#El/i|E0dflfXROUM)34UD9I56TrOSnckJP6Nku!fxv-:15rhLeR(iwvmj9hA2*|vi{PYPQZHWm#knRy5ixhE6qpJ^=ZwxPO*G/Ok:?o+@noT\
%(Xc*kvqjb-N!(Zr*2no%jV|9(wFp={R)Lbd^Xldf]|(k!iv0./NZNBRm-rtHo}c9Pw]^IKFipy-Dx80%#9RuscLFR3QsjJyB1R)qhs_e5YUn*%iFxM}.u0:i{vJNxh6EhMVKi*;(zFGgkDTn#G#sDll%/K)W9c\
5SAs6cyj^EXGtb^YVrC2o[WkzO#XE:?p%E?6H4E:v*)K1JAEgR3B41}ywE^-Y=0G4t/I*_IFrBLestIStqRKk%lQO^5c_FoKfr3N!LrUP)|P2#v149eIVaux79EE[yeEf9Q4mU*eeEq-VROHH{1RaL]s/1{@.nI\
o%aPd8W[OB;;NVm!KMz66]Z)/v@tTDAfMr,IVWfe#{Gs:f1/!4sMph}3Nl{hnDr=@+h?2]U!H_DyFHZc24%g3)K?zlMJ7uwu:K+Eg}d{S4M#:{xS?]7?!bYD5_.!-RTg]8.4j3}YeQk+V2HP-xH4=yoFtuc.Xv.\
:C:x*s83*=Ei(F+vx9a:TAw2R.Q6!yI?7Rfa2.N1F0ai|tAOHb:kx56m6X]49c_:Oe=zTsufvZuO^|4w*?vvt!|*8T0uWO/xm_v?^3%dJ2b28GVXUPw=8Yd@KuAO=c+LfV0=)4zfNwc.?Aty3+K!u4eW?xLIGlw\
0)}f/KHwl)m1xVM#g:]oADx5yOa:gI_H%;0PVNLrb.(D2?,fgkN3%bv/y,vgqK[q/21H3n^NV9{o@.npiULP[cdm]i(BH9:[v?EJME]z;2ot%[S4U4H(!l%8D0}5Baz20d+xz{%L]hd0Jy3OU*fNFDT22?ATl#j\
v%0Wgyl4EnN7|2f2q7Im4IsmU[on0*8HxEqe?u1c4H@pI/UKv}rx:SOVe2l1.z:EFaeE*bEHABlP7}Y#b4^Jw1/8_+H{j2(TC)q[HtzecgL3xDWlHf0PH=OCY:]suJ=oly7R.xcS9*5#TjXI)}Gh+[Cn:9Okr*:\
n!Z0**.6Wte(jVm),!?.+ift#aO,deT+xuF)!YM1FVq9p+6U@jK6H]i{!5NomO!j5VR#YL=D;wz#tq)?yT#4@7]6?dNxBo.w]3ma@Uz|F+DRs1U_{{LqBpZ}IDmqR@pI6R..=b=WRf=Rm{;[Xa2*j*knP@/}-]y\
U++NvrPex9),8YJLo@2GvlFHmeJckt;Af[t7!ZTx6@ABH+LucR4rLUR_@ABi*woE:^n.U@jZ,0yz)s}A4noVL;8:}e^wT;1Ks8tCzQT#U6MFCx[!GA}/%e7D5XIc)%W[#w4SHIuV:phDp^kjE{d9,2g|aVpXa,D\
LsiOIeVI@Ce=0TTTrGQb6bq)6mDFQa2tA4r.@MS%5;;:2|.c8;-fw6ElHsgomsMS3b%G]VDQyqpb?jUWCR=]{ds6y!aCQ|NM4@LSBgymBReFI90d%STg9Vd8X,1+t(4-*zxEdt:U747_h)?96{5o+6T/[N/MJaX\
sks!g///0pVu3(MBk-sRZC06Em(Tvt(ZfrLC]}5re:QkHL8?)+Se:?q7BMY!Pax;bP+o={L{nQO@h[91iNn.meC}dc=I[uFvgqYck1s0EWw;V+^?Nws0Am3K}!#0Ctxy6QsNE;vZrr=GMgbl3kC!3Bvdn_7u]+S\
WktZHv++p5x%vh%}qSf|Vaz,1qX%6}I/GUAP6j#}dkgxWr9DP8CjZUeOKj[:b-9ejQQYJA=xliliFOtJe%NSc^xYGlJ7)C5gNhFU0|7b#fimEg(w,H^hyU^k2l+y_75kQJUxiJ7*XeiR1FycaYl3n[1g,()U2/E\
tRMbARGDM1#z/vr..11[{v5Z@491;j*#Z*K#PH+78.M12Z4A/lq!..S=^zM.=0Vod.pI4wfDFs|m%49Im;B:RsG-s!i*BGJ_It*4ud69eM=Tsj0,y]W6gutODGkN3@{bP^CSEko+Xetntd|rylgPotK^]o[4uu.\
j.Eo@..QMW09Q2Ca}o|zQY.X317JT^E9KoYQ?#M!9i|.q,3pwdAY1hkKUYAuf!bOhgY=45RM!M%Nqib-hAyR?}W@P*j5dKT=y@ywJMC%yV-RtDwxp_sTTy6g*-DN_7.K^CG?SEcpu0@YYk|/g,x{^Xp4v!/VrL*\
Th|YCpjFp_ABkmBW5M^Pmg#?7{9.l^d{j!@drUtbGYf#IP{M=GUawND7yW5ki@(vK]gEc#GIi1nO#kkK_]*:y*}VJ?0P]%vr9.lR:_bWrI3gPoa(H_oV*(=U)?%G5O84/k*9BdK+W(YPoHN}fWW%3Q/wX]xwdlE\
.|gr6iJ|yc)1|n)DQ-6ESKdik9UBQC.7v#uAY7Mg!V];l_Kbc|Ynd#/aui4EwzkY;v40f%8,+GP9sso2N7koZK)4LYl|8PV8+3w|BwE9^/han|P-9?]@mA{LiARX:|+xTm5*FnQaWV}A2KvPIe#1Wg8N.Pcd(UB\
0[9Tra;=0=Gmg33+-H1mpIHvofW)YXCtUj!D^-[l4z}Z;#rGRz7[*uBazs#pPHB8jO;;Tr9V0DIPtiCBKWVJkP-1{C,%fQETJQZ|#zIHd3ggzQSTg_PT8CulTpf]3UyM*0Z(Y4:7SF8:Y@SFW.t3%4_[}2iA4gS\
}H3R*TMvH=9-a.0vRux6M{jtt_T]hCvyp8/8B2S6fSnzDe3iI;Qxk2!rwn([4xnxwvP/9!iT}t#k9*wO+3s:?}xup@Sn.rAz]:@yR]T9R0*XB.}ad5+-Vf{w)K[MXLQm7d0A;arf1R5?SicDt)dezzNbexfY1Yt\
L|GEH1r=Y2rP3TmsT:oi4+?l?2BLB)H{eeolNRTg6Z(@W0g|of9miDCkpqoa0diQ68xp-cM8*+--D#k2n@[]e)p7ceU/%x/*yti016V,b}:?QAL[0q;6t4j0B%JRq3.ZC1_cLC?KlMwuE=grSSVUSX/j;1?@FdJ\
W@7%+C?eQ4tK+L:6A)RZq{a{ChAaBRya(Iw6-!/?4.0E=dOC4Rge{yn7xk69p=MM4v+yqu@4dVP;aPUsC=UWEZ@EMe%3xQ,%gb.h{!vIM12I.(5T)7:f6h%mbPzMAxF^*YQX4rVkm{EAxU2!a;c(2aQb8=;p]6(\
#:a5C}D!i)*fu[gyHn_G,XXv|%JOcp%vLxZ6f;C8M^%ux13]NIl|3B.kzIXw]Fd/y2H^QXBMiTfRBSYkVzcnCy=KaK[I9}v^^q0ijHfNBx/j7K]0Oy3w@YU0:9Qz-6p48(oc0TS,71LyEK)8M?TRF*?p(LX9#(U\
vW8Q2LyAZ5=.Z^dc)XBBV3%80s@zva|B}ruTS6Y?0HGjn+FD%?[uF@LylSPIqpAx.To=eqX]/w7Kp*v3=7BJQM{C2Kn,7)[_6+nn?F]#L5VR*ue+!BT6!_cFQ.Q#IpCGZ6Kklan4=!Ggb/#WDUmgzq,NzbQ1=9u\
sG{xrBfoaCS#1JQS0edg7yMuR2*Eur{10@du:OF2t0n!rzdTeH/7C@^}GJAXDo.iw[tI3Re%.qYfd-M1Svn}aOk9zk*Ip_v,)GqugJFKEH/1J+]No%eFy)IH7_FQ:+;%}/5QL(0G0;6WuDQ[z*#%vN.V7q;[OPP\
^HrVt@^[zM/@Kf9(h;peXjljg;W1=i5bn50|Hh5=vubdxZHE;.j2=?MnxuKMc5].Qtp@l9w,S!jlA^+FsBNT^e1C*P7y6X@0H0h9aIkxg-UB6VTSUoUR0=Z(gCjX_v+7V[VIK;A]Gd]6!Cj]!/Ec_?-NUR2d]ai\
Mu^%kr(/qLFmMa/L=22RBl6cT0x4YmcIV[38m]5)ubMAL]#1zXa[BWEI%q;OJ?C5/yUY8t}KXx=Zz+EAdLJ+%A[E(.I%x*L+9v%4QipLY]alYx#by#ZGkB/-]@BFCK5Vs8b0S7OX1qJdm@J)%mqHc7!o-_aku{Y\
r)BA-o,T2@L}?dEW]9eusD^@9lbxjTpzMWYy/|=DwY@QASaJebu^f]Fm^Z[QJ7_sWczc.E0n0]i*HN^3Ldt2y_@r,^ws]l38ud[]6.n+5x0tM%V}JcB]bmv[Fe]9Ux88C{IV:6(#CS)2=:C*FYLlS7oHh=,Wj5(\
)1Hij{a,LK|3gVx57ALWwwL:?=Teh_#IL}MoV=tE-vQKu|j1;+L][Qfx_PlwH-9gz3wxv/3gU)4|cS+6epzc|?0qEr(Arj4aTpE2KVJ@}OZG?zt1!H#-(hIMh1y=|j_sedlAP@KJ2Aa|Z:%i32y3V6##M[a.I;-\
e+_2,k_kvP.=!_aj.L=!Vjsu4qV)X)Q!6]?||d0(A8RJOCCYZQH,+U^:)x4Dp;[0]nyd4y|Jy:C7Y_a,QF=qkytelV8@q({s;SqE5rl;dbo^gAu_#gvK_OI4QJ+oA@H.7tR*:6*U-guJNxlH5==36xrPD2)jQT7\
ZakP:jZyZ4JSFa?C[-Ape#4Q5!5v8pn]PVS}1^PCj|(!k0un(^#LjpAN?Vn+}R!|]/c[-/O[O;!ij,].Ub=28);tIDT}uJK*+lw9:H9Gih-#:vL]+S|_Y}/]JTd7(T1E#!FA=q4|7v#nM_nt{6fa0l(v7PKKy54\
9eFiZtl5uL0o(%GS!Eq;y*-%6tC9mv-8JE]#sAPI1NEto!zF|EBopkd@SK^r;MDVT6.:Q:G#s@Vk_qBrWFu?37C#0}DwNq!35%KmY86RU?Tp|CnRZOu}Ptmv9^/8@x,+-(eOKi^d[%m;;#oLaTf?.UVDEH#LL1h\
|n/TAvu1m+p6mAE}nd{rfD1_Pg26F2L2P^XL]SIV,71(JH}fFwF]h!BD4/I(w+nwdEwo?94bB,bG{6QB#^#X5=nKyrQc!njU*O(?}VEY)qLRxyc.jKBPPVN,g2ASQ(ealZa4w)@2%f3hCb+9|OcU5dbF=exA#QT\
{w|CaInxSp#!r?;6l{?2Ky(g#=(Js5Hq[]n!RX#Bg8iD;5zo@dAmm/ly}W]XeWp?i}J4?T1=}v%)=x/[lamir|Hwa5:?ZM;K2*xESD|LS2G,12u^Pe^{?/|D6.YLUchV;A1x%5;DAT1Oek;VKRAL6s3IPs9Cq@S\
AIOu@.,-5(kexGPfTRM-[[G\`},A7:{x0:.0302734375,y0:.8525390625,cell:.001953125,cols:100,rows:184,sdf:\`!j74Ln]m4x%/AhAPIFzPD)9C-+MV0yhnJP3]ii:HM*0#re=CtS8AM{nkga\
=tz,Z6+SM-U}NlszbCP!fg?*Vt5k6QEP!DP!/zCrD!ORkLKtg]7-qCQwD{X:(}[+O)7iuG/BQIvHTl,mzI|!?dQ,yaxn1am5)5A!^:ej+t/tf403k]Psb5=HKO+;.M=v7A8.Is+uU#skm%7llYiNbC41P(yNPND\
)sWniM)yZ=Z}LXTu3o6lZh/-}L83hJ59xZ?5)_ho%W!hhoj}0B%.wZY#7Npht^UB%=A;p2/7HfN91OeMGc|46/3]Ks:uqO%_-3a_NIuo}ELcQ0tL1.NwqAzOsr;ON{vD6U_Q|dE;fJ=8pBjQQ=PuP%AKSnQ0Ot!\
W[bZ*rXGr!51F3bM^eAIj9p_Rz,TM@bU-*SX7mGhE5P#6%kwqubDvaY%UN%JqxyEOb:k{(dA%GK]xuv6QhGaCX-*]V6,4VD:u_I7q8tK^gc^nNd(cut16z#=_YD|}5;!i*[yhlPn4-^DRQ?g6nFMf}%bj(;KbQ4\
^o3c6dCr+hBx4?v7NU]z?qK5K;?ek.y:LJ*quQRq*lva:sbGlsZI/qZ%9l]t]h8S89p,f|=psSvK088Aef4Lg=3{7)WO=^FfLe0i4R2V/qP:K88QIJDLu2Q1,4y6/BylX#S55?.Vedxh(T0|@eKzc_.QwvS(;@m\
MT%{.z}H0PMwc_k{u{b8rpecR3Sy39Q24*zHeSjMNygev*1tR^,+kq?Gx!SN?(@CDfG=anJEuxTw}qwBOO6@JEIMl)QjS[MzU[_WT?0y1]-3VdMlgg{48XzZT}G}q,}W@pyEj?kx]Z5A,C7^vo^]HTy|I5KV([p\
te*kk=^},z#Q.h#Ck%D1B-9!^F(6rCBQ}k-eH,+Y*KSM6;{HM3v!,zyIQ)+zVW{3Fhxvw@%!7D|9rb5lE8[D4k]o5DN1bhN0EI98R*Et+Sbxcu2;@kk(ktbN49aaY5WtccmSyS8f7O^m;oCl.ADL,emU3uy,,z)\
xJ9p[#d9(a67^}gq[iXy)uUtjz*TCnQ7H937Dc+WJ(c9;:2(};:iowPra},sz-pzd2T{5A?.jH-;434wy7AXl}gFb#%TY#8GT;Zg*B(SQIo!jH[mrM|M1O%{LsR[).%W1tUhwnmprA#lP_E+g=*pSv;Rhk)DvaP\
9l9?:Nh,nd!wb)h}jNrwFM{Ep,*+)o7Q!Qo2Y%:-JWvnOe/TbX1x|aidX9#sbEq_T3:se=2r9@Tzo!esH[V{u,@pOD_o5FgT+pU:pTV)e/81pC}wx:(_Ac3teV]6XEWG,1X,H+8j};t8]S3WV#w=*wgI?n^|iO]\
]fh[6p2So9fu]ntDgDs@2(j@uYDu,Ue!,3)3g27ZuNzUv:MrQ|%+6Qr8pn_(DDn?=Vnq)S+eEddf3{KD}kLd0z#p!Z;O+#/3cq/JNAk;PwPSrTQ{]T^{7K;9QvuPr+so)U5Hv;QdTc5YNJzIhZshg}BXj.3dB7b\
=PfYS3lUY8=y@6Y)Cu2/ox)nFuf6ztA/?fampS;o@{5}DaGJXcXLov|j?V#b?/}XB8n2lZ9jlg,aD,sVDkIq2+cdMP|zxRLjb]#xt|G.v_/f@R;v#!rQF3})7+64NyB6h=n{GC-];#Rhh;KLTL/1kkeKh0y.i5O\
H_080MHculEmip4rN(wn/Q21.8pNiIw)f-=il%WF7E=*UG;uGSYr9)_9L,os7bkDw:8sSPm4?YHw%x2Qipe88#_eaBBTL=zQJMgGw_W)|j5Qz}3#,l%EP3qjfJlj(WhHs|2q08Q@Gb1S_2jqsAoq48@6Y#-sj11\
Q8#FTq^wu6(In^qKG:gt24;%X*^/S{C8OTT?WxL9=QjPFFS4].XIWm)?@o^cLwX6f^yQ!0nkSx0!tGv7eD_|g=IQcR!7#pydZs{);zLbQ!-iEs5|Wb]*;To?!8Ij_TEKrn7V)KY(cp0f!5Xl;XiDRl!VAy9JWZW\
I.ZrpL3FS(WR(eef^,FeX}]7AYp02m0,d}pDIqKmA_mMAFrx9bT|uBP.RIh,tlcUqE|.5J|!#CKDN![=E:TL/Qk;lliB;!l:5Kc0B+Sh-0l7H30KiPW_iWcOYBb:{X,i|Z#Yg9u#N3!:AE=otnW!97rC,DFbH?0\
U=f[d_x.[Q+!xg!A,cm+lWw!igC|c#*N_;zgU)y,JBPC(NQi[6@N0{8Fxb((s;xt+j]A=st@Y{nc*F?ZAU|3G;GiZ[1)X/Yu7r7lpLPI1dcVu/a#Ua9D]zMn.[ngipyg}135sfJQAnUZR.CVvmn|.r;EVK.mss5\
+Mjvq*|{c4=m{%*h=wesXm]8SzYOwL;AA_{DnM)!D6^@L1d;TFpA}O*O,M5QkdfJ[0+FKFxg25V:xqyJILvQ5]I?m3JxAlhSG1I.a/=OL{(RmbOSo4+Xq-IHD}I/e}}a1uyMkoj#Lgd/(_J0))%d@dN}K.v,5/r\
yfI%VY,Fkw0L07DKcU.AzO#=EYZqYY!vqi_;sgSzmi1_Q,:KM*_h@NUhuhn;-_+q%JNm?*5e,gK@H4kQPp!I=Rbh)=Kx[b.b|Q_m11AHP=wqyoFjcS_O|;_WvefzofILuu+F,fCENkdMltD|FR=t:cjrcf0PWgi\
:5O@c?HNACgAyN2apc*dqslZ|Sq_{WLZ[IiCQ4?AMD]/gJ1!V3+QWuOH!!HsPSIn}pOCORhR[vPs(l/aWM/SyY,PeBT[5=Z8Ty@/eO|URzk+NuRpd1!JP_0%n*SdE6or%qeU+9J*_g_X%L?w*h2Hc^)9)b/!;iC\
Lkal{1]+-LA-JH?h[x^f}:D.mxRqGGsMRaS9*Fr]Fa5nFK-xHu)8_RknEr96^;r_f7UbPW#a2d##1Z,9h@(Ce=wRG+/7-oy0.N]/iaW-1d@Ul=#0(K#2Eep4Z071+7:i2wSvXe042zG(,dxcj#{bYfsBk.SKls4\
vf?/uHw7]wolwjxj@=/AOa6Ay%P.PuVR;o%n+K6Rc:Qw*{,JldB]?U^F5w[)1Q6zO=(h/w=tJwQjzVF:hzXp={b-I5Dr0xdyZrS2^U,[Wm_K2J:z=^{GgtjNwDB}ytX4:kS,3s+84(GuO?d_%|bfb}y{tpT8J0N\
KaU[LRf^Z(wA.3chF9wA@T;Mg99WM=@=F_bU2gqHP3Iu_hPsZhA}4xF+g9c0WQkj?wI4A|fWr8Zp[lLJoHBGZ6]M?;,1Mt:eVwRXDNxPFi@2qj;N3]I/ue_Fs3ZeMGw,t8tF%Zu)Bs3(YWq2kDt:r),KCCpJFL(\
hWgS[e2Ld2w.|-Wtzx24z#Ax!1ujS4+B9DlB4cQbudmMQ-Gk7QRAF6@R}|YeB]dI_I}t)W;W:+wWrIExvYi;)PcT:ut@u#+9Q0HVV4e*1:^#7XP7ghWaL{U;W}s^J;T8R{;m*l32d%-aDFd1RK.c[0ii:hV9xNI\
hmf7=MauOg-f9F|=+L9m7cb_T!x]kA5+=cho.C-n1v-;F4c,vYv1((_]Sq?Y#:Qy%1l3U9)wMxxp*p7?eFvCp8Umq,Re}@D:eP(vO])+g9N.GP*.)Q9wD0xM|Km.At*?x7?f8.j8p=)io]/ewwZ6^zy[KxrhCXi\
sDpH;X*{_:{mf#@{=Eol9mgO^C1N}K-:;JkC2f|Ycc#l*O!tBMfq-M_jCCYUIaaF37-Ah!x{BV]c_#2|epp]1(:N}=F6ink_6e|ij{jJ+8XuhEoSs?:){.BsTH7NKSo9U{3kyi#z:OK-tCewArna}I(5Brmst(S\
cVa^W.Xl^%W6?ax)xYjL;gdm^3KSfl}AcNUfuoYI/;Y:kR5W)4@Yu}zFDo@mGRz}R_g_=+2Jcq(Qk=pGzjEcf9o11ImRNKRxFl@x3KhPP:FH0*/:|q/iY:A{+:,#g0^@MA1Ir;6a[3d#pN5{^}P!f*,pTCPqBU%\
fou}?)%G-|zkH/h-QuIMOyWy,f2[wzSRKSVtwhCyJY[z8C+yO2uQ?fa:CYl5)nF-E#?timMd%?tuDgi*B.:a2w.d3I5d[IFUbqXOT|FaIFs}oLe)=mzp4du][T;./j{O@FjWHdwgc85ijFJ;)bnjQxK5,[j[Phh\
4e@Gaet#?/hBZQF33{UN5G-]Xlxt}P5ph=GHHP8!C#3{4;N3CgNlv]zSIjxZ9r/h{OwtDQ:n^EacFvF+J4NAj]LmhV(qI;@Dt/4vrY[[!=GJf|(l?{N0K!kcyXi7WbJNCZs*STX}_zyu%J8iPbAQD4%s3;B|32V\
3J?mi8mWWee9h(wEVNP}Xf1{NZhcQi2V!4DXqLKfb-Jn}1Op0^aC3_:S)gshUS-Mo9j4-QEim=VgDC2M+odY4Dz4GLIkIYni5uskc/5kRnvVu3k;:|ig,G?xr,i4gM5t27U]K6Wp=WLW,kv(Y:_]+A_zi0;bb2[\
QRF}7f/]qhgpbPt1eoBl!MUT2wP7:V|tv;p2{sam4[(v]Llk!EGFyAzbw;DO13)EJF#ImS?}MXG(*b?9%PN|.i7|-o[OxQvAhQNf6O(Q6an+l;|=*}V.nZ0i0^O8yi}N@TNbnjNLT8^)%G@2qhzPfDP+5WY}g8.\
@^Sw?VR?4w#}%^Jk)u).^O2xOW@2b=nG)OJAkd}TpYX/}:ZBl!#MU)p*%Wrof}h4FR8!%F)Q4Q=;HGsz|M9%}%P5_qWFHdi*r?7)aX38Q8jMHp8VE2vq:OJc(HBkX%CbpRN]lQEoYc5m7o0DsS7ed;[8F1i@/)m\
yQyU1s:)rKW{=Q.JVuk,M/d:w6RdV:J6O|qEjiPLf_e!}-#McE/YUlonRm50%pL+?cjnvdH^hC8^6zkK80mzXorMco}pv}ANQCg4Jt.C%AwfKx)o_6,HqPT7j)rP#RmHG.xI!wZzen+t#^NPLaPeK1WWrZfs+%d\
{QBfBepKIQE})GbmWaH[V/Lj%W3o4hAlgdQ6|@ik0nQ2OX%v#u7sgx}fX;^fM6rMiwB6b4vEJ!bLAiP|iD=r0pX)YYTL6M47g@fwS9PdK4nJ/p#dYs]Bc)qYK{C=+}VtPs+DHs]2*^w=)Rs.9U4Hnf^3A[(LuEY\
4@D*wc.w8E20pcqO0.O|ZvtXh?/cD.n^n6iF|C*3njU5ZK46:Bq(3tzb1}T2GV?ZT-YQ1qbC{-/sZFsRz@I*J|fM1_52{x:MN#GwXWR5.S@{6TWA|S}br%(*ONx}NS1op{q%)ooA9=PsV?3MCL4-_qSj^YTQ6S/\
BD-L?2%,:*6Nl)}(},uI-asU^sl_=Iq0y2_p=)woZ|1o?i2%+uRYlOobedVW9aWg^|S){JI{#UygTaWb({jj;luk.P05D#QczF.hP|py7832CJWHQjqUnDqR8Gm*fLB,G]^0SNX1c1!:?y]!O9u5PDi4O;u@Hj=\
vn6MRwQAW-puPh?Z[39JRQBHQOX[Bu*exFn}t;NyOyA5wzEwj0I_[:|/j:XdL.VLujrPo#m(,,?YjO(nawZEz06BZBW2_Y{xNyLr4a;vQuiV5%R=%(#|ylI6BIevjZpzM,WkJ[MCFp5Ci;U8^t0N?)N(=M,siJG\
,//vMu)KbyEi-RE??MwhO8d]wao00i49]#_}A1W*4E8sPrHL@5M^2UW1.[5FlAu=z-j!w\`},B5:{x0:.2158203125,y0:.7158203125,cell:.001953125,cols:118,rows:125,sdf:\`!}cMZ#]4DS6j\
fJmy]SuC;@hv!3idz-)hljhCsgQ4],uv3[#;WnONfZ3rfD^dT7=foS/d5BHhx)gn%EDPThT]0_p^*s#Crt%4k}B6Mzise:]MY|pbh{:h3{}6Nf|2?L#Q)T=I#cZ54^:[vxI^PSoFqjY@bEk:ZY#/!o5f2y)=-p?\
mG?fXKl*x@IJr@}7K[8;,qr-r)}G}h#UT)i,]M0C}+6;,ga55F,;va)7KLc6#BE8p;NHp=5#KO{^hh7^JsM]@4O3{_Of4DSShTLVoGB|ekb=zS{O.]f:f{i8/0E7)K(PAuj+Ixc[qSfz/1)g*w[OA]oZ!P[uo_E\
H[7Fu[]:BO6MmV_*P|(CNbI+dJ#,eBbvgis44S;/3I[1f4sJibA|,lqXPG%Syul{tWzkCel#*2qdNf+C*MEJ_8bSNP/uwCJy0t/|}){4?cRllY9/-O;qfJJpn.k@_VF{}[aS9/Ih?CG[?kjfkFM%:-CvHNdbI|T\
PL,0ch[tq4(q)(cG}5H516#V]n2JO+cGnqQovy{j6Y7s+:,wRgBBv0Cr4OVziOmOkygEXLXEF!te=ytNmguM(Pii6sXrvjpsbm;R7YT/-?gbS1rD,;LCr.rKLkp%9b3O.*N;t6q^z;i,_5x|eQvM,aW[=Cu(HRh\
/Cn:S*_Y:Yg)Ki;!ylTdHr/d9(n*zK6%6q2nqqX4y/|!u[05;-}x.:zT{^nnZB+vulsQE@LQQA=nq.r}0)^[fqxWnL2]n02P#%FftOietp_nQ5wvy!Vj[kDjb5fSE7dj.=Z=6n1brzZLsFqu-BD.DS,6+f|nlcF\
J8}1pUjXvaPZ-wa;S^)0vd:wl5cn3?y5*v_@j_qu{H,[F)A7=?MK_-uTBrt[OR3#[;:mchg[idvi.u?FEQg#)D}N1rGN?HycI^gjd|ZO4p;|*mlZDknwoJJK%,Ojt-C_U@aau/}Po_sh+=r)_Zi-pnvz*n#nID|\
7@%%j0tj_-)QDV.s4MA|%dS*^FRng1bXSIUyeilZkip#5q=N]VsodYMK/-IMgn5w(SHvvn3.Ga*4I#/,/8AJfEb9;LHWF)n^XmtGZuhPj482zs76wLKq|az]}1y_aWfU137@IeBrEdNspIF|V26XIBz23WbuwL]\
yKR;N]9Y%2{c-]/NV+d]LKA?O}wLUhPrMwCL]jn3U+AXw,:wMj%pny[dIE;{0h6*!dNhig+1RIQq6?39+g/gnXv1W7{E|/@]cnonfbXCdcMx{tCs06snrD:D(/}RzeJ)b#fD:dDZ-goYt_HH=J4.x@}b*Ul_Y]F\
((6=.|Pz%(6#ic#u5ns?k9RSt(u[^XfGS0t1;t#4[5aa]oupf38l|}FHe,yCy2X@7x6/?Jyuu:Lq?y;zE(s7lm5E0uNL(iT}^Osq/c!|TFVN._c*aU%nAZG;*-btVH=hHOz]*H;.n7#5N{0Z9M0x*EB]Os^e7cj\
P7I%Wzl5*G=D7Vb8YJDE|8QWLE(=-n8r;AR_YfsH}P]}5,=%.[Au*]v594Q?@6icJJDCd*^CGY?1ivvA.[hQuiG9lXiU,5Yb?dOc#pWyV7Qfk#uc=m59i6FQ@}=)#QRzvWm8+Qb{Yv67o1A.4HdjhARef]a9F;^\
;!Qp;IY[%pZ#8qm}*J{[HUEQ#64qC]HZEOS2*0xUIBh2N{%3_J#}-;?9[UxU6+/{6GBJE?7HwYz=/x7s%P89Ve.wiZSpwPUxFpXdd9X9T,h;eEBZQg)X9v3uYW;}{gOsCP42#KJTY@ZPboeo=2E#=eHnkoN[o2#\
^?rOKC+Z0=x|QfwJ?bj3v(Z)Q]D2j/||?{pe9+FyMud@]}QqD+b;OC2MKoO-G.v3LHHSOv=[46pN,GF0QsM+JD)O?BJ@fyE@GB}FD^0K)w!I%.Vv,@zI+N8n}M2qki_o3I9|QTIO22Pk@AqB}89H,uwcHf#D;g]\
zvZDVvM7jYEK9QL1iB_aOp[5w-F4VANdvf;{-U;bW/%{wj}wUQu%Q?!zYpBdL}5kh*ubAZ_jjBr_HkFpOXCQ[v?@iV,;6]-MIt9bGr01/gmtk0]F]kn,slvl;.Ho%Vg+]F}GPM=BJRW_v4j:aqq}FC_mcXX^*,K\
53/yx!)eNLUVj^J:,?ob%OA@TO80JpkX-Y[Se*T8XqUVHQl{rTz?vN_U%st=6v;=}?]Wi(-.Aps?VP1--IwX7:#)yz}==BL)ZtoQRkn#|cxT93SM7t?AtY6x4iQP,8oW7yJR^2CR;WHx.rkB3E;xBV{@#uMP{EC\
jP,A5ON3z.iH=j7[+X^t2-H^Fq^EbcS2=(tA|?:jUk+a/sJ)YY(CFu8_,O9!qIBDci;=;jE4to(QbMQ_]QVbL-DF:9{h(rBpOs:4+F;ftWN!ns.wyrw9rE@dpu7U#UMgY)yEhAE(QreA%FsIs6e0]=r|(dALgy!\
QC!(mutUpNxh^cD(O0S@svE*P;UeiILweexILA;7%|ov*XNhC]er(j3?.?U1BFkhMp=0qtWaG{i5jelMU!ku5|#YJH!X,h5+D;J#(,;GCquBgP1_lLHZHE3M!)(IW#rreX9MiM,7D3AMPJ]gKQp.il%(63fqe?{\
g|kTnxjYfW_%E0(.-i0+^A|geGgwZhj)thc!Bm2k-^%=M1O/V.HerZ8l{SDEP%3yzlX-/s%ifQy;04-%|EkJG)PS{F9/Z]uj(E88XMPC@7w@S[lBPWKMmR.=83Q[j(c@[4?ZVFgn_k-L88z}*B2iMF%6mzv{d5Z\
MEuZz(jIuyNQLpLs_LJDg*gcpC0ySCAV4h!s(O(}z]0|JTtyv|pobLG|kjSKr+EJxH*9nZ#4XJeLBk1(UurbUg^3)^1#UFE.aH:rwbwwNiB_DviPK]7*GpQ/mo{l!uFg(#))QbiVs2.+,S;%PUffRfm.I:(]W2y\
iYZ;{k%Tk[)Fc4oKxmCIl%?hlwkD23hDrp:M/^NM.,y(5xDV)j^08EbwQDl%lzo4}MmLZF4]1N!_Pf1Y(;{yi1heR}gLjkF)kWAm)o.Tg5^PwG)17go(WQt[3:BpbUR:h]m=gU:XGRuUkPW9gNE,o-3ekK:OW)^\
usx-_()tJ8dZ.TNYU1vysnhA?7)j_5P,@|-1Z-hp,=3W,U9k]|v2kL*wr7Awc?Z2B4Hvd+]H*w;Ghcj|i1IXs/x*sg-E^hYW7/#o|Go)?Dxa9ZMxT?y^/|C:I%@uB.6X5PKWT@u;D!ZtHWHzyqOs4u8K1N2PO9#\
*kk;jo^kF.uLze1=yV_B2Wf)9P_]xt1;N=HOdgo!LS|9;]%vuob8s)gw]F?F;}NoNHd{+*nLy7ql?X#:1Qa11c+x@zD6)ky=PfO9D]_8Kcw?FW2I_|zC1zj{nT2{[Zflu)u,H-%k9h^h|p3SXucIFLq:i:bVw8-\
=Uv?{LB4qi=Ho}mmV!(OJG!%!O]Twr;8W::.GnEx,VnC?)S}oR[..X9yRBod1a-L1[wL5Nls01DuQO-(YlDf9.of:7dYYuqkw],_iag3i#V4p)#2r9^)2M*G}P#e1?{qZlbxy036MfAvH#!-eAg7b_316k*mC#R\
zD66eoF7EY1,T@zfTLt;e2nyNv+Td|qf|Sk=D];0E1,muf)s2n^j-aP;dsC%wemzveEx+3Zbqry2TcFGo@mZy)HHJxBl4lz5%gnt0-i9Y%S=N?1csk-:4-;9{eHyJtpv?.%=Dr=T@fi2D*?BTDLf9uoG^T6U(Oi\
ekaW-0D)tIAF%}cp5,u44_zs6e+f)a*h^^niSHx+E#dY0tE5p-o,;7[WzT?[ag,*ZD6Mpi00P9@wCXHVWYk.KkG_U?{{Z}I^0D7}B@}fW_76I//=cWNLw^p1:i*ntDk?ylQB?GcGaTz1lkX7^cd0dJ(2U+bihA0\
O%Vca6jb/jiIER=6|!lcdy@f*cf-_n:ostN+u)Neh_[nPXAI@{T0iYY.uBFASRYR*F(/kC-r{_gpiVu(!t/?7V!;?a*C|UyCN;@KHza::bJ6I*;2[^GQ5HakHCAyYCNw]2#-8Af,%2JVW*R|SlvD;qz|T^GSwHZ\
/cc-D[!4!zu|LESFX^AmaqR+%!*ZkqUtS)[fP%Y!Y0EsNe3}AeL2=%a#{1e/pgKoNrrMc-|)M}fNki4#kI@K/E5IhUQq!kv/]:OQKiLWGZ-DE6,{cuu@E|Pr^rku5Vnzz5-UL,UR,Cu.u+/tRZM00C]uW?-)T3F\
QvFmm_u4yk)m5rfB,7Ztpap^:.m6knj84syz1lm2nUr?|[lQ|%nG-VXn{J|.vQF!mIB_8uNpiPa56Hm*Edz=7_XjByOQO#u3/PCKJF#a?w?-tl5c;emN/W_NK[|L!sfQ}5^sTxcw2H;(%K669gM:/Fa05S9!/2y\
z*rWAms.a{AbrAzTi]Q.)sLuRxX4v}Oumo8Q.1_Ty*@y9Ps8LO}/T+nXCw3)PwZ4CT75t.5uxS0,%@1oJGoIH(M]TPf4DNd}kVP-Cu!8g_6RLd@?PhHG;Hk6j7Ic^R%OBva[H0SMryweBL^^uT}?:f/LKjt]Ik5\
dq.6Crwe?=BJIWuqY;Go%T.#N8(BJ4l5,kMPWB;6#h/,r*Yj/AKr]=YBUcOlvTwRH:O,E-H!{HEmUgEK.(0hj)ykA27@NXQSm8mIA(9@S[?v(]!oFHZ;N^/rYLyoo/q[NRT9h1*wvoz0#)MG@X?2,fA2uK{=*WY\
u-!O0mFmwL}szT]7qCzCxf2]y4P_|iD%p[:kA-yQW=T)L,n^t^rB5qoRkv,g=Yw}/t@NP]t|U#H*in8YH+WLOCniZVT3+ZCKO8EBP0Rd^%u[;y;o:yK;85ebcTbkN394(JAU6GMLSas-|x08)-x}]KVaQma2XOk\
R}d)_D?yc]M)eJ[k[2!zaYH1F#Ps4Cg,EQ1(K!9T)7Q#t=NT7UhgmK89mnUa|B2]0mIwRYmr(3OQeOlk+]ZYgB!Ii)BGQ9DJqWvOPvtpQBaD?l78jaC/MJ/KZ2RV3}8cmF5;w9k.ve1vEWK@1V@_[P?GEac[[I/\
][dR{r{llJy;^*70DJQ4VVc(.i|d=@d3-qEl]18duyQ00i9JEoZM(!UphQ!AYJSU)AoY%a3^Oz1J3V29;:EO;DU^WF6/RPaPwM+Bj/b,OS1WXQq8,OlK7Tp3+6cTuk!c5/=5,w9h!,5hd_kYjumTGZf=sB#+eX0\
Fly_%1zmMX/JDB/k0sjv+;Mq}*v/LqLIAZmvbwSwuJwOJUI-Wc{sMUX+j@Ha@G/CHmtdhS%)tz4pt_mX:@DC1uf|TUs=fN%PYe}!rK/=Fesf_lPqB3{R=S5lf%mDXm2-h^#0(k3V])@pk-6z5dMJ8+zL.2+bhRD\
BR=-ZO#9Yj+tuP4rV4!N3JHK5iaC(N1rb@2n8I!PY/JhLo+do*E+P576%=F)2xv,8a#ygAN,;_,I6m}bpjsxT+cP(sNQnSSGmH8_;@8wdqEKh/g7woU8]x|_|r?WCNzxuSPPmh6#?Eqo#0@nF8A3YHpY71G!=_*\
T4((9!af2:MUc7oS0YzUYAFGiw[p[GVQ*.yBWX;kTCkAT,VUYTTHQVv0YG35:tBoN*CIi.ZAeZ62;g[|Y|8f|H-Y;)09TkwP-*4E_T2?ks@W3L?/2K/mG^5dN+#3Yl+Jr{cK(Wp(rq.;ey^ZsE,[[wB)wlX3,Q1\
@0q2f8.-X(zYUV0i[Z}+YmGl{(BeYjF]VAlw1R2zh3IVeJ#r|6kQY3u_2-)A0jgLJg+?PDx2dBy-n#@re+TJhjQ=o!,_-/s,tK1k=5S@Ap|3c.=H1zPe3uO5sL[zljl[D69qkrWECr)C3j-)oq8@?ce4Sx|^dP#\
]nDdci@tS+Wisv)6ub)-NtHCeqEJqlF[8H3(X]I=B)ZJ#:T)I_w4(TA?72-y,dv[,E:OvZw/ZAqiLaxG.#ggcayw]cm^a0rs@n7NV0Cy9v+fv*ln0UI?T7#:M!Mr{oJKIa^Gq7CI9UEA1xE:)Pt2]XXlfBa#%RF\
iF2QgR@;(jXG15?ua,rpE_.e2LYM|K/nBF!L%NYUtjg^[3dExKxe[a@W^3+7E5b-^Dl7=y*#@4h)2|1.jP!y{|lIrkk=@r\`},C3:{x0:.4912109375,y0:.4892578125,cell:.001953125,cols:120,ro\
ws:218,sdf:\`!ZErYQ:ws9L|F::UtapX;@J8|ig*|B*#1t25vv/gBGT4QO!eKRpg?DY-?9wX1e.@,j{gbAp[|[1lQv:5]u+X^SB2JBYKjnZ=Ff4NdjWLCkTCAigK!)?}nakKxkvfiG7b}O!4ZhxM{K|hJZT|#w\
%waDf^3q95/IOi*W2tr/3VJKsF|7_2,A,B@cx^!1NvuegZ2xg@Q8m1-CVu[9=BnJ+c4VNn:8kmpGn[Dn1oNM^SKwV[r3Ik9=a^gR]Gdda);[Cqx;Y@F#yZ2}JEmXgaBBw_goxWwW!TxoTa8h18h33MJS/YOxgG%\
Q{QlT|JhrQwDdm_Hb!(ADg@gREWV8c0MEVhjHXt(MX2_kv}u7j2zac=uKmSu=|mVs^@9ZaJhf]QEx/8IKOUH}apk.w%l|f,U+:JS[Y.=/*|:G*!^1T_@KAj6DrwihuQnLe3RTvvIzdJnj+RAi:@f)!f*.OK.kP=\
yfNRse_Y{YPm9ri,*w(Y9{C3KsH|{In@/3V(%}/g+kcakk*wQ9_e]ak)X5s*,UW}+OO@a|o-}tg2;jzIWC}%H5!n]^;2CB_!CrU=iOH|5UsS{{Owxk!rLj^yHm)%oGAfFtsCU%B/=zj^^7+FmE}vb(tGyX_ec+Y\
;AYxLHUJ6(UjwSci#n=C/,XXlcoKQ;E6Su:B#2w,ekaz0wP@_z{T3yd,1WOm?YRCX0oQBx8=UpRoqq@84G+oUamzh]!Of7IpDP,ma8Aga05=!r/lawNCsH4u|C|zVuw7(KbKAz;.*](Q6uqtVfbhdO|nDSVb+9I\
q+jeaii^hkem8[FV-cHc+cub3gGLLneLBVO6;FnP+Feur]KQg5I!txdW@qZwZ3juRh7AL?][Fzd,4Jd)a=y9lpXZUv:9?ZG-na_%X]u{gYGJ.ZJE8:LtLVwf]%,UPysKzgl;C]KH%?QU4;;=,zw_w@g1S8hZmPv\
7)z,{n6Jb/Lh=o;UkHF9A;W?%X8@JCeCh5^zclR-VNIuN:,?Aynv4|FDBcue*eZ8hya}|[EN7+I_p.EdQ;GBELpm2CYdmqG/tcAABl67T,^YzPW_*zGQuljrKw6[NaV:?0|v-O+D.K|wo-tviMWZhz^le./WgJD\
@VB8YxI|77?i1+J/lDB-[zGXi;N:a6dY,7M9UH99q3IL)y9pQ5g2=K=_8}B=x[99yni3Q}[n7*9=vN7=*;ShVS:b,=mu4Tx=^9lXf%jzBoe9]qydD1R,^az9^LPW2WO(wZ_VT+/(RjoymUT_jqNY_2;iUu;]hr*\
qc4i:_DXqe07JYD}qlel43:bVR!fxT:ziSJT((a1@ozIqVC!se_,tYx03%sKpd1KX7_/Nz!HZc#YWFK4-=;ic%vaIG3?nAttJgAnlg%aPyob@@P*s.3}DAs(f*#T1kHR(9BG2u8kkSR+bwaQXZ^fTcGVz==0f},\
|YtF4AnH(%U2^KLghbjLshX7Rx?H))PAd*/iDdoGVjZm1jI*@m.g]3]JV]C%BuSyT=bi6li0(OAo7+aJ]YDxJ)y+bK1sY/4emjTx12EOBIlU5!VXvID?5RX-Hnj1rx[:0p_bJ.C0Eho/05.*xV,jXVtfuc)@?wi\
fmu%TlUP,F:W/o5I/0Ji,gXz+?dd?vk9++-tq{hzUgXg!nJ0:@Ehhae93SP+q9_.27!Tk06?lVL)vHSViT2OHb{(Am7d?!thDHxOvj)Ed==WZy{LFR)F;OQZpaZV{Qnwz-S2F%HmVabS)-E!p@fvR0F[DNb)QEz\
_rgbQJdq,*_U(vpSBbCU}c[Gd=l{y{V.|RP|a0mv[uD:J|j[QPpiYT_6!kAsYx/QO:NDS7zs:J+/S;1QZ/KWGt6KAz^foq?1Uasz{o:A4[nH=e;]eOJr-tCx+#XcpSPNM{TPf5m)+;|BBdF1f%y#2:t?f3W=.H?\
?Ao(uXcDpc#kTq+PRi-Xb9E-bEi3J,|e/2{H+FC(cq-|).O#odK78P{DJ|uEA5fx#]@DFmXjf.3KXgxQ(SCMPmNl??C%#JCqaLRso0M6)q6tQk+?vIU}R/YUR{DO80m,)V|zH)(Rwdd;+h(]3gH*Ulx;;|N/:s|\
Pk5%M=4jJ;k{Omjf-Bo,ILkI90!a0YnYy_V3fmYl{9Pmn3obOLLFd?WK;6Xsj3b+ta4k%G=qrJ,-0tj+}dH@:UjPJi_;6f-naB)S[}pyo0!=PyRx6.LM%.CsO!X}pgR;0ieO%y=PsQDq5#rO_a5PTAw{WMMNE;T\
t;T-q4*t(EW|=^2b=v}b+DLs_Q6C!UGt5qSG1iRP;?N40Y:prZO@6@+shNSV[8h6C(DxYpM=aAWUPcF6koNqb*;LWV@Tr,NUIz{?xY:zu;LymlKO^5XHUBpxgT(Ep9YGInU8)MUD5hxP|!t%hjs?]/(lsV?+|[M\
XpgN;4cCKXiT1b,9OKENI48hyRyidb{KfKLSH)QNwYIbCj^[U8i=g3{R?yQs0]/h%U%lMFUC2rhq?8szYd7E]wI{%^n*9*S6(+Y(a7VC*+kTA,G4@SmC}gNn]%=dns)U_I*gNtj[HHA^G,V2R1L--Bbv?m=S)F5\
}m(1bvFdyc0!ocRR%W9t{@=.5sFXWc+2klH4+}mX7_JI!)b)N=LR}4uVh9d|l;k^1bwx2bG*+R60tUGf=L:Rb(FD]o.]v0(R#sN#yr@9w*jRF+*.?Uwt#jT*X%:Yid*f+TnJW}Q!I}o.,XLu[+%@S(F-4Q4S/Na\
fhlJgdot@5Ose?#DRaYuBOMD[xo_iosFoO!JmP^4T;l*|]V}tnU66M]wEkcA(=YG2.COr@R.C+U[LJ*g9;#43f##CUC:=!vx0+8):H2-YiYvp@46KFW-2{q|}N4Woy|bzV4P%dQ9:TDbX[jwep8kG7Y8GaMdEcc\
rcu@Jd#vH+Q@L!?.QlPfsA|s+70,fy?z8Oe+pa}YhK/Fv1tXB)-G_*/a764)QFT}AeO.xC6Wtx[.;48NW2%=d|ct[}B|o5d?d4W|T/^|tZp(v?h{vo1Cp0UZ]}?@8mT7.gxZ+|)sPr+cklJ(XAx3U1)rC{tTi(s\
X/M!lgb33J:Ax|M0m:!xT!xV@NCp|L^ai_-V2-uYuO%},xvANFOWkEhOacE+KL/W@bqn1W6kIGr#dJg;8D.|TPOA:|cO@EOmohQ?Dx|v7%(Um]7_I6JLvnF83)0r)#I|+S#!Y%Zf7^e:;At3K(+q@sY!YA?ulFA\
)tU4#fK.,FqA=:KtjNZK0kl[pYt6(9@hImaJ6pZTd%ZIdV@%/FFNFM|tAjjmz37DfaMGyfDmij^;(j2^rc0HqH/m0S5c8!]4q-XC:DZR}wqRz*X}K:6/5=uJ;E^wp4%P^S|[bMrNFP9).o=reDTDWPQWR%kbazf\
b0U5XehABSGIp)X=u=?af^/[0pm:C2Z+3(q:%UwkOAm4}+d-MO@EQGv*bI;@Jt5_]tS:i}ppW-8xITk0.ipTsMo+*U?zwi.#n|f7-IrO,cgm253-altpWanCWo_ZO1gd*qzjCz2TvRCEPtxKLnMxuqcE[-Z}i9F\
eF%n!}c8o)D*gK:_Q=[Rzfb1NPJ!UO=P..cz2]di[C^)6;;YyFM3FNnt|ekgZA^z0oxXr)ZenW%wUGE?v3.]u0tW4fU-;+Oc)967_L%/gt(uIj3pf:;z*ipP)bEWH}!]mBVmGty0O=|fdlRVucYD3MEu1-Ht)il\
YXyV4SAYaS)^0eD2?=5QytXtbQY-+h89VPQWFvzv)a2UMd7|Pe][R{nP1kQ8Y!X9;pL^Xu:;k)+d?2o#tJ-o:a/r{8d^H|8?%4XT}9yw0*!!:0rH#x4Iwb7J2#MZGLJBnzP1pRiiR9-pb8}+e;jcL8tQeBIBodD\
:B*FsNsJeNIJe^n3@0,;Hl_T|4{LtlfYE5xBu5C}6Y*{7m*KduwrgJ)q./c#iZtR)(w4L8mG{Sg0SWfN%[1iumw]0nKkc}9i+zhi{xRNQ|MU+M839Fvsu3[8zQ)!JBeWISU8Ac]b=*LGGX+0m5-w89/,e|ZoWfI\
0_Oq+WxLCM/vI2DCGU;4cQM!sSQlI%d#D.p4UCJmrHDwL^-keI6prA6F9cB}TF6Bcy7Rkx#xCbtuFcbY?#;9o/3[6,_HPkJ6OY8||K_x!CFIHvdI]GJJ*#VJ7_?hieV;[ZQ};%C!twp{gx*CjFM58Kc+CkqfIs|\
+d*1wXozEWd3nYAE^s?=g,@#8K@FM_==EEgajLOdw}::*{-@r(S/o1Xd_f5I.rOmk4x0Cs{A8F7{XGtB#2:M}|c}A3%FeUk#jgnh@PT**NUL^}X?[!ON#*}2*qnaD9cu=QRP+yifNXnfIS+BQZnF4B1;Y*Z.U5C\
/#5X!6[Ue=Puld(rLm:-+K-V9:9glCiqCx[{9-x/w2R,hvQA:C7}_R5[5}r:_;b|*]v@Q:P^6(Iq#[0SLv#M2PtQ0^}jqX2LueWgnSwPsW{z?HL+4Kd%32u475s}LD3X#_7rSE]-ae0s9cI0I3YNfw_]{EzK43@\
hqBxt[f0wi4YB-db*.p#ub^nMQfVpr2][XloVvj?KVx)wRMn:ijSvMH+YG/Vj]X2/{VDR%}|B3NRfrne=ZgA}hMz7G.E;Sl}JFa{stJ^bj(!3{cd#C?|M9cl@ZYWllE,xE6*6@fml9M5Rn#8:[R[!Da0{8EpKr4\
%mE*l-}PU!69RCsMCrys%cCjQJb)7XG)[1z9^/(^7oXToY:n6pgmbMwRPveZ#*CjtZLe{Td|+1J6PGW/+}IBDo]%9bI3v3Ir{gC}@hG(z-}%C2P!WNE5W,hgYvz;bj;hb/+bW@qafYb;df)-l0[;l00Z#j(y@ur\
{CAo}iraTB2aqs1)oFD*o4xm.Q[pq;+O@E}5({byBa^/wwypZIBQvR@[BoPZ%VXKkTZ=;1^WZT@@f]X.#GHJN-=Lpa7Webu.FhP8I88}m5_frdqt-S;lt#zG*+s3PG2J5_;[#)A}If[ste^O{nHSk*yf/#pxzbB\
j,G1{4ekVIv{SThCZ;{,@[eIQYFK{R*yZml.QO#CA[?u{z{y}FC9Pgp0;AQfSM,JrL_w4d|@mb[R|N)7BEj+cSBke;2=-/p[BAG,hP[8)TSl8sSWU=w5?3]i(IW{S]r3*ga0zFzFR/OM.4iOrJTTE83*CFfH4@Z\
F{n1+jbYv;!/l-wL*5]Iw=u@G_uZ_Wy,;4iUSFMXrig)qa_hzd|Rl(pp4A69ieod8I^R3R|Ip82WwAa7=oP3}x4#9nuhG4-9XTP9|,{23b6mp@gzi[_7C-H1Z;zbFN*]f6K!G33lbM-/+u0Y:ktZeeSf,W4Kag)\
xO|rtTYw-|6U?%dvbt^B5yTgsprW2[4lE#))SnhmKb+H{WBBY]K^2o!yY=yx:U=]o4H_+UYX/s@fI1R%H^g@{;||/{AFSgwRmUjJ9l[tak#dh[kcmlwS5VF}uS@6I2Wz.[p.)8bO.THX@YYx(oI:]O{Tb01GkQ6\
o5g37h+/:eQtBSj=,jM}q1uk,2%0ShCMaXsOej^IRQ*hsDL8JQ,kMO.4F_vZ{4u#1+8qZqhQ0)?vP]V#hGns2*)LP(dG[NAv)/E?K.4:3^KU4,(X.#_1c2#!^szGoo}N4cr6flAZC#q_Zd_U%4oWby]@N(X7V3H\
QNu%,!ho,aaKBNf9|9KC!K|GzFwi,Yc=vN49oTuI+F,et,c%X5KY+vnx6vGUJQ;=A8A7G2:!!)O;0ITAkD^+PW^-T0AFSvS#7xP8LQQO:SOD*?@#Hzgsme:f2utP:oYqb}*M4;UP)]w8322[2E!b{J2ZM)Y#ZTZ\
]:7p0jkQadX?ANL=N7hciVy4myBXd#Hd9QtiWnl0{#h)N-3?E_!R6Ig2E_#pGsJ716h#5se|4g@ar^@yr@!ex0tD,gn-}FjThyrhP9nwO|h#v:U34W];#)8}B2YCz.c2Yrv/=UF#8I;I(C0U-?ShVkm@I!AL(jQ\
,_EbHIc3.Rt|w6=HRmV+/wkDD4/I5ulKmtmH7OYjS@K2WZ5qp1D}bEz+r9JvGC!9uhHKo6,B=yVEdZS5e{=1Ch{DJ@{0VO8u]w88f;H3-w-;7,(x!23_3wS=T^}5nC+z:nddk*9q[[=Iv5M@9?Uw1};j@iK;C9r\
v=sOA=UYl7Ad%_f9B%j^A#FVBr:=LVvt%nm5=?CfChV?+#=CiNZ2(mACa0T2#Fz24%tWEe./A}*Nl/B@IJw+03Bg0I-UOk)DoXK-GF%t0GM1og2aeLo/G5hHEuKX?FF=+yRr]6V@8Cd?vXCC4%=*GTm(k5uJ!]g\
{:.Ujdz_?-,xYv#?np[Hsr])HEjo1^{/|/e+EttuTQJ)6_P;#1{?7*:(*4*+VdlZoHKimRfF@@bE]DRyr%(G=,%a,|DJM-klC#xxM}1_C8bTgT(RBFySm9u.s=H0Ay}Z(nWa5IL{WeDVoX/l9P.GpyBPu,C)@A(\
R#3MYonb%I{:|f6FU,bVVhGS,,X5O[x_^-r2^N1A2MZ]/q3JiTlcHr8kut%RMd|1Hhj=MrO+r]-g[8HI/vs{G,jGu*HzR;RlZE6!lhr+UfL=?eOgQl.b242)k7.*2xIeI8hE+apJtp*?MH+!O{Z[uD]hj8)0F|-\
bcfl@jUt0YA!ftIaGd%}uH9%;aV%sN4pD}Y;(^G_t7zM+.bT+an|*A1KLwucv%4R*3x;9D_)akW+c@fuY/ZX,i7l,eSFxh?!GA94{bOVuv,GJ]2,!96UPTwU6#BSf._MwZTcbdRGIG0%s0^_?mF9csgABG@O-vN\
MCE:[U@hL=VYsTh);L*|,WCHi.HUfGy.5DU=rfqRaqW=lcnow4dh:u5kE433}*s5rqFcMQ,i?7@}BR1Do6L))^zn.Ble%5c2P+3x9;o[E%AX1IUO*s(]_ryYShpM5Db=Q9d-P%._47UwjP=Ue?VGr:fPNDJ4uQ=\
._-_;6{;9!v36;#j(HS=:{f[B:f;tV6)4}ugtCdJ9kU|by+M1H:hQVS.HA{vz@l.qC6fR3Hs|]A*1#tcWL#CcTl*MV%(3O{d[]^bkfSsODos[y/1![.-#_xf_lIN00A:V+O:W=rhP/0{nMh;5/YE{4V,Nd3(SMH\
8VO1F;*Dk!8R{x_{IxzW6Vx#/f]T=|@rIYRyL/e}h@%J;anu6W_;1WKXRqkhxEOtiZ#]TT%L8BWiy%eg%iZgwWCZ@/lJG2C5!^pAEcdL@E^fkUG!Vk+pM%19*MK[[d{D)w%,MfH2WB:p%8xr|yX],eDVb@HxxYX\
zr^l^ynaVAr3:F[gddyl/0lpJ%w1}P;{@*5bmwY^jJIzlFWqk^FMKcv1yM/R1T?WBpDfqR9K}q2c-e#SjjKU9}:i)EgZ5%*-0}8+#!|unz;{++?}U*G8[nZTAX.ZkgjWWSg08xAfxW4pDhBhqe.dTk5p/.cy6F^\
qaF(dI-+E|Hk888N3QyPAV6}=ke)^Tp?GCAVAI=.At?7!=PL1@dXLNzFjDAeYxl@/mcWhxC|USVWNNpM,FLfn8(hMwmckp]=t|e94v4X@UMB5DZkV/wWf7U?k)NF]l*(CW)E@?]sjdkW]gkUr}eV%qJzQIU!kQ2\
yS1RCJPI!xf.n+Er^{+@1*h,?Og51#{!Qo.a!dQhruJn,54/pB/diLgemyf9:GX-nTBHYGXZqaM_Z;OsuGp,TFt=8aNdQ/?xPfglNWgiba3#SD),%!//]?%KJ3AvM(^Q0#|#]NiwP*h69GMXX7:_WTPP3eTslYU\
d:kc8s#.jcId8i)k:Cibi[_S(8KAhCX)/,qq6@i*f@W;yO5:,[vFrkt5WlYen\`},C9:{x0:.4365234375,y0:1.1337890625,cell:.001953125,cols:148,rows:125,sdf:\`!r4Tbyj/2T#L.|o6x{h\
Q*(}?r_A0ORJbw,4U8^Uw@pGX7[0xFU_,3Lt)Cx!GQI=sD|J.K*9GV073x?YB3VQdMcCZ*D,77?XR{hs2d;J9*hfCUkLYJ+IIeo%qpQPeafjPL7Jv!29}:ZHBFu6XjLqmzTM6ME}Q)pmfc6ck9RnP1/nxpo(bP8\
A;[0E{0_#1i0_5uBj8ydi*ANq{Xnf-*0jM)adgs[mxCF[LYzy6r(iln[!nk+jnM@EiZ[eat;vj:L_LYOs=z5guu!6B/yeeU?hm]UjTl.5xR)oKr7B9GR*qGjDHB8VtDoh,KUJEFk5;v3]AZU0nnhiWs=)gOzOr}\
mQbX*^lNtQ!dady-nn50_|tqC+w]=HdI2GJ]JG-7:Hc+ms_bj6*FXBRC|TfwtYE(WB4y5BVmcmSwB)a@vsDkc0Wu[hgJ:JEDX_(8/thzjKgH4IqzDH.|6.uEqJ+s3|{K!UMF*V!+59moZ@.SFnBu|VPOei8?(N6\
n;ju=BUn]mvNry.s55LC35-%fTfJfyb!)A!T/!mw-jfsysNKL0ki=[ve?KY^%eWl3UBFt%U@#;(!aiAi0V#nRmsyfTdQeC7.TU0VigtJj49N4k6)UN{1AvH;/Hog+GxYd{3n_;=X|EQfDA2)oioCljk]C-#f0w{\
TUzQ*;D#i!(QQd|5bhudsqq7E*}8=.w={l!emWgJ:TPB=oE*cBApup,{,}c8=cR6?u@Bu5p;bj8JjVJ}?J--SN+rA-Y{4wMC#Er}|?rT,-]Sy[VK[X9y#DvtLM}1tbQ4v]ZFAVfJGA*-xMJcZ@5J+F/H!,6c=:a\
GMfApP;Dh:JwPjT2f=:)-N;+1fWF?N04gl=f15*XR0L=VD2OS=FcDHUd,:*x;E_BopuS-2Y8;*wx*rAg[nlDD53vB|4uQc(?;6WV.g.^Df9rrV!!V{.hP8u)4T-m6I=9qGZO2Gl4?3).[9nrsN7T-4D)lu2ludb\
S#Ro{/gc:o7AAr|TWi/%-t77^o)}G|kh[wrK[-ViQeiieNN{F}gbAB2Rm%?4Dl4^yJ.U=QS#WxA3*FW2ZkPpzDz%tmD%rC0N%{_txr0HbQ;f2gzPBoWEuxtGg3@@Q0|(]25mia6sp_b?}4WEe71!%719D}7+6bR\
}f5z+m5H1c(.P^3U0nHyK3y16/mEdY9=TeAdWb#/ET0Ajcp?9wjX%v/zH?yhzvT.;6!E;2ky@EKm}Jk+x^fiu=)ifLf}03!aBF%_)lu;lR0xHMARkT%=*R(cbRC/7_P,AzpUePEdsZh])GQ?BCnI8)!BD3)oJrX\
mM9]xOkYX[jp(lv#jj0/-]62^h[C3@(EguUJpy+f_2:U.;@1qV}oBfi^i6D(,0J#,i:}C@:@C0GKl^imILlRg5#V)5@Sq[2c{?XDYa.ix^@#bm)Ts)[ec0Go)f.1WL3-Np)_auPa00Nqf+{]!sHOxG0[rD^Lf@G\
KxX#x2HJa-)ac-)zOyCEXlfVpkar0H{yGUx*1jF^x^P2NCwW]OjxxUSg_=7p;-mC,|p/Ouz:i/BmW;h7kr1)%EQ3j{H=,me1[wHqf4B6fW}=ui1:FAZmfZDPC:lT:iO=.k9,c,{dbfe73jXE=oG*Cb{Nn4bRh1B\
-_^LY0fM4Owyc2^WA-x/nA2]bEx#YG}9e[96lJnY,iH4?BoI-PJOydbL,.F;:BV{WWwZAN=5m,CcU*0V3AIh::#S6taW3=iLa-CgsCrPsJ2^s*t!pRHwQV2Q2o?(lqi1uuwypw!)(sH}tS%{e:%Q)K:7H!696au\
=]{w8J]!laB,4}nd.o^i7]tWxi*}oz|jW:KZq!fVzI6P6QK==HOlSm2%y-zJ{qg[_[]@,qPYk6xYE|L3yk-UdWW6Kmt?3jWM^4Ea;k6Tu|yQ9sK*FZehQ?.gsJ0h1YHZf8CxUiU}YKzN7rvjk!i_N;=LYEO#%Px\
A]tPMr{KaKEs}|/Rc|HXusN89u{H2?=/ed]W)YnUJmfhccQN]xbNETKd8lmZGAnX;:K=R:sqM5S-ZXO:M_M;aIC#]j5UW*8#Z22Bqy{W2QDWHlJdC1%a8H5Y}d@+Yr;dD*O/c[.xTZTJFUt1GQnw6@N=--0?hZ!\
^6E--L/A*?qr4RF4dU-l#xos{{8GBc59z),I!|uC[l[_tA-bCZF.u6a=g.pSzz_Bq)x7o(=5_nUArh^@49j#95XH9fodMui]95qlYUaHxod6(/)Q{M*kmv}1O8.!qdDx3mkdOl6UO#C.U/}fs=rQ3jmzns(wi!{\
dH?n%56:%U4u6pf_nymNeLk5ZP8.tBDCNgie]W3elKb3f/R(XWO0Ue%+yNpLKl}]k|f:jyDt6!9B[mZR|NN2L2w8q?S}Rkd*j1|{SC]pW)Ut|tWl}cC.-sx/nCTEsa_|+]zpH7,}#PFs62#w^e2IOxvdHa3Z8(9\
snuc:CS3JT6i:j?Bk*;B!6+p*b(dhKP,8=%bE9c%,7kA+suzL3d{#@hbT_R|G_bHMGIq9?ExsgHBBlh02b]sI.:7xB5g3P4ujo#wHdZK;h1!T;l)tb*-@dK%D0p!._^Z(#03dIut7HnPG7;L-=BG}%yGmfpC?_)\
?7![t,MLt)u!5%NWHNMRB/4:u]7DX3p2q;V.SCg9[XIcDK8Miow+X)47+]*j5/31DCENT-wAY;6kC%pQ!T*/AW(_^M/7z,dQ#0GoJhR-gASfDx+D4BL}U;f8H?FldvzMNTP!ly#WvLwHgK./T=@4x#vPo)Wgp[M\
;LPF7#^gW#}Sr;4cDY/QD76@C!%+{ZY.GxKr}4j@@;-%tB*gz}#_|Z^@5+5JV[PnblEh-O(GoOu.-Zv%Tw1,qDg^=M:WPorVra{b;}dd!-9TIf?}#R}P6oQSx1_oRu6(Io4d}s^yQQ]10stB3%3K0_f@6s,kD(3\
S1lckbjSuZNc-0HaFDM1RuqtNq?k8e*HtnfpQ;aiuwnh@I2a#eXEK|/Vd-a90pDW^JDZR:TZ9%6K@b9pwvFsMSH@f5q;uIwNHEKBjta(}nn+*gL@xU}h]n0i,*@J@i8HiYWJ!1T//+4P{C})|U;c/Ofvu-aLL*}\
Z04:9s/%yN:v}1?(p)h6VZ5vB;qgJiYVZMacX+]e;G0L:;cL@[Mbi*95!:xd!T[!;[3Ik]bM..Y2_JHREumM*:%me/SuU334=G;19Cs)6))=+TV?IZ^7laNelfQSSKFfS8^,gDn;,plB[z4ofbzGxwB0E|dqF[c\
ROf=bcqf^JcpBi.Z{d2t:=GJ3,oKu@E1QHtYG;C0gGmyuU1o*vpxAn^QDsz9z]k-:uez[3@N?OaXY_2X^_Wfvg,dH5a*p!2}{n;KY{qjfU!bj]#fQ;OK|l}8A_8Ajioq(TIe7p6U3_WL;FDFvUAHu7S-9KF|fLd\
+p?}qdTMDH9VgmMcDI9e*YB+G%)97WeLBK:,X+r?#K:rfV?U-#s:Ka5+eBcRrG|dFJW].e6ghkTr#f(GC47rZ5bnY,C4M*IBK/,4l.xTmy2;/v[smP4A.p}8.2#F2uiRsjr0WwUWs}j0ZrRwO_u?l]P2^5YE;@F\
0X#_@8,YJMk5[}hbb3ioi?sJ3I1od)?g[,9IOnDBrCO3IOkdm*szo!*d#D/*Wzz%juR}fWT8akDh8;vx_4bYS!i:ZwnvtVI,?6Q8g.suKAmU+6*c=@{9oFEXDhEc@pk^TwY9J(P8r*|7oIv.6n+tfq2w4:tKb?6\
aoSHmq69@o9q5JtXyHru_JSRv18=.o8+@d8C3oR;%U//*4.5/7NC-!jRqOd_7B=U@YyXKGFDLy^+=xjg8]I[EMR5l;|5VhxYjW|3y8Rvyq.LOV,b@ce?C:SU1xXYHA6pi/LWl?{@eInadGQ4H.,oLiLD!h1)WOp\
5T.g0,JMlR#|eU1x2=w@ObhP6E4Vz*-U-voGq*bWT,lLzldV)(zdg#.sPwTN9Ah2sOPH.XK8AU@d}VnUc1lhT+6TElZrD5TZ9@Qa;3m6NGMODj^VQXdh:{l7/p?R;H74SzCx2sF!7]Fl)mS^.2w7KCv4gt_^%-d\
7H/W2;|O/*Y0JwqsYu-]hG%g-:4/|M?7q[|Nc:IO}%_QS1mN[rEv9*Is;0WE1B(8MNpSFE8n%19G3/+!CdNU}=f=Xrlm?X{kAcUhLeT;!*m9GzCYKp_^VHzw1.QPa#@-7oFUOipRPQ44xjYW:eMj}X+B2knom2h\
FW9d,=+)k9^Ih2RdQUiXwFm,#LJaW?nH0PQva4Q=y2z[+0x,HXIMn]PEMbwFQe^#Ud@)#FbmSQlXz_^im=kc2A-or=aAq2_60DSvI5IC8DXleT8VUFem;3hd+/fMZ-pv9Dho5y.l+z@Dv-Q0[PN,pf3hE#MRa^B\
2|!?TBnURLC@q@+:GbN_I(2Jsz934-esT(fb}VBZDokL*2-.!pJkF!@kMa.t_sSi)qFzecGo#(oyA)FubN8+DD[F1I4k)0s{b1zUd:i0O7tcq@?K1Fw:P]25mbKOB5!SWkuM|q5)]D(=jVbWA87:Hn!)Lq*417A\
MZR-:#xNBQHUSue3iJX6MwuiT(p*f@SB1q-eLQDk7BRxjhQS+Dvpgr.4ScXx]}[@1vIN;XIAyVdlyD8:CDq:A(7)Mj,lq}(-3m#R*2@fOl5XeC[F0ZfpZHZ6(?]Q[a4F3]p0eycq0w6)Mih8c^_.g_US2JBUHH,\
gLwJ/i8|nXLifK9elOLdW?isygNCp#A4wMLmC27@#Xd@|FeRbu[rN3DQG=5!oR6JK|(?|xU6lU/9sf+(b[LsvgYT)CRvwZT]:Nnfvp{5%K0a2Y3kAssyI+ISM8Urx(oU/.wF6]u*i0g-v#XeJlyIP}Kvq|2+*W}\
B?g0:vZU+cX:a@BDX^1hMO8VHUS2=9no#%o?lM(Tq.wyIm5(.n{[M)MnyENmH=@lIT#c/z#:bjENDe+hX|yLdI,7|JiRb7nO?x1QxRkIEl^ka/RxvPrff#!vDg}NMI3kmbux)SF!WFqBsMEFo{,s].H%Vl261w[\
z?8EijM2d{w!4*R#M^hsG:8-Wpvh4NnI,-^6N7VS,nAl7|z.3LfRq?aGWqC^s82TLx5%P?oExn)]jzbF(Guqln/0_rXei?+CQ7c!o|{a}iWoEs:K7Mp3m?%|r0SNu,j,3uWi7%;/nvYhiTKnhf|I%S[_enh{P9?\
=.^LDl:;K+?u6_5I%O,,?UD7-ga#|x\`}},ne=[10.75,10.88,11.62];function A(e,t,n){let r=n+Math.imul(e,0x9e3779b1)|0;return r=Math.imul(r^r>>>15,0x85ebca6b),r=r+Math.\
imul(t,0xc2b2ae35)|0,r=Math.imul(r^r>>>13,668265263),r=Math.imul(r^r>>>16,374761393),(r^r>>>15)>>>0}var re=0x5eed2026;function ie(e){return A(e,633313,re)}var \
j=.9238795325112867,M=.3826834323650898,N=Math.SQRT1_2,P=new Float64Array([1,j,N,M,0,-.3826834323650898,-N,-.9238795325112867,-1,-.9238795325112867,-N,-.382683\
4323650898,0,M,N,j]),F=new Float64Array([0,M,N,j,1,j,N,M,0,-.3826834323650898,-N,-.9238795325112867,-1,-.9238795325112867,-N,-.3826834323650898]);function ae(e\
,t,n,r,i,a,o){let s=P[n&15],c=F[n&15],l=P[r&15],u=F[r&15],d=P[i&15],f=F[i&15],p=P[a&15],m=F[a&15],h=s*e+c*t,g=l*(e-1)+u*t,_=d*e+f*(t-1),v=p*(e-1)+m*(t-1),y=e*e\
*e*(e*(e*6-15)+10),b=t*t*t*(t*(t*6-15)+10),x=30*e*e*(e*(e-2)+1),S=30*t*t*(t*(t-2)+1),C=h-g-_+v;return o[0]=Math.SQRT2*(s+y*(l-s)+b*(d-s)+y*b*(s-l-d+p)+x*(g-h+b\
*C)),o[1]=Math.SQRT2*(c+y*(u-c)+b*(f-c)+y*b*(c-u-f+m)+S*(_-h+y*C)),Math.SQRT2*(h+y*(g-h)+b*(_-h)+y*b*C)}function oe(e,t,n,r){let i=Math.floor(e),a=Math.floor(t\
);return ae(e-i,t-a,A(i,a,n),A(i+1,a,n),A(i,a+1,n),A(i+1,a+1,n),r)}function se(e){return e<=.5?1:e>=1?0:2-2*e}var ce=[0,.37,.71,.13,.53,.89,.29,.61],le=[0,.59,\
.23,.83,.41,.07,.97,.31],I=new Float64Array(2);function ue(e,t,n,r,i,a,o){let s=0,c=0,l=0,u=0,d=1,f=n;for(let n=0;n<r.count;n++){let o=d*se(f*a);if(o>0){let r=\
oe(e*f+ce[n&7],t*f+le[n&7],i+n,I);s+=o*r,c+=o*f*I[0],l+=o*f*I[1]}u+=d,d*=r.gain,f*=r.lacunarity}return o[0]=c/u,o[1]=l/u,s/u}function L(e){if(!Number.isInteger\
(e)||e<2||e%2!=0)throw RangeError(\`cells per tile must be a positive even integer, got \${e}\`);return e}function de(e,t,n){let r=Math.floor(e),i=e-r;i>=1&&(i\
=0,r+=1);let a=t-.5*r;a-=Math.floor(a),n[0]=i,n[1]=a>=1?0:a}function fe(e,t,n,r,i){let a=Math.floor(e),o=Math.floor(t),s=n/2,c=Math.floor(a/n),l=a-c*n,u=(o-c*s\
)%n;u<0&&(u+=n);let d=u+1===n?0:u+1,f=l+1,p=u,m=d;return f===n&&(f=0,p=u>=s?u-s:u+s,m=d>=s?d-s:d+s),ae(e-a,t-o,A(l,u,r),A(f,p,r),A(l,d,r),A(f,m,r),i)}function \
pe(e,t,n,r,i){let a=fe(e*n,t*n,n,r,i);return i[0]*=n,i[1]*=n,a}var me=[0,.37,.71,.13,.53,.89,.29,.61],he=[0,.59,.23,.83,.41,.07,.97,.31],ge=new Float64Array(2)\
;function R(e,t,n,r,i,a,o,s){let c=0,l=0,u=0,d=0,f=1,p=n;for(let n=0;n<r;n++){let r=f*se(p*o);r>0&&(c+=r*fe(e*p+me[n&7],t*p+he[n&7],p,a+n,ge),l+=r*p*ge[0],u+=r\
*p*ge[1]),d+=f,f*=i,p=2*p}return s[0]=l/d,s[1]=u/d,c/d}var _e={columns:[0,.22,.44,.72,1],panels:[{id:\`A1\`,kind:\`black\`,points:[[0,0],[.22,.2061983],[.22,.3\
2907584],[0,.121809]]},{id:\`A2\`,kind:\`blue\`,points:[[0,.121809],[.22,.32907584],[.22,.45285497999999996],[0,.24783499999999997]]},{id:\`A3\`,kind:\`blue\`,\
points:[[0,.24783499999999997],[.22,.45285497999999996],[.22,.582848],[0,.37633664]]},{id:\`A4\`,kind:\`coral\`,points:[[0,.37633664],[.21999999999999995,.5828\
48],[.08591608593005412,.7110787489690505],[0,.630926]]},{id:\`A5\`,kind:\`black\`,points:[[0,.630926],[.08591608593005412,.7110787489690505],[0,.7932443400000\
001]]},{id:\`A6\`,kind:\`blue\`,points:[[0,.7932443400000001],[.22,.582848],[.22,.8570809999995872],[.03351776941769993,1.0314150321532805],[0,1]]},{id:\`A7\`,\
kind:\`coral\`,points:[[.03351776941769993,1.0314150321532805],[.22,.8570809999995872],[.22,1.2061983]]},{id:\`B1\`,kind:\`black\`,points:[[.22,.45285497999999\
99],[.44,.24728191999999993],[.44,.3724516600000001],[.22,.582848]]},{id:\`B2\`,kind:\`blue\`,points:[[.21999999999999997,.582848],[.44,.3724516600000001],[.44\
,.5492],[.31223115902682164,.6691833744171676]]},{id:\`B3\`,kind:\`blue\`,points:[[.31223115902682164,.6691833744171676],[.44,.5492],[.43999999999999995,.78878\
47199999438]]},{id:\`B4\`,kind:\`blue\`,points:[[.22,.582848],[.3665756104440319,.7200539111219701],[.22,.8570809999995872]]},{id:\`B5\`,kind:\`coral\`,points:\
[[.22,.8570809999995872],[.3665756104440319,.7200539111219701],[.43999999999999995,.7887847199999438],[.44,.9543],[.22,.9543]]},{id:\`B6\`,kind:\`blue\`,points\
:[[.22,.9543],[.44,.9543],[.22,1.1648818]]},{id:\`B7\`,kind:\`blue\`,points:[[.2818813929327096,1.1056495494987397],[.44,.9543],[.44,1.24728192]]},{id:\`B8\`,k\
ind:\`blue\`,points:[[.22,1.1648818],[.2818813929327096,1.1056495494987397],[.43999999999999995,1.24728192],[.22,1.45285498]]},{id:\`C1\`,kind:\`blue\`,points:\
[[.44,.37245166],[.72,.37245166],[.72,.493686],[.5457800338011004,.6548380749740947],[.44,.554963]]},{id:\`C2\`,kind:\`black\`,points:[[.44,.554963],[.54578003\
38011004,.6548380749740947],[.4951231598387443,.7016952781342366],[.44,.65061]]},{id:\`C3\`,kind:\`coral\`,points:[[.4951231598387443,.7016952781342366],[.72,.\
493686],[.72,.91009944]]},{id:\`C4\`,kind:\`blue\`,points:[[.44,.65061],[.72,.91009944],[.72,.98564348],[.6851202593533163,1.018235911894296],[.439999999999999\
95,.7887847199999438]]},{id:\`C5\`,kind:\`blue\`,points:[[.43999999999999995,.7887847199999438],[.6851202593533163,1.018235911894296],[.5578288883547228,1.1371\
798966569149],[.44,1.026207]]},{id:\`C6\`,kind:\`blue\`,points:[[.44,1.026207],[.5578288883547228,1.1371798966569149],[.44,1.2472819199999998]]},{id:\`C7\`,kin\
d:\`blue\`,points:[[.6468254153171287,1.0540194949431227],[.72,.98564348],[.72,1.123829]]},{id:\`C8\`,kind:\`blue\`,points:[[.5578288883547228,1.13717989665691\
49],[.6468254153171287,1.0540194949431227],[.72,1.123829],[.72,1.28991492]]},{id:\`C9\`,kind:\`coral\`,points:[[.44,1.2472819199999998],[.5578288883547228,1.13\
71798966569149],[.72,1.28991492],[.72,1.37245166],[.44,1.37245166]]},{id:\`D1\`,kind:\`blue\`,points:[[.72,.130926],[.770349532708,.130926],[1,.344977],[1,.500\
0000000000002],[.8412627191262225,.64754519141121],[.72,.532994]]},{id:\`D1b\`,kind:\`blue\`,points:[[.72,.532994],[.8412627191262225,.64754519141121],[.72,.76\
025804]]},{id:\`D2\`,kind:\`blue\`,points:[[.770349532708,.130926],[1,.130926],[1,.344977]]},{id:\`D3\`,kind:\`blue\`,points:[[.72,.76025804],[1,.4999999999999\
9994],[1,.621809],[.72,.88139896]]},{id:\`D4\`,kind:\`blue\`,points:[[.72,.88139896],[1,.621809],[1,.747835],[.72,1.00892884]]},{id:\`D5\`,kind:\`black\`,point\
s:[[.72,1.00892884],[1,.747835],[1,.8763366400000001],[.72,1.130926]]},{id:\`D6\`,kind:\`blue\`,points:[[.72,1.130926],[1,.8763366400000001],[1,1.130926]]}]},z\
=_e.panels.map((e,t)=>({id:e.id,kind:e.kind,index:t,points:e.points}));function ve(){return{panel:z[0],qx:0,qy:0,edge:0,nx:0,ny:0}}var ye=_e.columns,be=ye.leng\
th-2,xe=1e-9;function Se(e){let t=0;for(;t<be&&e>=ye[t+1];)t++;return t}function Ce(e,t){let n=0,r=0;for(let[t,i]of e)n+=t/e.length,r+=i/e.length;let i=new Flo\
at64Array(e.length*3);return e.forEach(([a,o],s)=>{let[c,l]=e[(s+1)%e.length],u=Math.hypot(c-a,l-o),d=(o-l)/u,f=(c-a)/u;d*(n-a)+f*(r-o)<0&&(d=-d,f=-f),i[3*s]=d\
,i[3*s+1]=f,i[3*s+2]=-(d*a+f*o)+f*t}),i}function we(e){let t=e.points.map(([,e])=>e),n=Math.min(...t),r=Math.max(...t);return(r>1?[0,1]:[0]).map(t=>({panel:e,s\
hift:t,lo:Math.max(0,n-t)-xe,hi:Math.min(1,r-t)+xe,planes:Ce(e.points,t)}))}var Te=ye.slice(1).map((e,t)=>z.filter(e=>{let n=e.points.map(([e])=>e);return Se((\
Math.min(...n)+Math.max(...n))/2)===t}).flatMap(we));function Ee(e,t,n){let r=Te[Se(e)],i=-1/0;for(let a=0;a<r.length;a++){let o=r[a];if(t<o.lo||t>o.hi)continu\
e;let s=o.planes,c=1/0,l=0;for(let n=0;n<s.length;n+=3){let r=s[n]*e+s[n+1]*t+s[n+2];if(r<c&&(c=r,l=n,c<=i))break}c>i&&(i=c,n.panel=o.panel,n.qy=t+o.shift,n.nx\
=s[l],n.ny=s[l+1])}n.qx=e,n.edge=i}var B={cover:0,tiltX:1,tiltY:2,height:3,gloss:4},De=.00345,V=.0012,Oe=.3,ke=Oe*V,Ae=2*Oe,je=V,Me=L(16),Ne=12475,H=4e-4,Pe=L(\
128),Fe=31334,U=35e-5,W=.8,Ie=1.8*U;U/(4*W);var Le=L(4),Re=4,ze=53791,Be=.0158,Ve=L(256),He=23116,Ue=12e-5,We=.4;function Ge(e){return b(e,e.sdf,128,e.cell/16)\
}var Ke=z.map(e=>{let t=te[e.id];return t===void 0?void 0:Ge(t)}),qe=new Float64Array(2),Je=new Float64Array(2),Ye=new Float64Array(2),Xe=new Float64Array(2),Z\
e=new Float64Array(2);function Qe(e){e[B.cover]=0,e[B.tiltX]=0,e[B.tiltY]=0,e[B.height]=0,e[B.gloss]=0}function $e(e,t,n,r,i,a){let o=De-t.edge,s=e===void 0?-1\
/0:k(e,t.qx,t.qy,Ye);if(Math.max(o+H,s)+Ie<=-.5*i)return Qe(a);let c=1,l=1,u=0,d=0;if(Math.max(o-H,s)-.00010937499999999999<V){let e=s,f=Ye[0],p=Ye[1];if(o+H>s\
){let i=o+H*pe(n,r,Me,Ne,qe);i>e&&(e=i,f=H*qe[0]-t.nx,p=H*qe[1]-t.ny)}let m=R(n,r,Pe,2,.5,Fe,i,Je);if(e+=U*m*(1+W*m),f+=U*(1+2*W*m)*Je[0],p+=U*(1+2*W*m)*Je[1],\
c=.5+e/i,c<=0)return Qe(a);c>1&&(c=1);let h=Ae;if(e>=V)h=0;else if(e>0){let t=1-e/V;l=1-t*t,h*=t}else l=0;u=h*f,d=h*p}l>0&&(R(n,r,Le,Re,.5,ze,i,Xe),R(n,r,Ve,2,\
.5,He,i,Ze),u+=l*(Be*Xe[0]+Ue*Ze[0]),d+=l*(Be*Xe[1]+Ue*Ze[1]));let f=s-o;a[B.cover]=c,a[B.tiltX]=u,a[B.tiltY]=d,a[B.height]=ke*l,a[B.gloss]=f>=je?1:f<=-.0012?0\
:.5+f/(2*je)}function et(e,t,n,r,i){$e(Ke[e.panel.index],e,t,n,r,i)}var G={r:0,g:1,b:2,gloss:3,tiltX:4,tiltY:5,height:6},tt=L(384),nt=3,rt=.7,it=26529,at=2e-4,\
ot=4,st=12,ct=.0012,lt=350,ut={count:3,lacunarity:2,gain:.5},dt=3,ft=.001,pt=3,mt=1.5,ht=.7,gt=.25;function K(e){let t=e/255;return t<=.04045?t/12.92:((t+.055)\
/1.055)**2.4}function _t([e,t,n]){return .299*e+.587*t+.114*n}var vt=-8,yt=16,bt=257,xt=.75;function St(e,t){let n=Math.max(0,t)/_t(e),[r,i,a]=e;return[Math.mi\
n(255,r*n),Math.min(255,i*n),Math.min(255,a*n)]}function Ct({ramp:e,rampZ:t,lumStd:n}){let r=e.length-1,i=e.map(e=>e.map(K)),a=new Float64Array(bt*4);for(let o\
=0;o<bt;o++){let s=vt+o/yt,c;if(s<=t[0])c=St(e[0],_t(e[0])+(s-t[0])*n).map(K);else if(s>=t[r])c=St(e[r],_t(e[r])+(s-t[r])*n).map(K);else{let e=0;for(;s>t[e+1];\
)e++;let n=(s-t[e])/(t[e+1]-t[e]);c=i[e].map((t,r)=>t+n*(i[e+1][r]-t))}let l=.2126*c[0]+.7152*c[1]+.0722*c[2],u=255*(l<=.0031308?12.92*l:1.055*l**(1/2.4)-.055)\
;a.set([...c,u*Math.max(0,-Math.log10(Math.max(l,1e-4)/xt))/75],4*o)}return a}function wt(e,t){let n=Math.ceil(3*t),r=Array.from({length:2*n+1},(e,r)=>Math.exp\
(-((r-n)**2)/(2*t*t))),i=(e,t,i,a,o)=>{let s=new Float64Array(e.length);for(let c=0;c<o;c++)for(let o=0;o<a;o++){let l=0,u=0;for(let s=-n;s<=n;s++){let d=Math.\
min(a-1,Math.max(0,o+s));l+=r[s+n]*e[c*t+d*i],u+=r[s+n]}s[c*t+o*i]=l/u}return s},a=i(e.values,e.cols,1,e.cols,e.rows);return{...e,values:i(a,1,e.cols,e.rows,e.\
cols)}}function Tt(e,t){let n=y(e,e.wash,1/32),r=e.axis*Math.PI/180;return{kind:\`wash\`,z:n,blurred:wt(n,mt),ramp:Ct(e),levels:e.lumStd,levelsPerCell:e.lumStd\
*e.cell,ax:Math.cos(r),ay:Math.sin(r),stretch:1+dt*e.anisotropy,seed:ie(t)}}var Et={kind:\`ink\`,r:K(ne[0]),g:K(ne[1]),b:K(ne[2]),gloss:.35};function Dt(e){if(\
e.kind===\`black\`)return Et;let t=ee[e.id];if(t===void 0)throw Error(\`panel \${e.id} is \${e.kind} but the photo guides have no wash for it\`);return Tt(t,e.\
index)}var Ot=z.map(Dt),kt=new Float64Array(2),q=new Float64Array(2),J=new Float64Array(2),Y=0,X=0;function At(e){let t=(e-vt)*yt;if(t<=0)Y=0,X=0;else if(t>=25\
6)Y=1020,X=1;else{let e=Math.floor(t);Y=4*e,X=t-e}}function jt(e,t,n,r){let{ax:i,ay:a,seed:o}=e,s=(t*i+n*a)/e.stretch,c=n*i-t*a,l=ct*ue(s,c,lt,ut,o+1e3,r,q),u=\
ct*ue(s,c,lt,ut,o+2e3,r,q),d=t+l*i-u*a,f=n+l*a+u*i,p=k(e.z,d,f,J),m=Math.hypot(J[0],J[1]),h=(m*e.levelsPerCell-pt)/5;if(h<=0)return p;let g=h>=1?1:h*h*(3-2*h),\
_=Math.tanh((p-C(e.blurred,d,f,q))/(m*r*ht)),v=ft*g*_/m;return k(e.z,d+v*J[0],f+v*J[1],q)}function Mt(e,t,n,r,i){let a=R(t,n,tt,nt,rt,it,r,kt),o=Ot[e.panel.ind\
ex];if(o.kind===\`ink\`)i[G.r]=o.r,i[G.g]=o.g,i[G.b]=o.b,i[G.gloss]=o.gloss;else{let t=o.ramp,n=jt(o,e.qx,e.qy,r);At(n);let s=t[Y+3]+X*(t[Y+7]-t[Y+3]),c=a<0?st\
*s*a*a:0;At(n+(ot*a-c)/o.levels);let l=Y,u=X;i[G.r]=t[l]+u*(t[l+4]-t[l]),i[G.g]=t[l+1]+u*(t[l+5]-t[l+1]),i[G.b]=t[l+2]+u*(t[l+6]-t[l+2]),i[G.gloss]=gt}i[G.tilt\
X]=at*kt[0],i[G.tiltY]=at*kt[1],i[G.height]=at*a}var Nt=65535,Pt=Float32Array.from({length:65536},(e,t)=>{let n=t/Nt;return 255*(n<=.0031308?12.92*n:1.055*n**(\
1/2.4)-.055)}),Ft=53630;function It(e){return((e&63)+.5)/64}function Z(e,t){let n=e<=0?0:e>=1?Nt:Math.round(e*Nt);return Math.floor(Pt[n]+It(t))}function Lt(e)\
{return e<=0?0:e>=255?255:e}var Rt=new Float64Array(2),zt=ve(),Q=new Float64Array(7),$=new Float64Array(5);function Bt(e,i,o,s,c,l){de(e,i,Rt);let u=Rt[0],d=Rt\
[1],f=1/o;Ee(u,d,zt),Mt(zt,u,d,f,Q),et(zt,u,d,f,$);let p=$[B.cover],m=1-p*(1-We),h=m*Q[G.tiltX]+p*$[B.tiltX],g=m*Q[G.tiltY]+p*$[B.tiltY],_=1/Math.sqrt(1+h*h+g*\
g),v=A(Math.floor(u*o),Math.floor(d*o),Ft);s[l+t.r]=Z(Q[G.r],v),s[l+t.g]=Z(Q[G.g],v>>>6),s[l+t.b]=Z(Q[G.b],v>>>12),s[l+t.finish]=Math.round(255*(Q[G.gloss]+p*(\
$[B.gloss]-Q[G.gloss]))),c[l+n.normalX]=Lt(Math.floor(r(-h*_)+It(v>>>18))),c[l+n.normalY]=Lt(Math.floor(r(-g*_)+It(v>>>24))),c[l+n.height]=Lt(Math.round(a(Q[G.\
height]+$[B.height]))),c[l+n.cover]=Math.round(255*p)}function Vt(e,t){let{start:n,end:r}=t;if(!Number.isInteger(n)||!Number.isInteger(r)||n<0||r>e||n>r)throw \
RangeError(\`rows must be whole numbers with 0 <= start <= end <= \${e}, got \${n} to \${r}\`);let i=new Uint8Array((r-n)*e*4),a=new Uint8Array(i.length),o=0;f\
or(let t=n;t<r;t++){let n=(t+.5)/e;for(let t=0;t<e;t++,o+=4)Bt((t+.5)/e,n,e,i,a,o)}return{size:e,rows:{start:n,end:r},colour:i,relief:a}}function Ht(e){return \
e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer:e.slice().buffer}self.onmessage=t=>{let{id:n,size:r,rows:i}=t.data,a,o=[];try{let t=Vt(e(r),i),s=\
Ht(t.colour),c=Ht(t.relief);a={id:n,colour:s,relief:c},o=[s,c]}catch(e){a={id:n,error:e instanceof Error?e.stack??e.message:String(e)}}self.postMessage(a,{tran\
sfer:o})}})();`;
