import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { CalendarDays } from "lucide-react";

/* A guesthouse on a white cliff, with a staircase that climbs into a giant
   nautilus shell. Scrolling walks you up and into it.

   The first screen is a poster: headline, one line, the booking button. As
   the climb begins the camera moves up the staircase rather than straight
   in, from the foot of the stairs to the top flight and on to the eye of the
   spiral, while a counter keeps track of the ninety one steps.

   The painting holds detail up to about one photo pixel per screen pixel.
   Before the camera gets there a close-up of the same whorl takes over, and
   the camera keeps going on it. The close-up is held to the painting at the
   scale where its turns lie on the painted ones and with its eye on the
   painted eye, so the two spirals stay one while they cross. It comes in
   from the eye outwards behind a soft round edge, slightly out of focus,
   and sharpens while the painting behind it grows and goes soft: the lens
   finding the shell rather than one picture laid over another. The two
   paintings are equally bright there, so nothing flashes.

   The close-up is the last screen. Two lines settle onto a ring around the
   eye word by word, one over the top, one under it, both reading left to
   right, and the booking button comes up below.

   The painting has depth. A depth map of the same framing drives a small
   WebGL shader that marches through it per pixel, so on the way up the
   stairs and the cliff slide down past the shell and the sky, the near
   ground grows faster than the far one, and the stairs cover what is behind
   them instead of smearing over it. The pointer leans the view a little, and
   the lens focuses on what the camera is heading for, so the rocks below go
   soft as the shell comes close. Depth is measured from the shell: it stays
   where the camera puts it, so the close-up still lands on its eye.

   The first frame is the same with and without motion, so nothing jumps when
   the section starts. The photograph loads small for that frame and fetches
   the large file once the climb begins, when the camera needs it. Without
   WebGL the plain photograph takes the same camera path.

   With reduced motion the last screen is all there is, one screen tall.

   Guesthouse, rooms and figures are invented. Images go into public/ with the
   copy command that comes with the code.

   Needs: npm i framer-motion lucide-react */

const SERIF = '"Anaktoria", ui-serif, Georgia, serif';
const SANS = '"Manrope", ui-sans-serif, system-ui, sans-serif';

const OFF_WHITE = "#f6f5f1";
const INK = "#1d2533";
// The blue of the sky over the shell, the one accent: the calendar in the
// button.
const SKY_DEEP = "#36608a";
// Darkens the close-up under the white ring. Neutral, so the shell keeps its
// own colour.
const DUSK = "#111214";

const PHOTO = {
  src: "https://cdn.21st.dev/assets/mirror/aa/aa9c635ac3a575c55ae7e797570d4028c21c764ac482502a3c3f0798b45020a8.webp",
  srcSet:
    "https://cdn.21st.dev/assets/mirror/aa/aa9c635ac3a575c55ae7e797570d4028c21c764ac482502a3c3f0798b45020a8.webp 1600w, https://cdn.21st.dev/assets/mirror/69/691398cd6000b72569ec1852802844b8aeb3982b3f8c7b2f90bc87d8cdf0bcf6.webp 2560w, https://cdn.21st.dev/assets/mirror/9f/9f9f9baf2c9fc283b96bcb4ac5daa3af4a7aaf1eac1065e2ebbcf3999738b59d.webp 2912w",
  // The widest file, in pixels: what the camera may spend on zoom.
  width: 2912,
  // Width over height of the photograph.
  ratio: 2912 / 1632,
  // Where object-position puts it, as in the class on the <img>.
  pos: { x: 0.58, y: 0.4 },
  alt: "A white staircase on a seaside cliff climbing to a giant nautilus shell, with domed pavilions and cypress trees at golden hour",
};
// Small enough for the first frame. Covering a 16:10 screen asks for 178vh;
// 170vh keeps a 1440 x 900 window on the 1600 file instead of the 2560 one.
const SIZES_REST = "(min-aspect-ratio: 16/9) 100vw, 170vh";
// As far as the painting is still seen before the close-up covers it.
const SIZES_DEEP = "(min-aspect-ratio: 16/9) 260vw, 460vh";

// The inner whorl of the same shell, close up.
const MACRO = {
  src: "https://cdn.21st.dev/assets/mirror/44/44ab6ccc045ceb3c8d984068f8e769358c9a9679b081458f7a85f97990627fc0.webp",
  srcSet:
    "https://cdn.21st.dev/assets/mirror/44/44ab6ccc045ceb3c8d984068f8e769358c9a9679b081458f7a85f97990627fc0.webp 1600w, https://cdn.21st.dev/assets/mirror/94/9458eeaddb14a976333d912d9ad14897eecebf1738ef168355ea1a4f940bacf7.webp 2720w",
  ratio: 2720 / 1536,
  // The eye of the spiral in this painting, as fractions of width and height.
  eye: { x: 0.546, y: 0.538 },
  // Its width against the painting's at which its turns lie on the painted
  // ones: the second whorl on the second, the third on the edge of the shell.
  scale: 0.45,
  // Its width on the last screen: 1.2 times what covers the frame with the
  // eye in the middle, either way round. The reduced-motion layout uses the
  // same numbers in CSS.
  cover: { w: 1.32, h: 2.45 },
};
const MACRO_SIZES = "(min-aspect-ratio: 16/9) 140vw, 240vh";
// The base width the close-up is laid out at before it is scaled, in px.
const MACRO_BASE = 1000;
// Share of the round edge that fades, so it never reads as a line.
const FEATHER = 0.5;
// Focus pull: the close-up starts this soft, the painting ends this soft.
const MACRO_BLUR = 7;
const PAINT_BLUR = 14;

// Points on the photograph, in fractions of its width and height: the foot
// of the stairs, the top flight, and the eye of the spiral.
const PATH = [
  { x: 0.61, y: 0.8 },
  { x: 0.53, y: 0.46 },
  { x: 0.578, y: 0.323 },
];
// Where the painting runs out of detail: one photo pixel per CSS pixel, about
// 1.8x on a 1440 x 900 window, 1.5x on 1920 x 1080, 1.9x on a phone. The
// close-up has taken the middle over by then. Never less than MIN_ZOOM, so
// the climb still reads on very large screens, never more than MAX_ZOOM.
const MIN_DENSITY = 1;
const MIN_ZOOM = 1.5;
const MAX_ZOOM = 2.6;

// Where the eye ends up, as a fraction of the frame's height: a little above
// the middle, so the button has room under the ring.
const EYE_Y = 0.46;

// Scroll budget, as fractions of the section's run.
const CLIMB = [0.05, 0.6] as const;
const ZOOM = [0.05, 0.8] as const;
const STEPS_TOTAL = 91;

const LINES = [
  { at: [0.12, 0.33], text: "Ninety one steps from the water." },
  { at: [0.36, 0.57], text: "At the top, you walk into the shell." },
];

// The ring on the last screen, in the units of a 1000 x 1000 square around
// the eye. Each word comes in over its own short stretch of scroll.
const RING = {
  over: { r: 388, words: ["Nine", "rooms", "along", "one", "spiral"], at: [0.75, 0.83] },
  under: { r: 436, words: ["from", "240 €", "a", "night"], at: [0.83, 0.89] },
  size: 68,
};
const RING_TEXT = "Nine rooms along one spiral, from 240 € a night.";
const BUTTON_IN = [0.89, 0.94] as const;
const DUSK_IN = [0.6, 0.78] as const;

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const between = (v: number, [a, b]: readonly [number, number] | number[]) =>
  clamp01((v - a) / (b - a));
const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* The camera for a given progress, in the frame's own pixels: where the
   photograph is moved to and how far it is scaled, around the centre of the
   frame. Also where the eye of the spiral lands on screen, for the close-up. */
function camera(p: number, w: number, h: number) {
  const c = between(p, CLIMB);
  // Where the photograph sits when it covers the frame (object-fit: cover).
  const iw = Math.max(w, h * PHOTO.ratio);
  const ih = iw / PHOTO.ratio;
  const ox = (w - iw) * PHOTO.pos.x;
  const oy = (h - ih) * PHOTO.pos.y;
  const onScreen = (pt: { x: number; y: number }) => ({ x: ox + pt.x * iw, y: oy + pt.y * ih });

  // Follow the stairs first, then the shell.
  const leg = c < 0.5 ? smooth(c / 0.5) : smooth((c - 0.5) / 0.5);
  const [a, b] = c < 0.5 ? [PATH[0], PATH[1]] : [PATH[1], PATH[2]];
  const focus = onScreen({ x: lerp(a.x, b.x, leg), y: lerp(a.y, b.y, leg) });

  // As close as the photograph allows on this frame, see MIN_DENSITY.
  const limit = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, PHOTO.width / (iw * MIN_DENSITY)));
  // The zoom at which the close-up covers the frame with its eye centred.
  const last = Math.max(MACRO.cover.w * w, MACRO.cover.h * h) / (MACRO.scale * iw);
  // One move from the first step to the eye, even in ratio rather than in
  // pixels, so the push reads the same at 1.2x and at 2.8x. Slow on the lower
  // steps, steady through the hand-over, settling on the close-up.
  const z = between(p, ZOOM);
  const s = Math.exp(Math.log(last) * smooth(Math.pow(z, 1.25)));
  // The focus drifts from where it is towards the middle of the frame.
  const pull = smooth(c);
  const qx = lerp(focus.x, w / 2, pull);
  const qy = lerp(focus.y, h * EYE_Y, pull);
  // Move so that the focus, scaled around the centre, lands on q.
  let tx = qx - w / 2 - (focus.x - w / 2) * s;
  let ty = qy - h / 2 - (focus.y - h / 2) * s;
  // Never so far that an edge comes into the frame. The <img> crops to its
  // own box, so the box is what has to keep covering: (s - 1) / 2 of it
  // spare on each side.
  const mx = ((s - 1) * w) / 2;
  const my = ((s - 1) * h) / 2;
  tx = Math.max(-mx, Math.min(mx, tx));
  ty = Math.max(-my, Math.min(my, ty));

  const eye = onScreen(PATH[2]);
  return {
    tx,
    ty,
    s,
    limit,
    last,
    eyeX: w / 2 + tx + (eye.x - w / 2) * s,
    eyeY: h / 2 + ty + (eye.y - h / 2) * s,
    // The point the camera is heading for, on the photograph and on screen.
    fu: lerp(a.x, b.x, leg),
    fv: lerp(a.y, b.y, leg),
    fx: w / 2 + tx + (focus.x - w / 2) * s,
    fy: h / 2 + ty + (focus.y - h / 2) * s,
    // The photograph's cover box, for the depth canvas.
    iw,
    ih,
    ox,
    oy,
  };
}

/* The close-up for a camera: where it sits, how far it has come in, and the
   round window it shows through. Two stretches. While an edge of the
   close-up is still inside the frame the window grows with it from the eye
   and stays clear of that edge, so the edge is never seen; it shows the
   whorl and nothing past the rim of the shell. Once the close-up covers the
   frame the window opens on to the corners, and then there is no mask. */
function closeUp(cam: ReturnType<typeof camera>, w: number, h: number) {
  const mw = MACRO.scale * cam.iw * cam.s;
  const mh = mw / MACRO.ratio;
  const left = cam.eyeX - MACRO.eye.x * mw;
  const top = cam.eyeY - MACRO.eye.y * mh;

  // By zoom rather than by scroll: it starts a little before the painting
  // runs out of detail and covers the frame just before the camera stops.
  const ex = MACRO.eye.x;
  const ey = MACRO.eye.y;
  const covers =
    Math.max(
      w / 2 / Math.min(ex, 1 - ex),
      h * Math.max(EYE_Y / ey, (1 - EYE_Y) / (1 - ey)) * MACRO.ratio,
    ) /
    (MACRO.scale * cam.iw);
  const ls = Math.log(cam.s);
  const grow = smooth(between(ls, [Math.log(cam.limit * 0.8), Math.log(covers)]));
  const open = smooth(between(ls, [Math.log(covers), Math.log(cam.last * 0.99)]));

  const far = Math.hypot(Math.max(cam.eyeX, w - cam.eyeX), Math.max(cam.eyeY, h - cam.eyeY));
  // The rim of the painted shell lies about a quarter of the close-up's
  // width from its eye, as far as its nearest edge.
  const rim = 0.255 * mw;
  let outer = open > 0 ? lerp(rim, far / (1 - FEATHER), open) : rim * Math.pow(grow, 1.2);
  if (top > 0) outer = Math.min(outer, cam.eyeY - top);
  if (top + mh < h) outer = Math.min(outer, top + mh - cam.eyeY);
  if (left > 0) outer = Math.min(outer, cam.eyeX - left);
  if (left + mw < w) outer = Math.min(outer, left + mw - cam.eyeX);
  const inner = outer * (1 - FEATHER);
  const full = open > 0.999 && inner >= far;
  // Stops along an S-curve, so the window has no visible rim.
  const at = (f: number) => (inner + (outer - inner) * f).toFixed(1);
  const mask = full
    ? "none"
    : `radial-gradient(circle at ${cam.eyeX.toFixed(1)}px ${cam.eyeY.toFixed(1)}px, #000 ${at(0)}px, rgba(0,0,0,0.85) ${at(0.25)}px, rgba(0,0,0,0.5) ${at(0.5)}px, rgba(0,0,0,0.15) ${at(0.75)}px, transparent ${at(1)}px)`;

  return { mw, left, top, grow, mask, full, eyeX: cam.eyeX, eyeY: cam.eyeY, w, h };
}

/* ---------- depth ---------- */

// The painting with a depth map of the same framing: white is near, black is
// far. Sky 0, the shell about 0.2, the stairs 0.18 to 0.52, the foreground 1.
const DEPTH_MAP = "https://cdn.21st.dev/assets/mirror/67/6747d66b560ab1ad03517178b88e441a82c17680fdc636416e47de294703b7f1.webp";
// The texture the canvas starts on, and the sharp one it swaps to once the
// climb begins and the camera needs the pixels. Phones zoom deep into the
// stairs too, so they get the middle size instead of staying on the small one.
const TEXTURE = {
  small: "https://cdn.21st.dev/assets/mirror/aa/aa9c635ac3a575c55ae7e797570d4028c21c764ac482502a3c3f0798b45020a8.webp",
  medium: "https://cdn.21st.dev/assets/mirror/69/691398cd6000b72569ec1852802844b8aeb3982b3f8c7b2f90bc87d8cdf0bcf6.webp",
  large: "https://cdn.21st.dev/assets/mirror/9f/9f9f9baf2c9fc283b96bcb4ac5daa3af4a7aaf1eac1065e2ebbcf3999738b59d.webp",
};

// Shifts are in px for a frame 1440 wide and scale with the frame. A shift is
// what the nearest ground moves against the shell; the sky moves a quarter as
// far the other way. The map follows the balusters, statues and cypresses
// closely, so the shift can be generous before any edge starts to smear.
const DEPTH = {
  // The shell's depth: it stays put, so its eye stays under the close-up.
  ref: 0.2,
  // Climbing lifts the camera: near ground slides down past the shell.
  rise: 80,
  // Moving along the stairs: near ground slides against the walk.
  walk: 520,
  // Walking forward: near things grow faster than far ones, around the
  // point the camera is heading for.
  push: 0.12,
  // The pointer leans the view, near ground moves away from it.
  pointer: 28,
  // Hard cap on the combined shift.
  max: 96,
  // Depth of field: the lens focuses on what the camera is heading for, the
  // rest softens by up to this many px once the climb is under way.
  blur: 2.2,
  // Fragment budget: very large screens trade a little DPR for a steady frame.
  maxPixels: 4_200_000,
};

const VERTEX = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

// Parallax occlusion: walk from the nearest depth to the farthest along the
// shift and take the first surface the ray meets, so the stairs cover what is
// behind them instead of dragging the shell along. Ten steps and one secant
// refinement are enough for a soft map. Height is depth minus the shell's, so
// the shell stays where the camera put it.
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform sampler2D uPhoto;
uniform sampler2D uDepth;
uniform vec4 uView;
uniform vec2 uStage;
uniform vec2 uShift;
uniform vec3 uPush;
uniform float uRef;
uniform vec2 uFocus;
uniform vec2 uEdge;

float gap(vec2 base, vec2 disp, float t) {
  return texture2D(uDepth, base - disp * t).r - uRef - t;
}

void main() {
  vec2 toUv = uView.zw / uStage;
  vec2 q = vUv * uStage;
  vec2 base = uView.xy + vUv * uView.zw;
  vec2 disp = (uShift + (q - uPush.xy) * uPush.z) * toUv;

  const int STEPS = 10;
  float tA = 1.0 - uRef;
  float gA = gap(base, disp, tA);
  float tB = tA;
  float gB = gA;
  if (gA < 0.0) {
    for (int i = 1; i <= STEPS; i++) {
      float t = 1.0 - uRef - float(i) / float(STEPS);
      float g = gap(base, disp, t);
      tB = t;
      gB = g;
      if (g >= 0.0) break;
      tA = t;
      gA = g;
    }
    // Where the sky is exactly as far as the ray goes the last two samples
    // can be equal; dividing by their difference then gives NaN.
    float den = gA - gB;
    if (abs(den) > 1e-5) tB = mix(tA, tB, gA / den);
  }
  vec2 uv = base - disp * tB;
  vec2 lo = uEdge;
  vec2 hi = 1.0 - uEdge;
  // A slight negative bias: mipmapped sampling is softer than the browser's
  // own image scaling, and the plain image this replaces is sharp.
  vec3 col = texture2D(uPhoto, clamp(uv, lo, hi), -0.5).rgb;

  // Softens what lies away from the focus, never more than a few px, so the
  // brushwork of the shell stays crisp while the near rocks go soft.
  float r = uFocus.y * smoothstep(0.08, 0.42, abs(tB + uRef - uFocus.x));
  if (r > 0.25) {
    vec2 a = toUv * r;
    vec2 b = a * 0.5;
    col = col * 0.2
      + 0.1 * texture2D(uPhoto, clamp(uv + vec2(b.x, 0.0), lo, hi)).rgb
      + 0.1 * texture2D(uPhoto, clamp(uv - vec2(b.x, 0.0), lo, hi)).rgb
      + 0.1 * texture2D(uPhoto, clamp(uv + vec2(0.0, b.y), lo, hi)).rgb
      + 0.1 * texture2D(uPhoto, clamp(uv - vec2(0.0, b.y), lo, hi)).rgb
      + 0.1 * texture2D(uPhoto, clamp(uv + a * 0.7071, lo, hi)).rgb
      + 0.1 * texture2D(uPhoto, clamp(uv - a * 0.7071, lo, hi)).rgb
      + 0.1 * texture2D(uPhoto, clamp(uv + vec2(a.x, -a.y) * 0.7071, lo, hi)).rgb
      + 0.1 * texture2D(uPhoto, clamp(uv - vec2(a.x, -a.y) * 0.7071, lo, hi)).rgb;
  }
  gl_FragColor = vec4(col, 1.0);
}`;

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    // Served from another origin: WebGL needs a CORS-clean image.
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      // Decode off the main thread before the upload needs the pixels.
      img.decode().then(
        () => resolve(img),
        () => resolve(img),
      );
    };
    img.onerror = () => reject(new Error(src));
    img.src = src;
  });

type Spring = { x: number; y: number; vx: number; vy: number };

// Critically damped, so the lean never overshoots into a wobble.
const stepSpring = (s: Spring, tx: number, ty: number, k: number, dt: number) => {
  const c = 2 * Math.sqrt(k);
  s.vx += (k * (tx - s.x) - c * s.vx) * dt;
  s.vy += (k * (ty - s.y) - c * s.vy) * dt;
  s.x += s.vx * dt;
  s.y += s.vy * dt;
};

// Eases a vector into a radius instead of clipping it.
const softCap = (x: number, y: number, max: number): [number, number] => {
  const len = Math.hypot(x, y);
  if (len < 1e-6) return [0, 0];
  const k = (max * Math.tanh(len / max)) / len;
  return [x * k, y * k];
};

type Shift = { sx: number; sy: number; fx: number; fy: number; k: number };

/* The part of the photograph the shader shows: exactly the plain camera's,
   then fitted so the furthest any pixel can be pushed still lands on the
   photograph. Only shrinks or nudges as much as needed, so the framing stays
   the plain camera's and the close-up still lands on the eye. */
function shaderView(cam: ReturnType<typeof camera>, w: number, h: number, shift: Shift) {
  let du = w / (cam.s * cam.iw);
  let dv = h / (cam.s * cam.ih);
  let u0 = (w / 2 + (-w / 2 - cam.tx) / cam.s - cam.ox) / cam.iw;
  let v0 = (h / 2 + (-h / 2 - cam.ty) / cam.s - cam.oy) / cam.ih;

  // Samples are linear in screen position and height, so the extremes sit
  // at the corners and at the nearest and farthest heights.
  let minU = Infinity;
  let maxU = -Infinity;
  let minV = Infinity;
  let maxV = -Infinity;
  for (const qx of [0, w])
    for (const qy of [0, h])
      for (const t of [-DEPTH.ref, 1 - DEPTH.ref]) {
        const su = u0 + ((qx - (shift.sx + (qx - shift.fx) * shift.k) * t) / w) * du;
        const sv = v0 + ((qy - (shift.sy + (qy - shift.fy) * shift.k) * t) / h) * dv;
        minU = Math.min(minU, su);
        maxU = Math.max(maxU, su);
        minV = Math.min(minV, sv);
        maxV = Math.max(maxV, sv);
      }
  const z = Math.min(1, 1 / (maxU - minU), 1 / (maxV - minV));
  if (z < 1) {
    const cu = u0 + du / 2;
    const cv = v0 + dv / 2;
    minU = cu + (minU - cu) * z;
    maxU = cu + (maxU - cu) * z;
    minV = cv + (minV - cv) * z;
    maxV = cv + (maxV - cv) * z;
    du *= z;
    dv *= z;
    u0 = cu - du / 2;
    v0 = cv - dv / 2;
  }
  if (minU < 0) u0 -= minU;
  else if (maxU > 1) u0 -= maxU - 1;
  if (minV < 0) v0 -= minV;
  else if (maxV > 1) v0 -= maxV - 1;
  return { u0, v0, du, dv };
}

/* Draws the painting with depth into the canvas, on the same camera as the
   plain image. Returns the canvas opacity and whether the plain image is
   still needed. Without WebGL, or once the context is lost, the image stays. */
function useDepthPainting({
  canvasRef,
  frameRef,
  progress,
  sw,
  sh,
  enabled,
  deep,
}: {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  frameRef: RefObject<HTMLDivElement | null>;
  progress: MotionValue<number>;
  sw: MotionValue<number>;
  sh: MotionValue<number>;
  enabled: boolean;
  deep: boolean;
}) {
  const live = useMotionValue(0);
  const [imageOn, setImageOn] = useState(true);
  const [canvasOn, setCanvasOn] = useState(true);
  const upgrade = useRef<(() => void) | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const frame = frameRef.current;
    if (!enabled || !canvas || !frame) return;

    const attrs: WebGLContextAttributes = {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      powerPreference: "high-performance",
    };
    const gl2 = canvas.getContext("webgl2", attrs);
    const gl = (gl2 ?? canvas.getContext("webgl", attrs)) as WebGLRenderingContext | null;

    let disposed = false;
    let raf = 0;
    let running = false;
    let visible = false;
    let ready = false;

    const fallBack = () => {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      live.set(0);
      setImageOn(true);
      setCanvasOn(false);
    };
    if (!gl) {
      fallBack();
      return;
    }

    const compile = (type: number, src: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
    };
    const vs = compile(gl.VERTEX_SHADER, VERTEX);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl.createProgram();
    if (!vs || !fs || !program) {
      fallBack();
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      fallBack();
      return;
    }
    gl.useProgram(program);

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(program, name);
    const uni = {
      view: u("uView"),
      stage: u("uStage"),
      shift: u("uShift"),
      push: u("uPush"),
      focus: u("uFocus"),
      edge: u("uEdge"),
    };
    gl.uniform1i(u("uPhoto"), 0);
    gl.uniform1i(u("uDepth"), 1);
    gl.uniform1f(u("uRef"), DEPTH.ref);

    const maxSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    const textures: (WebGLTexture | null)[] = [null, null];
    let photoSize = { w: 1600, h: 897 };
    const upload = (unit: number, img: HTMLImageElement, mips: boolean) => {
      // Rare small GPUs: keep the image that is already there.
      if (Math.max(img.width, img.height) > maxSize) return null;
      const tex = gl.createTexture();
      if (!tex) return null;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      // WebGL 1 cannot mipmap a texture that is not a power of two; linear is
      // fine there. With WebGL 2 the wide view does not shimmer.
      const mipmap = mips && gl2 !== null;
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        mipmap ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
      );
      if (mipmap) gl.generateMipmap(gl.TEXTURE_2D);
      const old = textures[unit];
      if (old) gl.deleteTexture(old);
      textures[unit] = tex;
      return { w: img.width, h: img.height };
    };

    // Depth under the camera's target, read once from a small copy of the
    // map: that is where the lens focuses.
    let depthAt = (_u: number, _v: number) => DEPTH.ref;

    // Phones climb with the finger, so no pointer and a lighter canvas.
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const phone = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;
    const dprCap = phone ? 1.5 : 2;

    const pointer = { x: 0, y: 0 };
    const lean: Spring = { x: 0, y: 0, vx: 0, vy: 0 };
    let size = { w: 0, h: 0 };
    let drawn = { p: -1, lx: NaN, ly: NaN };
    let last = 0;

    const draw = (dt: number) => {
      const w = sw.get();
      const h = sh.get();
      if (w < 2 || h < 2) return false;
      let changed = false;
      if (w !== size.w || h !== size.h) {
        const dpr = Math.min(
          window.devicePixelRatio || 1,
          dprCap,
          Math.sqrt(DEPTH.maxPixels / (w * h)),
        );
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
        size = { w, h };
        changed = true;
      }
      stepSpring(lean, pointer.x, pointer.y, 26, dt);
      const p = progress.get();
      if (
        !changed &&
        p === drawn.p &&
        Math.abs(lean.x - drawn.lx) < 1e-4 &&
        Math.abs(lean.y - drawn.ly) < 1e-4
      )
        return false;
      drawn = { p, lx: lean.x, ly: lean.y };

      const cam = camera(p, w, h);
      const c = smooth(between(p, CLIMB));
      const unit = Math.max(w, h) / 1440;
      // Near ground slides down as the camera rises, against the walk along
      // the stairs, and away from the pointer.
      const [sx, sy] = softCap(
        (-(cam.fu - PATH[0].x) * DEPTH.walk - lean.x * DEPTH.pointer) * unit,
        (c * DEPTH.rise - lean.y * DEPTH.pointer * 0.6) * unit,
        DEPTH.max * unit,
      );
      const shift = { sx, sy, fx: cam.fx, fy: cam.fy, k: DEPTH.push * c };
      const view = shaderView(cam, w, h, shift);

      gl.uniform2f(uni.stage, w, h);
      gl.uniform4f(uni.view, view.u0, view.v0, view.du, view.dv);
      gl.uniform2f(uni.shift, sx, sy);
      gl.uniform3f(uni.push, shift.fx, shift.fy, shift.k);
      gl.uniform2f(uni.focus, depthAt(cam.fu, cam.fv), DEPTH.blur * c);
      gl.uniform2f(uni.edge, 0.5 / photoSize.w, 0.5 / photoSize.h);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return true;
    };

    // Runs only while the section is on screen and something moves: the
    // scroll, the lean towards the pointer, or the frame's size.
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const moved = draw(dt);
      const settled = !moved && Math.abs(lean.vx) < 1e-3 && Math.abs(lean.vy) < 1e-3;
      if (disposed || !visible || settled) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (running || disposed || !ready || !visible) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(tick);
    };

    const onPointer = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = frame.getBoundingClientRect();
      pointer.x = clamp01((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = clamp01((e.clientY - r.top) / r.height) * 2 - 1;
      wake();
    };
    const onLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
      wake();
    };
    if (fine) {
      frame.addEventListener("pointermove", onPointer);
      frame.addEventListener("pointerleave", onLeave);
    }
    const offs = [progress.on("change", wake), sw.on("change", wake), sh.on("change", wake)];

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    io.observe(frame);

    const onLost = (e: Event) => {
      e.preventDefault();
      fallBack();
    };
    canvas.addEventListener("webglcontextlost", onLost);

    // The sharp texture, once, and only after the small one is up: whichever
    // lands last would otherwise win.
    let wantLarge = false;
    let upgraded = false;
    const loadLarge = () => {
      if (upgraded || disposed || !ready || !wantLarge) return;
      upgraded = true;
      loadImage(phone ? TEXTURE.medium : TEXTURE.large).then(
        (img) => {
          if (disposed) return;
          const ps = upload(0, img, true);
          if (!ps) return;
          photoSize = ps;
          drawn.p = -1;
          wake();
        },
        () => {
          // The small texture stays.
        },
      );
    };
    upgrade.current = () => {
      wantLarge = true;
      loadLarge();
    };

    Promise.all([loadImage(TEXTURE.small), loadImage(DEPTH_MAP)]).then(([photo, map]) => {
      if (disposed) return;
      const small = document.createElement("canvas");
      small.width = 128;
      small.height = 72;
      const ctx = small.getContext("2d", { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(map, 0, 0, 128, 72);
        const px = ctx.getImageData(0, 0, 128, 72).data;
        depthAt = (fu, fv) => {
          const ix = Math.min(127, Math.max(0, Math.round(fu * 127)));
          const iy = Math.min(71, Math.max(0, Math.round(fv * 71)));
          return px[(iy * 128 + ix) * 4] / 255;
        };
      }
      const ps = upload(0, photo, true);
      const ds = upload(1, map, false);
      if (!ps || !ds || gl.getError() !== gl.NO_ERROR) {
        fallBack();
        return;
      }
      photoSize = ps;
      ready = true;
      // One frame before the canvas shows, so it never flashes black. At the
      // top of the page it matches the plain image, so the hand-over is not
      // seen.
      draw(1 / 60);
      animate(live, 1, {
        duration: 0.5,
        ease: "easeOut",
        onComplete: () => {
          if (!disposed) setImageOn(false);
        },
      });
      wake();
      loadLarge();
    }, fallBack);

    return () => {
      disposed = true;
      upgrade.current = null;
      cancelAnimationFrame(raf);
      io.disconnect();
      offs.forEach((off) => off());
      canvas.removeEventListener("webglcontextlost", onLost);
      frame.removeEventListener("pointermove", onPointer);
      frame.removeEventListener("pointerleave", onLeave);
      textures.forEach((t) => t && gl.deleteTexture(t));
      gl.deleteBuffer(quad);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [canvasRef, frameRef, progress, sw, sh, enabled, live]);

  useEffect(() => {
    if (deep) upgrade.current?.();
  }, [deep]);

  return { live, imageOn: imageOn || !enabled, canvasOn: canvasOn && enabled };
}

function Line({
  progress,
  at,
  text,
}: {
  progress: MotionValue<number>;
  at: number[];
  text: string;
}) {
  const [a, b] = at;
  // Functions, not ranges: a scroll-linked opacity range is handed to the
  // browser's scroll timeline, which lets go of it past the section's end.
  const opacity = useTransform(progress, (v) =>
    Math.min(between(v, [a, a + 0.04]), 1 - between(v, [b - 0.04, b])),
  );
  const y = useTransform(
    progress,
    (v) => 18 * (1 - smooth(between(v, [a, a + 0.05]))) - 10 * between(v, [b - 0.04, b]),
  );
  return (
    <motion.p
      style={{ opacity, y, fontFamily: SERIF }}
      className="absolute inset-x-0 bottom-0 text-[clamp(2rem,4.4cqw,4rem)] leading-[1.02] tracking-[-0.01em]"
    >
      {text}
    </motion.p>
  );
}

// "Book a room", with a calendar that slides in between the two halves on
// hover and pushes them apart.
function BookButton() {
  return (
    <a href="#" className="nsh-cta">
      <span>Book</span>
      <span aria-hidden className="nsh-inject">
        <CalendarDays size={17} strokeWidth={1.75} />
      </span>
      <span>a room</span>
    </a>
  );
}

function Intro() {
  return (
    <>
      <p className="mb-5 text-[12px] font-semibold uppercase tracking-[0.2em] text-[#f6f5f1]/85">
        Locanda Chiocciola
      </p>
      <h1
        className="text-[clamp(3.4rem,7.4cqw,7rem)] leading-[0.92] tracking-[-0.015em]"
        style={{ fontFamily: SERIF }}
      >
        Climb into
        <br />
        the shell.
      </h1>
      <p className="mt-6 max-w-[34ch] text-[16px] leading-relaxed text-[#f6f5f1]/85">
        A guesthouse in the turns of a spiral, high above the bay. Open April to October.
      </p>
      <div className="mt-7">
        <BookButton />
      </div>
    </>
  );
}

// One word of the ring. Fill opacity rather than opacity: a <tspan> takes
// the one and ignores the other.
function RingWord({
  progress,
  at,
  still,
  children,
}: {
  progress: MotionValue<number>;
  at: [number, number];
  still: boolean;
  children: ReactNode;
}) {
  const fillOpacity = useTransform(progress, (v) => smooth(between(v, at)));
  return <motion.tspan style={still ? undefined : { fillOpacity }}>{children}</motion.tspan>;
}

/* Two lines on a ring around the eye: one over the top and one under it,
   each on its own arc so both read left to right. The under arc is a little
   wider, because its letters stand inwards from the line instead of
   outwards, and so the two share one band. */
function Ring({ progress, still }: { progress: MotionValue<number>; still: boolean }) {
  const lines = [
    {
      key: "over",
      ...RING.over,
      d: `M ${500 - RING.over.r} 500 A ${RING.over.r} ${RING.over.r} 0 0 1 ${500 + RING.over.r} 500`,
    },
    {
      key: "under",
      ...RING.under,
      d: `M ${500 - RING.under.r} 500 A ${RING.under.r} ${RING.under.r} 0 0 0 ${500 + RING.under.r} 500`,
    },
  ];
  return (
    <svg viewBox="0 0 1000 1000" aria-hidden className="block h-full w-full overflow-visible">
      <defs>
        {lines.map((l) => (
          <path key={l.key} id={`nsh-arc-${l.key}`} d={l.d} fill="none" />
        ))}
      </defs>
      {lines.map((l) => {
        const [a, b] = l.at;
        const step = (b - a) / l.words.length;
        return (
          <text
            key={l.key}
            fill={OFF_WHITE}
            fontSize={RING.size}
            textAnchor="middle"
            letterSpacing="0.015em"
            style={{ fontFamily: SERIF }}
          >
            <textPath href={`#nsh-arc-${l.key}`} startOffset="50%" textAnchor="middle">
              {l.words.map((word, i) => (
                <RingWord
                  key={word}
                  progress={progress}
                  still={still}
                  at={[a + i * step, a + (i + 1.6) * step]}
                >
                  {i < l.words.length - 1 ? `${word} ` : word}
                </RingWord>
              ))}
            </textPath>
          </text>
        );
      })}
    </svg>
  );
}

export function NautilusStairHero() {
  const reduce = !!useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [deep, setDeep] = useState(false);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useSpring(scrollYProgress, { stiffness: 110, damping: 28, mass: 0.4 });
  // The spring only smooths the scroll. Its very first value is the position
  // the page opened at, and that is taken as it is: a page that opens half
  // way down must not fly there with the camera.
  const first = useRef(true);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (first.current) {
      first.current = false;
      p.jump(v);
    }
  });

  // The frame's size, for the camera.
  const w = useMotionValue(1440);
  const h = useMotionValue(900);
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const measure = () => {
      w.set(el.offsetWidth);
      h.set(el.offsetHeight);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w, h]);

  useMotionValueEvent(p, "change", (v) => {
    if (v > 0.01 && !deep) setDeep(true);
    if (countRef.current) {
      const n = Math.round(STEPS_TOTAL * between(v, [CLIMB[0] + 0.02, CLIMB[1] - 0.04]));
      countRef.current.textContent = String(n);
    }
  });

  const { live, imageOn, canvasOn } = useDepthPainting({
    canvasRef,
    frameRef,
    progress: p,
    sw: w,
    sh: h,
    enabled: !reduce,
    deep,
  });

  const cam = useTransform([p, w, h], ([v, fw, fh]: number[]) => camera(v, fw, fh));
  const x = useTransform(cam, (c) => c.tx);
  const y = useTransform(cam, (c) => c.ty);
  const scale = useTransform(cam, (c) => c.s);

  // The painting goes soft once the camera is past its detail. "none" until
  // then, so the filter costs nothing during the climb, and hidden once the
  // close-up covers it.
  const paintFocus = useTransform(cam, (c) => {
    const t = smooth(between(Math.log(c.s), [Math.log(c.limit * 0.92), Math.log(c.limit * 1.3)]));
    const b = PAINT_BLUR * t;
    return b < 0.05 ? "none" : `blur(${b.toFixed(2)}px)`;
  });

  const macro = useTransform([p, w, h], ([v, fw, fh]: number[]) =>
    closeUp(camera(v, fw, fh), fw, fh),
  );
  const paintVisibility = useTransform(macro, (m) => (m.full ? "hidden" : "visible"));
  const macroOpacity = useTransform(macro, (m) => smooth(between(m.grow, [0, 0.3])));
  const macroMask = useTransform(macro, (m) => m.mask);
  const macroFocus = useTransform(macro, (m) => {
    const b = MACRO_BLUR * (1 - smooth(between(m.grow, [0.08, 0.85])));
    return b < 0.05 ? "none" : `blur(${b.toFixed(2)}px)`;
  });
  // Laid out at a fixed base width and moved with a transform, so nothing
  // is laid out again while scrolling.
  const macroX = useTransform(macro, (m) => m.left);
  const macroY = useTransform(macro, (m) => m.top);
  const macroScale = useTransform(macro, (m) => m.mw / MACRO_BASE);

  // The ring sits on the eye, wherever the camera has it.
  const ringX = useTransform(macro, (m) => m.eyeX - m.w / 2);
  const ringY = useTransform(macro, (m) => m.eyeY - m.h * EYE_Y);
  // A last small turn while the words arrive, as if they wound on.
  const ringTurn = useTransform(
    p,
    (v) => -12 * (1 - smooth(between(v, [RING.over.at[0], BUTTON_IN[0]]))),
  );

  // The blue shade of the climb gives way to the neutral one of the last
  // screen, or the two together turn the shell grey.
  const shade = useTransform(
    p,
    (v) => 0.16 * smooth(between(v, [0.2, 0.55])) * (1 - smooth(between(v, DUSK_IN))),
  );
  const dusk = useTransform(p, (v) => smooth(between(v, DUSK_IN)));

  const introOpacity = useTransform(p, (v) => 1 - between(v, [0.03, 0.11]));
  const introY = useTransform(p, (v) => -24 * between(v, [0.03, 0.11]));
  const introPointer = useTransform(p, (v) => (v < 0.07 ? "auto" : "none"));
  const climbOpacity = useTransform(p, (v) =>
    Math.min(between(v, [0.08, 0.13]), 1 - between(v, [0.55, 0.61])),
  );
  const cueOpacity = useTransform(p, (v) => 1 - between(v, [0, 0.04]));
  const buttonOpacity = useTransform(p, (v) => smooth(between(v, BUTTON_IN)));
  const buttonY = useTransform(p, (v) => 14 * (1 - smooth(between(v, BUTTON_IN))));
  // Hidden rather than only transparent until it shows, so it cannot be tabbed to.
  const buttonOn = useTransform(p, (v) => (v > BUTTON_IN[0] ? "visible" : "hidden"));

  return (
    <section
      ref={ref}
      className={`relative w-full ${reduce ? "h-[100svh] min-h-[640px]" : "h-[400vh]"}`}
      style={{ backgroundColor: OFF_WHITE, fontFamily: SANS, color: OFF_WHITE }}
    >
      <style>{`
        .nsh-cta { display: inline-flex; align-items: center; height: 52px; padding: 0 24px; border-radius: 8px; font-size: 15px; font-weight: 600; white-space: nowrap; background: ${OFF_WHITE}; color: ${INK}; }
        .nsh-inject { display: inline-flex; justify-content: center; overflow: hidden; width: 0; margin: 0 0.14em; opacity: 0; transform: translateY(5px); color: ${SKY_DEEP}; transition: width 460ms cubic-bezier(0.22,1,0.36,1), margin 460ms cubic-bezier(0.22,1,0.36,1), opacity 260ms ease, transform 460ms cubic-bezier(0.22,1,0.36,1); }
        .nsh-cta:hover .nsh-inject, .nsh-cta:focus-visible .nsh-inject { width: 17px; margin: 0 0.5em; opacity: 1; transform: none; transition-delay: 0ms, 0ms, 80ms, 0ms; }
        .nsh-cta:focus-visible { outline: 2px solid ${OFF_WHITE}; outline-offset: 3px; }
        .nsh-ring { width: min(94cqw, 74svh); }
        .nsh-still { left: 50%; top: ${EYE_Y * 100}%; width: max(${Math.round(MACRO.cover.w * 100)}cqw, ${Math.round(MACRO.cover.h * 100)}svh, ${Math.round(MACRO.cover.h * 640)}px); max-width: none; transform: translate(-${(MACRO.eye.x * 100).toFixed(1)}%, -${(MACRO.eye.y * 100).toFixed(1)}%); }
        @media (prefers-reduced-motion: reduce) { .nsh-inject { transition: none; } }
      `}</style>

      {/* Stands in for the photograph until it has loaded: its own sky,
          stone and sea, so the first frame is never a dark block. */}
      <div
        ref={frameRef}
        className="sticky top-0 h-[100svh] min-h-[640px] overflow-hidden [container-type:inline-size]"
        style={{
          background: reduce
            ? "#d9a888"
            : "linear-gradient(180deg, #4f79aa 0%, #8ea6c0 38%, #d6b49b 62%, #6f6a62 82%, #2a3a45 100%)",
        }}
      >
        {/* The painting. Its blur sits on a layer outside the camera, so the
            radius is in screen pixels and not scaled with the zoom. It hangs
            24px past the frame, or the blur would pull the edge in as a pale
            seam. */}
        {!reduce && (
          <motion.div
            className="absolute -inset-6"
            style={{ filter: paintFocus, visibility: paintVisibility }}
          >
            {/* The plain image: the first frame and the fallback without
                WebGL. Removed once the depth canvas has taken over, so it
                stops loading larger files. */}
            {imageOn && (
              <motion.div
                className="absolute inset-6"
                style={{ x, y, scale, transformOrigin: "50% 50%" }}
              >
                <img
                  src={PHOTO.src}
                  srcSet={PHOTO.srcSet}
                  sizes={deep ? SIZES_DEEP : SIZES_REST}
                  fetchPriority="high"
                  alt={PHOTO.alt}
                  draggable={false}
                  className="absolute inset-0 h-full w-full select-none object-cover object-[58%_40%]"
                />
              </motion.div>
            )}
            {canvasOn && (
              <motion.canvas
                ref={canvasRef}
                role="img"
                aria-label={PHOTO.alt}
                className="absolute inset-6 block h-[calc(100%-48px)] w-[calc(100%-48px)]"
                style={{ opacity: live }}
              />
            )}
          </motion.div>
        )}

        {/* The close-up. Filter, then mask: it is blurred first and cut by
            the soft window after, so the window keeps its soft rim. */}
        {reduce ? (
          <img
            src={MACRO.src}
            srcSet={MACRO.srcSet}
            sizes={MACRO_SIZES}
            alt="The inner whorl of a nautilus shell, close up, in soft peach light"
            draggable={false}
            className="nsh-still absolute select-none"
          />
        ) : (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              opacity: macroOpacity,
              filter: macroFocus,
              maskImage: macroMask,
              WebkitMaskImage: macroMask,
            }}
          >
            <motion.img
              src={MACRO.src}
              srcSet={MACRO.srcSet}
              sizes={MACRO_SIZES}
              alt=""
              loading="lazy"
              draggable={false}
              className="absolute left-0 top-0 max-w-none select-none"
              style={{
                width: MACRO_BASE,
                height: MACRO_BASE / MACRO.ratio,
                x: macroX,
                y: macroY,
                scale: macroScale,
                transformOrigin: "0 0",
              }}
            />
          </motion.div>
        )}

        {!reduce && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{ backgroundColor: INK, opacity: shade }}
          />
        )}

        {/* Darker in the band the words sit on, lighter on the eye, so the
            white words read on the pale shell and the shell keeps its light. */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: reduce ? 1 : dusk,
            background: `radial-gradient(circle at 50% ${EYE_Y * 100}%, ${DUSK}14 0, ${DUSK}26 min(20cqw, 16svh), ${DUSK}80 min(36cqw, 29svh), ${DUSK}80 min(44cqw, 35svh), ${DUSK}4d min(64cqw, 52svh), ${DUSK}5c 100%)`,
          }}
        />

        {!reduce && (
          <>
            {/* Keeps the opening copy readable: on the calm sky to the left
                on wide screens, over the stairs at the bottom on phones. */}
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{ opacity: introOpacity }}
            >
              <div
                className="absolute inset-0 hidden md:block"
                style={{
                  background: `linear-gradient(90deg, ${INK}8c, ${INK}33 38%, transparent 60%)`,
                }}
              />
              <div
                className="absolute inset-0 md:hidden"
                style={{
                  background: `linear-gradient(0deg, ${INK}e0, ${INK}99 38%, transparent 66%)`,
                }}
              />
            </motion.div>

            <motion.div
              className="absolute inset-x-0 bottom-[12%] px-5 sm:px-8 md:bottom-auto md:left-0 md:right-auto md:top-[24%] md:max-w-[620px] md:px-12"
              style={{ opacity: introOpacity, y: introY, pointerEvents: introPointer }}
            >
              <Intro />
            </motion.div>

            <motion.p
              aria-hidden
              className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[12px] uppercase tracking-[0.18em] text-[#f6f5f1]/75"
              style={{ opacity: cueOpacity }}
            >
              Scroll to climb
            </motion.p>

            {/* The climb: a counter for the steps and two short lines, low
                on the left over a darker foot of the picture. */}
            <motion.div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{ opacity: climbOpacity }}
            >
              <div
                className="absolute inset-x-0 bottom-0 h-[55%]"
                style={{ background: `linear-gradient(0deg, ${INK}d0, ${INK}59 55%, transparent)` }}
              />
              <div className="absolute inset-x-0 bottom-[9%] px-5 sm:px-8 md:px-12">
                <p className="text-[13px] tracking-[0.04em] text-[#f6f5f1]/80 [font-variant-numeric:tabular-nums]">
                  Step <span ref={countRef}>0</span> of {STEPS_TOTAL}
                </p>
                <div className="relative mt-4 h-[2.2em] max-w-[16em] text-[clamp(2rem,4.4cqw,4rem)] md:max-w-none">
                  {LINES.map((l) => (
                    <Line key={l.text} progress={p} at={l.at} text={l.text} />
                  ))}
                </div>
              </div>
            </motion.div>

            <ul className="sr-only">
              {LINES.map((l) => (
                <li key={l.text}>{l.text}</li>
              ))}
            </ul>
          </>
        )}

        {/* The last screen: the ring around the eye and the button. */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-[46%]"
          style={reduce ? undefined : { x: ringX, y: ringY }}
        >
          <motion.div
            className="nsh-ring aspect-square -translate-x-1/2 -translate-y-1/2"
            style={reduce ? undefined : { rotate: ringTurn }}
          >
            <Ring progress={p} still={reduce} />
          </motion.div>
        </motion.div>
        <p className="sr-only">{RING_TEXT}</p>
        <motion.div
          className="absolute inset-x-0 bottom-[max(28px,6%)] flex justify-center"
          style={reduce ? undefined : { opacity: buttonOpacity, y: buttonY, visibility: buttonOn }}
        >
          <BookButton />
        </motion.div>
      </div>
    </section>
  );
}

export default NautilusStairHero;
