import { useEffect, useRef, useState } from "react";
import { motion, useAnimationFrame, useInView, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

/* A sphere of images that turns. You can grab it and spin it, and it carries
   on by itself afterwards.

   The places on the sphere come from a Fibonacci spiral, not from a grid of
   latitude and longitude. A grid piles the images up at the poles and lets
   them drift apart at the equator; the spiral spaces them evenly everywhere.

   Every sheet stands tangential, back to the centre. That is the chain
   rotateY(lon) rotateX(-lat) translateZ(radius): the sheet first turns into
   place, then gets pushed outward. Without the two rotations all sheets would
   lie parallel and it would look like a cloud.

   The depth is not the browser's work but ours: it knows the perspective but
   not how bright a sheet should be. So every frame the same rotation runs once
   more over the fifty-six unit vectors, and that becomes the opacity. Written
   straight to the DOM nodes rather than through state: one state change per
   sheet and frame would be fifty-six React passes, sixty times a second.

   Why it is dark: the sheets at the back have to be able to recede. On a light
   ground receding only works through white, and white on white is nothing. On
   black a little opacity is enough and the sphere gets an inside.

   Under reduced motion it stands still, slightly turned, so you see a sphere
   and not a disc.

   The archive, the copy and the numbers are invented. */

const GROUND = "#08090b";
const ACCENT = "#c8ff4d";

/* Fifty-six images. With forty you could see through the sphere: the sheets
   covered only a sixth of the surface and the black ground stood between
   them. From here on it reads as a body. */
const IMAGES = [
  "https://cdn.21st.dev/assets/mirror/55/55d7712d25873e38893cc6a872b4297eb7b01ccd6a58d720c9f71338e8ee3a88.webp",
  "https://cdn.21st.dev/assets/mirror/d6/d6927167b8f9b55f851ec4453773898f89bb7c2d009e996174a73434311dd8c1.webp",
  "https://cdn.21st.dev/assets/mirror/59/59e7be2af2a18ef1f08bb9c76873d66455c21f29faca292e62380d357eb5ca0d.webp",
  "https://cdn.21st.dev/assets/mirror/df/df35b73dc62799067ed7b59e36fa29f4e8ea1e65f26bf722c0acdbff8dff7b29.webp",
  "https://cdn.21st.dev/assets/mirror/d8/d84f75d898a31cf3cf865b70b1a51e4a85639d3d5499f67681a08232179b6588.webp",
  "https://cdn.21st.dev/assets/mirror/f1/f1d1425873a886a8ffe44439fdc73b8e439bea366b5739f855697ffe49e840f8.webp",
  "https://cdn.21st.dev/assets/mirror/e8/e85a069a611a07a9c5dfb4eea2a4b2fd0c0c386336ab5327c1d1b9515acb6d8d.webp",
  "https://cdn.21st.dev/assets/mirror/48/48330614ad5b02fd951cc86cf110ce483e584ecec2a69acee7b99af76cad0b3e.webp",
  "https://cdn.21st.dev/assets/mirror/48/480014cf40f6fd77ecabe48fa5d019e833a58f8a67ef619ce0cdce07ba4c9a89.webp",
  "https://cdn.21st.dev/assets/mirror/18/18a390f597b03840f7a46766a619b9cf3e6e17b98e64e5ad2550ef635991df5b.webp",
  "https://cdn.21st.dev/assets/mirror/30/300761d034672ecaf5fc99fe96c7c4a4eb2909c0061aa004ef6ad9129a57dc47.webp",
  "https://cdn.21st.dev/assets/mirror/99/998c09917cc5a03b8fe4e87fb97c13ccd6775f04345993fa1150b27a18140214.webp",
  "https://cdn.21st.dev/assets/mirror/6d/6d36083c3627232245816cc20e5a0fb1532593ad9d9ccad81c73042405f327f6.webp",
  "https://cdn.21st.dev/assets/mirror/f6/f69240a009960ccad94952dd4ca2b5f68c6e37ec94425c5a0ed199ebc13b447b.webp",
  "https://cdn.21st.dev/assets/mirror/f5/f5f16841254ba90648a1d49635f3e198ebfd04eb899eb7a8b576a98dd9c3f0a8.webp",
  "https://cdn.21st.dev/assets/mirror/9a/9ac53df8d8e6180c0d8fe3f01348cf257e7ae8c25cefcb7dd9df1f6a538a5526.webp",
  "https://cdn.21st.dev/assets/mirror/d1/d1f7480003354fd1d5fc367c0353f5a32250ac8ccf831135cefedcc688f02b41.webp",
  "https://cdn.21st.dev/assets/mirror/23/234ae63bc5239dffeefac3af9f679fece6fbf557051e8495f38a4041c92b0578.webp",
  "https://cdn.21st.dev/assets/mirror/63/634f61992b5b813dd4009b5e683ea6d89cbfcb8879020d506f1d2dae0220a9f3.webp",
  "https://cdn.21st.dev/assets/mirror/19/19fc65ddff6d1450dcdd626a42bd97c2f64af913afc13d06f5607faf6f050b5a.webp",
  "https://cdn.21st.dev/assets/mirror/45/458ad80e44041a593fe03f02aafbd0ad10ce0dc56e26eb12dcdad2934d8e014c.webp",
  "https://cdn.21st.dev/assets/mirror/17/17f976219e4e2293e64790e5c056c433c47d0711cc38c22c505c1b9186bbd008.webp",
  "https://cdn.21st.dev/assets/mirror/46/460ae272584dd3a0afc4b0426c9b017f4dff3ba465062f4b737f2214b16a4407.webp",
  "https://cdn.21st.dev/assets/mirror/08/0836e804e2a039aa0727b457d4a8d8822f2f9f72cd7796b7014eab1b6a548d1b.webp",
  "https://cdn.21st.dev/assets/mirror/ad/ad1c1a052c388121685bd7431b54f02262171185a78c94dc684fe8fe423243ec.webp",
  "https://cdn.21st.dev/assets/mirror/d5/d5a7502e6a86de3e13aeba85af252b9c9e07e2d783546f619ab8c5f70062fecb.webp",
  "https://cdn.21st.dev/assets/mirror/f2/f2b9b6c43fc977aecda41aa18b68aae08161844e90800e60c468edea43aab637.webp",
  "https://cdn.21st.dev/assets/mirror/b6/b6488dcc7919fe1bd00a76561fa12b99a98d091b544b2c7d2cdeeddf0c9c121e.webp",
  "https://cdn.21st.dev/assets/mirror/a2/a2c44f392c419a9d3304f3df1c046eeb3bc76176f958e7a0792cfaaee0547da2.webp",
  "https://cdn.21st.dev/assets/mirror/bd/bd933d7954f7283663454ce54b224c22a28229b767f9169f5439b92e65a49371.webp",
  "https://cdn.21st.dev/assets/mirror/c4/c4c3b54c2dcb222336bb02fe2d18be0f4e75b74aadc973bed1589004372f53df.webp",
  "https://cdn.21st.dev/assets/mirror/68/68277c6daed35c82f3b0e3db509201c179953418e93a6a55a31904a264219a41.webp",
  "https://cdn.21st.dev/assets/mirror/7d/7db9ec884e314ca4f07d12ef03a8c831fb206b944578aaa413c280c297c89913.webp",
  "https://cdn.21st.dev/assets/mirror/4b/4bc47f55f7f09c12629dc9579baa9746745688b00e3befcca26f53a5693a0f67.webp",
  "https://cdn.21st.dev/assets/mirror/15/1558958a96a5725dfeab6c31022db9cfbe7a7f8213ae4a01dc71187765cb8308.webp",
  "https://cdn.21st.dev/assets/mirror/69/69e0638480b025cd50e0d6adae80d1fd7d68d75c498448cc46cf1d52ff203dba.webp",
  "https://cdn.21st.dev/assets/mirror/19/19bcfc42db7522e4b2945424e53a698e2999442183b8dd5da47ef2fa051f3120.webp",
  "https://cdn.21st.dev/assets/mirror/44/44e178d39a99e7d20831eb2052d08fa35ab2f5dde09e201fcf6fedb5afa808da.webp",
  "https://cdn.21st.dev/assets/mirror/bd/bd20febd570951500a194e659b54a9918f216beaba535b6ed905690b6b4fc342.webp",
  "https://cdn.21st.dev/assets/mirror/c7/c7aea2edf4321191347ee052fecae4a3ec8bf96f021f4407094e4ca71425ef42.webp",
  "https://cdn.21st.dev/assets/mirror/b5/b51a442412efba64d874dfbcd6b67cea96c66fdd929a5c7df1e7e0750e022ba1.webp",
  "https://cdn.21st.dev/assets/mirror/58/5881425b97309e1e4016e3b1146ca654182be3d2256582d31642f7f03342c060.webp",
  "https://cdn.21st.dev/assets/mirror/93/93b73a10067843e976ddae432f383f8c5d50a7bd4a350a457bb1138bc59dacdc.webp",
  "https://cdn.21st.dev/assets/mirror/ac/ac3e5c7ccb9c4c8ed52c211df2c8a577c0194d3ddaeb052e6f0b756d89049639.webp",
  "https://cdn.21st.dev/assets/mirror/a4/a464bd463bcfab4070aecd9d0f7b488bc4974e778f3c8e1a955eb20f06a9a67c.webp",
  "https://cdn.21st.dev/assets/mirror/89/89cea0134ce5b2c81ae97835ecb8da520c6888b0548e02e9795bcee6ae4c9786.webp",
  "https://cdn.21st.dev/assets/mirror/47/47b54f8c908003fe6d32cfa1e4e441f4def32060be4d324c9d02a88af68698d9.webp",
  "https://cdn.21st.dev/assets/mirror/c5/c5408b2bf55a35cdcdb2bd15f9a2cefb77f14f1a9b9304281c0c56bca5675af6.webp",
  "https://cdn.21st.dev/assets/mirror/2c/2cfd7ab23a96f769a7e557650aa163cddd530899bf0f05a5b9a1e8adc62c83fc.webp",
  "https://cdn.21st.dev/assets/mirror/9c/9c9f85670ea0dc1d62257b45b535416197d8e03fc16535709a4b934cd7f8173f.webp",
  "https://cdn.21st.dev/assets/mirror/d5/d5d50fe11e226f8eaa6b6b038e24106a20f565b0dc3522cef7aac819a70b46b9.webp",
  "https://cdn.21st.dev/assets/mirror/5e/5e46750b7d029655d96ed18a2f0c83083987211365cded3bd01dc43824f786a4.webp",
  "https://cdn.21st.dev/assets/mirror/14/14dabb999647a2fc14db3c04e3aa4c46754798f81930fe35a6efddf7daafafc4.webp",
  "https://cdn.21st.dev/assets/mirror/5f/5f716a35a56fa6091738e0933b36cd50306080aa9b0f6248565365dbcf974da5.webp",
  "https://cdn.21st.dev/assets/mirror/8a/8ad7749348b6839261953d86edc4641b8f6f307ffd541d9f719919256c70e396.webp",
  "https://cdn.21st.dev/assets/mirror/97/97ed4e6f8a22845d453353daea3f7552f8f221677f87c30522e95670518addf5.webp",
];

const RADIUS = 272;
const WIDTH = 64;
const HEIGHT = 86;
// Degrees per second. Slow enough to look at an image before it is gone.
const TEMPO = 7;
const TILT_START = -14;

const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const RAD = Math.PI / 180;

// The places on the unit sphere, computed once.
const PLACES = IMAGES.map((src, i) => {
  const y = 1 - (i / (IMAGES.length - 1)) * 2;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const angle = GOLDEN * i;
  const x = Math.cos(angle) * r;
  const z = Math.sin(angle) * r;
  return {
    src,
    x,
    y,
    z,
    // Longitude and latitude in degrees, for the CSS chain.
    lon: (Math.atan2(x, z) * 180) / Math.PI,
    widthPx: (Math.asin(y) * 180) / Math.PI,
  };
});

export function GlobeImageSphere() {
  const reduced = !!useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const sphere = useRef<HTMLDivElement>(null);
  const sheets = useRef<(HTMLDivElement | null)[]>([]);
  /* Rotation and tilt live in refs, not in state: they change every frame,
     and the sphere is written directly. */
  const turn = useRef(-25);
  const tilt = useRef(TILT_START);
  const swing = useRef(0);
  const drags = useRef(false);
  const [takes, setTakes] = useState(false);
  /* The sphere measures 600 pixels. If it does not fit, the whole thing is
     scaled down rather than the radius recomputed, so all ratios hold. */
  const [mass, setMass] = useState(1);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const b = entry.contentRect.width;
      const h = entry.contentRect.height;
      setMass(Math.min(1, b / 760, h / 720));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  /* The frame loop only does work while the component is on screen.

     framer's useAnimationFrame runs in every frame of the document, whether
     anyone can see the result or not. On a long page that is a row of loops
     writing motion values and styles for something far above or below the
     window. The hook has to be called unconditionally, so the guard sits in
     the body: the loop keeps ticking, but it stops touching the DOM. */
  const viewRef = useRef<HTMLElement>(null);
  const inView = useInView(viewRef, { amount: 0.05 });
  useAnimationFrame((_, delta) => {
    if (!inView) return;
    const dt = Math.min(delta, 50) / 1000;
    if (!reduced) {
      if (drags.current) {
        // While dragging the pointer writes, not the clock.
      } else if (Math.abs(swing.current) > TEMPO) {
        // Coast: the momentum from the throw decays to the base speed.
        turn.current += swing.current * dt;
        swing.current += (TEMPO - swing.current) * Math.min(1, dt * 1.6);
      } else {
        turn.current += TEMPO * dt;
        swing.current = TEMPO;
      }
    }

    const k = sphere.current;
    if (k) {
      k.style.transform = `rotateX(${tilt.current}deg) rotateY(${turn.current}deg)`;
    }

    // The same rotation once more over the unit vectors, for the depth.
    const sy = Math.sin(turn.current * RAD);
    const cy = Math.cos(turn.current * RAD);
    const sx = Math.sin(tilt.current * RAD);
    const cx = Math.cos(tilt.current * RAD);
    for (let i = 0; i < PLACES.length; i++) {
      const p = PLACES[i];
      const zy = -p.x * sy + p.z * cy;
      const depth = p.y * sx + zy * cx;
      const el = sheets.current[i];
      if (!el) continue;
      /* From 0.07 far back to 1 at the front. The exponent keeps the back side
         dark, or a grey veil settles over the middle; with a square the rim of
         the sphere came out too dark instead. */
      const n = (depth + 1) / 2;
      el.style.opacity = String(0.07 + 0.93 * n * Math.sqrt(n));
    }
  });

  /* Dragging. The pointer spins the sphere around its vertical axis and tilts
     it; the tilt is capped, or you end up on the pole and the sphere becomes a
     disc. */
  const marker = useRef({ x: 0, y: 0, time: 0 });
  const grab = (e: React.PointerEvent) => {
    if (reduced) return;
    drags.current = true;
    setTakes(true);
    marker.current = { x: e.clientX, y: e.clientY, time: performance.now() };
    (e.target as Element).setPointerCapture?.(e.pointerId);
  };
  const drag = (e: React.PointerEvent) => {
    if (!drags.current) return;
    const dx = e.clientX - marker.current.x;
    const dy = e.clientY - marker.current.y;
    const dt = Math.max(8, performance.now() - marker.current.time);
    turn.current += dx * 0.32;
    tilt.current = Math.max(-52, Math.min(52, tilt.current - dy * 0.22));
    // Degrees per second, for the coast.
    swing.current = (dx * 0.32 * 1000) / dt;
    marker.current = { x: e.clientX, y: e.clientY, time: performance.now() };
  };
  const release = () => {
    drags.current = false;
    setTakes(false);
    swing.current = Math.max(-900, Math.min(900, swing.current));
  };

  return (
    <section
      ref={viewRef}
      className="relative w-full overflow-hidden"
      style={{ background: GROUND }}
    >
      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 items-center gap-10 px-6 py-16 md:px-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-6 lg:py-24">
        <div className="relative z-10 max-w-[44ch]">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="font-kicker text-[10px] tracking-[0.2em] uppercase"
            style={{ color: ACCENT }}
          >
            Aveline Archive
          </motion.p>
          <motion.h2
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.06 }}
            className="mt-5 max-w-[16ch] font-display text-[clamp(2rem,4.4vw,3.4rem)] leading-[1.06] font-medium tracking-[-0.03em] text-white"
          >
            Eleven years of commissioned work, in one place.
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
            className="mt-5 max-w-[40ch] font-body text-[14.5px] leading-relaxed text-white/60"
          >
            We shoot for fashion houses, kitchens and clinics. What came out of it sits here
            together instead of in nine folders. Give it a spin.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.18 }}
            className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4"
          >
            <a
              href="#"
              className="group inline-flex items-center gap-2 rounded-[7px] px-5 py-2.5 font-display text-[13px] font-medium text-[#0b0c0d] no-underline transition-colors duration-300"
              style={{ background: ACCENT }}
            >
              View the series
              <ArrowUpRight
                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                strokeWidth={2}
              />
            </a>
            <span className="font-body text-[12.5px] text-white/35">
              1,842 frames, 56 of them here
            </span>
          </motion.div>
        </div>

        {/* The stage. It carries the perspective, the sphere inside it only the
            rotation: two layers, because perspective on the same element as
            the rotation would be rotated along with it. */}
        <div
          ref={stage}
          onPointerDown={grab}
          onPointerMove={drag}
          onPointerUp={release}
          onPointerCancel={release}
          className="relative flex h-[clamp(360px,58vw,660px)] touch-none items-center justify-center select-none"
          style={{
            perspective: "1400px",
            cursor: reduced ? "default" : takes ? "grabbing" : "grab",
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformStyle: "preserve-3d" }}
          >
            {/* The scaling sits on its own layer. On the same one as the
                entrance it would be lost: framer-motion writes its own
                transform chain there and does not know about our scale. On a
                phone the sphere therefore stood at full size over the text. */}
            <div style={{ transform: `scale(${mass})`, transformStyle: "preserve-3d" }}>
              <div
                ref={sphere}
                style={{
                  transformStyle: "preserve-3d",
                  transform: `rotateX(${TILT_START}deg) rotateY(-25deg)`,
                  width: 1,
                  height: 1,
                }}
              >
                {PLACES.map((p, i) => (
                  <div
                    key={p.src}
                    ref={(el) => {
                      sheets.current[i] = el;
                    }}
                    className="absolute overflow-hidden bg-white/[0.04]"
                    style={{
                      width: WIDTH,
                      height: HEIGHT,
                      left: -WIDTH / 2,
                      top: -HEIGHT / 2,
                      transform: `rotateY(${p.lon}deg) rotateX(${-p.widthPx}deg) translateZ(${RADIUS}px)`,
                    }}
                  >
                    <img
                      src={p.src}
                      alt=""
                      aria-hidden
                      draggable={false}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover select-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default GlobeImageSphere;
