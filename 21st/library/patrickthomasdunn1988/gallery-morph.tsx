import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export interface FormationCard {
  title: string;
  category: string;
  client: string;
  year: string;
  blurb: string;
  image: string;
}

export type FormationMode = "flat" | "tilt" | "ring" | "gallery";

export interface FormationsProps {
  /** Cards shown on the wall. Defaults to the built-in glass displacement set. */
  cards?: FormationCard[];
  /** Starting formation. */
  formation?: FormationMode;
  /** Card size multiplier (0.5 – 1.5). */
  cardSize?: number;
  /** Formation radius multiplier (0.4 – 1.6). */
  radius?: number;
  /** Wall rotation in degrees (-180 – 180). */
  rotation?: number;
  /** Cards get pushed away from the cursor with a wider radius. */
  pushRadius?: boolean;
  /** Cards get pushed away from the cursor with more force. */
  pushStrength?: boolean;
  /** Hint text in the top left corner. */
  infoText?: string;
  /** Extra classes for the root. Defaults to full viewport height. */
  className?: string;
}

type Pose = { x: number; y: number; z: number; rx: number; ry: number; rz: number; s: number; o: number };

/* -------------------------------------------------------------------------- */
/*                                  Defaults                                  */
/* -------------------------------------------------------------------------- */

const baseURL = 'https://pub-08da4348c3374e69879a944d84f167a2.r2.dev/Glass-Displacement/';

export const CARDS: FormationCard[] = [
  ["Almost Central Purple", "AlmostCentralPurple.png", "A glass displacement study with a central purple focal point."],
  ["Blue And Black", "BlueAndBlack.png", "Deep blue and black glass refraction patterns."],
  ["Blue And Red", "BlueAndRed.png", "Vibrant blue and red light passing through distorted glass."],
  ["Blue Half Dome", "BlueHalfDome.png", "A half-dome glass form refracting cool blue tones."],
  ["Blue Liquid Flow", "BlueLiquidFlow.png", "Fluid blue light flowing through curved glass."],
  ["Blue White And Orange", "BlueWhiteAndOrangeLiqiudFlow.png", "A warm and cool spectrum meeting in glass."],
  ["Blue With White Highlight", "BlueWithWhiteHighlight.png", "Stark blue glass with a bright white highlight cutting through."],
  ["Blue Yellow And Pink", "BlueYellowAndPink.png", "Three distinct color bands refracted through thick glass."],
  ["Blues And Pink Swirl", "BluesAndPinkSwirl.png", "Swirling blues and pink twisting through glass distortion."],
  ["Central Blue", "CentralBlue.png", "A central blue core radiating outward through glass."],
  ["Central Blue Breakthrough", "CentralBlueBreakthrough.png", "Blue light breaking through the center of the glass mass."],
  ["Central Green Muted", "CentralGreenMuted.png", "Muted green tones centered in a glass displacement study."],
  ["Central White Shine On Blue", "CentralWhiteShineOnBlue.png", "White light shining over deep blue glass forms."],
  ["Dark Green Shine", "DarkGreenShine.png", "Dark green glass with a subtle internal glow."],
  ["Dark With Hope", "DarkWithHope.png", "Dark glass with a small point of light suggesting hope."],
  ["Depressed And Cold", "DepressedAndCold.png", "Cold blue tones in a moody glass displacement composition."]
].map(([title, file, blurb]) => ({ title, category: "Glass", client: "Glass Displacement", year: "2026", blurb, image: baseURL + file }));

const MOBILE_BREAKPOINT = 640, CARD_ASPECT = 1.34;
const MODES: FormationMode[] = ["flat", "tilt", "ring", "gallery"];

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const LIQUID_MAP = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cdefs%3E%3CradialGradient id='g' cx='50%25' cy='50%25' r='50%25'%3E%3Cstop offset='0%25' stop-color='rgb(128,0,0)'/%3E%3Cstop offset='40%25' stop-color='rgb(0,128,0)'/%3E%3Cstop offset='100%25' stop-color='rgb(0,0,128)'/%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='200' height='200' fill='url(%23g)'/%3E%3C/svg%3E";

const STYLES = `
.fm-card{position:absolute;transform-style:preserve-3d;backface-visibility:hidden;border-radius:12px;overflow:hidden;box-shadow:0 20px 60px #0008,0 2px 8px #0005;cursor:pointer;will-change:transform,opacity;background:color-mix(in oklab,var(--color-foreground) 8%,var(--color-background));transition:box-shadow .2s}
.fm-card:hover{box-shadow:0 25px 70px #000b,0 0 0 1px color-mix(in oklab,var(--color-foreground) 12%,transparent)}
.fm-card-image{width:100%;height:100%;object-fit:cover;filter:saturate(.98) contrast(1.03);display:block;pointer-events:none;-webkit-user-drag:none}
.fm-curtain-top{transform:translateY(-100%)}
.fm-curtain-bot{transform:translateY(100%)}
.fm-lightbox{opacity:0;pointer-events:none}
.fm-lightbox.active{pointer-events:all}
.fm-backdrop{pointer-events:none;transition:background .3s}
.fm-backdrop.active{background:color-mix(in oklab,var(--color-background) 85%,transparent);pointer-events:all}
.fm-lb-category:before{content:'';display:block;width:28px;height:1px;background:#ffffff66}
.fm-cursor{display:none;backdrop-filter:url(#fm-liquid) saturate(1.5) brightness(1.05);transform:translate(-50%,-50%)}
.fm-slider{-webkit-appearance:none;appearance:none;height:3px;border-radius:2px;background:color-mix(in oklab,var(--color-foreground) 14%,transparent);flex:1;margin:0 10px;cursor:pointer;outline:none}
.fm-slider::-webkit-slider-thumb{-webkit-appearance:none;width:14px;height:14px;border-radius:50%;background:var(--color-foreground);cursor:pointer}
.fm-slider::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:var(--color-foreground);cursor:pointer;border:0}
@media(hover:none){.fm-cursor{display:none!important}}
`;

/* -------------------------------------------------------------------------- */
/*                                  Formations                                */
/* -------------------------------------------------------------------------- */

export default function Formations({
  cards = CARDS,
  formation = "flat",
  cardSize = 1,
  radius = 1,
  rotation = 0,
  pushRadius = false,
  pushStrength = false,
  infoText = "Formation · Scroll or drag · Click card to expand",
  className,
}: FormationsProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const curtainTopRef = useRef<HTMLDivElement>(null);
  const curtainBotRef = useRef<HTMLDivElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const lbImgRef = useRef<HTMLImageElement>(null);
  const lbCloseRef = useRef<HTMLButtonElement>(null);
  const lbCategoryRef = useRef<HTMLDivElement>(null);
  const lbTitleRef = useRef<HTMLDivElement>(null);
  const lbBlurbRef = useRef<HTMLDivElement>(null);
  const lbClientRef = useRef<HTMLDivElement>(null);
  const lbYearRef = useRef<HTMLDivElement>(null);
  const lbProjectRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<{ onModeChange: () => void } | null>(null);

  const [mode, setMode] = useState<FormationMode>(formation);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState({ cardSize, radius, rotation, pushRadius, pushStrength });

  // Live values read every frame by the animation loop
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  // Props drive the state; the panel can still override live
  useEffect(() => { setMode(formation); }, [formation]);
  useEffect(() => {
    setSettings({ cardSize, radius, rotation, pushRadius, pushStrength });
  }, [cardSize, radius, rotation, pushRadius, pushStrength]);

  // Switching formation: stop momentum and close any open card
  useEffect(() => {
    apiRef.current?.onModeChange();
  }, [mode]);

  const cardsKey = cards.map(c => c.image + c.title).join("|");

  useEffect(() => {
    const root = rootRef.current;
    const wall = wallRef.current;
    const cursorEl = cursorRef.current;
    const backdrop = backdropRef.current;
    const curtainTop = curtainTopRef.current;
    const curtainBot = curtainBotRef.current;
    const lightbox = lightboxRef.current;
    const lbImg = lbImgRef.current;
    const lbClose = lbCloseRef.current;
    const lbCategory = lbCategoryRef.current;
    const lbTitle = lbTitleRef.current;
    const lbBlurb = lbBlurbRef.current;
    const lbClient = lbClientRef.current;
    const lbYear = lbYearRef.current;
    const lbProject = lbProjectRef.current;
    if (!root || !wall || !cursorEl || !backdrop || !curtainTop || !curtainBot || !lightbox || !lbImg ||
        !lbClose || !lbCategory || !lbTitle || !lbBlurb || !lbClient || !lbYear || !lbProject) return;

    let disposed = false;
    let raf = 0;
    let entranceTimer: number | undefined;

    let W = root.clientWidth, H = root.clientHeight;
    let mobile = Math.min(W, H) < 640, portrait = H > W;
    let offset = 0, velocity = 0, time = 0;
    const mouse = { x: W / 2, y: H / 2 };
    const cursor = { x: W / 2, y: H / 2 };
    const wallRotate = { x: 0, y: 0 };
    const targetRotate = { x: 0, y: 0 };
    let cardsEl: HTMLDivElement[] = [];
    let cardPoses: Pose[] = [];
    let isDragging = false, didDrag = false;
    const dragStart = { x: 0, y: 0 };
    let dragOffsetStart = 0, dragPrevX = 0;
    let expandedCard: number | null = null, hasEntered = false;

    const toLocal = (clientX: number, clientY: number) => {
      const rect = root.getBoundingClientRect();
      return { x: clientX - rect.left, y: clientY - rect.top };
    };

    function computeCardSize() {
      const m = Math.min(W, H);
      const base = mobile ? clamp(.27 * m, 80, 118) : clamp(.155 * m, 128, 196);
      const w = base * settingsRef.current.cardSize;
      return { w, h: Math.round(CARD_ASPECT * w) };
    }

    /* FLAT: A depth-layered elliptical orbital arrangement.
       Cards move around a shallow spatial orbit, with continuous rotation. */
    function flatPose(i: number, n: number, cw: number, ch: number): Pose {
      const a = i / n * Math.PI * 2 + offset / (Math.max(W, H) * .5);
      const r = Math.min(W, H) * .32 * settingsRef.current.radius;
      const depth = Math.sin(a);
      return {
        x: Math.cos(a) * r * (portrait ? .86 : 1.15),
        y: Math.sin(a) * r * .48,
        z: depth * 190,
        rx: -depth * 7, ry: Math.cos(a) * 10,
        rz: a * 180 / Math.PI + 90,
        s: .78 + (depth + 1) * .12,
        o: 1
      };
    }

    /* TILT: A curved perspective carousel. The center cards face forward;
       the outer cards turn away and recede into depth. */
    function tiltPose(i: number, n: number, cw: number, ch: number): Pose {
      const spacing = cw * (mobile ? 1.12 : 1.5) * settingsRef.current.radius;
      const circumference = n * spacing;
      let x = ((i * spacing + offset + circumference / 2) % circumference) - circumference / 2;
      if (x > circumference / 2) x -= circumference;
      const radius = W * (mobile ? 1.05 : .9);
      const angle = clamp(x / radius, -1.25, 1.25);
      const curve = radius - Math.sqrt(Math.max(0, radius * radius - Math.min(Math.abs(x), radius) * Math.min(Math.abs(x), radius)));
      return {
        x: x * .92,
        y: -H * .035 + curve * .55,
        z: -Math.abs(x) * .13,
        rx: 0, ry: -angle * 48,
        rz: angle * 8,
        s: mobile ? .88 : 1.04,
        o: clamp(1 - Math.abs(x) / (W * .9), .15, 1)
      };
    }

    /* RING: A real cylindrical 3D carousel. Cards occupy positions
       around a cylinder and their faces rotate toward the cylinder axis. */
    function ringPose(i: number, n: number, cw: number, ch: number): Pose {
      const a = i / n * Math.PI * 2 + offset / (Math.max(W, H) * .5);
      const r = Math.min(W, H) * .43 * settingsRef.current.radius;
      const x = Math.sin(a) * r * (portrait ? .78 : 1.15);
      const z = Math.cos(a) * r;
      const scale = .58 + (z / r + 1) * .19;
      return {
        x, y: Math.sin(a) * r * .20,
        z,
        rx: 0, ry: Math.sin(a) * 48,
        rz: 0,
        s: mobile ? scale * .86 : scale,
        o: clamp(.55 + (z / r + 1) * .3, .35, 1)
      };
    }

    /* GALLERY: A staggered multi-row architectural wall.
       Scrolling moves through the wall rather than rotating a ring. */
    function galleryPose(i: number, n: number, cw: number, ch: number): Pose {
      const cols = mobile ? 3 : 4;
      const rows = Math.ceil(n / cols);
      const col = i % cols, row = Math.floor(i / cols);
      const gapX = cw * (mobile ? 1.16 : 1.32) * settingsRef.current.radius;
      const gapY = ch * (mobile ? 1.05 : 1.12) * settingsRef.current.radius;
      const rowWidth = (cols - 1) * gapX;
      const x = col * gapX - rowWidth / 2;
      const y = row * gapY - (rows - 1) * gapY / 2;
      const scroll = offset * .85;
      const wrappedY = ((y + scroll + H * 2) % (H * 2)) - H;
      const stagger = (row % 2) * gapX * .5;
      return {
        x: x + stagger,
        y: wrappedY,
        z: -Math.abs(wrappedY) * .10,
        rx: 0, ry: 0, rz: (col - (cols - 1) / 2) * -1.8,
        s: mobile ? .78 : .91,
        o: clamp(1 - Math.abs(wrappedY) / (H * .95), .15, 1)
      };
    }

    function applyPush(pose: Pose, cw: number) {
      const s = settingsRef.current;
      if (!s.pushRadius && !s.pushStrength) return pose;
      const radius = cw * (s.pushRadius ? 3.5 : 2);
      const strength = s.pushStrength ? 1 : .5;
      const dx = pose.x - (mouse.x - W / 2);
      const dy = pose.y - (mouse.y - H / 2);
      const d = Math.hypot(dx, dy);
      if (d < radius && d > 0) {
        const force = (1 - d / radius) * strength;
        pose.x += dx / d * force * radius * .4;
        pose.y += dy / d * force * radius * .4;
      }
      return pose;
    }
    function getTargetPose(i: number, n: number, cw: number, ch: number) {
      let p: Pose;
      switch (modeRef.current) {
        case 'tilt': p = tiltPose(i, n, cw, ch); break;
        case 'ring': p = ringPose(i, n, cw, ch); break;
        case 'gallery': p = galleryPose(i, n, cw, ch); break;
        default: p = flatPose(i, n, cw, ch);
      }
      return applyPush(p, cw);
    }

    function applyCardTransform(i: number) {
      const p = cardPoses[i], el = cardsEl[i];
      if (!el) return;
      el.style.transform = `translate3d(${p.x}px,${p.y}px,${p.z}px) rotateX(${p.rx}deg) rotateY(${p.ry}deg) rotateZ(${p.rz}deg) scale(${p.s})`;
      el.style.opacity = String(p.o);
      el.style.zIndex = String(Math.round(p.z + 500));
    }

    function initCards() {
      wall!.innerHTML = ''; cardsEl = []; cardPoses = [];
      const { w, h } = computeCardSize();
      cards.forEach((data, i) => {
        const el = document.createElement('div');
        el.className = 'fm-card';
        el.style.width = w + 'px'; el.style.height = h + 'px';
        el.style.marginLeft = -w / 2 + 'px'; el.style.marginTop = -h / 2 + 'px';
        const img = document.createElement('img');
        img.className = 'fm-card-image'; img.src = data.image; img.alt = data.title;
        img.loading = 'lazy'; img.draggable = false;
        el.appendChild(img);
        el.addEventListener('click', e => {
          if (didDrag) return;
          e.stopPropagation();
          expandedCard === i ? collapseCard() : expandCard(i);
        });
        wall!.appendChild(el); cardsEl.push(el);
        cardPoses.push({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, o: 0 });
      });
    }

    function eyeClose(callback: () => void) {
      return new Promise<void>(resolve => {
        const tl = gsap.timeline({ onComplete: resolve });
        tl.to(curtainTop, { y: '0%', duration: .28, ease: 'power2.inOut' }, 0);
        tl.to(curtainBot, { y: '0%', duration: .28, ease: 'power2.inOut' }, 0);
        tl.call(callback, [], .28);
      });
    }
    function eyeOpen() {
      return new Promise<void>(resolve => {
        gsap.timeline({ onComplete: resolve })
          .to(curtainTop, { y: '-100%', duration: .32, ease: 'power2.inOut' }, 0)
          .to(curtainBot, { y: '100%', duration: .32, ease: 'power2.inOut' }, 0);
      });
    }
    function expandCard(i: number) {
      if (expandedCard !== null) return;
      expandedCard = i;
      const d = cards[i];
      lbImg!.src = d.image;
      lbCategory!.textContent = d.category;
      lbTitle!.textContent = d.title;
      lbBlurb!.textContent = d.blurb;
      lbClient!.textContent = d.client;
      lbYear!.textContent = d.year;
      lbProject!.textContent = `${String(i + 1).padStart(2, '0')} — ${String(cards.length).padStart(2, '0')}`;
      backdrop!.classList.add('active');
      eyeClose(() => {
        lightbox!.classList.add('active');
        lightbox!.style.opacity = '1';
      }).then(eyeOpen);
    }
    function collapseCard(instant = false) {
      if (expandedCard === null) return;
      expandedCard = null;
      backdrop!.classList.remove('active');
      if (instant) {
        lightbox!.classList.remove('active'); lightbox!.style.opacity = '0';
        gsap.set(curtainTop, { y: '-100%' }); gsap.set(curtainBot, { y: '100%' });
        return;
      }
      eyeClose(() => {
        lightbox!.classList.remove('active');
        lightbox!.style.opacity = '0';
      }).then(eyeOpen);
    }
    const onLbClose = (e: MouseEvent) => { e.stopPropagation(); collapseCard(); };
    const onBackdropClick = () => collapseCard();
    lbClose.addEventListener('click', onLbClose);
    backdrop.addEventListener('click', onBackdropClick);

    function updateZOrder() {
      const sorted = cardPoses.map((p, i) => ({ z: p.z, i })).sort((a, b) => a.z - b.z);
      sorted.forEach(({ i }) => wall!.appendChild(cardsEl[i]));
    }

    function animate() {
      if (disposed) return;
      W = root!.clientWidth; H = root!.clientHeight;
      mobile = Math.min(W, H) < MOBILE_BREAKPOINT; portrait = H > W; time++;
      cursor.x = lerp(cursor.x, mouse.x, .22); cursor.y = lerp(cursor.y, mouse.y, .22);
      cursorEl!.style.transform = `translate(${cursor.x}px,${cursor.y}px) translate(-50%,-50%)`;

      const touch = matchMedia('(hover:none)').matches;
      targetRotate.x = touch ? 0 : (cursor.y - H / 2) / H * 8;
      targetRotate.y = touch ? 0 : (cursor.x - W / 2) / W * 8;
      wallRotate.x = lerp(wallRotate.x, targetRotate.x, .06);
      wallRotate.y = lerp(wallRotate.y, targetRotate.y, .06);

      if (!isDragging) {
        velocity *= .98;
        if (Math.abs(velocity) < .98) velocity = 0;
      }
      offset += velocity;

      const { w: cw, h: ch } = computeCardSize();
      let needsSort = false;
      for (let i = 0; i < cards.length; i++) {
        const el = cardsEl[i];
        if (!el) continue;
        el.style.width = cw + 'px'; el.style.height = ch + 'px';
        el.style.marginLeft = -cw / 2 + 'px'; el.style.marginTop = -ch / 2 + 'px';
        if (i === expandedCard) continue;
        const t = getTargetPose(i, cards.length, cw, ch), p = cardPoses[i], oldZ = p.z;
        for (const k of ['x', 'y', 'z', 'rx', 'ry', 'rz', 's', 'o'] as const) p[k] = lerp(p[k], t[k], .06);
        if (Math.abs(p.z - oldZ) > 1) needsSort = true;
        applyCardTransform(i);
      }
      if (needsSort) updateZOrder();

      wall!.style.transform = `translate(-50%,-50%) rotateX(${wallRotate.x}deg) rotateY(${wallRotate.y}deg) rotateZ(${settingsRef.current.rotation}deg)`;
      raf = requestAnimationFrame(animate);
    }

    function doEntrance() {
      if (hasEntered) return; hasEntered = true;
      gsap.fromTo(cardsEl, { opacity: 0, scale: .8, y: 20, filter: 'blur(10px)' }, {
        opacity: 1, scale: 1, y: 0, filter: 'blur(0px)',
        duration: .65, ease: 'power4.out', stagger: { each: .06, from: 'edges' }, delay: .1
      });
    }

    const isUI = (target: EventTarget | null) =>
      !!(target as HTMLElement | null)?.closest?.('[data-fm-ui]');

    /* Mouse and touch tracking */
    const onMouseMoveTrack = (e: MouseEvent) => {
      const l = toLocal(e.clientX, e.clientY);
      mouse.x = l.x; mouse.y = l.y;
      cursorEl!.style.display = isUI(e.target) ? 'none' : 'block';
    };
    const onTouchMoveTrack = (e: TouchEvent) => {
      if (e.touches.length) {
        const l = toLocal(e.touches[0].clientX, e.touches[0].clientY);
        mouse.x = l.x; mouse.y = l.y;
      }
    };

    /* Scroll */
    const onWheel = (e: WheelEvent) => {
      if (expandedCard !== null) return;
      velocity += (e.deltaY || e.deltaX) * .155 * computeCardSize().w * .6 * .0018;
    };

    /* Mouse drag */
    const onMouseDown = (e: MouseEvent) => {
      if (expandedCard !== null || isUI(e.target)) return;
      isDragging = true; didDrag = false;
      dragStart.x = e.clientX; dragPrevX = e.clientX;
      dragOffsetStart = offset; velocity = 0;
    };
    const onMouseUp = () => { isDragging = false; };
    const onMouseMoveDrag = (e: MouseEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStart.x;
      if (Math.abs(dx) > 5) didDrag = true;
      offset = dragOffsetStart + dx;
      velocity = (e.clientX - dragPrevX) * .5;
      dragPrevX = e.clientX;
    };

    /* Touch drag */
    const onTouchStart = (e: TouchEvent) => {
      if (expandedCard !== null || isUI(e.target)) return;
      isDragging = true; didDrag = false;
      dragStart.x = e.touches[0].clientX;
      dragPrevX = dragStart.x; dragOffsetStart = offset; velocity = 0;
    };
    const onTouchEnd = () => { isDragging = false; };
    const onTouchMoveDrag = (e: TouchEvent) => {
      if (!isDragging || !e.touches.length) return;
      const x = e.touches[0].clientX;
      if (Math.abs(x - dragStart.x) > 5) didDrag = true;
      offset = dragOffsetStart + (x - dragStart.x);
      velocity = (x - dragPrevX) * .5;
      dragPrevX = x;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        collapseCard();
        setSettingsOpen(false);
      }
    };

    window.addEventListener('mousemove', onMouseMoveTrack);
    window.addEventListener('touchmove', onTouchMoveTrack, { passive: true });
    root.addEventListener('wheel', onWheel, { passive: true });
    root.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    window.addEventListener('mousemove', onMouseMoveDrag);
    root.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd);
    window.addEventListener('touchmove', onTouchMoveDrag, { passive: true });
    window.addEventListener('keydown', onKeyDown);

    apiRef.current = {
      onModeChange: () => {
        velocity = 0;
        collapseCard();
      },
    };

    /* Start */
    gsap.set(curtainTop, { y: '-100%' });
    gsap.set(curtainBot, { y: '100%' });
    initCards();
    raf = requestAnimationFrame(animate);
    entranceTimer = window.setTimeout(doEntrance, 100);

    return () => {
      disposed = true;
      apiRef.current = null;
      cancelAnimationFrame(raf);
      clearTimeout(entranceTimer);
      gsap.killTweensOf([...cardsEl, curtainTop, curtainBot]);
      window.removeEventListener('mousemove', onMouseMoveTrack);
      window.removeEventListener('touchmove', onTouchMoveTrack);
      root.removeEventListener('wheel', onWheel);
      root.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('mousemove', onMouseMoveDrag);
      root.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchmove', onTouchMoveDrag);
      window.removeEventListener('keydown', onKeyDown);
      lbClose.removeEventListener('click', onLbClose);
      backdrop.removeEventListener('click', onBackdropClick);
      wall.innerHTML = '';
    };
  }, [cardsKey]);

  const defaults = { cardSize: 1, radius: 1, rotation: 0, pushRadius: false, pushStrength: false };

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative isolate w-full h-[100dvh] overflow-hidden bg-background text-foreground font-sans select-none",
        className
      )}
    >
      <style>{STYLES}</style>

      <svg style={{ position: 'absolute', width: 0, height: 0, pointerEvents: 'none' }} aria-hidden="true">
        <defs>
          <filter id="fm-liquid" x="-50%" y="-50%" width="200%" height="200%">
            <feImage href={LIQUID_MAP} result="map" />
            <feGaussianBlur in="SourceGraphic" stdDeviation=".9" result="src" />
            <feDisplacementMap in="src" in2="map" scale="33" xChannelSelector="R" yChannelSelector="G" result="dr" />
            <feDisplacementMap in="src" in2="map" scale="31" xChannelSelector="R" yChannelSelector="G" result="dg" />
            <feDisplacementMap in="src" in2="map" scale="29" xChannelSelector="R" yChannelSelector="G" result="db" />
            <feColorMatrix in="dr" type="matrix" values="1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="cr" />
            <feColorMatrix in="dg" type="matrix" values="0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0" result="cg" />
            <feColorMatrix in="db" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0" result="cb" />
            <feBlend in="cr" in2="cg" mode="screen" result="crg" />
            <feBlend in="crg" in2="cb" mode="screen" result="rgb" />
            <feGaussianBlur in="rgb" stdDeviation=".5" />
          </filter>
        </defs>
      </svg>

      <div className="absolute top-5 left-5 z-[100] text-[11px] opacity-40 tracking-[0.05em] pointer-events-none">
        {infoText}
      </div>

      <div
        ref={cursorRef}
        className="fm-cursor absolute top-0 left-0 z-[9] w-20 h-20 rounded-full pointer-events-none mix-blend-overlay border border-foreground/10 will-change-transform"
      />

      <div ref={curtainTopRef} className="fm-curtain-top absolute left-0 right-0 top-0 h-1/2 bg-background z-[10000] pointer-events-none" />
      <div ref={curtainBotRef} className="fm-curtain-bot absolute left-0 right-0 bottom-0 h-1/2 bg-background z-[10000] pointer-events-none" />
      <div ref={backdropRef} className="fm-backdrop absolute inset-0 z-[9997]" />

      <div ref={lightboxRef} className="fm-lightbox absolute inset-0 z-[9999] flex items-end">
        <img ref={lbImgRef} src="" alt="" className="absolute inset-0 w-full h-full object-cover object-center block" />
        <button
          ref={lbCloseRef}
          className="absolute top-5 right-5 z-[10001] w-11 h-11 rounded-full bg-black/50 border border-white/15 text-white text-xl flex items-center justify-center cursor-pointer backdrop-blur-md"
        >&#x2715;</button>
        <div className="relative z-[10001] w-full px-14 py-12 max-sm:px-6 max-sm:py-8 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
          <div ref={lbCategoryRef} className="fm-lb-category text-[11px] tracking-[0.12em] uppercase text-white/50 flex items-center gap-2.5 mb-2.5" />
          <div ref={lbTitleRef} className="text-[clamp(42px,7vw,88px)] max-sm:text-[clamp(36px,10vw,64px)] font-bold tracking-[-0.02em] leading-[0.95] text-white mb-4" />
          <div ref={lbBlurbRef} className="text-[15px] leading-relaxed text-white/70 max-w-[520px] mb-7" />
          <div className="flex gap-12 max-sm:gap-[22px] max-sm:flex-wrap border-t border-white/10 pt-5">
            <div>
              <div className="text-[9px] tracking-[0.1em] uppercase text-white/35 mb-1">Client</div>
              <div ref={lbClientRef} className="text-sm font-medium text-white" />
            </div>
            <div>
              <div className="text-[9px] tracking-[0.1em] uppercase text-white/35 mb-1">Year</div>
              <div ref={lbYearRef} className="text-sm font-medium text-white" />
            </div>
            <div>
              <div className="text-[9px] tracking-[0.1em] uppercase text-white/35 mb-1">Project</div>
              <div ref={lbProjectRef} className="text-sm font-medium text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="relative w-full h-full overflow-hidden [perspective:1700px] [perspective-origin:50%_50%]">
        <div ref={wallRef} className="absolute left-1/2 top-1/2 w-0 h-0 [transform-style:preserve-3d] will-change-transform" />
      </div>

      <button
        data-fm-ui
        title="Settings"
        onClick={() => setSettingsOpen(o => !o)}
        className="absolute top-5 right-5 z-[200] w-9 h-9 rounded-full flex items-center justify-center cursor-pointer text-base text-foreground/50 hover:text-foreground bg-background/85 backdrop-blur-xl border border-foreground/10"
      >⚙</button>

      <div
        data-fm-ui
        className={cn(
          "absolute top-16 right-5 max-sm:right-3 z-[199] w-[260px] max-sm:w-[220px] rounded-2xl p-5",
          "bg-background/90 backdrop-blur-2xl border border-foreground/10 shadow-2xl",
          "transition-all duration-200 ease-[cubic-bezier(.34,1.56,.64,1)]",
          settingsOpen
            ? "translate-y-0 scale-100 opacity-100 pointer-events-auto"
            : "-translate-y-2 scale-[0.97] opacity-0 pointer-events-none"
        )}
      >
        <div className="text-[11px] font-semibold tracking-[0.1em] uppercase text-foreground/35 mb-4">Controls</div>

        <SliderRow
          label="Card Size" min={50} max={150}
          value={Math.round(settings.cardSize * 100)} display={`${Math.round(settings.cardSize * 100)}%`}
          onChange={v => setSettings(s => ({ ...s, cardSize: v / 100 }))}
        />
        <SliderRow
          label="Radius" min={40} max={160}
          value={Math.round(settings.radius * 100)} display={`${Math.round(settings.radius * 100)}%`}
          onChange={v => setSettings(s => ({ ...s, radius: v / 100 }))}
        />
        <SliderRow
          label="Rotation" min={-180} max={180}
          value={settings.rotation} display={`${settings.rotation}°`}
          onChange={v => setSettings(s => ({ ...s, rotation: v }))}
        />

        <div className="h-px bg-foreground/[0.07] my-3.5" />

        <ToggleRow
          label="Push Radius" on={settings.pushRadius}
          onToggle={() => setSettings(s => ({ ...s, pushRadius: !s.pushRadius }))}
        />
        <ToggleRow
          label="Push Strength" on={settings.pushStrength}
          onToggle={() => setSettings(s => ({ ...s, pushStrength: !s.pushStrength }))}
        />

        <div className="h-px bg-foreground/[0.07] my-3.5" />

        <button
          onClick={() => setSettings(defaults)}
          className="w-full mt-1 p-2 rounded-lg text-xs font-medium cursor-pointer bg-foreground/[0.06] border border-foreground/10 text-foreground/50 hover:bg-foreground/10 hover:text-foreground"
        >Reset</button>
      </div>

      <div
        data-fm-ui
        className="absolute bottom-6 max-sm:bottom-4 left-1/2 -translate-x-1/2 z-[100] flex gap-2 max-sm:gap-1.5 px-3 py-2 max-sm:px-2 max-sm:py-1.5 rounded-3xl bg-background/85 backdrop-blur-xl border border-foreground/10 shadow-xl"
      >
        {MODES.map(m => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={cn(
              "capitalize text-xs max-sm:text-[11px] font-medium tracking-[0.04em] px-4 py-1.5 max-sm:px-3 max-sm:py-[5px] rounded-2xl border cursor-pointer transition-all duration-200",
              mode === m
                ? "bg-foreground/15 text-foreground border-foreground/30"
                : "bg-transparent text-foreground/60 border-foreground/10 hover:bg-foreground/[0.06] hover:text-foreground"
            )}
          >
            {m}
          </button>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Panel controls                              */
/* -------------------------------------------------------------------------- */

function SliderRow({
  label, min, max, value, display, onChange,
}: {
  label: string; min: number; max: number; value: number; display: string; onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center justify-between mb-3.5">
      <span className="text-xs text-foreground/65 font-medium shrink-0 w-[90px]">{label}</span>
      <input
        type="range"
        className="fm-slider"
        min={min}
        max={max}
        value={value}
        onChange={e => onChange(Number(e.target.value))}
      />
      <span className="text-[11px] text-foreground/40 text-right w-10 shrink-0">{display}</span>
    </div>
  );
}

function ToggleRow({ label, on, onToggle }: { label: string; on: boolean; onToggle: () => void }) {
  return (
    <div className="flex items-center justify-between mb-3.5">
      <span className="text-xs text-foreground/65 font-medium shrink-0 w-[90px]">{label}</span>
      <div
        role="switch"
        aria-checked={on}
        onClick={onToggle}
        className={cn(
          "w-9 h-5 rounded-[10px] relative cursor-pointer shrink-0 transition-colors duration-200",
          on ? "bg-foreground/35" : "bg-foreground/10"
        )}
      >
        <div
          className={cn(
            "absolute top-[3px] left-[3px] w-3.5 h-3.5 rounded-full bg-foreground transition-transform duration-200 ease-[cubic-bezier(.34,1.56,.64,1)]",
            on && "translate-x-4"
          )}
        />
      </div>
      <span className="text-[11px] text-foreground/40 text-right w-10 shrink-0">{on ? "On" : "Off"}</span>
    </div>
  );
}

export const Component = Formations;
