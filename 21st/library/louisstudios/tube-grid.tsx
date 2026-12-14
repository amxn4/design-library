"use client"

// Tube Grid by Louis Studios.
// 140+ more hand-made React components at https://studios.lou15.com/?ref=21st-code

import * as React from "react"

/** Fills its parent (give the parent a size); the grid is fitted inside at any aspect. */
export interface TubeGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Content layered over the tubes, centred. */
  children?: React.ReactNode
  /** Number of tube rows. 5 is the reference look. */
  rows?: number
  /** Number of tube columns. 5 is the reference look. */
  cols?: number
  /** Main electric blue of the tubes (the mid tone of the light ramp). Any CSS colour. */
  color?: string
  /** Brightest light inside the discs and along the lit walls. Any CSS colour. */
  highlight?: string
  /** Deep cobalt used for the shadowed side of each disc and the inner depths. Any CSS colour. */
  shade?: string
  /** Soft lavender cast mixed into some of the brighter light. Any CSS colour. */
  tint?: string
  /** Backdrop behind the grid. Any CSS colour. */
  background?: string
  /** Playback speed. 1 = one full camera orbit every 10 s. 0 holds the still frame. */
  speed?: number
  /** Strength of the soft breathing glow. 1 matches the design; 0 turns it off. */
  glow?: number
  /** The pointer steers the vanishing point and a click sends a pulse of light down the tubes. Off with reduced motion. */
  interactive?: boolean
  /** Accessible name. Without children the backdrop is announced as an image with this label. */
  label?: string
}

// Loop length in seconds at speed 1. Everything below runs whole cycles in it.
const LOOP = 10
const TAU = Math.PI * 2

// Layout in reference px (the source artwork is 640 px across for a 5 x 5 grid): tube pitch,
// disc radius and the outer margin.
const PITCH = 124.5
const RADIUS = 46.6
const MARGIN = 24.4

// @data-start
// Fitted to the reference by least squares (work/bodyfit.py, work/discfit.py).
// Vanishing point offset (x, y, reference px from the grid centre), far-end scale, edge blur (px),
// depth falloff, extra blur at depth (px), haze strength, haze reach (in radii).
const GLOBAL = [3.1032, 6.1898, 0.2505, 6.6492, 0.4151, 35.0889, 0.0634, 1.5671]
// Each tube body, row by row: base light, stripe strength, stripe position across the width, stripe width, lavender, opacity,
// length (1 = the global far-end scale) and depth falloff (times the global one),
// then a second stripe: strength, position, width.
// prettier-ignore
const BODY: number[][] = [
  [0.8719, 1.0622, 1.2243, 0.9649, 0.0021, 0.9617, 0.7298, 0.9965, 0.1171, -0.2823, 0.4718],
  [0.3381, 1.4853, 0.7496, 1.3436, 0.005, 0.691, 0.796, 2.9808, 0.0835, -0.7824, 0.3215],
  [0.7752, 0.8512, -1.1028, 0.2574, 0.0377, 0.2571, 1.2313, 0.3011, 0.1238, 0.5734, 0.5387],
  [1.183, 1.0976, 1.477, 1.0053, 1, 0.3447, 0.7125, 0.3, 0.2783, -0.9009, 0.1377],
  [0.9313, 0.5874, 1.1773, 0.3692, 0.0901, 0.9198, 1.1007, 0.3003, 0.8103, -1.0877, 0.1895],
  [1.1914, 0.8013, -1.4769, 0.6898, 0.1799, 0.7297, 0.7082, 0.7931, 0.1239, 0.9046, 0.1735],
  [1.1232, 0.6464, -0.9966, 0.5805, 0.4991, 0.8625, 0.8178, 0.308, 0.1987, 0.9751, 0.284],
  [1.1932, 1.3502, 1.3218, 1.7176, 0.0012, 0.9968, 1.0427, 1.7966, 0.5703, -1.0851, 0.4781],
  [1.1334, 0.6224, -0.2483, 0.5706, 0.3008, 0.826, 0.6879, 2.9984, 0.2282, 0.1928, 0.2897],
  [1.1975, 0.0981, 0.4867, 0.2976, 1, 0.1965, 0.7439, 0.3, 0.0424, 0.1708, 0.2058],
  [0.4342, 1.1068, 1.4989, 0.8453, 0.0013, 0.9818, 1.0159, 0.6936, 0.1038, -0.9275, 0.1877],
  [0.9494, 0.8377, -1.4994, 0.9191, 0.0034, 0.9872, 1.1205, 1.4512, 0.0552, 0.4769, 0.2265],
  [1.0488, 0.9015, 0, 1.424, 0.014, 0.993, 1.1143, 1.7568, 0.3294, -0.7267, 0.3395],
  [1.1952, 0.9253, 0.8856, 1.9983, 0.0368, 0.9879, 1.0814, 1.4203, 0.6048, -1.1407, 0.4399],
  [0.4425, 1.3528, -1.4906, 1.4399, 0.0022, 0.9985, 1.1251, 2.9441, 0.2273, 0.2255, 0.4745],
  [0.9682, 1.035, 1.1348, 0.3468, 0.5884, 0.9952, 0.7025, 0.3002, 0.373, -0.9949, 0.2211],
  [0.7375, 0.5799, 1.1848, 0.5073, 0.0013, 0.9889, 0.8355, 0.3996, 0.3599, -1.1653, 0.4803],
  [0.8576, 0.493, 1.4978, 1.0612, 0.0147, 1, 1.2127, 2.3592, 0.0871, -1.1579, 0.2137],
  [0.8655, 0.953, 1.4556, 0.7418, 0.0063, 0.9969, 0.8898, 1.1215, 0.1044, -0.0757, 0.5324],
  [1.067, 1.0456, 1.1944, 0.9596, 0.4664, 0.8365, 0.7113, 0.719, 0.148, -0.8728, 0.1916],
  [0.0958, 1.3789, -0.079, 1.6036, 0.3468, 0.9146, 0.5824, 2.9999, 0.0465, -0.1767, 0.2653],
  [1.1449, 1.3513, 0.7157, 1.8216, 0.001, 0.9929, 0.7548, 2.9575, 0.3474, -0.7273, 0.382],
  [1.0995, 0.9436, -1.0686, 0.2711, 0.3556, 0.7515, 1.25, 0.3, 0.8677, 1.1113, 0.2279],
  [1.0555, 1.3893, -1.4976, 1.0604, 0.0012, 0.5102, 0.6908, 0.3, 0.0862, 1.287, 0.1883],
  [0.5774, 0.9174, 1.4259, 0.9132, 0.01, 0.8244, 0.7747, 1.0447, 0.4607, -1.0225, 0.2851],
]
// Each disc: 18 coefficients of its light (quartic plus rim terms in disc units), then 6 of its lavender cast.
// prettier-ignore
const DISC: number[][] = [
  [0.75, -0.4078, 0.2196, -0.0553, -0.087, 0.0829, 0.1405, -0.3478, 0.2571, -0.06, 0.0015, -0.0376, -0.1062, 0.1169, -0.0123, -0.0001, -0.0348, -0.0176, 0.0231, 0.2348, -0.0925, 0.4064, -0.5606, 0.0406],
  [0.1946, -0.0403, 0.036, 0.3354, 0.0211, -0.0209, -0.2339, 0.2201, -0.2326, -0.0638, -0.0857, -0.0678, 0.22, -0.2053, 0.0469, -0.0153, 0.0628, 0.0478, -0.0076, -0.2306, 0.0442, 0.3613, -0.1249, 0.0042],
  [0.7637, 0.2337, 0.4665, -0.6507, -0.0747, -0.3892, -0.0556, -0.1664, 0.0112, -0.3326, 0.1283, 0.3015, 0.833, 0.0604, 0.1138, -0.0926, -0.1179, 0.0791, 0.1344, 0.157, -0.181, -0.0314, -0.2847, -0.0732],
  [0.9157, 0.0823, -0.1702, 0.1588, 0.3507, -0.1634, -0.1809, 0.3392, 0.2957, 0.1979, -0.3687, -0.736, -0.5369, -0.1266, -0.021, -0.0095, 0.0167, -0.0564, 0.0682, -0.0364, 0.0735, -0.0643, -0.0513, -0.0077],
  [0.7181, 0.1746, -0.1106, 0.1179, 0.3045, 0.0936, -0.0245, -0.0772, 0.0396, 0.0538, 0.0773, -0.0533, 0.1743, 0.0007, 0.1194, -0.0554, -0.0344, -0.0522, 0.3437, 0.1975, -0.3173, -0.1132, -0.1999, 0.1283],
  [0.7149, -0.0086, -0.137, -0.0209, -0.1387, -0.0795, 0.0171, -0.1926, 0.0332, -0.0744, -0.0046, -0.0991, -0.0402, 0.0221, 0.0359, 0.0067, -0.0494, 0.0411, 0.01, 0.1453, -0.2033, 0.2235, -0.4676, 0.3196],
  [0.9486, -0.2417, -0.0802, -0.5583, -0.1761, -0.2394, 0.0762, -0.5597, -0.1916, -0.1333, 0.4016, -0.1615, 0.1926, -0.0567, 0.1037, 0.0092, 0.0887, 0.1126, 0.1264, -0.3878, 0.1707, 0.3003, -0.1563, -0.046],
  [0.1623, -0.1429, -0.2371, 0.4423, 0.1236, 0.156, -0.1836, 0.2897, -0.0848, 0.0581, 0.2215, -0.2713, 0.2456, -0.0726, 0.0459, -0.0312, 0.1042, 0.0282, -0.0337, -0.0034, -0.3161, 0.2718, 0.1721, 0.4761],
  [0.5109, -0.2406, 0.0562, -0.6519, 0.2298, -0.7663, 0.2371, -0.1809, 0.4915, -0.0426, 0.3878, -0.1916, 0.5307, -0.2032, 0.472, 0.0564, -0.0768, 0.0666, 0.0264, 0.0037, -0.0016, -0.0407, 0.0017, -0.0366],
  [0.8626, -0.2665, -0.0164, -0.503, -0.1004, -0.2641, 0.0017, -0.2673, -0.1838, -0.0125, 0.2654, 0.2073, 0.1814, -0.5211, -0.1675, -0.0714, 0.0605, 0.0837, 0.0083, 0.2452, -0.1558, 0.4355, -0.3701, 0.188],
  [0.7858, 0.0761, 0.1427, -0.0816, 0.2581, -0.0487, -0.1718, 0.0623, 0.0924, 0.0368, -0.1144, -0.0941, 0.051, -0.3745, -0.2786, 0.0429, 0.0273, 0.0464, 0.1969, 0.1889, -0.0057, 0.0169, 0.1649, 0.0398],
  [0.3901, -0.3356, 0.2282, -0.5169, -0.0193, 0.6761, 0.3097, -0.5466, 0.429, -0.5223, 0.5527, 0.1868, 0.4131, 0.098, -0.3966, -0.1127, -0.1079, 0.1469, 0.1955, -0.2317, 0.0432, -0.0144, -0.0816, -0.1411],
  [0.1263, 0.1268, -0.2186, 1.3874, -0.2104, 1.4864, 0.0673, -0.0665, 0.0158, -0.0729, -0.5979, 0.1477, -1.3805, 0.2614, -0.6919, -0.1117, -0.1594, 0.253, -0.0128, 0.1094, -0.1291, 0.4654, 0.3464, 0.2425],
  [0.5339, 0.703, 0.573, -0.1009, -0.1152, 0.6895, -0.4534, -0.4575, -0.9161, -0.5427, 0.0879, 0.2203, -0.0797, 0.0174, -0.4508, 0.0673, 0.1612, 0.0413, -0.0251, -0.011, 0.1092, 0.0006, -0.1059, 0.4135],
  [0.2255, 0.1271, 0.2242, 0.1013, 0.2119, 0.3928, 0.0434, -0.0437, -0.1251, 0.1534, -0.0925, -0.0392, -0.1491, -0.2883, -0.0887, 0.0551, -0.0392, -0.0294, 0.0959, 0.1952, 0.2081, 0.125, 0.3835, -0.0318],
  [0.6298, -0.5223, -0.0538, -0.0028, 0.4258, 0.5132, 0.1903, 0.3883, 0.4985, 0.0376, 0.0537, -0.0978, -0.2187, -0.2976, -0.1709, -0.0202, 0.0037, 0.0542, -0.0163, -0.0397, -0.0531, 0.0872, 0.211, 0.1018],
  [0.8843, -0.3219, 0.2776, -0.2134, 0.9788, -0.0471, 0.4027, 0.3073, -0.0942, -0.2772, 0.1161, -0.7637, -0.7799, -0.8245, -0.0457, 0.0422, -0.0692, -0.0151, 0.0964, -0.2626, 0.3417, 0.1842, -0.1425, 0.3585],
  [0.6353, -0.1351, 0.6271, 0.2484, 0.1472, -0.6933, -0.0153, -0.8423, 0.1078, -0.4274, -0.3653, -0.2545, 0.3261, -0.2464, 0.5684, -0.0382, -0.0374, 0.0967, 0.338, -0.0552, -0.0373, -0.1069, 0.245, -0.5088],
  [0.5435, 0.5173, -0.0378, -0.0924, -0.3162, -0.1065, -0.4141, 0.2649, -0.0525, -0.0079, 0.1558, 0.1796, 0.0974, 0.1405, 0.1658, -0.018, 0.0919, -0.0518, 0.1048, 0.0112, 0.1253, -0.1476, -0.1897, 0.1965],
  [0.9125, 0.1024, -0.2084, -0.0477, 0.0459, -0.0786, 0.0324, 0.1615, -0.1183, 0.1628, -0.0778, -0.1026, 0.0122, -0.0764, -0.0206, 0.035, 0.0201, -0.0407, 0.4351, 0.0604, 0.2155, -0.0527, 0.5524, -0.6184],
  [0.4244, 0.4603, -0.3402, -0.1935, -0.787, -0.3028, -0.4422, -0.0937, -0.263, 0.2906, 0.2335, 0.6717, 0.6446, 0.6507, 0.2587, -0.0419, 0.055, -0.0414, -0.0111, -0.0187, -0.0168, 0.0419, 0.0709, 0.032],
  [0.3098, -0.0569, 0.1513, 0.2009, -0.0454, 0.3074, -0.0213, 0.1146, 0.0541, 0.0691, 0.3239, 0.7162, 0.2768, 0.2223, -0.1088, -0.0097, -0.0313, -0.0079, 0.294, -0.2033, 0.2896, -0.1554, -0.1386, -0.1805],
  [0.7949, 0.2286, 0.42, 0.4144, -0.2492, -0.2423, -0.3996, -0.6253, -0.1114, -0.0671, -0.3127, 0.1967, 0.2528, 0.0403, 0.0852, -0.0257, 0.0475, 0.0155, -0.0492, 0.1887, 0.1055, 0.3985, 0.3167, 0.1259],
  [0.8379, -0.1766, -0.0478, 0.0016, 0.0372, -0.1269, 0.0727, 0.0793, 0.1337, 0.0566, -0.1432, 0.2291, -0.1165, -0.0261, 0.0151, -0.0006, -0.0634, 0.032, 0.2663, -0.12, -0.0285, -0.1071, -0.2535, -0.1264],
  [0.4227, -0.1969, 0.0723, 0.5258, -0.6538, 0.2167, 0.295, -0.2817, 0.3836, -0.1471, -0.3072, 0.6007, -0.8144, 0.2222, -0.1298, 0.05, -0.1322, 0.061, 0.3273, 0.0587, -0.0273, -0.363, 0.2685, -0.1414],
]
// @data-end

// How far the vanishing point travels on its loop, in reference px, and how much the pointer steers it.
const ORBIT = [64, 40]
const STEER = 0.45

const VERT = `
attribute vec2 aPos;
uniform vec4 uBox;
uniform vec4 uView;
varying vec2 vP;
void main() {
  vP = mix(uBox.xy, uBox.zw, aPos);
  gl_Position = vec4((vP.x - uView.x) * uView.z, -(vP.y - uView.y) * uView.w, 0.0, 1.0);
}`

// The scene is drawn in light, not colour: each layer writes its light level (r) and lavender
// cast (g), blended over the layers behind, and a final pass maps light through the colour ramp.
// Soft edges and haze so fade through deep cobalt into the dark, as glowing light does.
const LIGHT = `
precision highp float;
uniform float uDither;
vec4 light(float q, float h, float a) {
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  return vec4(clamp(q + n * uDither, 0.0, 1.0), clamp(h + n * uDither, 0.0, 1.0), 0.0, a);
}`

// One tube body: an uneven capsule from the disc (radius R) to its far end near the vanishing
// point (radius R * s0), soft at the edges, lit along a stripe across its width.
const BODY_FRAG = `${LIGHT}
varying vec2 vP;
uniform vec2 uP;
uniform vec2 uF;
uniform vec4 uGeo;
uniform vec2 uTail;
uniform vec4 uB;
uniform vec3 uB2;
uniform vec4 uE;
uniform vec2 uPulse;
void main() {
  float R = uGeo.x, s0 = uGeo.y, blur = uGeo.z;
  vec2 D = uF - uP;
  float L2 = dot(D, D) + 1e-4;
  vec2 d = vP - uP;
  float t = dot(d, D) / L2;
  float tc = clamp(t, 0.0, 1.0);
  float rr = R * (1.0 + (s0 - 1.0) * tc);
  vec2 a = d - tc * D;
  float dist = length(a);
  float w = (D.x * a.y - D.y * a.x) / sqrt(L2) / rr;
  // deeper is softer, like a lens focused on the open ends
  float bw = (blur + uGeo.w * tc) / rr;
  float k = clamp((1.0 + bw - dist / rr) / (2.0 * bw), 0.0, 1.0);
  k = k * k * (3.0 - 2.0 * k);
  // a faint haze of scattered light around each body
  k = max(k, uTail.x * exp(-max(dist / rr - 1.0, 0.0) / uTail.y));
  float u = clamp(1.0 - t, 0.0, 1.0);
  float alpha = k * uE.z * clamp(u / 0.25, 0.0, 1.0);
  // the body starts at the disc: nothing of it shows behind the open end
  float nc = clamp((t * sqrt(L2) + 0.15 * R) / (0.4 * R), 0.0, 1.0);
  alpha *= nc * nc * (3.0 - 2.0 * nc);
  float sw = (w - uB.z) / max(uB.w, 0.05);
  float stripe = exp(-sw * sw);
  float sw2 = (w - uB2.y) / max(uB2.z, 0.05);
  float q = (uB.x + uB.y * stripe + uB2.x * exp(-sw2 * sw2)) * pow(max(u, 1e-4), uE.x);
  // the pulse: a band of light running from the far end out to the disc
  float bd = (t - uPulse.x) / 0.16;
  float band = exp(-bd * bd) * uPulse.y;
  q += band * (0.45 + 0.4 * stripe);
  alpha = max(alpha, k * band * nc * clamp(u / 0.1, 0.0, 1.0));
  if (alpha <= 0.002) discard;
  gl_FragColor = light(q, uE.y, alpha);
}`

// One disc: the open end, its light a fitted quartic field in the disc's own (turning) frame.
const DISC_FRAG = `${LIGHT}
varying vec2 vP;
uniform vec2 uP;
uniform vec4 uRot;
uniform vec4 uQ[5];
uniform vec3 uHq[2];
uniform vec3 uFx;
void main() {
  vec2 d = (vP - uP) / uRot.z;
  float r = length(d);
  float alpha = clamp((1.0 - r) * uRot.z / uFx.x + 0.5, 0.0, 1.0);
  if (alpha <= 0.0) discard;
  float x = uRot.x * d.x - uRot.y * d.y;
  float y = uRot.y * d.x + uRot.x * d.y;
  float x2 = x * x, y2 = y * y, xy = x * y;
  float r8 = (x2 + y2) * (x2 + y2);
  r8 *= r8;
  float q = dot(uQ[0], vec4(1.0, x, y, x2)) + dot(uQ[1], vec4(xy, y2, x2 * x, x2 * y))
    + dot(uQ[2], vec4(x * y2, y2 * y, x2 * x2, x2 * xy)) + dot(uQ[3], vec4(x2 * y2, xy * y2, y2 * y2, r8))
    + dot(uQ[4].xy, vec2(r8 * x, r8 * y));
  float h = dot(uHq[0], vec3(1.0, x, y)) + dot(uHq[1], vec3(x2, xy, y2));
  q = q * uFx.y + uFx.z;
  gl_FragColor = light(q, h, alpha);
}`

// The breathing glow: soft light added around each disc.
const GLOW_FRAG = `
precision highp float;
varying vec2 vP;
uniform vec2 uP;
uniform vec3 uG;
void main() {
  float r = length(vP - uP) / uG.x;
  float e = max(r - 0.9, 0.0) / 0.38;
  float g = exp(-e * e) * smoothstep(0.6, 1.0, r);
  gl_FragColor = vec4(g * uG.y, 0.0, 0.0, 0.0);
}`

const SCREEN_VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos;
  gl_Position = vec4(aPos * 2.0 - 1.0, 0.0, 1.0);
}`

// The light ramp: background, deep cobalt, cobalt, electric blue, periwinkle, highlight.
// The lavender cast warms the upper stops toward the tint.
const RAMP_FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uLight;
uniform vec3 uBg;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform vec3 uC4;
uniform vec3 uC5;
uniform vec3 uWarm;
void main() {
  vec4 L = texture2D(uLight, vUv);
  float s = clamp(L.r, 0.0, 1.0) * 5.0;
  vec3 c = mix(uBg, uC1, clamp(s, 0.0, 1.0));
  c = mix(c, uC2, clamp(s - 1.0, 0.0, 1.0));
  c = mix(c, uC3, clamp(s - 2.0, 0.0, 1.0));
  c = mix(c, uC4, clamp(s - 3.0, 0.0, 1.0));
  c = mix(c, uC5, clamp(s - 4.0, 0.0, 1.0));
  float w = 0.25 * clamp(s - 2.0, 0.0, 1.0) + 0.75 * clamp(s - 3.0, 0.0, 1.0) - 0.5 * clamp(s - 4.0, 0.0, 1.0);
  gl_FragColor = vec4(c + clamp(L.g, 0.0, 1.0) * w * uWarm, 1.0);
}`

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
  return s
}

type RGB = [number, number, number]

// Resolve any CSS colour (hex, rgb, oklch, color-mix...) to RGB in 0..1.
function readColor(css: string, ctx: CanvasRenderingContext2D | null): RGB {
  const hex = css.trim().match(/^#([\da-f]{3}|[\da-f]{6})$/i)
  if (hex) {
    const h = hex[1].length === 3 ? hex[1].replace(/./g, "$&$&") : hex[1]
    return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255]
  }
  if (!ctx) return [0, 0, 0]
  ctx.clearRect(0, 0, 1, 1)
  ctx.fillStyle = "#000" // ls:keep
  ctx.fillStyle = css
  ctx.fillRect(0, 0, 1, 1)
  const p = ctx.getImageData(0, 0, 1, 1).data
  return [p[0] / 255, p[1] / 255, p[2] / 255]
}

const mixc = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]

// The six ramp stops and the lavender offset, from the colour props.
function palette(color: string, highlight: string, shade: string, tint: string, background: string) {
  const probe = typeof document !== "undefined" ? document.createElement("canvas") : null
  if (probe) probe.width = probe.height = 1
  const ctx = probe ? probe.getContext("2d", { willReadFrequently: true }) : null
  const bg = readColor(background, ctx)
  const c2 = readColor(shade, ctx)
  const c3 = readColor(color, ctx)
  const c5 = readColor(highlight, ctx)
  const lav = readColor(tint, ctx)
  const c1 = mixc(bg, c2, 0.52)
  const c4 = mixc(c3, c5, 0.37)
  const warm: RGB = [lav[0] - c4[0], lav[1] - c4[1], lav[2] - c4[2]]
  return { stops: [bg, c1, c2, c3, c4, c5] as RGB[], warm }
}

// Critically damped spring, integrated implicitly so any frame time is stable.
type Spring = { x: number; v: number }
function step(s: Spring, target: number, dt: number, omega: number) {
  const k = 1 + 2 * dt * omega
  const oo = omega * omega
  const det = 1 / (k + dt * dt * oo)
  const x = (k * s.x + dt * s.v + dt * dt * oo * target) * det
  s.v = (s.v + dt * oo * (target - s.x)) * det
  s.x = x
}

// The fitted profile that tube (i, j) borrows: the 5 x 5 reference, centred on the middle tube.
function profile(i: number, j: number, rows: number, cols: number) {
  const pi = ((((i - Math.floor((rows - 1) / 2) + 2) % 5) + 5) % 5)
  const pj = ((((j - Math.floor((cols - 1) / 2) + 2) % 5) + 5) % 5)
  return pi * 5 + pj
}

type Tube = { x: number; y: number; prof: number; ring: number; phase: number }

function layout(rows: number, cols: number): Tube[] {
  const out: Tube[] = []
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const x = (j - (cols - 1) / 2) * PITCH
      const y = (i - (rows - 1) / 2) * PITCH
      out.push({ x, y, prof: profile(i, j, rows, cols), ring: Math.hypot(x, y) / PITCH, phase: ((i * 7 + j * 13) % 11) / 11 * TAU })
    }
  return out
}

// Scene state at loop phase ph (radians) with the pointer steer (sx, sy) in reference px.
// At ph = 0 with no steer it is exactly the fitted reference.
function scene(ph: number, sx: number, sy: number) {
  const vx = GLOBAL[0] + ORBIT[0] * Math.sin(ph) + sx
  const vy = GLOBAL[1] + ORBIT[1] * Math.sin(2 * ph) + sy
  const breath = 0.5 - 0.5 * Math.cos(2 * ph)
  return { vx, vy, breath, dvx: vx - GLOBAL[0], dvy: vy - GLOBAL[1] }
}

// How far each disc's light turns, radians: it follows the tube's angle to the vanishing point
// plus a slow sway of its own.
function lightTurn(t: Tube, vx: number, vy: number, ph: number) {
  const a0 = Math.atan2(t.y - GLOBAL[1], t.x - GLOBAL[0])
  const a1 = Math.atan2(t.y - vy, t.x - vx)
  let da = a1 - a0
  da = Math.atan2(Math.sin(da), Math.cos(da))
  const d = Math.hypot(t.x - vx, t.y - vy)
  const wgt = d / (d + PITCH * 0.6)
  return 1.1 * da * wgt + 0.35 * (Math.sin(ph + t.phase) - Math.sin(t.phase))
}

// The click pulse: where the band is along tube t (0 = disc, 1 = far end) and its strength,
// and how brightly the disc flashes when it arrives. tau in seconds since the click.
function pulseAt(t: Tube, tau: number) {
  if (tau < 0 || tau > 3) return { pos: 2, amp: 0, flash: 0 }
  const local = tau - t.ring * 0.16
  const pos = 1.15 - local * 1.9
  const amp = local > 0 ? Math.exp(-local * 0.9) : 0
  const arrive = (1.15 / 1.9)
  const flash = Math.exp(-Math.pow((local - arrive) / 0.18, 2)) * 0.9
  return { pos, amp, flash }
}

/** A grid of glowing electric-blue tubes seen end-on, extruded toward a drifting vanishing point. */
export function TubeGrid({
  children,
  rows = 5,
  cols = 5,
  color = "#3644f2",
  highlight = "#e0eafd",
  shade = "#0511b7",
  tint = "#8c80fc",
  background = "#000000",
  speed = 1,
  glow = 1,
  interactive = true,
  label = "Tube grid",
  className,
  style,
  onPointerMove,
  onPointerLeave,
  onPointerDown,
  ...props
}: TubeGridProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const [fallback, setFallback] = React.useState(false)
  const pointer = React.useRef({ x: 0, y: 0, on: 0, click: -1 })
  const kick = React.useRef<() => void>(() => {})
  const nr = Math.max(1, Math.min(15, Math.round(rows)))
  const nc = Math.max(1, Math.min(15, Math.round(cols)))

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || fallback) return
    const gl = canvas.getContext("webgl", { alpha: false, antialias: false, premultipliedAlpha: false })
    if (!gl) {
      setFallback(true)
      return
    }
    const vs = compile(gl, gl.VERTEX_SHADER, VERT)
    const vsScreen = compile(gl, gl.VERTEX_SHADER, SCREEN_VERT)
    const made: WebGLShader[] = [vs, vsScreen]
    const link = (src: string, v = vs) => {
      const fs = compile(gl, gl.FRAGMENT_SHADER, src)
      made.push(fs)
      const p = gl.createProgram()!
      gl.attachShader(p, v)
      gl.attachShader(p, fs)
      gl.bindAttribLocation(p, 0, "aPos")
      gl.linkProgram(p)
      return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null
    }
    const pBody = link(BODY_FRAG)
    const pDisc = link(DISC_FRAG)
    const pGlow = link(GLOW_FRAG)
    const pRamp = link(RAMP_FRAG, vsScreen)
    if (!pBody || !pDisc || !pGlow || !pRamp) {
      setFallback(true)
      return
    }
    // The light buffer: half float where the device can render to it, else dithered 8 bit.
    const hf = gl.getExtension("OES_texture_half_float")
    gl.getExtension("EXT_color_buffer_half_float")
    const tex = gl.createTexture()
    const fbo = gl.createFramebuffer()
    let texType: number = hf ? hf.HALF_FLOAT_OES : gl.UNSIGNED_BYTE
    const allocate = (w: number, h: number) => {
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, texType, null)
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
      if (texType !== gl.UNSIGNED_BYTE && gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        texType = gl.UNSIGNED_BYTE
        allocate(w, h)
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    }
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

    const locs = (p: WebGLProgram, names: string[]) => {
      const o: Record<string, WebGLUniformLocation | null> = {}
      for (const n of names) o[n] = gl.getUniformLocation(p, n)
      return o
    }
    const rampNames = ["uBg", "uC1", "uC2", "uC3", "uC4", "uC5", "uWarm"]
    const U = {
      body: locs(pBody, ["uBox", "uView", "uP", "uF", "uGeo", "uTail", "uB", "uB2", "uE", "uPulse", "uDither"]),
      disc: locs(pDisc, ["uBox", "uView", "uP", "uRot", "uQ", "uHq", "uFx", "uDither"]),
      glow: locs(pGlow, ["uBox", "uView", "uP", "uG"]),
      ramp: locs(pRamp, ["uLight", ...rampNames]),
    }
    const pal = palette(color, highlight, shade, tint, background)
    gl.useProgram(pRamp)
    pal.stops.forEach((c, i) => gl.uniform3f(U.ramp[rampNames[i]], c[0], c[1], c[2]))
    gl.uniform3f(U.ramp.uWarm, pal.warm[0], pal.warm[1], pal.warm[2])
    gl.uniform1i(U.ramp.uLight, 0)
    // Disc coefficients are constant: pack them once.
    const discQ = DISC.map((d) => {
      const a = new Float32Array(20)
      a.set(d.slice(0, 18))
      return a
    })
    const discH = DISC.map((d) => new Float32Array(d.slice(18, 24)))

    const tubes = layout(nr, nc)
    const order = tubes.map((_, i) => i)
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const moving = !reduce && speed > 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let cssW = 0, cssH = 0, cw = 0, ch = 0, k = 1
    const spanX = (nc - 1) * PITCH + 2 * RADIUS + 2 * MARGIN
    const spanY = (nr - 1) * PITCH + 2 * RADIUS + 2 * MARGIN
    const resize = () => {
      const r = canvas.getBoundingClientRect()
      cssW = r.width
      cssH = r.height
      cw = Math.max(1, Math.round(r.width * dpr))
      ch = Math.max(1, Math.round(r.height * dpr))
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw
        canvas.height = ch
      }
      k = Math.max(spanX / Math.max(cssW, 1), spanY / Math.max(cssH, 1))
      allocate(cw, ch)
      gl.viewport(0, 0, cw, ch)
      kick.current()
    }
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()

    const sx: Spring = { x: 0, v: 0 }
    const sy: Spring = { x: 0, v: 0 }
    let raf = 0
    let visible = !document.hidden
    let onScreen = true
    let last = -1
    let clock = 0
    const start = performance.now()
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting
      kick.current()
    })
    io.observe(canvas)
    const vis = () => {
      visible = !document.hidden
      last = -1
      kick.current()
    }
    document.addEventListener("visibilitychange", vis)

    const [, , s0, blur, gam, blur1, tailA, tailW] = GLOBAL

    function frame(now: number) {
      raf = 0
      if (cssW < 1 || cssH < 1 || !gl) return
      const dt = last < 0 ? 0 : Math.min(Math.max(now - last, 0) / 1000, 1 / 20)
      last = now
      // The orbit follows wall time, so a dropped frame never slows it down.
      if (moving) clock = ((now - start) / 1000) * speed
      const ph = (TAU * (((clock % LOOP) + LOOP) % LOOP)) / LOOP
      const p = pointer.current
      const live = interactive && !reduce
      const on = live ? p.on : 0
      step(sx, on ? (p.x - cssW / 2) * k * STEER : 0, dt, 4)
      step(sy, on ? (p.y - cssH / 2) * k * STEER : 0, dt, 4)
      const S = scene(ph, sx.x, sy.x)
      const tau = live && p.click >= 0 ? (now - p.click) / 1000 : -1
      const breath = S.breath * Math.max(0, glow)

      const Wr = cssW * k, Hr = cssH * k
      const view = [0, 0, 2 / Wr, 2 / Hr]
      const pxRef = k / dpr
      const dither = texType === gl.UNSIGNED_BYTE ? 1 / 255 : 0
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo)
      gl.enable(gl.BLEND)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)

      // Bodies, farthest from the vanishing point first: a tube nearer the axis is nearer the
      // camera wherever two bodies cross.
      order.sort((a, b) => Math.hypot(tubes[b].x - S.vx, tubes[b].y - S.vy) - Math.hypot(tubes[a].x - S.vx, tubes[a].y - S.vy))
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
      gl.useProgram(pBody)
      const ub = U.body
      gl.uniform4f(ub.uView, view[0], view[1], view[2], view[3])
      gl.uniform1f(ub.uDither, dither)
      // The discs sit still while the far ends swing, with a touch of parallax.
      const parX = -S.dvx * 0.05, parY = -S.dvy * 0.05
      for (const idx of order) {
        const t = tubes[idx]
        const b = BODY[t.prof]
        const px = t.x + parX, py = t.y + parY
        const sk = 1 - (1 - s0) * b[6]
        const fx = S.vx + (px - S.vx) * sk, fy = S.vy + (py - S.vy) * sk
        const m = RADIUS * (1 + tailW * 3.4) + blur * 2 + blur1
        gl.uniform4f(ub.uBox, Math.min(px, fx) - m, Math.min(py, fy) - m, Math.max(px, fx) + m, Math.max(py, fy) + m)
        gl.uniform2f(ub.uP, px, py)
        gl.uniform2f(ub.uF, fx, fy)
        gl.uniform4f(ub.uGeo, RADIUS, sk, blur, blur1)
        gl.uniform2f(ub.uTail, tailA, Math.max(tailW, 0.02))
        const sway = 0.12 * (Math.sin(ph + t.phase) - Math.sin(t.phase))
        gl.uniform4f(ub.uB, b[0] * (1 + 0.05 * breath), b[1] * (1 + 0.12 * breath), b[2] + sway, b[3])
        gl.uniform3f(ub.uB2, b[8] * (1 + 0.12 * breath), b[9] - sway, b[10])
        gl.uniform4f(ub.uE, gam * b[7], b[4], b[5], 0)
        const pu = pulseAt(t, tau)
        gl.uniform2f(ub.uPulse, pu.pos, pu.amp)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      }

      // Breathing glow, added around the discs.
      if (breath > 0.002) {
        gl.blendFunc(gl.ONE, gl.ONE)
        gl.useProgram(pGlow)
        gl.uniform4f(U.glow.uView, view[0], view[1], view[2], view[3])
        for (const t of tubes) {
          const px = t.x + parX, py = t.y + parY, m = RADIUS * 2
          gl.uniform4f(U.glow.uBox, px - m, py - m, px + m, py + m)
          gl.uniform2f(U.glow.uP, px, py)
          gl.uniform3f(U.glow.uG, RADIUS, 0.07 * breath, 0)
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
        }
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
      }

      gl.useProgram(pDisc)
      const ud = U.disc
      gl.uniform4f(ud.uView, view[0], view[1], view[2], view[3])
      gl.uniform1f(ud.uDither, dither)
      for (const t of tubes) {
        const px = t.x + parX, py = t.y + parY, m = RADIUS + 2
        const a = lightTurn(t, S.vx, S.vy, ph)
        gl.uniform4f(ud.uBox, px - m, py - m, px + m, py + m)
        gl.uniform2f(ud.uP, px, py)
        gl.uniform4f(ud.uRot, Math.cos(a), Math.sin(a), RADIUS, 0)
        gl.uniform4fv(ud.uQ, discQ[t.prof])
        gl.uniform3fv(ud.uHq, discH[t.prof])
        const fl = pulseAt(t, tau).flash
        gl.uniform3f(ud.uFx, Math.max(1.4, pxRef * 1.1), 1 - 0.3 * fl, 0.03 * breath + 0.55 * fl)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      }

      // Light through the colour ramp onto the canvas.
      gl.bindFramebuffer(gl.FRAMEBUFFER, null)
      gl.disable(gl.BLEND)
      gl.useProgram(pRamp)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)

      const pulsing = tau >= 0 && tau < 3
      const settled = Math.abs(sx.v) + Math.abs(sy.v) + Math.abs(sx.x - (on ? (p.x - cssW / 2) * k * STEER : 0)) < 1e-2
      if (visible && onScreen && (moving || pulsing || !settled)) raf = requestAnimationFrame(frame)
    }
    kick.current = () => {
      if (visible && onScreen && !raf) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    const lost = (e: Event) => {
      e.preventDefault()
      setFallback(true)
    }
    canvas.addEventListener("webglcontextlost", lost)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      document.removeEventListener("visibilitychange", vis)
      kick.current = () => {}
      canvas.removeEventListener("webglcontextlost", lost)
      for (const p of [pBody, pDisc, pGlow, pRamp]) gl.deleteProgram(p)
      gl.deleteTexture(tex)
      gl.deleteFramebuffer(fbo)
      for (const s of made) gl.deleteShader(s)
      gl.deleteBuffer(buf)
    }
  }, [nr, nc, color, highlight, shade, tint, background, speed, glow, interactive, fallback])

  const track = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = rootRef.current?.getBoundingClientRect()
    if (!r) return
    pointer.current.x = e.clientX - r.left
    pointer.current.y = e.clientY - r.top
    pointer.current.on = 1
    kick.current()
  }

  return (
    <div
      ref={rootRef}
      role={children ? undefined : "img"}
      aria-label={children ? undefined : label}
      className={className}
      style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background, ...style }}
      onPointerMove={(e) => {
        if (interactive) track(e)
        onPointerMove?.(e)
      }}
      onPointerDown={(e) => {
        if (interactive) {
          track(e)
          pointer.current.click = performance.now()
          kick.current()
        }
        onPointerDown?.(e)
      }}
      onPointerLeave={(e) => {
        pointer.current.on = 0
        kick.current()
        onPointerLeave?.(e)
      }}
      {...props}
    >
      {fallback ? (
        <Fallback rows={nr} cols={nc} color={color} highlight={highlight} shade={shade} tint={tint} background={background} />
      ) : (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", pointerEvents: "none" }}
        />
      )}
      {children ? (
        <div style={{ position: "relative", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {children}
        </div>
      ) : null}
    </div>
  )
}

// No WebGL: the same model drawn once on the CPU into a 2D canvas (the resting frame, still).
function Fallback({ rows, cols, color, highlight, shade, tint, background }: { rows: number; cols: number; color: string; highlight: string; shade: string; tint: string; background: string }) {
  const ref = React.useRef<HTMLCanvasElement>(null)
  React.useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    const pal = palette(color, highlight, shade, tint, background)
    const st = pal.stops
    const ramp = (q: number, h: number, out: number[]) => {
      const s = Math.min(Math.max(q, 0), 1) * 5
      const i = Math.min(4, Math.floor(s))
      const f = s - i
      const w = 0.25 * Math.min(Math.max(s - 2, 0), 1) + 0.75 * Math.min(Math.max(s - 3, 0), 1) - 0.5 * Math.min(Math.max(s - 4, 0), 1)
      const hh = Math.min(Math.max(h, 0), 1) * w
      for (let c = 0; c < 3; c++) out[c] = st[i][c] + (st[i + 1][c] - st[i][c]) * f + hh * pal.warm[c]
    }
    const tubes = layout(rows, cols)
    const [vx, vy, s0, blur, gam, blur1, tailA, tailW] = GLOBAL
    const draw = () => {
      const r = canvas.getBoundingClientRect()
      const scale = Math.min(1, 420 / Math.max(r.width, r.height, 1))
      const W = Math.max(1, Math.round(r.width * scale)), H = Math.max(1, Math.round(r.height * scale))
      canvas.width = W
      canvas.height = H
      const spanX = (cols - 1) * PITCH + 2 * RADIUS + 2 * MARGIN
      const spanY = (rows - 1) * PITCH + 2 * RADIUS + 2 * MARGIN
      const k = Math.max(spanX / W, spanY / H)
      const img = ctx.createImageData(W, H)
      // light (q) and lavender (h) per pixel, blended layer over layer, then through the ramp
      const buf = new Float32Array(W * H * 2)
      const col = [0, 0, 0]
      const order = tubes.map((_, i) => i).sort((a, b) => Math.hypot(tubes[b].x - vx, tubes[b].y - vy) - Math.hypot(tubes[a].x - vx, tubes[a].y - vy))
      const box = (x0: number, y0: number, x1: number, y1: number, fn: (x: number, y: number, n: number) => void) => {
        const a0 = Math.max(0, Math.floor(x0 / k + W / 2)), a1 = Math.min(W - 1, Math.ceil(x1 / k + W / 2))
        const b0 = Math.max(0, Math.floor(y0 / k + H / 2)), b1 = Math.min(H - 1, Math.ceil(y1 / k + H / 2))
        for (let yy = b0; yy <= b1; yy++) for (let xx = a0; xx <= a1; xx++) fn((xx + 0.5 - W / 2) * k, (yy + 0.5 - H / 2) * k, yy * W + xx)
      }
      for (const idx of order) {
        const t = tubes[idx]
        const b = BODY[t.prof]
        const sk = 1 - (1 - s0) * b[6]
        const fx = vx + (t.x - vx) * sk, fy = vy + (t.y - vy) * sk
        const Dx = fx - t.x, Dy = fy - t.y, L2 = Dx * Dx + Dy * Dy + 1e-4, L = Math.sqrt(L2)
        const m = RADIUS * (1 + tailW * 3.4) + blur * 2 + blur1
        box(Math.min(t.x, fx) - m, Math.min(t.y, fy) - m, Math.max(t.x, fx) + m, Math.max(t.y, fy) + m, (x, y, n) => {
          const dx = x - t.x, dy = y - t.y
          const tt = (dx * Dx + dy * Dy) / L2
          const tc = Math.min(Math.max(tt, 0), 1)
          const rr = RADIUS * (1 + (sk - 1) * tc)
          const ax = dx - tc * Dx, ay = dy - tc * Dy
          const dist = Math.hypot(ax, ay)
          const w = (Dx * ay - Dy * ax) / L / rr
          const bw = (blur + blur1 * tc) / rr
          let kk = Math.min(Math.max((1 + bw - dist / rr) / (2 * bw), 0), 1)
          kk = kk * kk * (3 - 2 * kk)
          kk = Math.max(kk, tailA * Math.exp(-Math.max(dist / rr - 1, 0) / Math.max(tailW, 0.02)))
          const u = Math.min(Math.max(1 - tt, 0), 1)
          let nc = Math.min(Math.max((tt * L + 0.15 * RADIUS) / (0.4 * RADIUS), 0), 1)
          nc = nc * nc * (3 - 2 * nc)
          const alpha = kk * b[5] * Math.min(u / 0.25, 1) * nc
          if (alpha <= 0) return
          const q = (b[0] + b[1] * Math.exp(-Math.pow((w - b[2]) / Math.max(b[3], 0.05), 2)) + b[8] * Math.exp(-Math.pow((w - b[9]) / Math.max(b[10], 0.05), 2))) * Math.pow(u, gam * b[7])
          buf[n * 2] += (q - buf[n * 2]) * alpha
          buf[n * 2 + 1] += (b[4] - buf[n * 2 + 1]) * alpha
        })
      }
      for (const t of tubes) {
        const d = DISC[t.prof]
        const m = RADIUS + 2
        box(t.x - m, t.y - m, t.x + m, t.y + m, (px, py, n) => {
          const x = (px - t.x) / RADIUS, y = (py - t.y) / RADIUS
          const r = Math.hypot(x, y)
          const alpha = Math.min(Math.max(((1 - r) * RADIUS) / Math.max(1.4, k) + 0.5, 0), 1)
          if (alpha <= 0) return
          const x2 = x * x, y2 = y * y, xy = x * y, r8 = Math.pow(x2 + y2, 4)
          const B = [1, x, y, x2, xy, y2, x2 * x, x2 * y, x * y2, y2 * y, x2 * x2, x2 * xy, x2 * y2, xy * y2, y2 * y2, r8, r8 * x, r8 * y]
          let q = 0
          for (let i = 0; i < 18; i++) q += d[i] * B[i]
          let h = 0
          for (let i = 0; i < 6; i++) h += d[18 + i] * B[i]
          buf[n * 2] += (q - buf[n * 2]) * alpha
          buf[n * 2 + 1] += (h - buf[n * 2 + 1]) * alpha
        })
      }
      for (let n = 0; n < W * H; n++) {
        ramp(buf[n * 2], buf[n * 2 + 1], col)
        img.data[n * 4] = col[0] * 255
        img.data[n * 4 + 1] = col[1] * 255
        img.data[n * 4 + 2] = col[2] * 255
        img.data[n * 4 + 3] = 255
      }
      ctx.putImageData(img, 0, 0)
    }
    const ro = new ResizeObserver(draw)
    ro.observe(canvas)
    return () => ro.disconnect()
  }, [rows, cols, color, highlight, shade, tint, background])
  return <canvas ref={ref} aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />
}

export default TubeGrid
