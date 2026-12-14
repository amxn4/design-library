"use client";
import * as React from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import "@fontsource-variable/manrope";

export interface AlloyBloomProps {
  className?: string;
  theme?: "auto" | "light" | "dark";
  brand?: string;
  title?: string;
  accent?: string;
}
export function AlloyBloom({
  className,
  theme = "auto",
  brand = "Forma",
  title = "Alloy",
  accent = "Bloom",
}: AlloyBloomProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  React.useLayoutEffect(() => {
    const root = ref.current!;
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    function syncTheme() {
      const host = root.closest(
        ".dark,.light,[data-theme=dark],[data-theme=light],[data-mode=dark],[data-mode=light]",
      );
      const dark = host
        ? host.matches(".dark,[data-theme=dark],[data-mode=dark]")
        : system.matches;
      root.dataset.appearance =
        theme === "auto" ? (dark ? "dark" : "light") : theme;
    }
    syncTheme();
    if (theme !== "auto") return;
    const observer = new MutationObserver(syncTheme);
    for (let node: HTMLElement | null = root; node; node = node.parentElement)
      observer.observe(node, {
        attributes: true,
        attributeFilter: ["class", "data-theme", "data-mode"],
      });
    system.addEventListener("change", syncTheme);
    return () => {
      observer.disconnect();
      system.removeEventListener("change", syncTheme);
    };
  }, [theme]);
  React.useEffect(() => mount(ref.current!), []);
  return (
    <div ref={ref} className={className} data-study="alloy-bloom">
      <style>{css}</style>
      <div data-stage="">
        <header>
          <div className="identity">
            <svg aria-hidden="true" viewBox="-18 -18 36 36" data-part="mark">
              {Array.from({ length: 10 }, (_, i) => (
                <ellipse
                  key={i}
                  cx="0"
                  cy="-8"
                  rx="4.6"
                  ry="8.4"
                  transform={"rotate(" + 36 * i + ")"}
                />
              ))}
            </svg>
            {brand}
          </div>
          <div className="actions">
            <button type="button" data-part="save">
              Save still
              <svg viewBox="0 0 24 24">
                <path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5" />
              </svg>
            </button>
          </div>
        </header>
        <div className="headline">
          <h1>
            {title} <em>{accent}</em>
          </h1>
          <p data-part="gesture" id={uid + "-gesture"}>
            Drag to turn. Hold to close.
            <br /> Release to bloom.
          </p>
        </div>
        <div
          data-part="sculpture"
          tabIndex={0}
          role="group"
          aria-label="Metal flower. Arrow keys rotate. Hold space to close and release to bloom."
          aria-describedby={uid + "-gesture"}
        >
          <div data-part="shadow"></div>
          <canvas aria-hidden="true"></canvas>
        </div>
        <footer>
          <div className="group">
            <div className="caption">
              Finish <span data-part="finish">Iris</span>
            </div>
            <div className="colors" role="group" aria-label="Metal finish">
              <button
                type="button"
                className="swatch"
                data-id="0"
                aria-pressed="true"
                aria-label="Iris"
                title="Iris"
              ></button>
              <button
                type="button"
                className="swatch"
                data-id="1"
                aria-pressed="false"
                aria-label="Silver"
                title="Silver"
              ></button>
              <button
                type="button"
                className="swatch"
                data-id="2"
                aria-pressed="false"
                aria-label="Copper"
                title="Copper"
              ></button>
            </div>
          </div>
          <div className="group range">
            <div className="caption">
              <label htmlFor={uid + "-count"}>Petals</label>
              <output htmlFor={uid + "-count"}>14</output>
            </div>
            <input
              type="range"
              min="6"
              max="24"
              defaultValue="14"
              data-part="count"
              id={uid + "-count"}
            />
          </div>
        </footer>
        <div role="status" data-part="status"></div>
      </div>
    </div>
  );
}

function mount(root: HTMLDivElement) {
  const $ = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function createBloom(stage: HTMLElement) {
    "use strict";
    const canvas = stage.querySelector("canvas")!;
    const transparent = stage.hasAttribute("data-transparent");
    const { PI, sin, cos, sqrt, min, max } = Math;
    const turn = 2 * PI;
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: true });
    const clock = {
      phase: 0.08,
      close: 0,
      kick: 0,
      light: 0,
      silver: 0,
      copper: 0,
    };
    let tone = 0,
      holdTimer: number | undefined,
      down: PointerEvent | null = null,
      held = false;
    const shadow = $('[data-part="shadow"]');
    let width: number,
      height: number,
      pixels: number,
      count = 14,
      yaw = 0,
      tilt = -0.72;
    let render: (
        spin: number,
        pitch: number,
        closed: number,
        phase: number,
      ) => void,
      resize: () => void,
      dispose: () => void,
      drag: PointerEvent | null = null;
    const oldBackground = canvas.style.background,
      oldTouch = canvas.style.touchAction;
    canvas.style.touchAction = "none";
    canvas.style.background = "transparent";

    // One revolution carries three slow opening cycles and a travelling ripple.
    function draw() {
      const p = clock.phase;
      const natural =
        (0.5 - 0.5 * cos(3 * p)) * (reduced.matches ? 0.47 : 0.69);
      const closed =
        natural * (1 - clock.close) + clock.close - clock.kick * 0.14;
      shadow.style.transform = "scale(" + (1 - 0.38 * closed) + ")";
      render(yaw + p + clock.kick * 0.14, tilt + 0.1 * sin(3 * p), closed, p);
    }
    function pose(i: number, closed: number, phase: number) {
      const a = (turn * i) / count;
      return (
        0.08 +
        1.05 * closed +
        0.12 * sin(3 * a - 5 * phase) +
        0.055 * cos(5 * a + 2 * phase)
      );
    }
    // Reserve room for the labels when the corners are close to the petals.
    function unitsToPixels() {
      return min(width / 5.75, height / 5.45);
    }
    if (gl) {
      const renderer = new THREE.WebGLRenderer({
        canvas,
        context: gl,
        alpha: true,
        antialias: true,
      });
      if (transparent) renderer.setClearColor(0, 0);
      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-3, 3, 3, -3, 0.1, 30);
      camera.position.z = 10;
      const flower = new THREE.Group();
      scene.add(flower);

      // Sweep a flattened oval along a bowed spine. The changing roll gives
      // each blade a turned edge that catches a narrow reflection as it opens.
      const petal = new THREE.BufferGeometry();
      const vertices: number[] = [],
        indices: number[] = [],
        samples = 52,
        sides = 32;
      for (let row = 0; row <= samples; row++) {
        const t = 0.5 - 0.5 * cos((PI * row) / samples);
        const profile = sqrt(max(0, sin(PI * t))) * (0.36 + 0.86 * t);
        const roll = -0.78 + 1.32 * t;
        for (let col = 0; col < sides; col++) {
          const angle = (turn * col) / sides;
          const w = profile * cos(angle),
            h = profile * (0.145 * sin(angle) + 0.13 * cos(2 * angle));
          vertices.push(
            0.08 + 2.3 * t,
            0.87 * t * t + w * cos(roll) - h * sin(roll),
            0.28 * sin(PI * t) -
              0.18 * sin(turn * t) +
              w * sin(roll) +
              h * cos(roll),
          );
          if (row < samples) {
            const a = row * sides + col,
              b = row * sides + ((col + 1) % sides);
            indices.push(a, b, a + sides, b, b + sides, a + sides);
          }
        }
      }
      petal.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(vertices, 3),
      );
      petal.setIndex(indices);
      petal.computeVertexNormals();

      // Procedural studio lighting. Three soft strips reflect in the curved
      // metal, with a cool-to-violet shift as the viewing angle changes.
      const metal = new THREE.ShaderMaterial({
        uniforms: {
          silver: { value: 0 },
          copper: { value: 0 },
          flash: { value: 0 },
        },
        vertexShader: `
        varying vec3 N;
        varying float span;
        void main() {
          N = normalMatrix * normal;
          span = position.x / 2.38;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
        }`,
        fragmentShader: `
        uniform float silver, copper, flash;
        varying vec3 N;
        varying float span;
        float panel(float d, float size) {
          return 1. - smoothstep(size * .45, size, abs(d));
        }
        void main() {
          vec3 n = normalize(N);
          vec3 r = reflect(vec3(0.,0.,-1.), n);
          float rim = pow(max(0., 1. - abs(n.z)), 3.);
          float horizon = dot(r, vec3(.26,.87,-.42));
          float tint = .5 + .5 * sin(5. * n.x + 4. * span + 2. * n.z);
          vec3 blue = mix(vec3(.23,.27,.91), vec3(.6,.41,.97), tint);
          blue = mix(blue, vec3(.11,.84,.85), smoothstep(.3,.92,-r.x));
          vec3 c = blue * (.37 + .47*smoothstep(-.4, .65, horizon));
          c += vec3(.5,.51,.52) * smoothstep(.18, .92, horizon);
          c += vec3(.45,.52,.61) * panel(horizon+.32, .32);
          c += vec3(.48,.44,.4) * panel(dot(r, vec3(-.8,.21,.56))-.21, .16);
          c += vec3(.42,.42,.39) * panel(horizon-.47, .085);
          c += vec3(.3,.61,.77) * panel(r.x-.79, .13);
          c = mix(c, vec3(.87,.94,1.), rim);
          float l = dot(c,vec3(.299,.587,.114));
          vec3 steel = mix(vec3(.035,.052,.083),vec3(.95,.99,1.),smoothstep(.18,.98,l));
          vec3 fire = mix(vec3(.21,.034,.01),vec3(.98,.31,.076),smoothstep(.18,.63,l));
          fire = mix(fire,vec3(1.,.93,.77),smoothstep(.63,1.17,l));
          c = mix(c,steel,silver);
          c = mix(c,fire,copper);
          c += .32*panel(horizon-.47,.055) + .12*rim + flash*.45*(.8 + .2*n.x);
          c *= .24 + .76*smoothstep(.03,.72,span);
          gl_FragColor = vec4(c, 1.);
        }`,
      });
      const seed = new THREE.SphereGeometry(0.2, 28, 20);
      const center = new THREE.Mesh(seed, metal);
      center.position.z = 0.08;
      flower.add(center);
      const blades = Array.from({ length: 24 }, () => {
        const pivot = new THREE.Group();
        const blade = new THREE.Mesh(petal, metal);
        pivot.add(blade);
        flower.add(pivot);
        return { pivot, blade };
      });
      render = (spin, pitch, closed, phase) => {
        metal.uniforms.silver.value = clock.silver;
        metal.uniforms.copper.value = clock.copper;
        metal.uniforms.flash.value = clock.light;
        flower.rotation.set(pitch, 0, spin);
        flower.position.y = -0.27 + sin(pitch) * closed;
        flower.scale.setScalar(1 + 0.31 * closed);
        for (let i = 0; i < blades.length; i++) {
          const { pivot, blade } = blades[i];
          pivot.visible = i < count;
          if (!pivot.visible) continue;
          pivot.rotation.z = (turn * i) / count;
          blade.rotation.set(
            0.12 * sin(phase * 4 + (i * turn) / count),
            -pose(i, closed, phase),
            0,
            "YXZ",
          );
          blade.scale.y = min(1.31, 11.4 / count);
        }
        // Check the silhouette before rendering so even the widest blade
        // stays inside the frame when tilted face-on or dragged edge-on.
        flower.updateMatrixWorld();
        let extent = 1;
        for (let i = 0; i < count; i++) {
          const m = blades[i].blade.matrixWorld.elements;
          for (let j = 0; j < vertices.length; j += 3 * 8) {
            const x =
              m[0] * vertices[j] +
              m[4] * vertices[j + 1] +
              m[8] * vertices[j + 2];
            const y =
              m[1] * vertices[j] +
              m[5] * vertices[j + 1] +
              m[9] * vertices[j + 2] +
              m[13];
            extent = max(
              extent,
              Math.abs(x) / (camera.right * 0.92),
              y / (camera.top * 0.91),
              -y / (camera.top * 0.89),
            );
          }
        }
        flower.position.y /= extent;
        flower.scale.divideScalar(extent);
        renderer.render(scene, camera);
      };
      resize = () => {
        const unit = unitsToPixels();
        camera.right = width / (2 * unit);
        camera.left = -camera.right;
        camera.top = height / (2 * unit);
        camera.bottom = -camera.top;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(pixels);
        renderer.setSize(width, height, false);
      };
      dispose = () => {
        if (transparent) renderer.clear();
        seed.dispose();
        petal.dispose();
        metal.dispose();
        renderer.dispose();
      };
    } else {
      // Keep the same hinge angles and controls without a GPU.
      const ctx = canvas.getContext("2d")!;
      resize = () => {
        canvas.width = width * pixels;
        canvas.height = height * pixels;
      };
      render = (spin, pitch, closed, phase) => {
        const unit = unitsToPixels() * pixels;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.translate(
          canvas.width / 2,
          canvas.height / 2 + (0.74 * closed - 0.04) * unit,
        );
        ctx.scale(unit, -unit);
        const order = Array.from({ length: count }, (_, i) => i).sort(
          (a, b) =>
            sin(spin + (turn * b) / count) - sin(spin + (turn * a) / count),
        );
        for (const i of order) {
          const a = spin + (turn * i) / count,
            bend = pose(i, closed, phase);
          const dx = cos(a) * cos(bend),
            dy = sin(a) * cos(bend) * cos(pitch) - sin(bend) * sin(pitch);
          const w = min(1.25, 11.4 / count);
          ctx.save();
          ctx.transform(dx, dy, -sin(a) * w, cos(a) * cos(pitch) * w, 0, 0);
          const paint = ctx.createLinearGradient(0.05, -0.22, 2.25, 1.3);
          [
            [
              "#182061",
              "#5a50bd",
              "#a396ff",
              "#4258c9",
              "#8ddef5",
              "#f2faff",
              "#6d6fdf",
            ],
            [
              "#152335",
              "#56626d",
              "#f7fafb",
              "#526471",
              "#b3cad1",
              "#fff",
              "#4d5862",
            ],
            [
              "#3e0a08",
              "#ab3d11",
              "#f79149",
              "#bb2908",
              "#ffd48f",
              "#fff7e5",
              "#ef5320",
            ],
          ][tone].forEach((c, j) => paint.addColorStop(j / 6, c));
          ctx.fillStyle = paint;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(0.8, -0.81, 2.33, -0.47, 2.38, 0.87);
          ctx.bezierCurveTo(2.34, 1.77, 0.63, 0.83, 0, 0);
          ctx.fill();
          ctx.restore();
        }
      };
      dispose = () => {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      };
    }

    function fit() {
      width = max(1, stage.clientWidth);
      height = max(1, stage.clientHeight);
      pixels = min(
        max(1.5, devicePixelRatio || 1),
        2,
        sqrt(2200000 / (width * height)),
      );
      resize();
      draw();
    }
    const observer = new ResizeObserver(fit);
    observer.observe(stage);
    fit();
    const cycle = gsap.to(clock, {
      phase: turn + 0.08,
      duration: 16,
      ease: "none",
      repeat: -1,
      onUpdate: draw,
    });
    function sync() {
      cycle
        .timeScale(reduced.matches ? 0.16 : 1)
        .paused(!!down || held || document.hidden);
    }
    reduced.addEventListener("change", sync);
    sync();
    document.addEventListener("visibilitychange", sync);
    function fold() {
      held = true;
      sync();
      gsap.killTweensOf(clock, "kick,close,light");
      gsap.to(clock, {
        close: 1,
        kick: 0,
        light: 0,
        duration: 0.56,
        ease: "power2.inOut",
        onUpdate: draw,
      });
    }
    function open() {
      clearTimeout(holdTimer);
      if (held) {
        held = false;
        gsap.killTweensOf(clock, "kick,close,light");
        gsap.to(clock, {
          close: 0,
          duration: 0.95,
          ease: reduced.matches ? "power3.out" : "elastic.out(1,.56)",
          onUpdate: draw,
        });
        if (!reduced.matches)
          gsap
            .timeline({ onUpdate: draw })
            .to(clock, { kick: 1, light: 0.56, duration: 0.17 })
            .to(clock, { kick: 0, light: 0, duration: 0.61 });
      }
      sync();
    }
    const events = new AbortController();
    function on<K extends keyof HTMLElementEventMap>(
      type: K,
      fn: (e: HTMLElementEventMap[K]) => void,
    ) {
      stage.addEventListener(type, fn, { signal: events.signal });
    }
    function orbit(dx: number, dy: number) {
      yaw += dx;
      tilt = min(-0.08, max(-1.36, tilt + dy));
      draw();
    }
    on("pointerdown", (e) => {
      if (e.button !== 0 || drag) return;
      down = drag = e;
      sync();
      holdTimer = window.setTimeout(fold, 170);
      stage.setPointerCapture(e.pointerId);
    });
    on("pointermove", (e) => {
      if (!down || drag?.pointerId !== e.pointerId) return;
      if (Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 5)
        clearTimeout(holdTimer);
      orbit(
        ((drag.clientX - e.clientX) * 5) / width,
        ((e.clientY - drag.clientY) * 2) / height,
      );
      drag = e;
    });
    on("lostpointercapture", (e) => {
      if (drag?.pointerId === e.pointerId) {
        drag = down = null;
        open();
      }
    });
    on("contextmenu", (e) => e.preventDefault());
    on("blur", () => {
      down = drag = null;
      open();
    });
    on("keyup", (e) => {
      if (e.code === "Space") open();
    });
    on("keydown", (e) => {
      if (e.code === "Space") {
        e.preventDefault();
        if (!e.repeat) fold();
        return;
      }
      const delta = (
        {
          ArrowLeft: [0.2, 0],
          ArrowRight: [-0.2, 0],
          ArrowUp: [0, -0.14],
          ArrowDown: [0, 0.14],
        } as Record<string, [number, number]>
      )[e.key];
      if (delta) {
        e.preventDefault();
        orbit(delta[0], delta[1]);
      }
    });
    return {
      setTone(id: number) {
        tone = id;
        gsap.to(clock, {
          silver: Number(id === 1),
          copper: Number(id === 2),
          duration: reduced.matches ? 0 : 0.6,
          ease: "power2.out",
          overwrite: "auto",
          onUpdate: draw,
        });
      },
      save() {
        draw();
        const copy = document.createElement("canvas");
        copy.width = canvas.width;
        copy.height = canvas.height;
        const ctx = copy.getContext("2d")!;
        ctx.drawImage(canvas, 0, 0);
        const rgba = ctx.getImageData(0, 0, copy.width, copy.height).data;
        let left = copy.width,
          top = copy.height,
          right = 0,
          bottom = 0;
        for (let i = 3; i < rgba.length; i += 4)
          if (rgba[i] > 0) {
            const index = i >> 2,
              x = index % copy.width,
              y = Math.floor(index / copy.width);
            left = min(left, x);
            right = max(right, x);
            top = min(top, y);
            bottom = max(bottom, y);
          }
        if (right <= left || bottom <= top) return;
        const out = document.createElement("canvas");
        const side = Math.ceil(max(right - left, bottom - top) * 1.14);
        out.width = out.height = side;
        out
          .getContext("2d")!
          .drawImage(
            copy,
            Math.floor((side - left - right) / 2),
            Math.floor((side - top - bottom) / 2),
          );
        out.toBlob((blob) => {
          if (!blob) return;
          const link = document.createElement("a");
          link.download = "Alloy-Bloom-" + $("#finish").textContent + ".png";
          link.href = URL.createObjectURL(blob);
          link.click();
          setTimeout(() => URL.revokeObjectURL(link.href), 30000);
          $("#status").textContent = "Transparent PNG ready";
          setTimeout(() => ($("#status").textContent = ""), 2200);
        });
      },
      setValue(value: number) {
        count = max(6, min(24, Math.round(value) || 14));
        draw();
      },
      destroy() {
        cycle.kill();
        reduced.removeEventListener("change", sync);
        clearTimeout(holdTimer);
        gsap.killTweensOf(clock);
        document.removeEventListener("visibilitychange", sync);
        observer.disconnect();
        events.abort();
        if (drag && stage.hasPointerCapture(drag.pointerId))
          stage.releasePointerCapture(drag.pointerId);
        drag = null;
        dispose();
        canvas.style.background = oldBackground;
        canvas.style.touchAction = oldTouch;
      },
    };
  }
  const flower = createBloom($('[data-part="sculpture"]'));
  const count = $('[data-part="count"]') as HTMLInputElement;
  $('[data-part="save"]').onclick = () => flower.save();
  for (const swatch of root.querySelectorAll<HTMLButtonElement>(".swatch")) {
    swatch.onclick = () => {
      for (const b of root.querySelectorAll<HTMLButtonElement>(".swatch"))
        b.setAttribute("aria-pressed", String(b === swatch));
      $('[data-part="finish"]').textContent = swatch.title;
      root.dataset.tone = swatch.dataset.id;
      flower.setTone(Number(swatch.dataset.id));
    };
  }
  function changeCount() {
    $("output").textContent = count.value;
    count.style.setProperty(
      "--filled",
      ((count.valueAsNumber - 6) / 18) * 100 + "%",
    );
    flower.setValue(count.valueAsNumber);
  }
  count.oninput = changeCount;
  changeCount();
  return () => {
    flower.destroy();
    count.oninput = null;
    $('[data-part="save"]').onclick = null;
    root
      .querySelectorAll<HTMLButtonElement>(".swatch")
      .forEach((el) => (el.onclick = null));
  };
}

const css = `
[data-study="alloy-bloom"] { position:relative; isolation:isolate; width:100%;height:100dvh; overflow:clip; color-scheme: light; & [hidden]{display:none} & *{box-sizing:border-box} & button{margin:0;line-height:normal;} & h1{font-family:inherit} & [data-stage]{position:relative; height:100%;} &[data-appearance=dark]{color-scheme:dark}
*{box-sizing:border-box}
&{--ink:#141638;--page:#dbe1fa;--tint:#a1b1ff;--haze:#b2ecee;--accent:#4440c8;--shade:#4554b3;--edge:clamp(24px,4.8vw,100px);--base:clamp(22px,5vh,62px)}
&[data-tone="1"]{--ink:#172328;--page:#dae1e3;--tint:#9caeb5;--haze:#e5e4de;--shade:#40575c;--accent:#344f55}
&[data-tone="2"]{--ink:#3e1914;--page:#ffdbc2;--tint:#ffad78;--haze:#ffdf99;--shade:#b84a20;--accent:#ab380c}
&{margin:0;background:var(--page);color:var(--ink);font:600 14px/1.4 "Manrope Variable",Arial,sans-serif;transition:background .6s,color .6s}
[data-stage]{position:relative;isolation:isolate;height:100svh;min-height:440px;overflow:hidden;background:radial-gradient(ellipse 56% 76% at 58% 37%,#ffffffdc,transparent),linear-gradient(140deg,#ffffff42,transparent 70%)}
[data-stage]:before,[data-stage]:after{content:"";position:absolute;pointer-events:none;z-index:-2;inset:0;transition:background .6s}
[data-stage]:before{background:var(--tint);mask-image:radial-gradient(ellipse 75% 32% at 51% 102%,#000b,transparent),radial-gradient(ellipse 40% 49% at 102% 5%,#0009,transparent)}
[data-stage]:after{background:var(--haze);mask-image:radial-gradient(ellipse 54% 43% at 10% 80%,#000a,transparent)}
button,input{font:inherit;color:inherit;cursor:pointer;touch-action:manipulation}
button{background:none;border:0;padding:0;display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:44px}
button:focus-visible,input:focus-visible,[data-part="sculpture"]:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
button:active{transform:scale(.97)}
button svg{width:18px;height:18px;stroke:currentColor;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round;fill:none}
header,footer{display:flex;align-items:center;justify-content:space-between;position:absolute;left:var(--edge);right:var(--edge);z-index:3}
header{top:var(--base)}footer{bottom:var(--base);align-items:end}
.identity,.actions{display:flex;align-items:center;gap:10px}
.identity{font-size:26px;letter-spacing:-1.6px;font-weight:800}
.identity svg{width:34px;height:34px;fill:none;stroke:currentColor;stroke-width:1.5}
[data-part="save"]{background:#fff6;box-shadow:0px 0px 0px 1px #fff8 inset;border-radius:40px;transition:background .2s}
[data-part="save"]{padding:0 20px;font-weight:700;font-size:13px}
[data-part="save"]:hover{background:#fffd}
.headline{position:absolute;z-index:1;top:46%;left:var(--edge);transform:translateY(-50%);pointer-events:none}
h1{font-size:min(10.3vw,19vh);font-weight:500;line-height:.94;letter-spacing:-.087em;margin:0 0 0 -.052em}
h1 em{display:block;font-family:"Times New Roman",serif;font-weight:400;letter-spacing:-.079em;font-size:1.135em;margin-left:-.032em}
[data-part="gesture"]{margin:clamp(20px,4vh,40px) 0 0;font-size:clamp(13px,1.04vw,17px);line-height:1.6;letter-spacing:-.025em;color:color-mix(in srgb,var(--ink) 80%,transparent)}
[data-part="sculpture"]{width:73%;height:96%;position:absolute;top:1%;left:26%;touch-action:none;cursor:grab;user-select:none;-webkit-touch-callout:none}
[data-part="sculpture"]:active{cursor:grabbing}
[data-part="sculpture"]:focus-visible{outline-offset:-6px;border-radius:24px}
canvas{display:block;width:100%;height:100%;touch-action:none}
[data-part="shadow"]{position:absolute;top:82%;left:22%;width:56%;height:10%;opacity:.41;background:radial-gradient(ellipse closest-side,var(--shade),transparent);filter:blur(15px);z-index:-1}
.group{display:grid;gap:9px}
.caption{font-size:13px;letter-spacing:-.01em;font-weight:700;display:flex;gap:10px;align-items:center}
.caption span{opacity:.72;font-size:13px;font-weight:600}
.colors{display:flex;align-items:center;margin-left:-5px;gap:4px}
.swatch{width:44px;height:44px;border-radius:50%;position:relative}
.swatch:before{content:"";position:absolute;inset:5px;border-radius:100%;background:radial-gradient(ellipse 48% 40% at 33% 20%,#fffe,transparent 65%),radial-gradient(ellipse 80% 45% at 85% 75%,#fff9,transparent),conic-gradient(from 70deg,#232482,#7373ff,#82fcff,#3530bf,#8287ff,#abb6ff,#3a36d7,#232482);box-shadow:inset 0 0 3px #fffa,0 3px 5px #11224727}
.swatch[data-id="1"]:before{background:radial-gradient(ellipse 60% 60% at 40% 18%,white,transparent 80%),conic-gradient(from 30deg,#b9c4ca,#444957,#f3f7fa,#9ca3b2,#424752,#e5eef6,#b9c4ca)}
.swatch[data-id="2"]:before{background:radial-gradient(ellipse 50% 32% at 31% 22%,#fff5cf,transparent),conic-gradient(from 50deg,#a63c0b,#eb6c3e,#fff1ac,#ff6325,#a9240a,#ffba55,#a63c0b)}
.swatch[aria-pressed=true]{box-shadow:inset 0 0 0 1.5px currentColor}
.swatch:hover:before{inset:4px}
.range{width:clamp(156px,18vw,310px)}
.range .caption{justify-content:space-between}
output{font-variant-numeric:tabular-nums}
input{width:100%;appearance:none;background:transparent;margin:0;height:44px}
input::-webkit-slider-runnable-track{height:3px;background:linear-gradient(to right,var(--ink) var(--filled,44%),var(--track,#0002) var(--filled,44%));border-radius:10px}
input::-moz-range-track{height:3px;background:var(--track,#0002)}
input::-moz-range-progress{height:3px;background:var(--ink)}
input::-webkit-slider-thumb{appearance:none;width:20px;height:20px;border-radius:50%;background:var(--ink);margin-top:-8.5px;border:3.5px solid #fff;box-shadow:0 2px 7px #14143b33}
input::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:var(--ink);border:3px solid #fff}
[data-part="status"]{position:absolute;left:50%;bottom:5.5%;transform:translateX(-50%);max-width:70%;text-align:center;pointer-events:none;font-size:13px}
[data-part="status"]:not(:empty){background:var(--ink);color:#fff;border-radius:20px;padding:9px 17px;z-index:10}
@media (max-aspect-ratio: 1/1),(max-width:690px) and (min-height:530px){
  &{--edge:6vw;--base:3.6svh}
  [data-stage]{min-height:520px}
  .identity{font-size:22px;gap:7px}.identity svg{width:29px;height:29px}
  [data-part="save"]{padding:0 15px;gap:6px}.actions{gap:6px}
  .headline{top:13.6%;left:0;width:100%;text-align:center;transform:none}
  h1{font-size:min(14.8vw,9svh);letter-spacing:-.08em}
  h1 em{display:inline;margin-left:.13em}
  [data-part="sculpture"]{width:110%;left:-5%;height:55%;top:23.5%}
  [data-part="gesture"]{position:absolute;top:64svh;width:100%;margin:0;font-size:13px;text-align:center}
  [data-part="gesture"] br{display:none}
  .range{width:37vw}.group{gap:4px}.colors{gap:0}.caption{font-size:12px;gap:6px}
  [data-part="status"]{bottom:22%}[data-part="shadow"]{top:85%}
}
@media (max-height:560px) and (min-aspect-ratio:1/1){[data-stage]{min-height:330px}[data-part="gesture"]{margin-top:12px;font-size:12px}h1{font-size:14.3vh}.group{gap:0}&{--base:3vh}.range{width:21vw}[data-part="sculpture"]{height:87%;top:5%}.identity{font-size:22px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
&[data-appearance="dark"]{--ink:#eef1ff;--page:#0b1025;--tint:#333a96;--haze:#135674;--shade:#00010d;--accent:#a5caff}
&[data-appearance="dark"][data-tone="1"]{--page:#10161e;--tint:#43516a;--haze:#305059}
&[data-appearance="dark"][data-tone="2"]{--page:#210e0c;--tint:#7c2f16;--haze:#a15a24}
&[data-appearance="dark"] [data-stage]{background:radial-gradient(ellipse 61% 70% at 62% 45%,#ffffff14,transparent)}
&[data-appearance="dark"] [data-part="save"]{background:#ffffff12;box-shadow:inset 0 0 0 1px #ffffff42}
&[data-appearance="dark"] [data-part="save"]:hover{background:#ffffff27}
&[data-appearance="dark"] input{--track:#ffffff40}
&[data-appearance="dark"] [data-part="status"]{color:var(--page)}
& em{font-style:italic}
@media(max-height:640px) and (max-aspect-ratio:1/1){[data-part="gesture"]{top:59svh}.group{gap:1px}[data-part="sculpture"]{height:51%;top:22%} &{--base:2.6svh}}
@media(max-width:365px){.caption{gap:4px}.swatch{width:40px;height:40px}.range{width:33vw}}

}
`;
