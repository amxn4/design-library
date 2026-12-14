"use client";

import * as React from "react";

/* ---------- geometry helpers (24×24 grid) ---------- */
const c = (x: number, y: number, r: number) =>
  `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
const rr = (x: number, y: number, w: number, h: number, r = 2) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;

/** [white strokes, red accent strokes] */
type Glyph = [string[], string[]];

const HEART = "M12 20s-7.5-4.6-7.5-10A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 7.5 3c0 5.4-7.5 10-7.5 10z";
const SHIELD = "M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z";
const SPEAKER = "M4 9h4l5-4v14l-5-4H4z";

export const GLASS_ICONS = {
  // — interface
  home: [["M3 11 12 4l9 7", "M5 10v10h14V10"], ["M10 20v-5h4v5"]],
  search: [[c(11, 11, 6.5)], ["M16 16l4.5 4.5"]],
  user: [[c(12, 8, 4)], ["M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"]],
  users: [[c(9, 8, 3.5), "M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"], [c(17, 9, 2.5), "M17.5 14c2.4.3 4 2 4 5"]],
  sliders: [["M4 6h10", "M4 12h4", "M12 12h8", "M4 18h12"], [c(16, 6, 2), c(10, 12, 2), c(18, 18, 2)]],
  bell: [["M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"], ["M10 21h4"]],
  mail: [[rr(3, 5, 18, 14, 2)], ["M3.5 6.5 12 13l8.5-6.5"]],
  phone: [["M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"], ["M15 3a6 6 0 0 1 6 6"]],
  chat: [["M4 5h16v11H9l-5 4z"], ["M8 9h8", "M8 12h5"]],
  calendar: [[rr(3, 5, 18, 16, 2), "M3 10h18", "M8 3v4", "M16 3v4"], ["M8 14h3v3H8z"]],
  clock: [[c(12, 12, 9)], ["M12 7v5l3 2"]],
  heart: [[HEART], ["M8.5 10.5a2 2 0 0 1 2-2"]],
  star: [["M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3l-5.5 2.9 1-6.2L3 9.6l6.2-.9z"], [c(12, 12, 1.2)]],
  bookmark: [["M6 3h12v18l-6-4-6 4z"], ["M9 8h6"]],
  tag: [["M3 12V4h8l10 10-8 8z"], [c(7.5, 8.5, 1.5)]],
  menu: [["M4 6h16", "M4 18h16"], ["M4 12h10"]],
  grid: [[rr(4, 4, 7, 7, 1.5), rr(13, 4, 7, 7, 1.5), rr(4, 13, 7, 7, 1.5)], [rr(13, 13, 7, 7, 1.5)]],
  list: [["M9 6h11", "M9 12h11", "M9 18h11"], [c(5, 6, 1), c(5, 12, 1), c(5, 18, 1)]],
  filter: [["M3 5h18l-7 8v6l-4 2v-8z"], ["M7 5l3.5 4"]],
  refresh: [["M20 12a8 8 0 1 1-2.3-5.7"], ["M20 4v5h-5"]],
  share: [[c(6, 12, 2.5), c(18, 6, 2.5), c(18, 18, 2.5)], ["M8.3 10.8l7.4-3.6", "M8.3 13.2l7.4 3.6"]],
  send: [["M21 3 3 10l7 3 3 7z"], ["M10 13l5-5"]],
  plus: [[c(12, 12, 9)], ["M12 8v8", "M8 12h8"]],
  minus: [[c(12, 12, 9)], ["M8 12h8"]],
  check: [[c(12, 12, 9)], ["M8 12.5l3 3 5-6"]],
  close: [[c(12, 12, 9)], ["M9 9l6 6", "M15 9l-6 6"]],
  info: [[c(12, 12, 9)], ["M12 11v6", "M12 7.5v.01"]],
  alert: [["M12 3 2 20h20z"], ["M12 10v4", "M12 17v.01"]],
  help: [[c(12, 12, 9)], ["M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7", "M12 17v.01"]],
  edit: [["M4 20l1-4L16 5l3 3L8 19z"], ["M14 7l3 3"]],
  trash: [["M4 7h16", "M6 7l1 14h10l1-14", "M9 7V4h6v3"], ["M10 11v6", "M14 11v6"]],
  copy: [[rr(8, 8, 13, 13, 2)], ["M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"]],
  clipboard: [[rr(5, 4, 14, 18, 2)], ["M9 2h6v4H9z", "M9 13l2 2 4-4"]],
  link: [["M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"], ["M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"]],
  download: [["M4 17v3h16v-3"], ["M12 3v12", "M7 10l5 5 5-5"]],
  upload: [["M4 17v3h16v-3"], ["M12 15V3", "M7 8l5-5 5 5"]],
  login: [["M15 4h4v16h-4"], ["M10 8l4 4-4 4", "M14 12H4"]],
  logout: [["M9 4H5v16h4"], ["M14 8l4 4-4 4", "M18 12H9"]],
  eye: [["M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"], [c(12, 12, 3)]],
  "eye-off": [["M9.9 5.2A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.8", "M6.5 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7c1.7 0 3.2-.4 4.5-1.1"], ["M4 4l16 16"]],
  inbox: [["M3 13l3-9h12l3 9v7H3z"], ["M3 13h5l1 3h6l1-3h5"]],
  archive: [[rr(2, 3, 20, 5, 1), "M4 8v13h16V8"], ["M10 12h4"]],
  folder: [["M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"], ["M3 10h18"]],
  file: [["M6 3h8l5 5v13H6z", "M14 3v5h5"], ["M9 13h6", "M9 17h4"]],
  layers: [["M12 3 2 8l10 5 10-5z", "M2 12l10 5 10-5"], ["M2 16l10 5 10-5"]],
  sparkles: [["M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"], ["M19 3v4", "M17 5h4"]],
  // — commerce & business
  cart: [["M2 3h3l2.5 12h11l2-8H6"], [c(9, 20, 1.3), c(17, 20, 1.3)]],
  bag: [["M5 8h14l-1 13H6z"], ["M9 8V6a3 3 0 0 1 6 0v2"]],
  card: [[rr(2, 5, 20, 14, 2), "M2 10h20"], ["M6 15h4"]],
  wallet: [["M19 7V5H5a2 2 0 0 0 0 4h15v11H5a2 2 0 0 1-2-2V7"], ["M16 14h2"]],
  dollar: [[c(12, 12, 9)], ["M15 9a3 3 0 0 0-3-1.5c-1.7 0-3 .8-3 2s1.3 1.8 3 2 3 .8 3 2-1.3 2-3 2a3 3 0 0 1-3-1.5", "M12 6v1.5", "M12 16.5V18"]],
  percent: [[c(7, 7, 2.5), c(17, 17, 2.5)], ["M19 5 5 19"]],
  gift: [[rr(3, 8, 18, 4, 1), "M5 12v9h14v-9", "M12 8v13"], ["M12 8C10 4 7 4 7 6s3 2 5 2", "M12 8c2-4 5-4 5-2s-3 2-5 2"]],
  briefcase: [[rr(3, 7, 18, 13, 2), "M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"], ["M3 13h18"]],
  "chart-bar": [["M3 21h18", "M6 17v-5", "M11 17V7"], ["M16 17V9"]],
  "chart-line": [["M3 3v18h18"], ["M7 15l4-4 3 3 6-7"]],
  pie: [["M12 3a9 9 0 1 0 9 9h-9z"], ["M15 3.5A9 9 0 0 1 20.5 9H15z"]],
  "trend-up": [["M3 17l6-6 4 4 8-8"], ["M15 7h6v6"]],
  "trend-down": [["M3 7l6 6 4-4 8 8"], ["M15 17h6v-6"]],
  target: [[c(12, 12, 9), c(12, 12, 5)], [c(12, 12, 1.5)]],
  award: [[c(12, 9, 6)], ["M8.5 14 7 22l5-3 5 3-1.5-8"]],
  crown: [["M3 7l4 5 5-7 5 7 4-5-2 12H5z"], ["M5 21h14"]],
  diamond: [["M6 3h12l4 6-10 12L2 9z", "M2 9h20"], ["M9 3l3 18 3-18"]],
  rocket: [["M12 15l-3-3c1.5-5 5-8 11-8 0 6-3 9.5-8 11z", "M9 12H5l2-4h4", "M12 15v4l4-2v-4", c(15, 9, 1.5)], ["M5 19c0-2 1-3 2.5-3.5"]],
  qr: [[rr(3, 3, 7, 7, 1), rr(14, 3, 7, 7, 1), rr(3, 14, 7, 7, 1)], ["M14 14h3v3h-3z", "M20 14v.01", "M14 20h7", "M20 17v3"]],
  barcode: [["M3 5v14", "M10 5v14", "M17 5v14", "M21 5v14"], ["M7 5v14", "M14 5v14"]],
  scan: [["M3 8V3h5", "M16 3h5v5", "M21 16v5h-5", "M8 21H3v-5"], ["M3 12h18"]],
  // — media
  image: [[rr(3, 4, 18, 16, 2), "M3 17l5-5 4 4 3-3 6 6"], [c(15.5, 9, 1.5)]],
  camera: [["M3 8h4l2-3h6l2 3h4v12H3z"], [c(12, 13, 3.5)]],
  video: [[rr(2, 6, 13, 12, 2)], ["M15 10l7-4v12l-7-4"]],
  mic: [[rr(9, 3, 6, 11, 3), "M5 11a7 7 0 0 0 14 0", "M12 18v3"], ["M9 21h6"]],
  music: [["M9 18V5l11-2v13"], [c(6.5, 18, 2.5), c(17.5, 16, 2.5)]],
  play: [[c(12, 12, 9)], ["M10 8.5v7l6-3.5z"]],
  pause: [[c(12, 12, 9)], ["M10 9v6", "M14 9v6"]],
  headphones: [["M3 18v-6a9 9 0 0 1 18 0v6"], [rr(3, 14, 4, 7, 1.5), rr(17, 14, 4, 7, 1.5)]],
  volume: [[SPEAKER], ["M16 9a4 4 0 0 1 0 6", "M18.5 6.5a8 8 0 0 1 0 11"]],
  mute: [[SPEAKER], ["M17 9l5 6", "M22 9l-5 6"]],
  palette: [["M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z"], [c(7.5, 11, 1), c(10, 7, 1), c(15, 7.5, 1)]],
  // — devices & tech
  monitor: [[rr(2, 3, 20, 14, 2), "M8 21h8", "M12 17v4"], ["M6 13l3-3 2 2 4-4"]],
  laptop: [[rr(4, 4, 16, 11, 1.5), "M2 19h20"], ["M10 19h4"]],
  smartphone: [[rr(6, 2, 12, 20, 2.5)], ["M11 18h2"]],
  tablet: [[rr(4, 2, 16, 20, 2.5)], ["M11 18h2"]],
  printer: [["M6 9V3h12v6", rr(2, 9, 20, 8, 2), "M6 14h12v7H6z"], [c(18, 12.5, 1)]],
  code: [["M8 7l-5 5 5 5", "M16 7l5 5-5 5"], ["M14 4l-4 16"]],
  terminal: [[rr(2, 4, 20, 16, 2)], ["M6 9l3 3-3 3", "M12 15h6"]],
  database: [["M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z", "M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6"], ["M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"]],
  server: [[rr(3, 3, 18, 8, 2), rr(3, 13, 18, 8, 2)], [c(7, 7, 1), c(7, 17, 1)]],
  cpu: [[rr(6, 6, 12, 12, 2), "M9 2v4", "M15 2v4", "M9 18v4", "M15 18v4", "M2 9h4", "M2 15h4", "M18 9h4", "M18 15h4"], [rr(10, 10, 4, 4, 0.5)]],
  cloud: [["M7 18a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.5 1.5A4 4 0 0 1 17.5 18z"], ["M10 14h4"]],
  wifi: [["M2 8.5a15 15 0 0 1 20 0", "M5 12a10 10 0 0 1 14 0"], ["M8.5 15.5a5 5 0 0 1 7 0", c(12, 19, 1)]],
  bluetooth: [[], ["M7 7l10 10-5 4V3l5 4L7 17"]],
  battery: [[rr(2, 7, 18, 10, 2), "M22 11v2"], ["M5 10h8v4H5z"]],
  plug: [["M9 2v5", "M15 2v5", "M6 7h12v4a6 6 0 0 1-12 0z", "M12 17v5"], ["M10 11h4"]],
  power: [["M6.3 6.3a8 8 0 1 0 11.4 0"], ["M12 2v9"]],
  bolt: [[], ["M13 2 4 14h7l-1 8 9-12h-7z"]],
  // — low-voltage & security
  router: [[rr(2, 13, 20, 7, 2), "M6 13l-2-6", "M18 13l2-6"], [c(7, 16.5, 1), c(11, 16.5, 1)]],
  network: [[rr(9, 2, 6, 5, 1), rr(2, 17, 6, 5, 1), rr(16, 17, 6, 5, 1)], ["M12 7v5", "M5 17v-5h14v5"]],
  ethernet: [[rr(5, 3, 14, 12, 2), "M10 15v6", "M14 15v6"], ["M8 7v3", "M11 7v3", "M13 7v3", "M16 7v3"]],
  rack: [[rr(5, 2, 14, 20, 1.5), "M5 7h14", "M5 12h14", "M5 17h14"], ["M14 9.5h2", "M14 14.5h2"]],
  antenna: [["M12 10v11", "M8 21h8", c(12, 10, 1.5)], ["M8.5 6.5a5 5 0 0 1 7 0", "M5.5 3.5a9.2 9.2 0 0 1 13 0"]],
  fiber: [["M3 12h5", "M16 12h5", "M3 7c3 0 4 3 5 5", "M3 17c3 0 4-3 5-5"], [c(12, 12, 3)]],
  cctv: [["M3 8l13-4 2 6-13 4z", "M7 13l1 3", "M18 10l3-1", "M5 15v5", "M3 20h4"], [c(13, 8, 1)]],
  "dome-camera": [["M4 5h16", "M3 9h18", "M5 9a7 7 0 0 0 14 0"], [c(12, 12, 2.5)]],
  "motion-sensor": [[c(12, 12, 2)], ["M8 8a5.7 5.7 0 0 0 0 8", "M16 8a5.7 5.7 0 0 1 0 8", "M5 5a10 10 0 0 0 0 14", "M19 5a10 10 0 0 1 0 14"]],
  intercom: [[rr(6, 2, 12, 20, 2), c(12, 8, 2.5)], [c(10, 15, 1), c(14, 15, 1), "M10 18.5h4"]],
  keypad: [[rr(5, 2, 14, 20, 2)], [c(9, 7, 1), c(12, 7, 1), c(15, 7, 1), c(9, 11, 1), c(12, 11, 1), c(15, 11, 1), c(9, 15, 1), c(12, 15, 1), c(15, 15, 1)]],
  "access-card": [[rr(3, 7, 12, 14, 2), "M6 11h6"], ["M18 7a6 6 0 0 1 0 8", "M20.5 4.5a9.5 9.5 0 0 1 0 13"]],
  "id-card": [[rr(2, 5, 20, 14, 2), "M14 10h5", "M14 14h4"], [c(8, 11, 2), "M5 16a3 3 0 0 1 6 0"]],
  fingerprint: [["M7 18a10 10 0 0 1-1-5 6 6 0 0 1 12 0", "M10 20a14 14 0 0 1-1-7 3 3 0 0 1 6 0c0 2 0 4 .5 6"], ["M12 13c0 3 .5 6 1.5 8", "M4 9a9 9 0 0 1 16 0"]],
  door: [["M5 21V3h11v18", "M3 21h18"], [c(13, 12, 1)]],
  lock: [[rr(4, 10, 16, 11, 2), "M8 10V7a4 4 0 0 1 8 0v3"], ["M12 14v3"]],
  unlock: [[rr(4, 10, 16, 11, 2), "M8 10V7a4 4 0 0 1 7.5-2"], ["M12 14v3"]],
  key: [[c(8, 15, 4.5), "M11.5 11.5 20 3"], ["M17 6l2.5 2.5", "M14.5 8.5l2 2"]],
  shield: [[SHIELD], ["M9 12h6"]],
  "shield-check": [[SHIELD], ["M8.5 12l2.5 2.5 4.5-5"]],
  fire: [["M12 22a7 7 0 0 0 7-7c0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-3 2-5 5-5 8a7 7 0 0 0 7 7z"], ["M12 22a3 3 0 0 0 3-3c0-2-1.5-3-3-5-1.5 2-3 3-3 5a3 3 0 0 0 3 3z"]],
  "smoke-detector": [[rr(3, 4, 18, 5, 1.5), "M5 9a7 7 0 0 0 14 0"], [c(12, 12.5, 1.5), "M8 20c1-1 3-1 4 0s3 1 4 0"]],
  siren: [["M7 18v-6a5 5 0 0 1 10 0v6", "M4 18h16v3H4z"], ["M12 2v2", "M4.5 5.5 6 7", "M19.5 5.5 18 7"]],
  thermometer: [["M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0z"], ["M12 9v8"]],
  droplet: [["M12 3s-7 7.5-7 12a7 7 0 0 0 14 0c0-4.5-7-12-7-12z"], ["M9 15a3 3 0 0 0 3 3"]],
  bulb: [["M9 18h6", "M10 21h4", "M9 15a6 6 0 1 1 6 0v3H9z"], ["M12 6a3 3 0 0 0-3 3"]],
  solar: [["M3 18h18l-3-12H6z", "M4.5 12h15", "M12 6v12"], ["M9 22h6"]],
  wrench: [["M15 4a5 5 0 0 0-4.5 7L3 18.5 5.5 21l7.5-7.5A5 5 0 0 0 20 9l-3 3-3-1-1-3z"], [c(5.5, 18.5, 0.6)]],
  // — places & travel
  "map-pin": [["M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z"], [c(12, 10, 2.5)]],
  globe: [[c(12, 12, 9), "M3 12h18"], ["M12 3c3 3.5 3 14.5 0 18", "M12 3c-3 3.5-3 14.5 0 18"]],
  compass: [[c(12, 12, 9)], ["M15.5 8.5l-2 5-5 2 2-5z"]],
  flag: [["M5 21V4"], ["M5 4h12l-2 4 2 4H5"]],
  building: [["M4 21V3h11v18", "M15 9h5v12", "M2 21h20"], ["M8 7h3", "M8 11h3", "M8 15h3"]],
  factory: [["M2 21V10l6 4v-4l6 4V6l4-3v18", "M2 21h20"], ["M6 17h2", "M11 17h2"]],
  truck: [["M2 6h12v11H2z", "M14 10h4l3 3v4h-7"], [c(6, 18, 2), c(17, 18, 2)]],
  car: [["M5 11l2-5h10l2 5", "M3 11h18v6H3z"], [c(7, 17, 2), c(17, 17, 2)]],
  package: [["M12 3 3 7.5v9L12 21l9-4.5v-9z", "M3 7.5 12 12l9-4.5", "M12 12v9"], ["M7.5 5.3l9 4.5"]],
  // — misc
  sun: [[c(12, 12, 4)], ["M12 2v2", "M12 20v2", "M2 12h2", "M20 12h2", "M4.9 4.9l1.4 1.4", "M17.7 17.7l1.4 1.4", "M4.9 19.1l1.4-1.4", "M17.7 6.3l1.4-1.4"]],
  moon: [["M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"], ["M17 4v3", "M15.5 5.5h3"]],
  leaf: [["M5 19c0-8 6-14 15-14 0 9-6 15-14 15z"], ["M5 19 14 10"]],
  coffee: [["M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z", "M17 10h2a2 2 0 0 1 0 4h-2"], ["M8 2v3", "M12 2v3"]],
  umbrella: [["M2 12a10 10 0 0 1 20 0z"], ["M12 12v7a2 2 0 0 1-4 0"]],
  anchor: [[c(12, 5, 2), "M12 7v14"], ["M5 13a7 7 0 0 0 14 0", "M9 11h6"]],
  puzzle: [["M4 7h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4h-4"], ["M12 19a2 2 0 1 0-4 0H4v-4a2 2 0 1 0 0-4V7"]],
  "heart-pulse": [[HEART], ["M3 12h5l2-3 3 6 2-3h6"]],
  activity: [[], ["M3 12h4l3-8 4 16 3-8h4"]],
  hash: [["M4 9h16", "M4 15h16"], ["M10 3 8 21", "M16 3l-2 18"]],
} satisfies Record<string, Glyph>;

export type GlassIconName = keyof typeof GLASS_ICONS;
export const GLASS_ICON_NAMES = Object.keys(GLASS_ICONS) as GlassIconName[];

const FONT_CSS = "@import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap');";
const FONT = { fontFamily: "Montserrat, ui-sans-serif, system-ui, sans-serif" };

export type GlassIconProps = {
  name: GlassIconName;
  /** Tile size in px. */
  size?: number;
  /** Accent color for the highlighted stroke. */
  accent?: string;
  /** Render without the glass tile — glyph only. */
  bare?: boolean;
  title?: string;
  className?: string;
};

export function GlassIcon({ name, size = 64, accent = "#ef4444", bare = false, title, className = "" }: GlassIconProps) {
  const [white, red] = GLASS_ICONS[name] as Glyph;
  const glyph = (
    <svg
      viewBox="0 0 24 24"
      width={bare ? size : size * 0.5}
      height={bare ? size : size * 0.5}
      fill="none"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      className="relative"
    >
      {white.map((d, i) => (
        <path key={"w" + i} d={d} stroke="currentColor" />
      ))}
      {red.map((d, i) => (
        <path key={"r" + i} d={d} stroke={accent} style={{ filter: "drop-shadow(0 0 3px " + accent + "99)" }} />
      ))}
    </svg>
  );
  if (bare) return <span className={"inline-flex text-white " + className}>{glyph}</span>;
  return (
    <span
      className={
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-white/15 bg-white/[0.08] text-white shadow-xl shadow-black/30 backdrop-blur-xl " +
        className
      }
      style={{ width: size, height: size, borderRadius: size * 0.28 }}
    >
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-[18%] top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1/2 left-1/2 h-full w-full -translate-x-1/2 rounded-full blur-xl"
        style={{ background: accent, opacity: 0.22 }}
      />
      {glyph}
    </span>
  );
}

export type GlassIconGalleryProps = {
  title?: string;
  subtitle?: string;
  size?: number;
  backdrop?: boolean;
};

/** Searchable gallery of every icon — handy as a demo or an internal icon browser. */
export function GlassIconGallery({
  title = "Glass Icons",
  subtitle = "140+ frosted-glass icons with a single red accent. Click to copy the name.",
  size = 64,
  backdrop = true,
}: GlassIconGalleryProps) {
  const [q, setQ] = React.useState("");
  const [copied, setCopied] = React.useState<string | null>(null);
  const names = GLASS_ICON_NAMES.filter((n) => n.includes(q.trim().toLowerCase()));

  const copy = (n: string) => {
    navigator.clipboard?.writeText(n).catch(() => {});
    setCopied(n);
    window.setTimeout(() => setCopied((c) => (c === n ? null : c)), 1200);
  };

  return (
    <section style={FONT} className="relative isolate w-full overflow-hidden px-4 py-16 text-white">
      <style>{FONT_CSS}</style>
      {backdrop ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden bg-neutral-950">
          <div className="absolute -left-24 top-10 h-96 w-96 rounded-full bg-red-600/40 blur-3xl" />
          <div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-neutral-400/15 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 h-80 w-[30rem] rounded-full bg-red-700/30 blur-3xl" />
        </div>
      ) : null}
      <div className="relative mx-auto max-w-5xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>
          <p className="mt-3 text-neutral-300">{subtitle}</p>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={"Search " + GLASS_ICON_NAMES.length + " icons…"}
            aria-label="Search icons"
            className="mt-8 w-full max-w-sm rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm text-white placeholder:text-white/50 backdrop-blur-xl focus:border-red-500/60 focus:outline-none focus:ring-2 focus:ring-red-500/40"
          />
        </div>
        <ul className="mt-10 grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-3">
          {names.map((n) => (
            <li key={n}>
              <button
                type="button"
                onClick={() => copy(n)}
                className="group flex w-full flex-col items-center gap-2 rounded-2xl p-2 transition hover:bg-white/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <GlassIcon name={n} size={size} className="transition duration-300 group-hover:-translate-y-0.5 group-hover:border-red-500/40" />
                <span className={"w-full truncate text-center text-[11px] " + (copied === n ? "text-red-400" : "text-neutral-400")}>
                  {copied === n ? "copied" : n}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {names.length === 0 ? <p className="mt-10 text-center text-sm text-neutral-400">No icons match “{q}”.</p> : null}
      </div>
    </section>
  );
}

export default GlassIconGallery;
