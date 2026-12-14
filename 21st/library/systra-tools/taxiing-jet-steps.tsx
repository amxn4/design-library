"use client";
import "@fontsource/hanken-grotesk/400.css";
import "@fontsource/hanken-grotesk/500.css";
import "@fontsource/hanken-grotesk/600.css";
import "@fontsource/figtree/400.css";
import "@fontsource/figtree/500.css";
import "@fontsource/figtree/600.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
/*
 * How it works, as a jet taxiing from request to runway, seen from directly
 * above.
 *
 * The section holds the screen while it scrolls. The apron moves under a
 * jet that stays in place: it follows the taxiway line past three numbered
 * marks painted on the ground, each lighting its step in the list, then
 * turns onto the runway, speeds up and lifts off, its shadow falling away
 * behind it. Navigation lights blink at the wing tips. On phones the line
 * runs down the middle; under reduced motion it is one still frame with
 * every step shown.
 *
 * Fonts: Hanken Grotesk and Instrument Serif italic.
 */

import { Fragment, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

const BASE = "/templates/private-charter";

/* One requestAnimationFrame loop for the whole page.

   Every animated part (the film, each section) registers a scene. A scene
   is only ticked while an IntersectionObserver says it is near the
   viewport. Each tick reads all geometry first and only then writes, so
   no write ever forces a layout for the next read. When no scene asks for
   another frame the loop sleeps until the page scrolls, resizes or a scene
   kicks it. */

type Scene = {
  /** Read geometry. Called for every active scene before any write. */
  read?: () => void;
  /** Write styles. Return true to be called again next frame. */
  write: (now: number, dt: number) => boolean;
  /** Told when the scene comes near the viewport or leaves it. */
  onActive?: (active: boolean) => void;
};

type Entry = { scene: Scene; active: boolean };

const entries = new Set<Entry>();

let raf = 0;

let last = 0;

let listening = false;

function tick(now: number) {
  raf = 0;
  const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
  last = now;
  let again = false;
  for (const e of entries) if (e.active) e.scene.read?.();
  for (const e of entries) if (e.active && e.scene.write(now, dt)) again = true;
  if (again) raf = requestAnimationFrame(tick);
  else last = 0;
}

function wake() {
  if (raf) return;
  for (const e of entries) {
    if (e.active) {
      raf = requestAnimationFrame(tick);
      return;
    }
  }
}

function listen() {
  if (listening) return;
  listening = true;
  window.addEventListener("scroll", wake, { passive: true, capture: true });
  window.addEventListener("resize", wake);
}

/** Registers a scene, active while `el` is within `margin` of the viewport. */
function addScene(el: Element, scene: Scene, margin = "50% 0px"): () => void {
  listen();
  const entry: Entry = { scene, active: false };
  entries.add(entry);
  const io = new IntersectionObserver(
    ([e]) => {
      entry.active = !!e?.isIntersecting;
      scene.onActive?.(entry.active);
      if (entry.active) wake();
    },
    { rootMargin: margin },
  );
  io.observe(el);
  return () => {
    io.disconnect();
    entries.delete(entry);
  };
}

/* Style writes only when the value changes. */
const cache = new WeakMap<HTMLElement | SVGElement, Record<string, string>>();

function put(el: HTMLElement | SVGElement, prop: string, value: string) {
  let c = cache.get(el);
  if (!c) cache.set(el, (c = {}));
  if (c[prop] === value) return;
  c[prop] = value;
  el.style.setProperty(prop, value);
}

/* Time-based smoothing: the same feel at 60 Hz and 120 Hz. */
function follow(current: number, target: number, dt: number, tau: number) {
  const next = current + (target - current) * (1 - Math.exp(-dt / tau));
  return Math.abs(target - next) < 2e-5 ? target : next;
}

const clamp = (v: number, lo = 0, hi = 1) => (v < lo ? lo : v > hi ? hi : v);

const smooth = (u: number) => u * u * (3 - 2 * u);

/* The page after the film reads as a website:
   a bar, an introduction, how it works, the fleet, destinations, the
   experience and a request form. The cinematic moments are kept, but each
   one earns its place:

     sky band     "Beyond first class." — sky and aircraft, then cloud decks
                  in parallax that become the page below
     fleet        a sticky picture that changes with the class in view
     cutaway      outside → inside, revealed from left to right
     head-on      a small window opens to the whole runway
     windows      a row of cabin windows travels past; blinds lift on
                  destinations, flight-time arcs draw
     far away     a descent through cloud onto the airfield, then the
                  long pull-back

   Every move is scrubbed by the scroll on the page's single loop. Type on
   paper is graphite; type on pictures is white. One word per headline may
   be set in Instrument Serif italic as an accent. Under reduced motion
   everything stands still. All brand facts, prices and figures are demo
   content. */

type Track = { enter: number; pin: number; all: number; w: number; h: number };

const IMG = BASE;

/* ——— how it works: the jet taxis from request to runway ———

   Seen from above, on the apron. The ground moves under a jet that stays
   in place; it follows the taxiway line past the three steps painted on
   the ground, turns onto the runway, speeds up and lifts off.

   Ground units: the stage is 100 high; x is % of its width. */

const STEPS: [string, string][] = [
  ["Request", "Send the route."],
  ["Choose", "Choose your aircraft."],
  ["Fly", "Arrive 15 minutes before departure."],
];

const TAXI = {
  ground: 620, // height of the ground in units
  jetY: 40, // where the jet sits on the stage
  stations: [118, 214, 310], // where each step is painted
  runway: 372, // start of the runway
  lift: [452, 520] as const, // wheels off → climbed away
};

function taxiX(y: number, narrow: boolean) {
  const sm = (a: number, b: number) => smooth(clamp((y - a) / (b - a)));
  const base = narrow ? 50 : 63;
  const bend = narrow ? 9 : 8;
  return base - bend * sm(140, 190) + bend * 1.25 * sm(236, 290);
}

/* Where the jet is on the ground for a scroll progress: steady, then
   faster and faster down the runway. */
function taxiY(p: number) {
  return 28 + 500 * (0.76 * p + 0.24 * p * p * p * p);
}

function Steps({ still }: { still: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const ground = useRef<HTMLDivElement>(null);
  const jet = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const masks = useAll(ref, "[data-m]");
  const fades = useAll(ref, "[data-f]");
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 640px), (max-aspect-ratio: 4/5)");
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const draw = (p: number, w: number, h: number) => {
    const y = taxiY(p);
    const x = taxiX(y, narrow);
    // Heading from the line just ahead and behind, in pixels.
    const dx = ((taxiX(y + 2, narrow) - taxiX(y - 2, narrow)) / 100) * w;
    const dy = (4 / 100) * h;
    const angle = 180 - (Math.atan2(dx, dy) * 180) / Math.PI;
    const up = smooth(clamp((y - TAXI.lift[0]) / (TAXI.lift[1] - TAXI.lift[0])));
    put(
      ground.current!,
      "transform",
      `translate3d(0, ${((-(y - TAXI.jetY) / TAXI.ground) * 100).toFixed(3)}%, 0)`,
    );
    const place = `translate3d(${x.toFixed(3)}vw, 0, 0)`;
    put(
      jet.current!,
      "transform",
      `${place} translate(-50%, -50%) rotate(${angle.toFixed(2)}deg) scale(${(1 + up * 0.32).toFixed(4)})`,
    );
    // The shadow stays on the ground, low sun from the upper right, and
    // falls away as the jet climbs.
    const off = h * (0.05 + up * 0.16);
    put(
      shadow.current!,
      "transform",
      `${place} translate(-50%, -50%) translate(${(-off * 0.9).toFixed(1)}px, ${(off * 0.8).toFixed(1)}px) rotate(${angle.toFixed(2)}deg) scale(${(1 - up * 0.08).toFixed(4)})`,
    );
    put(shadow.current!, "opacity", (0.62 * (1 - up * 0.85)).toFixed(3));
    put(shadow.current!, "filter", `blur(${(2 + up * 12).toFixed(1)}px)`);
    // A step lights up as the jet reaches its mark.
    // The first step is there from the start.
    const active = Math.max(0, TAXI.stations.reduce((n, s) => (y >= s - 6 ? n + 1 : n), 0) - 1);
    items.current.forEach(
      (li, i) => li && li.classList.toggle("is-on", i === active || (narrow ? false : i < active)),
    );
    items.current.forEach((li, i) => li && li.classList.toggle("is-now", i === active));
  };
  useTrack(ref, still, (t) => {
    maskIn(masks(), t.enter, 0.3, 0.62, 0.05);
    fadeIn(fades(), t.enter, 0.45, 0.8, 0.05);
    draw(t.pin, t.w, t.h);
  });
  // Reduced motion: one still frame, mid-way, with every step shown.
  useEffect(() => {
    if (!still || !ref.current) return;
    draw(0.42, ref.current.clientWidth, window.innerHeight);
    items.current.forEach((li) => li?.classList.add("is-on"));
  }, [still, narrow]);
  const at = (y: number) => `${((y / TAXI.ground) * 100).toFixed(4)}%`;
  // The taxiway line, sampled.
  const line: string[] = [];
  for (let y = 0; y <= TAXI.runway + 4; y += 2) line.push(`${taxiX(y, narrow).toFixed(3)},${y}`);
  const lights: [number, number][] = [];
  for (let y = 8; y < TAXI.runway - 6; y += 22) lights.push([y, taxiX(y, narrow)]);
  const rx = taxiX(TAXI.runway, narrow);
  return (
    <section className="v s-taxi" ref={ref} aria-labelledby="how-title">
      <div className="v-stage s-taxi-stage">
        <div className="s-taxi-ground" ref={ground} aria-hidden="true">
          <div
            className="s-taxi-runway"
            style={{
              top: at(TAXI.runway),
              left: `${rx - (narrow ? 34 : 17)}%`,
              right: `${100 - rx - (narrow ? 34 : 17)}%`,
            }}
          >
            <div className="s-taxi-threshold">
              {Array.from({ length: 8 }, (_, i) => (
                <span key={i} />
              ))}
            </div>
            <span className="s-taxi-designator">27</span>
            <span className="s-taxi-centre" />
          </div>
          <svg
            className="s-taxi-paint"
            viewBox={`0 0 100 ${TAXI.ground}`}
            preserveAspectRatio="none"
          >
            <polyline className="s-taxi-tyres" points={line.join(" ")} />
            <polyline className="s-taxi-line" points={line.join(" ")} />
          </svg>
          {lights.map(([y, x], i) => (
            <Fragment key={i}>
              <span
                className="s-taxi-light"
                style={{ top: at(y), left: `calc(${x}% - ${narrow ? 30 : 13}vmin)` }}
              />
              <span
                className="s-taxi-light"
                style={{ top: at(y), left: `calc(${x}% + ${narrow ? 30 : 13}vmin)` }}
              />
            </Fragment>
          ))}
          {TAXI.stations.map((y, i) => (
            <span
              key={y}
              className="s-taxi-mark"
              style={{ top: at(y), left: `calc(${taxiX(y, narrow)}% + ${narrow ? 6 : 4}vmin)` }}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
          ))}
        </div>
        <div className="s-taxi-shade" aria-hidden="true" />
        <div className="s-taxi-jet s-taxi-jet--shadow" ref={shadow} aria-hidden="true">
          <JetTop shadow />
        </div>
        <div className="s-taxi-jet" ref={jet} aria-hidden="true">
          <JetTop />
        </div>
        <div className="s-taxi-copy">
          <p className="s-label" data-f>
            How it works
          </p>
          <h2 className="s-h3" id="how-title">
            <Mask>From request</Mask>
            <Mask>
              to <em className="accent">runway.</em>
            </Mask>
          </h2>
          <ol className="s-taxi-steps">
            {STEPS.map(([title, text], i) => (
              <li
                key={title}
                ref={(el) => {
                  items.current[i] = el;
                }}
              >
                <h3>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {title}
                </h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* The jet from directly above (a photograph, cut out, nose up), with its
   navigation lights: red on the left wing tip, green on the right, a red
   beacon on top and white strobes. The shadow is the same picture, black. */
function JetTop({ shadow = false }: { shadow?: boolean }) {
  return (
    <>
      <img className="s-jet" src={`data:image/webp;base64,UklGRqhsAABXRUJQVlA4WAoAAAAQAAAAnwIA7QIAQUxQSHwwAAAB8Mf//+qm/f89nuckaVJ3pxQo0ALFYbg7w93GcB02YWywDZgxgw13d3fZcHeXIhUq1L1po48/mqbNyTPnJM+PvCJiAuB//v+f///n//8Ds5IT4ySbPpBt4oedPuTKMvn/mKwpftyFY5YC12KhHjFzArO0GUsbtC8as0mKX9C0EdfzTNJ8NDN7IYs00WAOxtVjjyJfovmHfRgjDs5gOYtHM0YwEctriItii9xel0uL5ziWyPM/LL8+pyFLNA0r0IjXfZghWbXHFYGo+5IZUm7CCn7akBVqZaggo3Gdig2SZ2OFFw4mTNBcbYUZ8bonC9QmGyveoBvHsT/cSrTooyaE+elRYpmiuU6sj9setKgRT4SwPgPQ0rrFHNPj5xlrMUxpy/IQ+AotbsQNTgyPk1+y5dCY3ZbhgV/1QtCccGZ3Il+iEHU5c5gd8q1BEKi7r2J1ohNQmMaCsaxOPxTsYQ82x/WqYAwp/dic4ShYY96eSkxOinCwKGmBjMFpWCQgzL0QwODcQSEX5XZnbvhm8YLSqv9hbXj4xyAoVD8JY2wg8hYKW5MxgTA2n6DQM47UZGt89gqu8O0gtqY+Ct5QsETF0pBJwjOqX7diaVyMwkND8XyeoaliDXr1xUrMDA/b0QqN2qRuzIxTUJo1oCFrIc/KQL98qzDm3QpkZo6jdRa/7c/KcGesRJewxZmR6ZVlJcbMyw0Zme/RWgse9mZjFKuspij5F8LENEu1Gl3GPj8mpjdab8791kzMdCsqiOnPwvi/sSJM+TaEY19qoDVnXqgLTKtzqSZWlf9mJGFZFK4AwB+yKl3yrz4sS9BaDoAUWVfBZg+WhQQBxykLrCvvZiWWBUDmCvWKrcpQ8LYR28I7wxKDVWFRxhS2BQDuo5Wl7ObZJmP6Q1fGRfHUyjArriHj0i7d2gqTxjEu/6C15yd9y7hstLq81HWEbdlkdQVvD1dnWsJuWV3Jy+sfMy1DdFaHb15OZ1gITELrj3u3gGHhlZMpoIv/W8auAHxOAWPeBsKwyP+mgCHrbAjDUj2BAsash20YluZIw4wXMxTMCulLhaznc1XMCnSlgTH35ffuzEqNPjRAXdI6L2bFtxMVimPPVWJWVI+poIm7HcWs+BipYEh91ZxVkXkiFY1Zr1qzKvJwSqjf92dVoBYdEFNnylmVIbT4MN+dVdlFCWPW6lBW5R4ltIm7w9gUOSRRQp22sQabEuUTT4mCjDW12RSAREpoPuxrwKYQQgt13JGWbIqTjBZ5L053YlM4jxRKFLw62p1NAe8PlCh8frwroxKURgn1s5OtGZVQWhQ+vcCqRGfR4tWVroyKXyolit7c7MmohKRRovDt9R6MSv1sShS9u9+TUWlEi8K3rIpnzTRaxNxhVLhKtFDH3OvOpoBvKiUKY+60YVRCqfH2bms2hURmUEKffK+nB5sSkU4JTH3QP5BJ4T1SKKFPedA3iElR+tAi7+XdvsCm+qdSQpf0YLQvm1ItgxLqtw+6qdiUyumU0Cc+6O3FpMiUSZTIe3OnBzBN+TG3e7IpoEyhRPHbm4wK55REicI3N9uxKS7eyZTIj7nYjU0B9w+UyIu53JtRcUmhRH7MpWFsiswlmRIFMVd6synE+wMl8l9f6samgActCuMutmZUIJESOXH/NWVUfD9Q4v6VC9FMiovrj3pKFKVd7BHCohColkQJjDs6tDaLAhzcp8X1szPqMikhnkm0eHh2WkMmxXmimhIZGzZNdWZSoHM+JTS7//k0iEmR+6RQIm3Rwk+BSXWvlkoJ9fpvRrIpcj6eEpojn/VhU1QN0imhu/x9XzZF0SKbEpqbyweyKf6/aihRdHNpBzaF+5wW+Q9XNWRToFoGJbIfL6vNphASS4mcF8trEyYFuCRKYPLBJp5siiqFFklHugSwKSSJFglHhnixKZ4faJH4X193NsU9hRZxl0b7sik1MmgRf21qOJvSo4AWsZemfcSmDFHT4v2V2dEsCiEjqJFwfUEjFkUl/0FHi9ibnzdlUQDa5dFjXgM2pUEWLd7f/zqKTelVQIukh5Masylf6ShhSLg5sR6b0jWfEtmPdg8BJpU0yKJEwa2fm7Mp0DybDtr0o328GZWP8+lQkrilOjCqkzV00Cb87M2q9C6kg+79UmalZQ4l4v/0Y1XqZtFB+25xMKsSnk6H4gcLarAqzsl0KHn9e/sARoVLpAMWbv5kJKMCtMg9vH4G22R4furPZkwTvju39CMmhdAj6fZf9ZkUoMj1nxmn+JOfN2Wbkk5/14RtSj61oBmTQqhRHHNifCUmBaiR/fj8aGBSCTVy3p6fyDblxm4ZxDQZcx8trMumAC00KfuHAdOke/9TFGGbXozyZpsMj4f6sk36e/28mSZj+s3hrsAyGeIv9pYzTfq4y71dmCbEO+Nb8kyT4e6CL9gmY+KFjd2ZJjTG7ZlZiWnC2MvfR7JNyRe+CGGczsz2YJti946vzqQQeiQenxrGpHDwnhZx+yd7MCkEEmnx/tRnVdim+JMz6zApPLynRM67XWPkTFPu7V8/AiaVQCIdDPmHPglmmnRp69oC06RJ+CmQUQFa6JO/VTEqhBpxC9wYFaCF4e3XAWyT7sn8aMI0aR9/0VLONOHb6X16sk3JKxbMY5uKr26dwzEpPLynBMYeHx3MNiWeHhXApHCQSIuEU0NZlfe0SD7Sw41xOtYdmFSeImc6uDEpMnokXe7jy6Q40SP5eBc5kyKnRsm79Y0IkwKQSImCx4urApNKqKE904FtMmiXVwI2lYP3dMCCqS6MCoFESqT29WZUgBppA6P7sk3xo5qOIWwKSaJExpyQL52BsCiz1ZTAmOg7c4FBdV6kRmo+R83lgcxJnTdGpKv6XQDHkjh30CJ98+d4syJyiNyAdD7Wg/CEBSETnyCtc7aogPkkSq9LxUjxF5/L2A6Fym12OtLdGPuxM8sRMGsH2sAvolgN55AWv6BtfDpVBRyL4fN7LNpK3Y3aPHNBQjrGaNGGZv1bWc5U8FBnpxFtbOKnzkDYiRqLn6ENXjOEECaCcK6fXELbXLystsqJgYC65wrRZseN9mEeZHVmF6Mt1yXVdGEZOIicokFbb9xcC4CwCl4zH6AYvPtzCDCJcv8OV7QoEu/MYBFkIUdzUTxqdjR2Zg3q/2xEkfl9CwVhBniQD4pH8XlvnJecFYBeB/QoRrOOtHN2YgEUQcfSUay+39fY3dHHg8/KAhSzyTNcHHwNp1xCsbu1h8Jxp/D89AiK4XVdlLxDjkCzfQUojhO/qgzEAVdlajqK5pKk+l5KR5tn9zQU1Yaj7T0da70Oo+h+92uwinOQEfhomwbF+OlfeOIYUy5NRJFuONXK08nx5dE9C0V80VddfB1cru2vochXz23JObKa7kYJeG9cVZ44qubHoiTMv/1JkJxzNHEAvl88MaBUzN9bhTiaXGUd76KkzBru6mBq/DtKzp09HUlBC+JRghas7+ggIjDsKUrUpJV+POfYIcD7qWreKUHp+rJnDc6B49NWDjD4u3yUti/G+socNjW/BLdv8lHypm3toXDUgPP8CyiJX3/twTlkFKNfG1Eil7wYEeh4kYffNaCENuxv6sI7Vny+TkGJHfdla1eHCefm1upEEUrvl2vqKh0jyrDOR9+jNH802sMB4hI5ZFUcSnb10ipyB4draOvfM1HaT6jlyJA59/zrrhGl/p3h4SrimODc6nx3owjtgNlXm4Fjkm//XwnaCRM3VfZ0QNT4NhbtiO+WNeE4hwLn3f842hlPTeAJcSB03JuFdkYjapZ2As5REDA9Fu2SCUsa+CodAnUva9BemTolwoXY/YLm5qI98+XkcJl9jxt6Du2dNwaEO3P2u6GHdGj/fHe0pcxe13BPDtpH40cGyO1w8oC/i9Fuqovp5UfsbTWWvUK7asm23io7Gg/cJ3fQ7hq7so7MbgZtDqjRHvt8dghvF3Nqf+6+Ee2zJZcm1SB2LgJQa1V+Edpxjw31sW9BsxnpL9C+W7Smh8KeNeuOEe2/cX8081XYqXrs0KBd2PB2SojCDuUe9vNjtBtr/vs4zO4UOuku2pUz9rfzd+PsSb1O6tDefG9XN4W9SOk0bmUs2qMftOZl9qGqm4vRTp05JUpmB3KddBnt2B9m1LL3OLXYrkV7tt6YNTfCrtNwWzzau/V4f4G/3cZ/WRzawY2ofdbJLuMUuDAB7eV5WXsCZfYVnoB8Vo4e7en5X/rbU5QKaPBTIdrbz44M8eHtJdyUZa+NaH8vuDDeS2kfcRp56wPa53M21azia/8IabjXiHZ7o2Z+/2ruxK6h6HIuBe37yWv6uxF7BQGI/O0p2v1L/usDdkvFX5cMevsfYuK/UyPsEHKF+9xrOegozJwXQewOn844/gEdifEzAu0L8o43n6Wjg/G/0c52hPCZMeiANJxrZifgIhfeyUDHZNpqmT0geELcK3RYJt9pr5J6iiG3i9Gxubq7tOuw0YgOz+LVXaVb3S2v0SH65qua0sz5x6foKNXHzQ+QWjLOrfkxAzpSrw0Ik1bymRtiDOhYzT7brxIvnULmFaEGHa3aD/sa8dKI+E29rEWHrPH+SIUU8v0ytgQdtvmn27pInZAuZ5+jQzd3a2tXSdNj+wc9Onoz//CTLLI+v6Vrdej41V6cIFGCJl3RoYM4fnlTufTw6vQC7YxajUG8IaavakSkhaLvESPaFWOTn927+/JDZkmJWEOMXVBDSkStSkL74p4vFy3+e/mmQ0dvvU3OzC8uFmWIN0Z6SwV+1lM0SAA9TbZX8fKvGlm3xeCZ3yzbvv/cpYcJKdnZWQU52eocrZjCgkOtZFLAu9dFLYr54sSkNM2rp1c+azlfTY2cxX5gknfyq9qgw5gfft2048KpC3fu3L9949HjmLQSrd4gjhDzF1V1FXsuHf9NR9H+9MCNMwfHhVVrt8Utws9nitcRaqStqGrKpFzh4l0ptF7TdgPHzvhh6c4DR86evfEkPlNdLIoQU7bVFXXyAXsy9Ci6k7bu3rzmwj9fHehUqTUAOLv61A2LDvfv0+7yQSMddOnbzDNT5uwaWrtTv+nzFq7Zvuvk1ZjcXIMYQnwwJ1S8BS7LQ3FtPD+/R/eeXYM9XGp1jZb7uIT4gALK5KHagEhKFMeurFIxpol7YHi9boPn/7nt37cJH3Lz9OIHdf8OkIszxaA4I4pkfU5eXtL4qOjKnjzU9/YgAAq5kodyNwmfinTUpmwIsYRJTuEf3qDdnJUHTz9KLikWPYjJS8NFGGl9NAdFsT7+/p0ZqggPGZgmBCpcBtUpUZK4srLFTMt8qrX+dMmBa2+Mogfx+awIIrIaLshDcbxvdm0A4hvhrCzDku7BzSihTdgUKBDT7o0mHcgTP1jyeG6YmAr79g2K5DdTAQgItcnSVgY6FCdtDRMUgLzKJr34QY1h+6duYsln4jUjilZj3IiuC/PNWD7GG4Tr3CWAEtqs7dUEBjC+sIy3e6+k5OlK1BoRgqhN3dNaFCkGP9OhSE19911TnxrByvDDZsyvxgnHv2uVNkjJwsNVBTet2FRCB7lXjR6Ldl159D6jCI1GkYGofrOulughjZfnoCgtuXR8+/QAwvk4K+T+60rKMIxVgmD5ISuid9Mi51AYJ7SRuaa2ukBpr3rDZm289i4hTa3X6fViAhGfTQ8VN40Xv0Exem/tH58GcG79IsCk50fvynjXCoQrrxZG/CmhT9oZQQRGhmeZyBpLTAAA8W4y7OsNxx8mFWQVaQ1iAvFwMxETOisGDaIjZs7goTUJgNIFzOSflnEmQkBAvIKitXQojt8cCkLvn2riZhiYrwyNbPLJ77tuJSRlazUiQv/2QFtvcaIYcrcYRaW6IP/niPZBAG0ACAHzFxpNLWooFxBA3YY5dCiJ/SdAcO3flTKuU5ajNHGv3mbGsmvJGQX5iEZxgIhZK6qIEP8GZ/JQRKoT3m2p7h/Aue8DAA7K7V5DY+oXGQi6yvxiOuhTVwcJrvmbUoYFULGci3dA5wUHr6aU6EUDYtxoX5HhV/9QLIrHor0bZ9QLB7l/bYDmcqjIql1jTS3khAWR1+mAyXujZEKr+qDUuy4VZJL3iBiy8nxsprZYZxQFmHe6naeYaPn9zWIUi/HfTuvvDZaOaD3B1DwQtmzcQ0okHW3OC62aifWuligtr/rxjJUXY9U6UYCYurW3q1wkVP/6eLIRxWHMiOY9eAAnuaWifGuamiQwrv4hSuSdbwxCD79bahRYXhlWpdPY3w4+SM0pLNbbPMTMHf19xIDv/FUn9Wj785Ofja0e0DFKAYJ0gka5pYwjBAZ1blIi51xdwYU9QMSs9sRyQMDL16Neu3Hrb77JLLJ9iB+W11baOt5l2KNMtPkPz67r6Qyg8JOBMOX92td6WurVRwIjyzV0MKTuqUGEVrlUbEMhmJQD8azafs7WO++LShltGWL85h62jSiXHkFb/+/PM8eFAqhAwM5jP4OBpQ7JBQZDsumgid8YDYK7gYhXK4GgiVu1pp/+tv1iglqjM9gyxCdtKxMbJv9Yhzb9v5EDxnUCiAwCobtCzfuIeMJNYPIRqXQwfthdjwiMC9uNqN3kISwADhQeAVH9Zvxx5HWezmjDMHFNgA3jTqMN1zaP8geo60TACgmBhVptfGdOYOTbIjpo3m6KBoETl89i8MFHnNAACAAQTukZ2Wnq6RS97ULNZ7YrpMcBgw2bC/5KAA6sVdmqjTcHQv+VFnErI4QG4DflxlceYNWBn760YZg628M28c6tNuej7S6sKwNbSzrn0AEzDtaXCQ48u0aAta+0ZZg10dMmhbb9vght7brZr8ra4WJ7YIyeEkl7GyiFB0q51c3U2jLjiymhnG3x8nJxcqo7uwhtavHBKR2VTtFxZUwGG9wHKZm8rzlvBRSMjjOlT9v+xT2bgxj3i89QhQ2pd63/+szHDwvQdmamXp8aonTzdPIKflbGWH/e5iiCtdRoSWwRuW4qY6Qy2L3SrynpWtuC2osXImxH1KMLK+LQdhbcPLMhCMDTGUBRX+k102BCPUBGbA5pnEmJlH0NFLYIdpvQPuniFKb0AvCfeuZ8rC1BvL1xdqSNCLiEmI22Mnvd0k+cIgFAAaYjo9QmrtQiYHsj0umgid0YRWzSF4ZSeVt9oTRxA4BGa35/akMQ8VVTm0AmoM3MXDCkDQCBWmAukZs67mOLAhPpoI5ZUwVscp2CUjlfyEwAgEwBAFEj/75lQ3SDFTIbUOmBTdBp0hZHV/XhAAgH5XQuMXHIJtV+TIeih8uCbVNAbqn09lDesIb+Ub8Xlhhsw8HJq5sR6oX/iPTXxN5rHewKVd2BQAVOLjJxJgBssN9DOmTf/M3fNjlllzpGysURAG+V0+D7L/JsgO5Z3s76MtqNiqVdyZkdn/m7AO8EFR2+uJTmUrQtUu6jQ9bNH71sE59V6nuw4IDdJzNoh4iJPzWjm8vEOyVUS1o4Z4gLBxBEwIJBbxDxw0g3W+S+mQ5Fd34MtE1BeYioG11xPAFw6vL5r+9oV/z4Oz+aNb6YjxR/N75DA5kcQAYW5qYg4tNKClsUvcxIhewTn3naJHfPLES8711xAEAAAKI6jL5HNX3GxS4U83yC1M7L+C3CD6Ax4QlYmrh21yLuB2KLPGcW0eG/sW42iYOriHgOLEwIANTyDR7wKkdNK8TinyvLKUW47Ujt51GcEgT8s/5ua7DJzf7JpULeyUkBNgngL8SkaEuV6RroVn/ArhhaYdyaKI5O8k+z6LUCZCDkqnP8PW2TRx81DYzpxwa52qhqe/JHg2BlAc5eNR7SCt9/pqASqfMCqZ3ZG0Ryaz0NtO92tQNb7TbAWzgA8kC/QWpaYeIYnkbQKZcuuqwf5pb1NMJdHCm+RyMFdG82tCS2SvDeyuyy9AbK4A0fCilgFlI0+cU3Iaq6Nf8r4yoh4shlZiFS0PDqt7oglrltZSTVaH/6dTpVjH186RNa5wY1nh/7JUIJAByZYcq4HEQy6XWJBvq3v0aKJucuZbQAAGi8/NRFeiBO4AhtlLuRjvmrv6gFACoAILJZBhPq9mIJapykge7Jz1GiCaJMZdSGqjIAkLlOnP+SGr/5BdOmUiEVvvu4JQ9ACJiuedtEnp9oqnSBBtpHX4eLp5qmjnpx7hwAEACo37vPezr8NX2BD10avEJr1+XeaBVMPD2BQNm8bJ+JfF40hV6lwxd+oqlhdVOf8wTKJB615A2q/pSlsb68guMtOZp4XEIr/3Bhmj8HFbjeRKxCNAX+qaaA7t4kV9EUFJpXSj+osaosAAJycPH87u5rjZUhpl0br1LSY67eyo52BOAUFdEytdQ/IJZJ1SUFFNA+neosmkD+Uyn1+Jpyc0pzvjVk9aevLbYyxAziTY2WiWjNB8cMdgEZVPCTUiPEBO/lxAMoVRUE8vl6CugeDuUtwIkN6F7qei2oUAWBfpuNVpY7K8iJEp2S0VqN+rcdG3iCJf8qVT1MPBCZm3tA1aqBSkWFaSigvdefVBRR1mnbQikyupY66CavEOA5mUt0t8t6oxVhTKdgKhC392idhfFHmnl7g4WdYhHPufNiwS16X0FBQZFaXZifuqdnNbcKCP6rwPoMH252gYqVNx39195ThxeLjCq3EItGEahoAgDObt0fx6mt5rEL0HGuxhquHDk+3JuAE28paHTr3/ogEuXN92LZhoRzO/d81SWgPMR3cp71GbOu9iQVEtV7/67dv3TpLBMZMBfxHljWhQBw4w7ffKexirR+nb1pEL7wneAe/DXHFQBcnUGAHn4ERCI3NrvIWBYmbV/XYcGRxdXLAdA/w2h1hucn20BFjt228yVqNnspidio9/X8ARYqzQHU6Dty7XMrwNidvXjra3tqcZKwXn7RoxoAgIyAuI5ORB2af+/Bm4wNXHn6xOuszhh3qEGF/JJZhIj7QYRWdwNhKpx458g+I58IDvdOklld5fjNt1GwhsK3oys3IQDAgegmHfpfwQrMVYGLiphBmt7WW53h2dao8vEeQdvOvULEQ7xZnEhwUQgEgAeQQ3DlaSn5ekGpF/Tlra1eTAoKVPfkzpcNw5UciPTqu6ZUiHEE+PZRmaFsdFBndcZ7y6qUQ+bPuQZWfx9rRET824NwvMozOKJ+4yYRIkHoCuCVHrNuvxYQ6r+rbl3uEaM6PRHIyVkuAN6tQZTL6vjAPKzgU6p9D93NAPc1aqtTX/zCyzwS+PWkNi1apqHp/Ut+W7rx0I04A2J8O3BRiC4AmZwDed3vNtwVDB7pWtOq3Iad2YsCTPl7+Cc+AATEuvfy/3ZfraicYwZsTMxQ/lVotLbEEzPLoar9Rn3v2iltGea/q+1fPUJ8lXZXAtScsuilQLQbWllTiPNltdFShpiBTWq6gWgnAKNCXbahZZeCmWHbsqwu/sgUZ/OCfs8rwQqP++3cz16irMwqHebEGQWAz8f4WRE3WYMWLU540jfYHYAHItZIh0rBE53bay0UC6SsgNXZ1ndguNIs8vHFDGPFoRFvtnIVcQDEw/uz2EyL4d7prlZ0Bi157/gYAKjsDqK++p/u/lVno4Xzq4GZY9PR2l/s7mGe8+xnOrRo5jx3UQduHgCNNp96baHHY0KtZ3Byxa1ZNCUQgPAg9mWeblVHv7OU4Wtzhn6wvk3t5GaFroqxkP4XX07UAQAHAGMWbSy2BB7taj3LsIKPDukGktElXFYJLX4EuLJaPbe+FY04s+pue621DG6rJfoACAkM9Gzb+5QFcsc2sZbo1xVQUnC/TRV3ACBEIvA+nj2MFrsOpKygC9a3rDqY3etSjtFCTzqCJFQRHz4wctrrwgrCg3M4KxmJ5c17eu4jngMgICWbR55Hi18Drqyax4xWpn78Q5hZnotjCtHC7/tKAwAC4BnAqdbfT62Q/MUtrUOx2ryk7ZsGy0GC8hBvuTv+bmW5bkcrz70w2dOs8J0xBZbKHeUkEcz8ZOu+R+UzPprkIjjCE6heYE7a/FYAAHIpooizXGx7l7J81uutLO/UaC/zDqZpLVW0sprEcPYDUufvS+XBktVBgoMJn0I1NK02Gg/UAslKGmdarmg0lD1kVa6VpV+a5mlWnX9z0dIl1yIlRmmfRUPbzNCYZ7z+e1XBuY76KMGE4W6rSm1UAESiyORfaC2Hi3mujEFfvreyD1fnqsxqcjnHYvq39SUI7y5rEtl19P1sMzDxUoTgAFyKEA1Y+JMbqMaMCwWp6lfpOApwuxsxRaZNv2pl2benO5nV6W66xXQpdSRIaUWf4R0WPogrK+2P9jKhcdAu8x4ab08EQjj30fU4qQLktBDWgmkZ1Gmx3Mrw0ScKc5RjH+ZZTJ/aSqIAQJshX/+z/7Wpwj+/UQnvctJE3BQBwBEOAIhkcTonhD1ylYIPDuU5APl9azvX0VnBl+X/xXO0fPEk6QIQXb/eqH9NqKeFEaGB6lVc3+leIHm55q8EQQDA28fTte/9GLT29ImbOwSFOJvyWhIngJK/pAwAp9h+9DYiGr51qyy41djJ0xMkrzxkgVEIhvnRH01+o9FqjUhBQ0lGwcL6DUJLKbejALUnpA2Ac0STS1rE31wjBLfhhVIOUvhrQVA28V7qrQ0Jxyc3CYL+GiGUXDPlJJcqAM7d12di2o4qQgt/3B+k8S9oi5/8++TCnrXnV+SgELVPnUz4uUkXCAieeh+xjrA4pyHq2kQK8aHrbBIi5sZnoECNb/1NTB0mYYCfsA6zfIXFu07JrAqS2H2DrRJyXiAhAMoQVykj7zwlQ+3PCQq4r9bJpRH8IX6ya/IykL6N4xI7gqCJYsUMkMS83y/iJ28sEAnkee5LV2FB0POp0iiw32vRo8//ASTxlvNOwnL5CCdIIhLUG0WvVr1UChFY9sZVWKQpjpdGft1FUMkKXgIBLFjiJCxoUtQdiAQC6Ct+9CVbnCVR/xlyYYVuO+0GkpgfIX5Qc1wmiTo88xaW+6aNIIlJyGAxdDZAEtW77CUojl+9WRqB7BMRpL3fkpNCjWNqCcojWL9WIjmPE0O32nhLIdjTS1DghWskUt0vxdBNf5kk2jZbaD9JJL9FIqjkhhdI4iXrhdUgb6BE4sVQ0dM20qj5BWFteB0gkeTLRJDmUQcPSaQ8Kqx190Eie24SQepngwIlkeqaXFAP7kmlsJtiKKYTSGKyvJGgMu9LJf84EaR51lsacYt8BMTDh4scL4mUYXkiSP16MS+JIGq6gDj4cMYtQBJB1AMRVPzsE4U0arZUQABJG0AmjdxPiyD1ywYgjauvF9SrJiCNK0cliqDcl92l0k4htY2XS6RmzQwiKP/dKIkUukohoM/SiUTi/Z+KoLzHzSRS5cuRgiGwO58QaQSBr0VQ4f0GEinw8XDBcHA2m5NJI+eQRBGkvtNaIim/HSYYgLMHCJFGipqpYuh2I4nEL1ogGB7ODQNpzEN4lggqvFtLIrl9v0YhFOAutJdI0S7+BWLoUk1OGkHn6SBUIrvWXSpN7aARQcVnfUAiV24onCrPq0ikBpt7vRdB6iOV5BJJyG3S6qmkkcrP/44Iyj/lx9kdZhjDiTSCbz86LYLyDsvB7viDIRQkslvQVfFjyNvlZn9YlOQrlSDwufjRZ+72sz9M+kwumaKeiaENvP1hRGOQzM4rxI82/UewPxKQzp6LRVDKdzL7g5T2+F0EJSx26ME8ERQ/Gxz6U8SPLmGIQ899qPjRxDQjDjzSbZgIuh0JDv0eosdQfL4O63SkqiOPRI8QP/lbwh15IOspgv4KdugF9hA9xqxv/R16Pu0zRE/qRLlDD4KPix1D4iCZY4//U+QYdY+aE8ce/CZyDNortcGRTyrBH2Kn5Fwlhx508f5W5BjVq30ce1HRU0SOoeB3f4eectqSiWpxo09f6OHQA7ePA86LGmNJ3HjOsUf85MdEzsuB4OAncFTcqC82d/z9YRQzhsKD1Rx9IOuWLWaKM/7xdPgpqyWLGW3yTM7hpyLvxEz+q37g8K8SHCdmcq42cvw1+/ieiDFk7Y7gHX4gH2oULwWpC1Xg+HepahAv+S+6AwvooRUveRcrMwHuq0VLSer+ICaADBYtBe+W8kyArINYMWQ96wtMIB95T6QUp1wOZQO4yvNFijp1m4wNILJPxUrKKGAFm8aKEkNOTCtWgHPbLUo07/c1ZwWU7htEiTb2SxUrQMiMEhFiSL3ZApjB4E6vRIjxww4fdqB6xA0RUpTwnYowA0S13CA+kp/3A4awfnSO+PhwvQFLUDVIfOQm7ApmCQJr3hcdWUk/AlPIDRIdme9msQXKyqIj/WETtoCEGsXGh+subAG4nBQZhqQjSsZAOU1kFMeukjEGisEiIy9mHrCFxK+byMh+PpE1qNqsSFQYM5725NgCgPCHoqLgxd2RwBg6Dz8hKrSJL7sxB42WiAlDWvbjgawBgNcxrU3Sl1zdaobRiPqsorRHCcm/1/JkD1w8eidVgHbxIcqVnOrfOPQmor6UNiUu8cnNp8+fXu4NTKLSZ9iuzHLtiJiyiWr6e8tbgXOjgw+LEdPfxpw/tv/Q6s0/Tg0CRpGEQfd5G826+rlPw4/k099Q7P3yKgBuANWHH75wat2mr6fOmtOsMrCMBEDVsu30CwWoPjquR+sQcAJwq/rZUkoZCp8siyBgusUXXSpVCvQL8Ab2kQAX3qhOXZUbAAAHAAqVbEU+jTQvNs4LgbI5FbCVvBLM5rnWd+lTdHtaZWBHncH7JGUM6de+5oAt9dpNFeO7Pf1UwJiS6iPSKZK5twUHzKlC1eA9NTTrqwOT6hd9nxIZ3/s6sSnEOXxlCQ2efcIDu8ovpkBCX2BaZZ2LrEx7vQ9hW8C1c7IVGUuSdnYE1pVAj1TrMbxdWBnYV5ms1Qdr0bz/3AuY2CrNHlhH8au/vIGN5WX1X1uB8cPlWd7AyhL3ppeNgss6OU0GLG14nNAKDnYJBJaWUzbNE1bJ6VbA2HLQrEhABt2xFsDgdskQTEnGtpbA4Mq8eqcKJOfZtghgcgmMUQsi7c7yesDqhq4UQtHlf9oAs0tUpzQWy7n2+wDC7gA4rbdU7o319YHlJVD9oWXSL23rLmN6AKBVoiXiz+7qoATGl/94s6biXh88NZ0A8xsZkllRxqQjh5cAA8y75FeU9r9Ny5xYIM71ZkXFn9zWmrBAAPMq6N2NU0PlwAYPr6AXt053AEa4dcUUPL6zNZoRIlEV8/zG3bnACAfVq5iYm7e+YoXk/vcqQKd7ffnmeFYI2u4vX/qu3Teu3m7PDHnOKVfSju17bj0+14oZqtqvPCWHthw4Obff9gBmyKVLeYoO7FgeqYRwYIYVbcthVO/b9Q2wxREPzStIPbQKWONfzctN2c8auTb7xjytevf+MWyRZ/s55qFx9+n1CpAxRFVVY3Xm4Y4j53a1X+3ODrl4tksvx92jl7Ztux7ACgW6DFoyV18OjPt324aj/myQc48tHb5cUeNGeTDnwepFldkg0mZjpJMK9pcr/cCuQXI2yCQPh8qT9d++S52BISawymhezMVb+3c1ZYkAmqaZd+DcrQUNFGxRaKJZKbuvrHcDtlipiDUrds/5v4E5vm5O4YP9RweyRxONZuTf3b+vG3Pk1ExvRtGDQztqMUf+ww1m5Fw/vQnY40CdGbk3TjBI7Rvqzbl+dCt71LDrc3OuHN3JHoHLKjNyLp3cwiDBN2XpX5083YBFGlMWZpy6OJtBqt6yLEPC6X+dGSS/RmUZXxy46MMgKWqXZXh96JQXgwRV3pux74wPi6RcU4bx7YHT3gwSgcllYMa/51kkgBFlZV664cMiycaV9eHMv14MEl9vdllZF094MkgkZLC6jJxLe90ZJIC6MWUU3tnjxiI5eZ8pI+PcJlcWCZz2lJF2drc7g9RsVKMXZmxzY5Dqja5xuYz0CytdGCQ5B7+VkXD4OycGyXsWWVrGi72NgUF2+lJW1oP1rVkkwsOysn7qwCLxAH+VETPGn0VyU7V7XEZy/7rTPdmjDrHpWPbWyC6Lw5ij3heumYFntsZd6sgUKbrNub7phTmIhfnxX4QzRNwSg16D5da+nM4zQq4R/6ZrsULVMW2YIPfB74uxwuMm1yaMjwLqbDGgBfPx2VcubI983nO0rEGv3Vub5Qk8F4+WT7/VkGN1PMe8RiEaUb02nM1pdjRXJwhEI97szOAE/vYGhZz6OXPT6QoKXHOhn4yh4fx2pqPgDSnnqzMzzrOfonU+b6tgY/z+VqO1atbWZF4IqKbtQWt+Mph1kY/e+wGtO+VUNaal6qp0tP7b411YFQIjDqbmUwAT/4xmUjhoviItuQBpmJF5axiLwo/8rxhpacDYrXVZE1JjbYrOQA1E1L1b6s+U+PaPfYKUNZS87ubEjDj3W/tcjRQuWeLLiPT453mhHul8vCYT0upGdglS+8VRb9aD1PqhBOmeNM+N6ag59lU2Un93N4ajwaEitIXaaUGMhtOMO/lGm4CFp3uxGPKoQ7fQdsZvD2cuIr67nYM2NeYTd7Zi+L0X6WhjtVtqMBTR/1zXog2+NoaV8FhwtrgQbXLBkWoywjooZBC68kgc2uw7n7ozDqRK82GXnmvRhquPdCVMA3RakadDG69e3JRhaLT6cp4WbX7xnWkyRkEx+zKKQiMmnqjCswiRm97rxEHppx1UzEHdkRtzUEwmLKrGGLRYr35tEBWovjfegyHwX3g+A8Vn/pZarADf/HQhitOEeUEcCxDyzRsUre/Pja7qmOsQZIbL0EMaFLHG5AtdnRxvqkmnIkx5hfUZl6lHcWt4vSbK4aZo3FSmIKUCvtuahSL4WR/iYCMApLMzAGmyPxvFcc6Sqg41VVMllO4x8AqK5/jRPg60aicWrA0F0nzbOxTTJb83dJxV6Vv74osbV56lorhWPxnMO8o44HajKC852JJzjIHXEhTrxfODHGLRoxNFG+LBVn5ujq7Wow6+0og4jNsf7dhSTVj3rwZtoBE1iGikEuK1Mf4OK9656dR/3qIN1D44deX+67sJ8ZTC9P2d/RxTTm1mnXmENM/dUWDC+PDbyb3rN48edI5WiI9/aeHsgBr45bjHSPN1M3tCH10p7blFPdwBACK/ekUrfLZvhKfDybfRiGNGemXObKkEcIPPShXv/60OmK7e+oSBTph9ZLifY4mQkPr/IZ21aWc7Vqrb1Al4JYEBpdRbvg8rA8A5sNHx1EIKoe76bHeHErSYeR+p/Oa/KbUCwa06lFYFdDexLRrMJAEAXNcLL+mDuvTZSseRK9Q4jzS+t/LHaICIylCmR/hAE4ebmwMABAAiv19+lzaou9KDOIxCtj9G+l4bOToCgOfB/OGl8lY0KQcAcABQbfiviXRBPOvnMBqCtNUkbK0bAH4AHAfmc0NLFW2vANN8WNS4fC1NDH/LHEMcPKGK5s2jOd5uvMwPCFTgxyY21qsoAODc6m+MeU8NxL6OIXCKoci53TOclQABcqjgnqWyf6prAYUKwL3flt13aPG93DHUL48W+z4f7Q4AvmDBzqXyvgmzQGlVDRmEzvkilgqp4Y6hTUjFf6YNbgAWl3UrVfhHFQsBcBwARPU7a7Q+jHQEcbDH6grS33xTQw7AAbEU379UzldhFgMADgDcQyutSS+wsr4OIOJR97Z1pVzd1RxkAV4gzMalsif5CMHMJgdvZFvTYQcQH/ab0Yri1y5rCwCcGwi0aXSp3ImuggLg+i7bXWQ16gaOH5D9jdZatHlEexB4p/qlska5C4vnAGRdR26wEm0tBxB8ZRW6tHnNawZ7eXECI7VKpXZxFhYAcACgiu5xU2sFxUrO8eO+W3gfYg7W8Q0HAI6AwJ0jSsVHyAVXpsJz9Ys3hQLDQ+D4bYECT7u0rhaAwhusMsJUOGctJsccOKMX1J+OH/fuBiEd+npebzew5tBSKW1V1kMIByD/9NsLAtoJvKMnpBsK9uX0fl5uYOW9S6VOqmk9pTkACOrWZadQ3so5R0+NLoIozL61KNoHAORWRpqXyvq9pXWVqarULS5bI4DnoHT0QA/LaR5c7sEpiQIo6BVcKmdTJyqAhxKcRp6/nW6pGCU4epVDLWQ4uGKqEwQAJd1M5O7oSocyu63YYZnYMCdHT91pFtk/ZmC0DGgaaGJnZ4rIgRAYMOaABWI8FI4ej0UVps/q38APwMWJPjnr21IEgFcAgEf9sQl6Y8XEBYCjV762QgrePRvp6qJylgFlSYAeEfPWNaeKSRkHKtf2V+MqoniSw8dla/nyT50cAeAENA4NLkTEwm1N6WNapvjp2Mty6b50+HgnlCPlyPwBAAqg9MD6RkQsOtCGVh48QL2vv79tXsFgh48/mvt4Tp+GXgDAE1p5V3+HiAV729IKADhQQYNeI9LNMCx1+PjmmVDnJn9SxceTB+CA5r6XEbFwT2uKAcgIAFQOG5+ebwLXOXxcriIm3Dn8EeHAFrpfR8T83R2oZlIOwHmsuROPaJwPnINHNmbnproAALaBjEfE3M0d6QcAHABEL9318iNwAPNgQ7shYs4G21Bmay9HkIyzIU3zED8stinMpcdBxJRvurFLBEaV4F3/YHYJwHXutZ7ANnOV4H/+/5///+f//xMTVlA4IAY8AAAQbQGdASqgAu4CPm02mEikIy0iI3LJSaANiWlu+9eZqMgZm/ID9AKQ5s7JhJL/ush+t01fj//3eTyDDvkepf9/773nctNy9AD9VfWj9Vv+5f9z0i9UY9O/0D8Pf2V+bHjn+X/LD91faH8X+x/zH5nfuj8IumPtjzY/hn0l6T/sx5W/KzUO/Jv6X/wfFh2/O8/6n9lvYF9yPrfgE/S/q99jP/F7gf9J/uvqV/qvFP+wf7T2Bv5f/Zf/R/jvdh/uf/x/rPQf+Z/6n9sfgF/mH9u/ZT21PYL+5//s9zP9cv/0MbOKg6tYwkRbKTOFQdWsYSItlJnCoOrWMJEWykzg4NvxNZcdV05rMw01jCRFspM4VB1axhIi2UmcKg2dLNNIg22cgEwP/p5kwcRP364CQRYUHVrGEiLZSZwqDq1jCRFpE1ZrOzylSbczBooJntVZ6sKUrl40rVjCRFspM4VB1axhIi2UmcKf9f5rH8Yrr3YJhbkM/Naz54t+OEW/gr6/0cI+iItlJnCoOrWMJEWykzhUGu1GJyDRhXoFQXmAT2X//7wYluiudg2dtuLWini6YApcJxfwPqhIi2UmcKg6tYwkRbKTOFQdLuWexieCa5VhCsgDLQMfP71LjuuPT00QeU8MNN/6UHVrGEiLZSZwqDq1jCRE+akYbrfj8WWaR6TwRToyDJMIkMggoSL9ERbKTOFQdWsYSItlJnCoOm28zeXiMbFtJYvep6XikGITyn7tZRNYSCLCg6tYwkRbKTOFQdWsYSHOq+9ks0UYLlt+VnPmyvQi6iwoOrWMJEWykzhUHVrGEiLR8i0CKZtSicN1cH2nBiuJumSwR6oYH4tB1axhIi2UmcKg6tYwkRaQn/fcQHirLOVPxDsDMs1BGslspM4VB1axhIi2UmcKg6tSFAJ2miAax3KjGEmHaz7hPQwCWpM4VB1axhIi2UmcKg6tYwjsxZIZmrH+H8d5kvW7TSt/0oOrWMJEWykzhUHVrGEh3Quj9ohM8MWKRLNm+Qk7oHkhhIIsKDq1jCRFspM4VB1axhHOn+EGV14aMp9IQ/0c7gKcbTxl0LC/lsuylspM4VB1axhIi2UmcKg6aQcHiPOv/+C6+AnIb+ISTaApm6Pu11dLsQb4WqjcuFFs1DF1YQYmP0OpINf9KDq1jCRFspM4VB1almYHtvELVoKFTNfbdIv/s0Bxdiq21MQrcMDUWnU9fcyLtKcuSY+E3UY6i/C6rPPD7eRFhQdWsYSItlJnCoOl7rAZNBKdQYV+mdB7+K1pzpYtas0gZPQEcw8s0jWI45LGYHwcixEPkqLT8QGGuYm0cxwiJjcI+iItlJnCoOrWMG+qDDVoTwjyCp3nNf/OXHwwT+FHFf8vBTSmZe7LSpvc7wVA8b07XYrWU9rNFzH/2YbfXo6tYwkRbKTODt7tfkF5d//TGIX//eAytcKkp4bWE+90Fn1ByjGCjj+lXtxwm+U1bmh+koWVUdTTV0580ErbaiS0mLQdWsYSItLybX4v7eFf8Om83/WJ6hEokKAf/QGF98sO/i+DCR/ekRsOIzKYe1+iBaYEK9QBeHDAQ2Pnf50rBeJtH7qrt+mnpia/6Pzn6z6s7iPcOrWMJDmmL57rZR3jB50W5vMVcvU/TkfAeXds6nYNFO40WoPdWAd+3kKFz68UTvGVbD0u2QU8ZpzHa8qPVliYCZ+eJRaAmeGPwWmSRK9CZDPW7SuSQwU98dvAZjFynHe4uT5VK4nsKDq1LaI1rB9602//ssf/70pLWig2wilHxn0yDrkF1viJtUyXLCWpJESrjxkEv+q/YPxR6uDxxmVKYICJcOd4LobLhM06IFRvdnPOMq/+6LkH2P/pb7JzCeABrMIIqHVEoCDYfRYtQRHb8w71fRHPSx/FW77jW66/w4rJ2hHnuExCdi/VzQNH/+sUU18M/OlHez3vLlB0rTn7UH//SrIBYpCybzXE0gPLIUw5YSK+XfztxeaURgHlGfMT952BcO0UtxGQZXRhvbZ1uiGyHeAudETvtHkSqX9mu/6Q1Kq3/1hZh5LBS9hixFw0sxM/n5aRuhdgyeLE6jdg9C84Fv2zCi74ZZN9d4EazbL8+r0yxipsmYSJ37VeHreAh5hAz1tnYjW83ENX/9GC4XAIqRMB9OmXChGY3YeWF2WkluCyHqw79cmgoOl891IrCrVEWxR+Rtc8yGnwNBkRP0gLcIYDH/MOkJ89AMXp23YvN4+1j2nx89cqauwAip7q9u1x7JUaon4kVFM7Ph8SHzIl657xsrWgJw8nlEDp/mBMt2IM/sp4Y+Qysf+DorF4CDc6Qgjz/NYPoh2nT00eG4JetL/a7SVlzYcdTdWOIwN+j56KZzbH+mJ0jVQHlVmxDYb3jUTOVFuWHSGntM9foD/9J/5uGwWkUznotXc+TXQ/xRBuldkGOCZ/Ai1nKBxXGgb1rXbGw+KAIJ3ytnXrsZl7bH14ScF/8CiXUGI6Jx4HCoNq/mR5pMf+hVXwQkvqOgSMktRDQwVvRZ/C4EbD0HmCe0YQtq4gE59R4HgEfMTq51e/+gyhjv3/SVVeBWZX8am1MB1zvNTJyodR2HLttQqe40zMZeu9B1axhHMFfpUd8dxQygvDMXKNXZAO8/dX1aoCHpzwEprZQ+kqclcoswB7F+/6UG5J2oUKdn1sYzJ6WMxKSZRFspM4U/+l4HkUV2D5J8T5ORKAD6QdhQiV6t+YhMZr7yKh6BAnoSItlJnB4CRrZ2M2+sG/6UHVrFzIxd8fTTJ1eq/fVSCW3DcRfnmMuKu/U1QS42+vso6Z6+u6KbbtNxqpBrWoJYjXvpQdWsYOpH/0oOrWMJDuWUQF2mkBHXXia+KMzriXUC4yS04jEwtIfSBN00Fis6oCAp59FrplCnkqbfbZ+QpCn2A5yxSg6tYwkRbKTOFQdWsXfEGPKztn38ncovZDA7gSIsseofl4lzQ8fGLxa8x6UTelJMdyhFzxSLCg6tYwkRbKTOFQdWsI4HHi+JyQgj1i4r16r8e0G62ZV+GYd2odH1e7MtOyrYh7FSJEasYSItlJnCoOrWMJEWykjVIuwlGUYkwAt1+xxNBsyhT8+A25h6zX3/RO4rDQwy7lUff1T9Bq1tcp0naHpn/Sg6tYwkRbKTOFQdWsYR5ZPiFoUYjP9np2GXVKto93JZggWNi0HVrGEiLZSZwqDq1jCRFspJKm/WO3KCp3D9apmGVZM4VB1axhIi2UmcKg6tYwkRbGzL+ysyw78y9xzMg/LP7bIcaakRbKTOFQdWsYSItlJnCoOrWLlkqxN6zXFoOrWMJEWykzhUHVrGEiLZSZJFJcw9tiT0ZfNg9ZkRmDqbYv3/Sg6tYwkRbKTOFQdWsYN9Rmw/m72UV/4EV9E95C8kfgaOClETAuP647divUsvevfv+lB1axhIi2UmcKg6tYV1mFDmf92v7P9P9BvrsMYsofEyHCrKagORghOeR7sLITYJCu7GdlqIyPfE8SItlJnCoOrWMJEWykzg4jtaalDDw5f2H/pPXQzL3rIeYtxIA6rGh//+/1EIFqQQRbVr1IHwefOkBLTsabKbt/abT6p8sP7NoIqBPp7Cg6tYwkRbKTOFQdWpDNYNx/+Sv31vH0io+kCtM08fiZfrc6SAU4b3MGg2kc9ReTeiFfvLaVZ4EL9Ht3TmbzPT/+42ztDDmylspM4VB1axhIi2UkWLOnFMM2+wYxvkV04PrL6KZ86V31v8+hW4pYAT87bSK/L1Rd41vNK3VMZ8kea04XbpTy3oSAZRuQdPOyJBMBsvgiKLQdWsYSItlJnCkuiWTW4ixy44fjr3UTX4ntVY+ebJ6MRPrAHijg3JBnD0ZLB//cIjHiu1+IsKDq1jCRFspM4VB1axg6eYPv+lB1axhIi2MAAP79VzAAAACNhoUyZwIrw5N+mbNaGh9sMlD7o5wqJ2LPHjnTtrG1H8du139r6L2+sXKXKZxdJ3ZBwzyIH/vqkXy6HcOae+Kg2YYucI3+AABrkKVyyFGHgzCRlqcLNSrswMA1UCh+kh0OVK8hVmXb43i+EhZWUAhB/74v25mE4SNJ84mbYxaRbg5cHluODsrYz1QMQx1vnSijSc9hq4bBRvqggVanTzEJknV3T9Mdg9bSUT79oAAATH1B4rUnzseCTinxY92zotx2zc2/EPi0IHafb9RQ7hWwkm1I2vO1gijREisnstNs0HNAxvtNQZuMPf92WMiCuTOnSrlYHaR2napKUCCs+mj5xY1J+JnRhZnDZ+C5BMIdl0X+zyWVhFaPiPH06XDAc89a3WeU1KmzM5wPyCfNgAB+/kFzJKCTzTOc994Xut/Le8gxegf9+qxjTNVMsMCcJ0JbF2dzx5AsKPjxgc5sqUEigUImI+v7TCBGH2dvnaCFcw2NdqmvCs5Ij4203shqDw6ahnFLujadaVzEnclvVAdSRHocvLFGc7KMazUlawyW7mu1hjg4SLHSWdPiy1V9O70TEd6IbdwdRsKu36LIla4I5ja6vDnZRkzxG92RnvzvFoCdoV5Le77SMCds+oGEnAAAppxBjr0/Aj3gTpoPpmBqA14pW2wsm8fndR1kov7kL0TzMlgMUWhcasBW5RE7RALELF/iHSEcp8+tB6YqK/k8Yn26mrUHknHWzb9/coWvax86pAqKNpOSKW9n4PzDZFlU5oFiuSjMtZnddQXyfeBGa2bCoiuNYFor50yJ+3RYbyov6tgv1yImEKmPzYXCF3mCbu2Wuu/+8E/rrPrXjHPkvK0RY/v4C8QZdbccdBT8jCbQXzrSr6oVPdvaQHySPuv7Tgl31sJa+r/dUC77w65nK9+tUOXpEOBV2oluP3+yke4thGOJwxDKZ9wAA8a99idhcIi6Eltc6wuXYlHizYylprOt+8AVo43NizP9c5XpXJYmRM6RwVNifYjAUHKU64wJucLz73T6nFzB7plTwddgHxRB+HM7vkf3aO4azF7D1SrVDCZW4vPwV52bh4nHu+9GdgMX9HnBya7+NnLA1S0+z2P/IiAqUxR/jGCiDR0j0vINT08mdOeeF36nP3Ni00SknvMcfo9AAECUVrZB2UPpJsUn4xlZh5lLohqxmQxp8eRs69RP++LtxuqiRNuXr8ZnMwhwLMtf2tkJWFCmQlwAmnFzP+ObJvmkKr5qVha5ANxWwVgUOfMFv8Akv8E8UGsfcHfZ0FCYlXuxqP75kivAAQEJRYK4+bqvAenHVrDZ/YcTfvRy4iLUqcjNqUUygPUC1t0jDYjjAiNySDw2uiP+EJZfC72wif6KCRtT3h4kXi4G18nvshjxtBFEwmMQKk9I40j/qDVfx0GiaGmNHxNoDOXDsh0ZXbiqPls1L9whZVo4com2h1EmrMkmsRiXi1eRgJRIAAEAhJD6ctucAh81RkRy0ndXQAjOwUre2/y1aFleK0tJK6EUbTx8MlKZbJZwV4w7ebz3L5grOKa4ZlqDuqUEItlmAWo3CCSttYBNYLqqfo8Exygjg5FBnpmXKqo8lnvdKs6aqN1QRW9UudvUktOg9uy92qMAAAbRuIblqgBzCZr7NRTg9qrGYyLZsFAadZs6QATePIMz+ETIWMkG64ua1UyTM/w2q5cxxPKQbF4csNAN4RqqAv1xC/MUxbkJSAcIsEHrf5BdgrTYIYMmKfe5LGsFZRk35HczwAARCUXUVUk7Bbb5KbmV0riiz9FFaYpdUUMSSCEZjjpgjgZmhwK2Ap6KIvS3A0epZsWAznoBWaODaqQ1lNBWa4iMhaPSjBWTs9dYZsr8bAal9kq7zRoItJUV2Y8Im7rPT9eXSoIAAD7nwKe6VqyTiE6mqmH/O5G0hbf7fsdxWkhW8pcUhzzOjLBrkzF/LLXoYzo9YNY8y6D+Qbv3QmoK7SgBEEvL3AvfbaadBlrBy0a6z3i0PKNYGXiL3AYuCUSKST+I+6//VJ3qPyLvPhj/umTL8AAyCrxGAbNzJ2GqfaoWySyN1MB4eeVsEuNNW71kHJN5N6OPYyKBrRu0SKrhlcJxDySM+WNsiFNw4uro7L2Z/FwxHq2DWNtGaIkYddUjTZZReQAaDsAAD5nWx9ZOPqjauxNHc3FsKtMWjAM6Ax18elFenANToUaBHtWDRrH9saY7We9tcPutbx5JtShnaxxBChGNMQdYbUks8nR17AC2KPP7DXjU+TvVeV5djmky9qcRqkwqUpGJwt9qFwBOwEvgf2wABZrTa3wDxB2z7OD/wjt83Swz/2tPpcf4hNcGlLgYl5DhZ0qhIzTrYOxu4cUWlsY/O9laYdDcb8b+7zB1Uht5QYj/XBu0NWqmDAH6SZh8SOLGqwsmckdU9xCKQbRiJThalYSNckyv9ju7NNWJsJg18gNep2KszfSFoPBVYT5hYHWCRVjn8BRgACxrTIatkcuN5k8ddOgn8v+aH87xCao3HVm4/hEDgke9NOJ4yKNEkfnDHYAoteBZ6ViL5Fj3QLzHL4zQGPM5mibzrOi3D9I1vHMffeSqhoefL8GFQyq5YIubg7DXpHE7z1vzmIRIivt1KUofstbhmfrD0WXKYbviJPrFIw5fWdx9T6aWLVCXnKWiQ60gF1CSXZmm8buMnDpVOazM1RWXE89SCWUoCp8jBaQ3fYpPJZUeUGAUsdgzPniw4H1WcxOXnqLJRwts5FZ2kiTa9W4nFOCRzUDqv0Dbe/IEl0WwZ/mWk8/dm0W4yYekgUzeyRDEpfogd3v86p7O3fOyDQ+PU3IlOqt4KFcieXo0ewACZO9jh+qQ5ZvytDCl5SodwACyAC8l8MVHiMYdoB64degCKcD8g5+FlafRjaxd0i6GCSHiIbRMSJro534N90QnE9oCTkIBRZCvKuD1i0Jfb7o9UGR2IWln17CpRXlemnWp5qjjqCQYlQ4R5MbHeEyRKgDYR2ODsM48LhUHl/ezrsN5UD3h4/qLOsAs0zV/ZrDL5XqeY8AfP7EXhOoDn8n2r0sjL/2mIwW/oL5cx5AT8EjDpvofln4fYHhXsA3Wm7/HHdnpjTkP4fBu8Zq030kDFV8UMsdmGP0/6nOTFlMmqrvYzLFFly9oui44OVjrsoOfrgxrgJmvmKCt1UgirfxIM3q82GESyB/FCkRu5I+8DpgtyOPhU2zNEIluZK8OfTmxiLGt7yPpDaWJveio9e851Czm7GIjZSAALTZ86PjAgiEVUq3PbCPXCnlWoI2yQkBR4Y3bYZsZBRCfKtYwK3oK6LDO8jQkn8eHlyfXStfg9bmq1eONG5MV9uPZd1jC3r6cHgv1LXpmH7V4tVhxLWiJ3q46GdRB54JY61bMwJrqv4/PbhcCGrqoeC6sovD42VEHusqmZUnkNFk0WA7ArR+Ys4Uss2skxitIcfB08p7vZ3L4ptYcvxBs6Qtm4XLfa9kmR0qDX93LJtD47JpbQo91HuxQU5zvySXrx67Dn22j3TA0YC+e+5aLEvXpbdC0g8J47R9ZLr1rqRJdgLWOT7R1igqBAHCE+yWigG2XjUBntirUbM6OGlbw2g0INsUQhC7efucKgk8hUno9WZIRnq+UrUm6gVD2kbYdTiCuLoFOZ7RnigynKclJzKcJD7PAAO0Iq8nv4oGqjSRzSiE8wcv7kKfOF/V+tDiLQihDmLJz2nX8R1Kg2gCfGL6T6OkLUTFjjboyCYzQLfvx66ghABNLA2IOYXDRfkVuSCbzOetjy5ClF1KCXSp4MyV49eLC7Vv5LhzQGJJ/yc/+XxmPYzpKsurwHzp2XDOrecome6uMumEN2YvZjwQWI9AEDxGA9ytDfSGdPfM+VlIKGpuJxfNa8s62aQCm412KPXrbsWqUK+eiwOFjIwevas7R7QKTIG2cSxWZVjL+zC2DhJQGhUDWY67tCSxr/o2rFgsqWc4NKj/8NhKPMKMyo9GL5aEO85y8gg8VPg6gkqiV5q/iLBMyk4AWRAngWo1pfINZSTuYg1KYSs6vIMZBrVKZgzWBLHK/SW2ImxX/5JNNBYod94ciZYkQcf7NpCyml6G6cbLmVjN8BMqlz7LDSrnALydh+Uu6w9cIi86dn2EdIZUwjfuvWgwhuA3aU7Dso3PwbrtMihrHCRRPRA8kx2rAH+Qd5LmdjrJPJYl244cSihfD3Po6V7DMEtrXGtL0W33T3tnyMNSgyNSWPaI1KBf/CcdyvVGDkPe1OsuU2CuHCnqjbLbAU1YaVvHhsyLtQih8dvSh/2NfL5YJOygSIiQ4bvuNz0O4GdnGump51eLVWLIiWolSbHtZIw8lhabcO6D+s469yvYvyDTKtbSoFNYUQecWiERwEks5kG99I1bSdxTEp5V85NkHugc80i0ywBmQlO0Bi5UctTOC2NeCnCLz40ik5nAA1HOliXuezg8ytCLXGtHD3WBBIRNlD345kMiqJZhavv3pNY5wS/S4eK0IE/u5gIJxRjIS+OulR6qfWLQv/GBfrIAefDKRojX/+tAkU3vbVbEvzokGmu40sKV6nFgruc7WQMMLiIosjPMnNN6euXNZ7pHid9iIKJjWpvNnV3UiBNaG0T5hwwukgmOrRhNF7/0BGdzAmS67bB412K49ChZMoocLKWvfcyBA6z/angPpRyQPQJXB87pVdXk14mXy5yj+0GWvo7ULc3wouxDa55hY4pjcg4VWbxjploOW8a1iWVLa6AWMkPn/CYU7sy0TkfyMyG5YoZ1f6aLIsf5GFOKrHVI452JkMELJEra5H9ammaldMSAcfDEbXwdIgFclTjkplfCJJf1G1z9sANb3cR7MR9bu1c0+FLu0DanMsJlaaKEGDg4hUu3lvxgRAKHUtpByJ7WjYcfaUPWaIxMt+abpOIxaA/9B9FYQIuTHOG5dZkTEcuhFwrC5VeyCB1MRAEfEy8S4DJoMsM3n0/AkoFvDQhCh7B1F0BvA7c8ktbbpxKMXDE7Uk7Nh5KTQh+4v15+751NRgql4aWRJwEh2MdwR3ns9T2b31hN1nQqCbysUpYDanM/6wYQ3bsksm0XWHxjPmdErn9VbgM6KKTHNRziL9sHIyp/v8pmIZ9UjKP/qVDZ3RO629BIWFQitewzn1o8r16HKMpXz4YanGcFPntFDs1hVVHTPg93u/0cXA/ZeptRVieUTZ/qeujuEnjNDbDMqOVnL75FOfLCZEg6VxyKk4dki8uCe01cnv9T0v/rOvrgYqhIeK8PrZir34K3sR1aOME0J3RqJnbapMfiJWH/2S7fOmUB1roATmFc4Q0HircH5U4JThTtWwTJDdiOBH7WOWxfzHVqHZzw2ZbDnCH037yajBK5FETnCCqzyjgj5hSr54BmuQmq1Iq4c1BzBOZ+58Ek50fiQUHCaKdPwGi8l+gku8ZwJQ4ZMEHKFNB8QX+sm6XvHLZ7rxAd9WtSHmVTpM5L21da3owIz6PSDzkCvgGqbTl9XfccWdanDk5aSbGZDWwrHD0fInG+EMUVigbnZAhyhlP5pKGBW60MbwuKJ8jse/9XLytpPoBPyrfyxBRZVPEjTqO80Cdf2YQ8tkMIT3AfA/4ZdwhlMrmAbcqNe9kCF0n+2VgVPrCMsQzGI4KRKgMpLETgDeVEr9gWu0iQvlcAuI6qKKN2C+9mm2oeh8Jm4eRYXuHo+Uld97Hid0eEyaXGXIZRF61gXU37Krz+xOegVCHyFkrw+XeOW6PV4WXIGZ4i2x4Up+W9bQACjxMX7crpOAVWyqantoJaVcriJG0c6vRWm/mFosZFgzzpRAmPF0KHIS2PQuA+txLKbHmOQyoGA/CeCN5lEYbeJ0wr8Cq38Dzf0qCOzclOUJcYzld1Fn2HDhtCfGfI9fd4LalhRaQe8qoBw7Iex1d3saQb2S2anbdepswSq/MpmeB0pvHWq6JC+ZyVRvigaABI7Tm035pSpei1pCZxKiP4g2954G9vrEkzSSFBKkgVlOsvErIo9/RhXntUhNwL654L3PBtpr3iayQsN3koBybkFO7BRkRDUC2xBNBsQ7yOj75mDGVhfKng2zMcVJFXD3mTHYiTMFBNSIXSKVARIvmiAsw+ZupabvkvIYT7o0f0l1CAhS757qTk2OMvciW84pFRPpFUyU2t5nc9TAeNmCruTUqt9VF2LzHADuXhdV0ty5RmfaBNbw/UGIrVsejWTtcWUGMPYGOxwZn/NAP5EKnxQ2h8IZuOXExrC2cPiI/NgDI8Ryp5GxjaiwSMXFlMiWwdDwZe+vEV2PalFHhlfbNyZQkHHHL4cTrVHAaQN64Br6fFfuRVObk/PKN7GWe/kBx843c55DGmdlrJEh7EQrkkDJ8vEhpcKRtA+1em1wj53tov1LSmsBFX4BvYiDXc5/mo/5qoXewIvC8wd8PyatzeyQFE8HhqryFiYd32IE67iHoFtMwWzVe0u/BtAnYnObmZGSuXBTSBVuyzXD8xo77nJiPGODlwKexdEQ4oXk5GK82cbhVYJHx1en1FTNthbPNWsRT0Ck1eVFKcb7Ro3Ra+sH0clbCuyAY0GmilpFBNRRJhtIOsC2/wBoBSKGQgypRkebrQ23gEO3d6FWXwlIbptn9W9pB7gKEU7ucwFDYF4Yjj+Jk1uMeKNAA/Ikb/s+W2KPQaudLSc7iHCrsfaPwnKJwghQR3MpLuWgdhCfUDj5aIt0WNLUjtzkN1SSuMQU+Q2X0ePIMVw+2wTpEDOnHEuWlJ7HrT3AZanbcMnuSh41JIRHI6jDPI4scRCX+KEWT+Ib8Ly5dnQWimABxShzlViF/wRcs+RyCQajfTW8TPHt0raENz3CboNOiZyX8L8jjtmGAfDDEFVxe1HjQeDjWf5D/+c8ye5zvwVaEVsJUke1X4iMXSh5NU0quM1lYZEcLzo4gJ8W0BWr8UWW6aERowNdVKDC4mKqRMhD5rh2swF9xgW+M6uvLL3uyClUym16/XeOfP4J47SVmMc1SnijH2qQ1T4BNmc2ACsXBwbjnbxIdobw6vU9XMuR+kPfdmzvThcOnIX4T7mA0+sIh0XksrMVLz5KdQhx9HUWAlG666CM2ia8KV+nsqU7lQg4gY13rP09DonAhlOZOSkTP/u9ANM0t0PgcnUjcaGOzEqcbmS1yHhLQSESXdDbwSThzvwinenQU5fL3bgbs1S/hMZk+Lpa8RJ0jHXsHN3PBN85/2i04b1zA6nPnte6PplE44zPAXOJQ30SptzqLknhZHkxB8K1C2RmucRYjlzyXd+c3vuusB77H9MTgcy0eCslxzY2bYmPAgbtR3f+xYuycgGj1CACeQnH9j4W852ER7+rSk9SAzMwiU3rZNZI6BVj839s5Yu/yAg2pVsQK2WN1H3lL+2G6UuUruU8cEcZyGZX3GPB+M4pcYpSwXfJ3RUrKmjVp0owZppYw8O4gLz8qJEf95qbSsDhAnsHRo/K46DIZRqgYQCzSP0j3qQekqWyDp+xTQwtw4pSBaYOFem/MtEd4uGqxes86HvYgWti68ado7kzDh+sc5yv4n9h0bFKtwwm37Ei4Ag+nSEg3n5d8YfmDRrbsZRY+BNhNDfeR5PoR6LCmW4YOlqNatq4xIYD7U6QB7dD6KRZeUQ44JMhxh+iZQ/LP1q/rOAHoxcTVVBZfMpLVrA7KkkS3keFIiL1xBaVLtNDtB1Q5Ve7WgO5qaajwjFQB9yyGkkobiiORYOUVTSvjZgkcGfICGtVc97nG1IJRaWsl9ErAIa649YlB8M+kKF0pThhf94tNASP5iu34yssHCiPIGOuFVPDrNF5PMDeFeMpPNlEpN3SmGbZEQmST6/dy9R6IobVacmSELhQ0wxiT9Ngk//tlU7S8wje4/EkBF35p6rktgTxSRhu/4mfRbKk1wsNaWYOqCIdSWW5WftgbtmWeJzV6nq1cthwATvYzjuwtJc1G5ch5x0mUYGcxnTUeiNHRvEhoByRJXYbaSrJTUFPa963YOVWw+NKrJed+Tdhx8aZIHYkMjF2ow8oaIE80n3jmYT2dMI38MkY4KxbvP0eMfB2Og7Yyd+2y/z0t7RmZILTNV57lrkI9xadTvgyJTgENnGGQFa+3F5bkUE9OZ5pFhgADOkfNs6mLW8B20IUwu6MrJu2Euc6BeBx6ObDroBUbEQlN4XgWxIYUgRgcsEfZH4jzOAFvOFdn8uqSEdKFi4opWuznG5sx0TsbzddmFKI2eEta94OjHNr1RnQxy0+i4yHcivZVWM12Uhoxjwdk6mc6nSfoFMFLX0itMlfzBCTN/da5/BHoquxjm4iHrqn9i3gsWpRiGb3gx5dht7prtdZtldhWOVkWPHW12VL/V6xZt++bstqy7JNXQ2B2Qnl9WyaC0NHXPYt3krsLxBSXK3681fTfVpdA14I/aSdQtfNhgRu67H8wJFIoZLH1YCeQMoG3vVnS8fvErrzH9Z9MReYXNJhbw5XnDGzVRk1+XjDWo8XGndNSdbePNC9fExuDcS/orAnXy+Xe1QL/VOiYIJydFX9Oqrm5yY7vCEI7xxxFLZs5QpOarzl8hq1sV7RH+Y897gxyNHkjiThzeSRNANrLy9xS9IujOu9bfbA6IVmKzwsdVHCruxRMenEWeuITUtnE7AdJzRFNbtv04a2WACd8TWvKQVf4jbvqer/r7PAUTDiUvHLnzKD/pJvl0eTk6q0hC/uAk26c0R30xDjWHEX7sBbqw+UfCvzKWUergIXfAJMG2WFM97Lw2/WDPNZ3qqTg7keLSGdqydGijTPLwRl+kiEAkKRn5sewQR9zwBWpWwgUhifk8V21WX9tKo7iY/PjJG5oKulVIb44OaIGsOudxXdEzWLtZp7V2b4Qd1C4oDfQtIA4hw8T8sBDxoN6MGIoEy9bpgzGaFNOjIbN+NSj9HVtiWRCRiGZWs8oCcdUWEZUgkFstwjQznuuUeNzidEDKsTxNLjeR1vf5LYc2KeXRznLl6QVYl+O//O7Be+7He3ay8WGmQ0o0uSPW5mSSOt6z4fsDK3kx70UnUHqLw/ZJ+prD5GiU5ogtf5KGO7Cvfcbn0qTNNW/9FGXbF3njAuVMUHXQub77PMPhMBgriUJelv6qstknitMyF0TvwRwMLQwUBXHf2eJEb4hY8Gj1X+d/rIfD/faPh5WXNZsRUUS0t11CEHIVPmMz9nRL9M8p15t5Y6qnae7VsLQh0cKCRMQwnxU7gjQDWmtw+Nw75ctOokljQ3AdBHJCWDWDqEsHBaWssNv8UgD/ofAx5CboutruPa4W3ibofGbCfum2jlTGGad0oH4Bz8H37FjgrZcoxT0cmlrKporjinhw0oY+q5FU4qrrcLYsybhXCo33DZ7oj64XI3X5qJ/njDvoavtTSQnRnpkNO2g97VQltYtLLHS71DyeqRSUFkHUodyQbaXQgPtga3JpuhO52QQDbiSvAOfFGkWs6k6ZZ2VFmMAofcGYxUXppptWxRPgE3Ppi0aswUUUUZxQu+2Cqiz/QJgsbQGw0iyY1TYmX9t2zyLWU8tqGaufjLSLJaBzk4/993emNwvJpysXIgSxawZRfMYpQ8wZWxa/0UlzSnUs0sHblKLFPEkkHr1gu9L5fjnHoRDBar3ztDCUUbr89xhTknr+ke994kFFuIGNJkJZ9vFmRIHXQE1OE0+hkX+hztwegMs8wYx9uLYyKOKacLw+6hMZD85dMhIAuA18tFr9bOWgvj6Pf8RMmPdHWGMeiiPR1jyjTDvBhZ1sUtJGL+U0006wq1JFH5YSwxo+SSXbZWwt3F3TElafdvig5rd4NRyF9dnB7WrODsS17hDKjLHn3n6QCRhnYdHNs5w/xFLtM6WFIoaM1vvYOoxet/QMOTR/Nd+HYC1UQuFBIq8I6iPl1VRdnGFYK+R46QGvRfDHz4Zn8U/0i/xQe37/t9Ize28PJEaKTaE2FtrHoj1eH0dhWOKws8w9w1902cR5AOheAJa73MSUgm6DMlG0Z1QNCsYiHnEx2PiklJEeDBWbMHzuNFZxZtZko5nQdFoPBNhT76zUwB1aeGKJZ0s7gYXBhQYnnaaezFvIkiG3YJGPO9WKveBYMg+OI84sVjMxETtql8GjTT2EqY/ly3sbGQ2FoOqoLJEJJr8WdLP39zp1vJU1KpLB7NII+ypHVKes7LbDVYDrROYu4vWmtg7q5R45c8//d87BmK/guZnAAzSJNh2hFvoRB45e6aNZqHlthFwex6mHg5Jdrv1tbru2AtKNvfcUXutktHLxxzHc6kpoB68fFtT8Bblpc56cSSyfKfzwZLP/8j8NOX1yo7Ep0MFVEtsKy8g5TqkkQEeYKcvrFf7PSL8E9iCqERvZF3ptGOynOz2wxv/hPOAiPWn+sOJWxfBBYGnlmmEitm+lvz6L5/iMmHz1CEEJXcJA8vbxNNbWc3E8rUqF42UBucBMwWYFKrSJbK3FMChYSlUj+e+OTboC9MK8GwdK0ueUjGZQEH8AAikNcdUNpsRcx4trUNcWk2rpqhONltexgc+cJGKhW+zaSTRZzgihzvoHKdXX1EBlVGLO/IM24SYpJ9odKDP8oQ37R33oibo/bH/ayR/vRAbhFlO25UGwK/ZxEJ3rKPaSANcnkXKtoVIdBCvpeeYzuMLSvhtQjDJEwOKcAtLIAUMi9aamo2f5bZ1UCfoVpza2NyqwsUVhu7QtzSFlvXFjmNBdc8Kps7gy3RXK3hMeeK2NDMJgYDmrKOEeLToHzyNpDv0pNv2dMMyWvDdLZPrcyWIzohIe8j8TSp5Zwwp6XJsAUDLl5dpURfPW9k5unK+VZkeFEANj4e9gwPt1Q5ZgX+B6wwJncvnAIjuGic6GoedhF0Z2kYza7liRomQ9S2SCZDvTJyYDpJGRnn8lcAFyguuhgEFqKT+jghROPmkCm/ypFvDnSFBFmgLRVT+4mlPoyMHq/v1Vvu4cKF9Ct1bAThZTkamYxkp9llh9JEjRWY66f5ThKRK3X5H/1lPyXFagSNnLxujpc81vda+ta5XBo5W80ZGR+zgQHuVsGSYt+UD9LtPWQcTcQS6HuZ0N7zu8qzZuStlmQ5YKIWkn99ec05B3J7Q79KI96d5qDzXzivcm5KpqlypiIRwCMUjEdeesAD2Wh47v3Q8L/bcXKefVe4TaKDAvR7ir9mu/UcLYfeA4yfv0l/+6bxTX7bcDywk/8dny+jckhjZWrmWYa0MoZVsY7dgArq3iQC7HVqqktKCVv9K4QSATkLLiwJS0RdDxXjxEzfjHZSOSb9Q4qjyL+7i21Ky9OCDl9NP70VxKXD7RwJOR4428mmK+1foIRqR8MIKg1QMKKbS8rzyOvYLcNLzb+dlHpPSGplMqjDxDa/RgLV8wsx+Tj5/5LtLPN7dnwBIw141fOtzoSmBt57yAnGNyD40Zso/DoJcQqrpCWGiwRaTM1qIIALpnBqlrW2yuJsFXCZc2h2p6KGXRJ15Fy4y02XzNeY5ixRNqvAx0TszHP1LHa9K8D22Rx02VRMIkU1e2DnFAME7rnOhcCEGl84JZNgT/S53lceNRYwZdGGC5xQG7qV3v3WCsWF8Q78cJIGbS8g2y5vmP0Bl76vTYrZVj1FlFKLGRLX8c15hUDJUmoxpgasWB7VvE0QsPvfFO0ShkyG+eNQd4mhEdhG0B8BY+tNjtSXpJaOn5hRZr8dxz6DRUbqiihRvPJOVe/vF1r91CPDrs/mzjghi4dF6/NgOfflIuTVLeeYbLkz585y8/xyX1efFsCvZpJYYkEtue8C/UUSCgDlrwX01PSLTcEOzglizGJSWa7c/z+QMb2lN7WjpEn4D8k0IDSovWZ3tPohLqewB/zl4RXBTBAgy3cxFKBMDCeUwrgpYgtukvYOzbc/9bOLYIB6h3yKm+9ZAvny57bmedobzl3NedfUuRZ/LDYURgbrxUFy51HgoZ0dQ32ixcwOmgBplQVJd1TtIU4HXe1qpj18mspdVw0i54meWHxWeX+hzevitGm8wfOOFXs0rKxXcFWunUI220Fp5QMRal+tnHU9j+68dMbVwtdT0Z5ARcgVnuSnpNo4XAaO1aCWIXsCq7R8pSSOX3gAtQTqzUiX5h+zPY+3WWLxz0hxLnTl8BJi1922gw4IUQCIiD4imCbr1KfvXHyHsaU6wpDwQ7IZeyFtRxAzdheJxNnLSBviDlukkaDJEb8RXs4fIKMbuAoTFZ5ec+fuGr/8A7da2OQIMifYl8ZyTD/E5lSwxMTT+NN565cFHuySNb/Lkss7ZzY/okSTqApXzL0UpxJotyN/VEot8QyoaHdS1ZfpkySJRj/NXzScNrhtiFRw6MQDOQccSkqKWw84u2/yPAu5DEZBOd0gToPbPbBgAt/9B/jzlk+m9iG/ATOfIg1hbyAMNytVjb3f4+0Y4HsM3kKLny/ysrpYPs0Jz3EufQIUAu+qCHb4xGr8Ofj5HqOzlodrWTP6zg3IvXG+fzeodQ5YGc6ZaUVXenrPiUt/deHYc7HybxaByfw73hDl2KnDwKu5IGKVPLgKi99I10uAOhccCdad0UR37ChEJihNyr67y5Uv8YBhpsH8JPgdQUaFebl5PWeCYs6WlFPHfOlnAYoo6boFoQNux2sMHNx+XqYN5mbg/jnoAAKpBT600aqnakdDCQBzj6Mf84PbNjPBzqXOYskvPUQYdOtik6CDuEWRnFX5fwFSUlwijK5pfDZMyhXE/m2XVXtrNH/OjveSPui/lH54kQvkCsYCSY7vt3SegXoy5reDJCJkisPxg+OHi5WlYZSWoYkfCdtrHhIDno/npgv3/aT1VumF8h/HUojvsxPetKrbCCnhzWKUw//nb/nf0/nVBNfQJrK5g5EaJuIlEJQRl4GAvRSLx6iucyrJwsQeOHGlafH7CorOh/gA6fn54WY19XaQVoF33W+Xo2Y8SWWphuN2ZLaUk2gdrSg+gWd/XuAAylFgQI4RAJHqKl6MG/RgF19XBMFEFho3bEm00EiQwniO6RmyLxjQecW9wnG4B86FJWLZsi2T3wZhxqf7RQ3rq6EiA/3iQFhJMPaXvNGUB1q2lsaDXk6iZd2fcRMj1Nrxyo6ciOwRkYmo/LGeq78WWxW8YuVdZMfnWfNEJM3PdWwKpKGkOCPAbtrCVTSjHAcRiuTdZC+P44Uw3jViEyBazSaIJlQ0XKM1v1w19MQO6pecVRxcqmZzhIjTZZqswj03f3Z+O+xd9A0ltbziGzQQjp46tmzzwzLSbnWhM/cwJoNRdeOScukul3s0vs/VIAAAHuk9e9kZ096aS9aVxZuFsgtF4arBzLseBKMW+MwrWDrHBtpx8jGvGSzj+RS9/vK2XbXBE5EgEviEsYFGFPBugnRVsB4QBgXcss/jUi/VZEM+zInx1tnsO8HP7emVLETRLsmtoYRPnciDIM0/um8FCXYPKIl+/fZmx/45ookE2DLtx470AAAdDHS1q3w8CQKwYa21kf8X+5K1vtvASlvrx+qLIgKdwYxJf8Toy9322i7k6mHIc0vpUFJ2hjsW+MZGzHbgytpfl/97R8w3sxz2DXN4/oqPlwAAFyezZWh7QSqaOULrmqC4IN/sT1uJvIraaCZMnBRFLuE9AMvhjr4pF/PeQkvArmlek4LSfAXkRldJ/6kxPj78s/VVJXUcWOJgw6TEaiEsGWj0ocsM5iw7CfISEOlM7V+/adzFMAABx6V8qOgY/qCmHLyTwLll3KoffgeU7nVqLKxONqvAAvaYVhwdsQtpQ+9/gBbdJ9HQ3E3AAA9Lb5jjknUyxF7ngQ9G1AAALNxwT6lrbia/cEVV+dhGxG1mBkXYZoWdfNIf3CCrBbb0TUFcx97tNEVTCcZkseHrVkx1vR5j+KO2HMZT+ToE+zzoPRv9FCbfcL/PgBHzL/N5A32+uFkYrDl3KUuFgXyi0pCohEAfESW+aVXIP7eiLeSyjisJCD1q9pLnhby6CMvcV0aC7I7ZUCQblFUZWDB9dd1rQEaDCy4SmAAAVL21VZN0JkonaDmX66t+bb5SnlKlR0+69HxQr1pzLKCR0Xl3t7cOv4fIauWxPCu6Od+Dl6YK/TNspngXj+A07cxOwzUDnsstekt+oo63V7S2bGBFu2K5kW0T5j/9RRXL/EanFGVVcf1FoMfzDZh6eOdEAj0fHHkXnqUOtnhaEJyc0lBhl/gqVIB9HY5DidjS98UO45LRnbw4gMnnA5AnTMUeJEIOJi6OK1UNPfygw41nHRidAjCvrWgWToanVmypJsqx/XxjWgCrxQfiIs20ZBXCIr+c3ZSQGoAALA/bM8nNabXIiI1VYKqHd+SRh08MbU+0DXJgAmOnyOC8tDpUCgcwu+JTxDnk4zePd7lXopwzHZsfF5Wju4xG6PLqeKIFPSyxDa5pMvf+Zwg+W9VpVyAxFpMGRdSxzkCdmalNI1ABYkOwKjdDe0ZgOGVS5eJx7h6ndxVgO3RH00I89Ig2RLbEZO+wXfud5f1frqHwtiCNpy14V7a7GA16Kh5T7Gy/OduQAaMbwKxSoVPqymLT3kPmfjJtN4KYSaUs5Z1V2IxZYuY0Nqr+SPUYJ87X5OH4/B4pSZoqTzHdwvMtyJxV06jJTGgXkraxRs8HFSCgFZ9UQuf7hLQAAhWhbt5y4+rSwAy4wMcWwXG6ezzw8yZ7Y6rPRAkHLDw07pDDCPcaU3ctCenJQc7Lcem49PB+SMvEGIYN1l70Rn2qHokf0k2gIeKMQ7irOBgPAm7mquQu1VgL1yb4o8aRjBxt2a9Ac6GDDFXE9Hail/VjCcBDhzN5iHlQ3X5nP9r0Ds3FgDwxxBpJb4aqxw4e1QahEFsp5IExq1bvv6rdsHBa7wA5EHF5DpIi24CiNCTeUSRj+IE2+p573ftQx7Sor6hpkRz0Pt9TE8N7rl2a9GNRSBJmmhRSbUB+60uyMwixwP3F3U3Wc5ICi1oMeEflvzsjlN2eI7ex0joj5kKQ8uQbCtAL46yG7tEE2ga0jaJ34yozKm53++SVbKVsV2G57CRw3wGgKAF9S/DcPcQuu7vUjvnVJTETJIqZdSZsT7fdjGPbGPyGEA+zcfyKpdYrSkFOPamd6RNXW50ovVlKpr8mqvj6EKIAIahz9lVIyxAwI2Anf3k19+7Ov4Q+ALTeVlYlEDaAQ37WZXKtvBV1AfBKeKMk8QzovKET9yO6+TzoaRJKibcc4rc98e4kduxpH2RoiLEvdfF4dGS2/gK+9O0U0wrvW8+iXAELC2f7D8p/G3u0gnuxK4zOPie7tDsSWPrgQVto+P1+eQvOT15/iGWrlr8uYYqYbBWlknwUbpwRVFew+/uy3qj5PesAbZTTY7pBUQNdadTwbrB81xgBTamqwgElvSEPJAu2qFwTL1v42vhSd55mGE5Fvf+UghttxPdDk6iM08v4Nb7/YtNo+xTXZ1grTAJPoUIIjD1QSqGOJRhKuzg91ZOPm3zfw44pHmx5qwzFM36sayxDYRT+xrcy9/963rDm9FjPRRTIVXwVGUoq6oLtvsityKzNe3MZwHP6TnBgI45xAF48DdJfQrCuWop7+YybzwI7xxmdRXa25f5gceQpH+hxOh7wdTsYaR/kvz3RYabdWNNNXP0h+FcCyJDw4yN9jHQUmQOSd2uPncJ3Jf6VIFSj6HgAgoIVfbVFVFm2KL9JnMrshEIU+51BAtj5t6/zBSLQjSE4xuHoFxphgds6x0KXVyu7V4dLC66/IMl7eEGKDWVfN3dZI/Y/ABHQ2BLJks3SFs7NizHVI7IqkBP+dsD3ZRWKXWOnMC+EAz7iz5oh2MqBhIBbkTNB/HT6aZRaYqbiVIJb149lLGFeCDJ02QTVxbBiXHyAP5lUvtlnXzdrGE1y8JTCC6JasxyHT9W+pF0hfZXiekoEPo/cMFf1udtSuggAuJ0bOil66DWxuTYUP2GLZb8fcstOF6PPLsWFD09eW6sv6uc+jA7KWkJpOV3xbdv4G3evGFmm0CUDlA2gKSpMXMXZbp2W28pojr2f8TVpY72g1JbUeYzybEfHUaSS6A80duq4JEyELTqWzwuiks/pIdf3NkpBbF5iUbkEk9OT0ywFSQF/F+F5l/vuOn42TK1PKdn7cLUFRy7mHaV1RhKF0wrRRaIpFfknbPVQeOfeEgLXZDTkaGMzYb9iUr2NQSFRcfBqsDf+0fR1EqQOcx7e+rvrz0UNWq3UTc0Yyba8iL65DNDVT+RkJUqKMP7iWSHJTh2ORoY11mdRyqLrEp0LfG8h/N/CQ+s7FevrSuazeEfci/MYr6BUvX5ZVQUd0KSbMFqOYN6JYIU7K72RmHCczTqOe7lMvVWD8bB36+9k1Xpv2mubzAYwgo3kuCMEAMSQxAhbN+cCCtaHf+R2hrOeyNVd2I60axtgyLeTozJ/5RfYVgDREIER8UB3ekLqSThw7+9IOEpqvxsbs9uW4jdgeCq7vEJHTrQ+nc7maYMm+xK+QMlxd/U9t2fEe0jS5BDwXPnWlcK8a6+8kOsQCoNc369cDUMlnwRGaxGQcw1UejMS54Oedzy1mvqauik5wVvpriEFF+duEqgtlWrHn3pYyKPytI7gH4iAAAAAAAAAAA=`} alt="" decoding="async" />
      {shadow ? null : (
        <>
          <span className="s-jet-light s-jet-light--port" />
          <span className="s-jet-light s-jet-light--star" />
          <span className="s-jet-light s-jet-strobe s-jet-strobe--port" />
          <span className="s-jet-light s-jet-strobe s-jet-strobe--star" />
          <span className="s-jet-light s-jet-beacon" />
        </>
      )}
    </>
  );
}

/* A line that rises out of its own mask. */
function Mask({ children }: { children: ReactNode }) {
  return (
    <span className="m-line">
      <span className="m-in" data-m>
        {children}
      </span>
    </span>
  );
}

/* Registers a section with the page's animation loop and hands `draw` the
   smoothed scroll positions. Does nothing under reduced motion. */
function useTrack(
  ref: RefObject<HTMLElement | null>,
  still: boolean,
  draw: (t: Track) => void,
  layer?: RefObject<HTMLElement | null>,
) {
  const drawRef = useRef(draw);
  drawRef.current = draw;
  useEffect(() => {
    if (still) return;
    // The still version only takes over after the first pass in the
    // browser; nothing may be written before that it would have to undo.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;
    const stage = el.querySelector<HTMLElement>(":scope > .v-stage");
    let rect = el.getBoundingClientRect();
    let vh = window.innerHeight;
    let sh = 0;
    let w = 0;
    const cur = { enter: -1, pin: -1, all: -1 };
    return addScene(el, {
      read() {
        rect = el.getBoundingClientRect();
        vh = window.innerHeight;
        sh = stage ? stage.offsetHeight : 0;
        w = el.clientWidth;
      },
      write(_now, dt) {
        const target = {
          enter: clamp((vh - rect.top) / vh),
          pin: stage ? clamp(-rect.top / Math.max(1, rect.height - sh)) : 0,
          all: clamp((vh - rect.top) / Math.max(1, vh + rect.height - sh)),
        };
        let moving = false;
        for (const k of ["enter", "pin", "all"] as const) {
          cur[k] = cur[k] < 0 ? target[k] : follow(cur[k], target[k], dt, 0.09);
          if (cur[k] !== target[k]) moving = true;
        }
        drawRef.current({ ...cur, w, h: sh || vh });
        return moving;
      },
      // Large moving pictures get their own layer only while near the screen.
      onActive: (on) => {
        if (layer?.current) put(layer.current, "will-change", on ? "transform" : "auto");
      },
    });
  }, [ref, still, layer]);
}

/* Elements matching `selector` inside the section, collected once. */
function useAll(ref: RefObject<HTMLElement | null>, selector: string) {
  const cache = useRef<HTMLElement[] | null>(null);
  return () =>
    (cache.current ??= [...(ref.current?.querySelectorAll<HTMLElement>(selector) ?? [])]);
}

/* Out of a line mask and into focus: up from below the line, soft to sharp. */
function maskIn(els: HTMLElement[], p: number, a: number, b: number, stagger: number) {
  els.forEach((el, i) => {
    const e = easeOutQuart(clamp((p - a - i * stagger) / (b - a)));
    put(el, "transform", e > 0.999 ? "none" : `translate3d(0, ${((1 - e) * 112).toFixed(2)}%, 0)`);
    put(el, "opacity", Math.pow(e, 0.6).toFixed(3));
    const blur = (1 - e) * 6;
    put(el, "filter", blur < 0.05 ? "none" : `blur(${blur.toFixed(2)}px)`);
  });
}

/* Smaller text: fades up ≤ 18 px and comes into focus. */
function fadeIn(els: HTMLElement[], p: number, a: number, b: number, stagger: number) {
  els.forEach((el, i) => {
    const e = easeOutQuart(clamp((p - a - i * stagger) / (b - a)));
    put(el, "opacity", e.toFixed(3));
    put(el, "transform", e > 0.999 ? "none" : `translate3d(0, ${((1 - e) * 18).toFixed(2)}px, 0)`);
    const blur = (1 - e) * 4;
    put(el, "filter", blur < 0.05 ? "none" : `blur(${blur.toFixed(2)}px)`);
  });
}

const easeOutQuart = (u: number) => 1 - Math.pow(1 - u, 4);

/* prefers-reduced-motion. The server renders the moving version; the
   still one takes over on the first pass in the browser. */
function useStill() {
  const [still, setStill] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setStill(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return still;
}

export function TaxiingJetSteps() {
  const still = useStill();
  return (
    <div className={`tjs${still ? " tjs--still" : ""}`}>
      <style>{CSS}</style>
      <Steps still={still} />
    </div>
  );
}

const ASPHALT = "data:image/webp;base64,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";
const CSS = `
.tjs {
  width: 100%; min-width: 0;
  --air-paper: #eef0f2; /*  cool off-white */
  --air-pearl: #f5f6f5; /*  pearl white */
  --air-cloud: #dde1e4; /*  cloud grey */
  --air-silver: #a8afb5; /* brushed silver */
  --air-sky: #c9d6e1; /*    pale blue */
  --air-ink: #1c2228; /*    graphite — only where white cannot be read */
  --air-ink-soft: rgb(28 34 40 / 0.7);
  --air-type: #ffffff; /*   type over the film */
  --air-type-soft: rgb(255 255 255 / 0.84);
  /* White over pale sky measures ~2:1; a wide, faint, cool shadow gives the
     letters an edge without reading as a glow. */
  --air-lift: 0 0 1px rgb(16 24 34 / 0.12), 0 1px 3px rgb(16 24 34 / 0.1),
    0 6px 34px rgb(16 24 34 / 0.2);

  --g: clamp(24px, 3.3vw, 56px);
  --top: clamp(20px, 3.2svh, 34px);
  --toolbar: calc(100lvh - 100svh); /* iOS: part of the stage under the toolbar */

  font-family: "Hanken Grotesk", system-ui, sans-serif;
  /* Spacing is set against the browser default, not a reset's 1.5. */
  line-height: normal;
  color: var(--air-ink);
  background: var(--air-paper);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
}

/* Many projects reset media to fit their box (max-width: 100%, display:
   block). Some pictures here are deliberately wider than their box, so they
   keep the browser's own defaults. */
.tjs :where(img, video, svg) {
  display: inline;
  max-width: none;
  vertical-align: baseline;
}

.tjs {
  --col-gap: clamp(16px, 2vw, 32px);
  --ink-body: #3b434a;
  --rule: rgb(28 34 40 / 0.13);
  --accent-ink: #4c6a74; /* muted sky-teal, for the serif accent on paper */
  background: var(--air-paper);
  color: var(--air-ink);
}

/* One accent word per headline: Instrument Serif italic. */
.tjs .accent {
  font-family: "Instrument Serif", Georgia, serif;
  font-style: italic;
  font-weight: 400;
  font-size: 1.1em;
  line-height: 0.9;
  letter-spacing: -0.01em;
}

.tjs .accent {
  color: var(--accent-ink);
}

/* ——— type ——— */

.tjs .s-label {
  margin: 0 0 clamp(16px, 2.2svh, 26px);
  font-size: 11px;
  font-weight: 560;
  line-height: 1.2;
  letter-spacing: 0.17em;
  text-transform: uppercase;
  color: var(--air-ink-soft);
}

.tjs .s-h3 {
  margin: 0;
  font-size: clamp(32px, 3.4vw, 62px);
  font-weight: 450;
  line-height: 1.02;
  letter-spacing: -0.045em;
}

/* A line inside its own mask; the descender room keeps g, p and y whole. */
.tjs .m-line {
  display: block;
  overflow: hidden;
  padding-bottom: 0.16em;
  margin-bottom: -0.16em;
}

.tjs .m-in {
  display: block;
}

.tjs:not(.tjs--still) [data-m] {
  transform: translate3d(0, 112%, 0);
  opacity: 0;
}

.tjs:not(.tjs--still) [data-f] {
  opacity: 0;
}

/* ——— how it works: on the apron, from above ——— */

.tjs .s-taxi {
  height: 420svh;
}

.tjs .s-taxi-stage {
  background: #24282a url("${ASPHALT}") repeat;
  background-size: 640px 320px;
  color: #fff;
}

/* The ground: taller than the stage, moved under the jet. */
.tjs .s-taxi-ground {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 620%;
  background: url("${ASPHALT}") repeat;
  background-size: 640px 320px;
  will-change: transform;
}

.tjs .s-taxi-paint {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.tjs .s-taxi-paint polyline {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}

/* Rubber laid down by nose wheels, either side of the line. */
.tjs .s-taxi-tyres {
  stroke: rgb(8 9 11 / 0.32);
  stroke-width: 46px;
}

.tjs .s-taxi-line {
  stroke: #f2f3f4;
  stroke-width: 4px;
  opacity: 0.8;
}

/* Taxiway edge lights: blue. */
.tjs .s-taxi-light {
  position: absolute;
  width: 6px;
  height: 6px;
  margin: -3px 0 0 -3px;
  border-radius: 50%;
  background: #8fb4ff;
  box-shadow:
    0 0 6px 2px rgb(70 130 255 / 0.75),
    0 0 22px 6px rgb(60 110 255 / 0.25);
}

/* The steps, painted on the ground. */
.tjs .s-taxi-mark {
  position: absolute;
  font-size: clamp(64px, 11vmin, 140px);
  font-weight: 650;
  line-height: 1;
  letter-spacing: -0.04em;
  color: #f2f3f4;
  opacity: 0.7;
  transform: translateY(-50%);
}

.tjs .s-taxi-runway {
  position: absolute;
  bottom: 0;
  background: rgb(0 0 0 / 0.16);
  box-shadow:
    inset 4px 0 0 rgb(236 238 240 / 0.8),
    inset -4px 0 0 rgb(236 238 240 / 0.8);
}

.tjs .s-taxi-threshold {
  display: flex;
  justify-content: center;
  gap: 2.2%;
  height: 2.6%;
  margin-top: 1.4%;
  padding: 0 6%;
}

.tjs .s-taxi-threshold span {
  flex: 1;
  background: rgb(236 238 240 / 0.86);
}

.tjs .s-taxi-designator {
  display: block;
  margin-top: 1.6%;
  font-size: clamp(90px, 16vmin, 200px);
  font-weight: 600;
  line-height: 1;
  text-align: center;
  color: rgb(236 238 240 / 0.86);
  transform: rotate(180deg);
}

.tjs .s-taxi-centre {
  position: absolute;
  top: 14%;
  bottom: 0;
  left: 50%;
  width: 6px;
  margin-left: -3px;
  background: repeating-linear-gradient(180deg, rgb(236 238 240 / 0.86) 0 60px, transparent 60px 110px);
}

/* Light falls off towards the copy, and at the edges. */
.tjs .s-taxi-shade {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    linear-gradient(90deg, rgb(16 18 21 / 0.72) 0%, rgb(16 18 21 / 0.25) 38%, rgb(16 18 21 / 0) 55%),
    radial-gradient(120% 90% at 62% 40%, rgb(0 0 0 / 0) 50%, rgb(0 0 0 / 0.35) 100%);
}

/* The jet: the cut-out photograph is 820 × 915. */
.tjs .s-taxi-jet {
  position: absolute;
  top: 40%;
  left: 0;
  height: min(36vmin, 400px);
  aspect-ratio: 820 / 915;
  will-change: transform;
}

.tjs .s-taxi-jet picture,
.tjs .s-jet {
  display: block;
  width: 100%;
  height: 100%;
}

.tjs .s-taxi-jet--shadow .s-jet {
  filter: brightness(0);
}

.tjs .s-jet-light {
  position: absolute;
  width: 4px;
  height: 4px;
  margin: -2px 0 0 -2px;
  border-radius: 50%;
}

.tjs .s-jet-light--port {
  top: 63.5%;
  left: 3.6%;
  background: #ff5a4a;
  box-shadow: 0 0 6px 2px rgb(255 70 50 / 0.7);
}

.tjs .s-jet-light--star {
  top: 62.5%;
  left: 96.3%;
  background: #4ee08a;
  box-shadow: 0 0 6px 2px rgb(60 220 120 / 0.7);
}

.tjs .s-jet-strobe {
  background: #fff;
  box-shadow: 0 0 8px 3px rgb(255 255 255 / 0.85);
  opacity: 0;
  animation: s-strobe 1.6s infinite;
}

.tjs .s-jet-strobe--port {
  top: 65.5%;
  left: 3.6%;
}

.tjs .s-jet-strobe--star {
  top: 64.5%;
  left: 96.3%;
}

.tjs .s-jet-beacon {
  top: 50%;
  left: 50%;
  background: #ff3b30;
  box-shadow: 0 0 8px 3px rgb(255 59 48 / 0.7);
  animation: s-beacon 1.2s infinite;
}

@keyframes s-strobe {
  0%,
  6%,
  12%,
  100% {
    opacity: 0;
  }
  3%,
  9% {
    opacity: 1;
  }
}

@keyframes s-beacon {
  0%,
  100% {
    opacity: 0.15;
  }
  10%,
  30% {
    opacity: 1;
  }
}

.tjs .s-taxi-copy {
  position: absolute;
  top: 50%;
  left: var(--g);
  width: min(30vw, 420px);
  transform: translateY(-50%);
}

.tjs .s-taxi-copy .s-label {
  color: rgb(255 255 255 / 0.7);
}

.tjs .s-taxi-copy .s-h3 {
  color: #fff;
}

.tjs .s-taxi-copy .accent {
  color: #d9e2e6;
}

.tjs .s-taxi-steps {
  display: grid;
  gap: clamp(16px, 2.6svh, 26px);
  margin: clamp(28px, 5svh, 52px) 0 0;
  padding: 0;
  list-style: none;
}

.tjs .s-taxi-steps li {
  opacity: 0.3;
  transition: opacity 500ms;
}

.tjs .s-taxi-steps li.is-on {
  opacity: 0.55;
}

.tjs .s-taxi-steps li.is-now {
  opacity: 1;
}

/* 01 REQUEST — and one short line. */
.tjs .s-taxi-steps h3 {
  display: flex;
  gap: 14px;
  margin: 0;
  font-size: 12px;
  font-weight: 560;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.tjs .s-taxi-steps h3 span {
  color: rgb(255 255 255 / 0.5);
}

.tjs .s-taxi-steps p {
  margin: 6px 0 0;
  font-size: clamp(17px, 1.3vw, 21px);
  font-weight: 400;
  letter-spacing: -0.015em;
  color: rgb(255 255 255 / 0.86);
}

/* Fleet: each class's lines arrive one by one. */
.tjs:not(.tjs--still) [data-fl] {
  opacity: 0;
}

.tjs:not(.tjs--still) [data-wd] {
  opacity: 0;
}

/* ——— full screen ——— */

.tjs .v {
  position: relative;
}

.tjs .v-stage {
  position: sticky;
  top: 0;
  height: 100vh;
  height: 100lvh;
  overflow: hidden;
  contain: layout paint;
}

/* ——— narrow / portrait ——— */

@media (max-width: 640px), (max-aspect-ratio: 4/5) {

  /* Apron on a phone: the title above, the current step below. */
  .tjs .s-taxi {
    height: 380svh;
  }

  .tjs .s-taxi-shade {
    background:
      linear-gradient(180deg, rgb(16 18 21 / 0.75) 0%, rgb(16 18 21 / 0) 30%, rgb(16 18 21 / 0) 62%, rgb(16 18 21 / 0.8) 100%);
  }

  .tjs .s-taxi-jet {
    top: 46%;
    height: min(52vw, 34svh);
  }

  .tjs .s-taxi-copy {
    inset: calc(56px + 4svh) var(--g) 5svh;
    width: auto;
    display: flex;
    flex-direction: column;
    transform: none;
  }

  .tjs .s-taxi-steps {
    display: grid;
    margin-top: auto;
  }

  .tjs .s-taxi-steps li {
    grid-area: 1 / 1;
    opacity: 0;
  }

  .tjs .s-taxi-steps li.is-now {
    opacity: 1;
  }
}

/* ——— reduced motion: everything still ——— */

.tjs--still .v {
  height: auto;
}

.tjs--still .v-stage {
  position: relative;
  height: 100svh;
  min-height: 540px;
}

/* ——— icons ——— */

.tjs .icon {
  flex: none;
  display: inline-block;
  vertical-align: middle;
}

/* Small icons sit on the text line, a little ahead of it. */
.tjs .s-label .icon {
  position: relative;
  top: -0.12em;
  margin-right: 0.7em;
  opacity: 0.85;
}
`;

export default TaxiingJetSteps;
