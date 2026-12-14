"use client";
import * as React from "react";

export interface PelagicProps {
  className?: string;
  theme?: "auto" | "light" | "dark";
  brand?: string;
  orbitHint?: string;
}
export function Pelagic({
  className,
  theme = "auto",
  brand = "Pelagic",
  orbitHint = "Drag to orbit",
}: PelagicProps) {
  const ref = React.useRef<HTMLDivElement>(null);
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
    <div ref={ref} className={className} data-study="pelagic">
      <style>{css}</style>
      <div data-stage="">
        <div data-part="sky"></div>
        <canvas
          data-part="sea"
          tabIndex={0}
          role="button"
          aria-label="A luminous manta ray. Tap or press Enter to send a pulse and form a galaxy. Drag or use arrow keys to orbit."
        ></canvas>
        <canvas data-part="halo" aria-hidden="true"></canvas>
        <canvas data-part="stars" aria-hidden="true"></canvas>
        <header>
          <div className="brand">
            <svg viewBox="0 0 48 30" fill="none" aria-hidden="true">
              <path
                d="M0 3Q13 3 22 11Q33 1 48 0Q33 5 23 23Q16 11 0 3"
                fill="#c7f8ff"
              />
              <path
                d="M4 12Q15 14 22 26Q34 9 44 8"
                stroke="#85dbee"
                strokeWidth="2"
              />
            </svg>
            {brand}
          </div>
          <nav aria-label="View">
            <button
              type="button"
              data-part="reset"
              aria-label="Reset view"
              title="Reset view"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 4v6h6M3 10a9 9 0 1 1 1 7" />
              </svg>
            </button>
          </nav>
        </header>
        <footer>
          <div className="designation">
            <small>Mobula birostris</small>
            <h1>
              <span>Manta</span> <i>ray</i>
            </h1>
          </div>
          <div className="tools">
            <div className="drag">{orbitHint}</div>
            <button type="button" data-part="pulse">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M1 12h5l3-8 5 16 3-8h6" />
              </svg>
              <span>Send pulse</span>
            </button>
          </div>
        </footer>
        <div className="sr" aria-live="polite" data-part="status"></div>
      </div>
    </div>
  );
}

function mount(root: HTMLDivElement) {
  const byId = (id: string) =>
      root.querySelector<HTMLElement>('[data-part="' + id + '"]')!,
    surface = byId("sea") as HTMLCanvasElement,
    ctx = surface.getContext("2d")!,
    halo = byId("halo") as HTMLCanvasElement,
    glow = halo.getContext("2d")!;
  const pulse = byId("pulse"),
    reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const TAU = Math.PI * 2,
    { sin, cos, sqrt, abs, exp, pow } = Math,
    clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
  let seed = 126301;
  const random = () =>
    ((seed = (Math.imul(seed, 1664525) + 1013904223) | 0) >>> 0) / 4294967296;
  type Particle = {
    x: number;
    y: number;
    z: number;
    phase: number;
    flex: number;
    sway: number;
    d: number;
    px: number;
    py: number;
    power: number;
    distance?: number;
  };
  const nodes: Particle[] = [],
    wires: { line: Particle[]; ink: string; width: number; echo: boolean }[] =
      [],
    specks: [Particle, number, number][] = [],
    dust: number[][] = [],
    eyes: Particle[] = [];
  const point = (x: number, y: number, z: number) => {
    const u = abs(x),
      f = Math.max(0, -z - 0.41);
    const p = {
      x,
      y,
      z,
      flex: pow(u, 1.65) * 0.34,
      phase: 1.7 * u - 0.95 * z,
      sway: f * f * 0.135,
      d: Math.hypot(x, z - 0.36),
      px: 0,
      py: 0,
      power: 0,
    };
    nodes.push(p);
    return p;
  };
  const path = (
    n: number,
    fn: (t: number) => Particle,
    ink: string,
    width: number,
    echo = false,
  ) => {
    const line = [];
    for (let i = 0; i <= n; i++) line.push(fn(i / n));
    wires.push({ line, ink, width, echo });
  };
  // Half-span stations. Smooth cubic interpolation preserves the swept tips and the broad cephalic disc.
  const stations = [
    [0, 0.391, -0.45],
    [0.06, 0.392, -0.42],
    [0.118, 0.386, -0.364],
    [0.156, 0.353, -0.338],
    [0.23, 0.282, -0.294],
    [0.39, 0.197, -0.224],
    [0.58, 0.089, -0.187],
    [0.72, -0.005, -0.185],
    [0.87, -0.111, -0.202],
    [0.97, -0.199, -0.233],
    [1, -0.239, -0.239],
  ];
  function edge(u: number, k: number) {
    let i = 0;
    while (i < stations.length - 2 && u > stations[i + 1][0]) i++;
    const a = stations[Math.max(0, i - 1)],
      b = stations[i],
      c = stations[i + 1],
      d = stations[Math.min(stations.length - 1, i + 2)];
    const w = c[0] - b[0],
      t = (u - b[0]) / w,
      v = 1 - t;
    return (
      b[k] * v * v * (1 + 2 * t) +
      c[k] * t * t * (3 - 2 * t) +
      t *
        v *
        w *
        ((v * (c[k] - a[k])) / (c[0] - a[0]) -
          (t * (d[k] - b[k])) / (d[0] - b[0]))
    );
  }
  function skin(x: number, t: number, dy = 0) {
    const u = abs(x),
      z = edge(u, 1) * (1 - t) + edge(u, 2) * t,
      crown = exp(-36 * u * u);
    const y =
      (0.078 * sqrt(1 - u) + 0.093 * crown) *
        pow(Math.max(0, sin(Math.PI * pow(t, 0.84))), 0.68) +
      0.036 * crown * (1 - t) -
      0.052 * t * (1 - u) +
      0.042 * u * u;
    return point(x, y + dy, z);
  }
  // Parallel luminous threads follow the span; radial spines become visible under a sonar sweep.
  for (let j = 0; j <= 31; j++) {
    const t = (1 - cos((Math.PI * j) / 31)) * 0.5;
    path(
      126,
      (r) => skin(r * 2 - 1, t),
      j === 0
        ? "#d3ffff"
        : j === 31
          ? "#89eeff"
          : "rgba(86,208,255," + (0.11 + 0.14 * pow(1 - t, 5)) + ")",
      j === 0 ? 1.4 : j === 31 ? 0.85 : 0.5,
    );
  }
  for (const s of [-1, 1]) {
    for (let j = 1; j < 43; j++) {
      let u = j / 44;
      path(
        21,
        (t) => skin(s * (u * (0.82 + 0.18 * t) + 0.04 * sin(t * Math.PI)), t),
        "#89def320",
        0.52,
      );
    }
    for (let j = 0; j < 32; j++) {
      let k = j / 31;
      path(
        24,
        (t) =>
          skin(
            s * (0.012 + (0.165 + 0.798 * k) * t),
            0.23 +
              0.5 * (1 - k) +
              (0.75 - 0.5 * (1 - k)) * t * t -
              0.18 * sin(Math.PI * t),
          ),
        "#99ffff",
        1.1,
        true,
      );
    }
    // Curled cephalic fins, joining the sides of the open mouth.
    const horn = (t: number, u: number) => {
      let r = (0.045 + 0.012 * sin(t * 3.14)) * (1 - 0.89 * t * t),
        a = (u - 0.5) * 3.9 + t * 2.2;
      return point(
        s * (0.118 + 0.044 * sin(3.06 * t) - 0.02 * t + r * sin(a)),
        0.035 + 0.046 * t * t - 0.059 * sin(3.7 * t) + r * cos(a),
        0.334 + 0.256 * t,
      );
    };
    for (let j = 0; j <= 13; j++)
      path(
        24,
        (t) => horn(t, j / 13),
        j % 13 ? "#83eaff68" : "#caffff",
        j % 13 ? 0.55 : 1.2,
      );
    for (let j = 0; j < 280; j++)
      specks.push([horn(random(), random()), 1 + random(), 2]);
    const eye = point(0.154 * s, 0.034, 0.348);
    eyes.push(eye);
    path(
      30,
      (t) =>
        point(
          s * (0.153 + 0.012 * cos(t * TAU)),
          0.032 + 0.012 * sin(t * TAU),
          0.349 + 0.017 * cos(t * TAU),
        ),
      "#a7eaff",
      1.4,
    );
    for (let j = 0; j < 4; j++) {
      path(
        20,
        (t) =>
          skin(
            s * (0.045 + 0.11 * t + 0.02 * j),
            0.11 + 0.053 * j + 0.045 * t * t,
            0.002,
          ),
        "#96dff98c",
        0.85,
      );
    }
    // Paired lobes at the root of the whip tail.
    for (let j = 0; j < 5; j++)
      path(
        24,
        (t) =>
          point(
            s * (0.105 - 0.07 * t + 0.006 * j * sin(3.14 * t)),
            0.004 - 0.043 * t,
            -0.31 - 0.166 * t + 0.023 * sin(Math.PI * t) * j,
          ),
        "#75eaff67",
        0.68,
      );
  }
  for (let j = 0; j < 6; j++)
    path(
      24,
      (t) =>
        point(
          (t - 0.5) * 0.225,
          0.029 - 0.011 * j + 0.01 * cos(TAU * t),
          0.394 - 0.01 * abs(t - 0.5),
        ),
      j === 0 || j === 5 ? "#c1ffff" : "#279acd85",
      j === 0 ? 1.5 : 0.74,
    );
  // Spine, dorsal fin and tail.
  path(46, (t) => skin(0, 0.01 + 0.97 * t), "#c2ffff75", 0.95);
  for (let j = 0; j <= 8; j++)
    path(
      24,
      (t) =>
        point(
          0.001 * t,
          -0.012 + 0.118 * sin(Math.PI * pow(t, 1.8)) * (j / 8) - 0.034 * t,
          -0.283 - 0.17 * t,
        ),
      "#a2efff88",
      0.74,
    );
  for (let j = -2; j <= 2; j++)
    path(
      70,
      (t) =>
        point(
          0.021 * sin(t * 5) + j * 0.006 * (1 - t),
          -0.041 + 0.095 * sin(t * 4),
          -0.43 - 0.86 * t,
        ),
      j === 0 ? "#c4fdff" : "#52bce383",
      j === 0 ? 1.28 : 0.72,
    );
  // Fine stippling, spotted shoulders and a scattering of brighter plankton.
  for (let i = 0; i < 12500; i++) {
    const x = (random() > 0.5 ? 1 : -1) * pow(random(), 1.03),
      u = abs(x);
    let t = i % 4 ? random() : pow(random(), 2.8);
    const patch =
      abs(t - (0.1 + u * 0.48 + 0.055 * cos(u * 33))) < 0.055 &&
      u > 0.09 &&
      u < 0.44;
    const p = skin(x, t, (random() - 0.5) * 0.007);
    const kind =
      patch || t < 0.022 || t > 0.982
        ? 3
        : random() < 0.14
          ? 2
          : random() < 0.4
            ? 1
            : 0;
    specks.push([p, (0.5 + 1.2 * random()) * (patch ? 1.16 : 1), kind]);
  }
  specks.sort((a, b) => a[2] - b[2]);
  for (let i = 0; i < 610; i++)
    dust.push([random(), random(), random(), random() * TAU]);
  const colors = ["#419ddd87", "#52c8ffc4", "#87ebffdf", "#cefaffee"];
  // The first stars share identity with the points on the ray. A separate,
  // much fainter population fills the space between the two bright arms.
  const sky = byId("sky"),
    stars = byId("stars") as HTMLCanvasElement,
    main = root.querySelector<HTMLElement>("[data-stage]")!;
  const smooth = (a: number, b: number, t: number) => {
    const x = clamp((t - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  };
  let progress = 0,
    destination = 0,
    discTime = 0,
    inSpace = false;
  let az = 0,
    elevation = 0,
    destAz = 0,
    destElevation = 0;
  const painted: number[] = [],
    originBuffer = new Float32Array(specks.length * 4);
  const normal = () =>
    Math.sqrt(-2 * Math.log(Math.max(1e-10, random()))) * cos(TAU * random());
  function star(
    r: number,
    a: number,
    z: number,
    size: number,
    type: number,
    col: number[],
    gain: number,
  ) {
    painted.push(
      r,
      a,
      z,
      size,
      type,
      random(),
      col[0] * gain,
      col[1] * gain,
      col[2] * gain,
    );
  }
  const ice = [0.54, 0.84, 1],
    haze = [0.43, 0.59, 0.96],
    apricot = [1, 0.5, 0.298],
    amber = [1, 0.63, 0.285],
    snow = [0.89, 0.97, 1];
  function arm(r: number, s: number, blur = 1) {
    const roll =
      3.05 +
      2.53 * Math.log(r + 0.04) +
      s * Math.PI +
      0.072 * sin(r * 11 + 3 * s);
    const lane = (0.013 + r * 0.041) * blur;
    const theta = roll + (normal() * lane) / (r + 0.08);
    return [
      Math.max(0.015, r + normal() * lane * 0.59),
      theta,
      normal() * lane * 0.53,
    ];
  }
  // Knot clusters and secondary wisps, with asymmetric density along each arm.
  const knots = Array.from({ length: 185 }, (_, i) => {
    const side = i % 2,
      r = 0.155 + 0.82 * random();
    return [...arm(r, side, 0.99), side];
  });
  for (let i = 0; i < specks.length; i++) {
    let r, a, z, s;
    if (random() < 0.43) {
      [r, a, z, s] = knots[Math.floor(random() * knots.length)];
      r += normal() * 0.014;
      a += (normal() * 0.018) / (r + 0.14);
      z += normal() * 0.009;
    } else {
      s = i % 2;
      [r, a, z] = arm(0.135 + 0.874 * random(), s, random() < 0.66 ? 1 : 2.25);
    }
    const warm = !s && r < 0.91 && r > 0.16;
    const tone =
      random() < 0.18 ? snow : warm ? apricot : random() < 0.78 ? ice : haze;
    const light =
      0.13 + 0.73 * smooth(0.12, 0.33, r) * (1 - 0.84 * smooth(0.8, 1.02, r));
    const brightness = random();
    if (brightness > 0.977)
      star(
        r,
        a,
        z,
        10 + random() * 25,
        2,
        tone,
        light * (0.88 + random() * 0.78),
      );
    else
      star(
        r,
        a,
        z,
        1.2 + 2.98 * pow(brightness, 5),
        0,
        tone,
        light * (0.16 + 0.62 * brightness),
      );
  }
  for (let i = 0; i < 27000; i++) {
    const side = i % 2;
    let [r, a, z] = arm(0.11 + random() * 0.96, side, 2.8);
    if (i % 3 === 0) a += 1.03 + 0.11 * sin(14 * r);
    if (i % 8 === 0) a = TAU * random();
    const amount =
      (1 - smooth(0.8, 1.14, r)) * (0.08 + 0.52 * pow(random(), 3));
    star(
      r,
      a,
      z,
      0.89 + random() * 1.88,
      0,
      random() < 0.09 ? snow : haze,
      amount,
    );
  }
  for (let i = 0; i < 2250; i++) {
    const s = i % 2;
    const [r, a, z] = arm(0.12 + random() * 0.89, s, 2.75);
    const major = i % 3;
    const cloud = major && !s && r < 0.86 ? [1, 0.59, 0.43] : [0.51, 0.68, 1];
    star(
      r,
      a + (major ? 0 : 1.03),
      z,
      23 + random() * 95,
      1,
      cloud,
      (0.008 + 0.018 * random()) * (1 - smooth(0.68, 1.07, r)),
    );
  }
  for (let i = 0; i < 7200; i++) {
    const r = pow(random(), 1.75) * 0.325;
    star(
      r,
      random() * TAU,
      normal() * 0.38 * r,
      1.1 + random() * 1.6,
      0,
      i % 6 ? amber : snow,
      (0.099 + random() * 0.39) * (1 - smooth(0.13, 0.34, r)),
    );
  }
  // Several faint layers yield a soft nucleus without filling in the dust lanes.
  for (const [size, gain] of [
    [220, 0.112],
    [165, 0.12],
    [78, 0.21],
    [38, 0.4],
    [19, 0.65],
    [9, 1.1],
  ])
    star(0, 0, 0, size, 1, amber, gain);
  const starData = new Float32Array(painted),
    starCount = painted.length / 9;
  painted.length = 0;
  let disposeGalaxy = () => {};
  function galaxyRenderer() {
    const context = stars.getContext("webgl", {
      alpha: false,
      depth: false,
      antialias: false,
      preserveDrawingBuffer: false,
    });
    if (!context) return canvasGalaxy();
    const gl = context;
    const program = gl.createProgram()!;
    function compile(type: number, source: string) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(sh) || "Shader failed");
      gl.attachShader(program, sh);
      gl.deleteShader(sh);
    }
    compile(
      gl.VERTEX_SHADER,
      `
      precision highp float;
      attribute vec4 orbit;
      attribute vec2 detail;
      attribute vec3 tint;
      attribute vec4 manta;
      uniform vec4 view;
      uniform vec4 pose;
      uniform float progress, ratio, elapsed;
      varying vec3 rgb;
      varying float kind;
      void main(){
        float r=orbit.x;
        bool original=manta.w>0.;
        float start=0.155+0.13*detail.y+.105*manta.z;
        float p=smoothstep(start,.862+.135*detail.y,progress);
        // A bounded drift keeps the spiral intact after long viewing sessions.
        float angle=orbit.y+pose.x+elapsed*.255-.62+.072*sin(elapsed*.51+4.*r);
        float x=cos(angle)*r, y=sin(angle)*r;
        float z=y*pose.z+orbit.z*pose.y;
        vec2 disc=vec2(x,y*pose.y-orbit.z*pose.z);
        float tilt=-.225;
        disc=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*disc;
        vec2 center=vec2(view.x*.5,view.w);
        float scale=view.z/(1.-.105*z);
        vec2 goal=disc*scale;
        vec2 delta=manta.xy-center;
        float arc=(1.-p)*2.7;
        vec2 swirl=mat2(cos(arc),sin(arc),-sin(arc),cos(arc))*goal;
        float roll=1.55*p;
        vec2 from=mat2(cos(roll),-sin(roll),sin(roll),cos(roll))*delta;
        vec2 xy=original?center+mix(from,swirl,p):center+goal;
        if(original)xy+=sin(p*3.14159265)*view.z*.10*vec2(cos(detail.y*65.),sin(orbit.y*19.));
        gl_Position=vec4(xy/view.xy*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
        float pen=clamp(view.z/335.,.64,2.2);
        float pointSize=orbit.w*pen;
        float sparkle=.94+.13*sin(3.1*elapsed+detail.y*582.);
        kind=detail.x;
        vec3 lum=tint*mix(1.,sparkle,step(1.5,kind));
        if(original){
          float a=smoothstep(.122,.205,progress);
          rgb=mix(vec3(.29,.69,.94)*(.63+detail.y*.45),lum,smoothstep(.02,.86,p))*a;
          pointSize=mix(manta.w*1.62,pointSize,p);
          if(p<.16)kind=0.;
        }else{
          rgb=lum*smoothstep(.38+.21*detail.y,.95,progress);
        }
        gl_PointSize=max(1.,pointSize*ratio);
      }`,
    );
    compile(
      gl.FRAGMENT_SHADER,
      `
      precision mediump float;
      varying vec3 rgb;
      varying float kind;
      void main(){
        vec2 p=gl_PointCoord*2.-1.;
        float d=dot(p,p);
        float v=kind<.5?exp(-3.3*d):exp(-5.*d);
        if(kind>1.5) v=.078*exp(-4.8*d)+.48*exp(-51.*d)+1.47*exp(-340.*d);
        gl_FragColor=vec4(rgb*v,1.);
      }`,
    );
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program) || "Program link failed");
    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    function attribute(
      name: string,
      size: number,
      stride: number,
      offset: number,
    ) {
      const id = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(id);
      gl.vertexAttribPointer(id, size, gl.FLOAT, false, stride * 4, offset * 4);
    }
    const points = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, points);
    gl.bufferData(gl.ARRAY_BUFFER, starData, gl.STATIC_DRAW);
    attribute("orbit", 4, 9, 0);
    attribute("detail", 2, 9, 4);
    attribute("tint", 3, 9, 6);
    const seaBuffer = gl.createBuffer();
    disposeGalaxy = () => {
      gl.deleteBuffer(points);
      gl.deleteBuffer(seaBuffer);
      gl.useProgram(null);
      gl.deleteProgram(program);
    };
    gl.bindBuffer(gl.ARRAY_BUFFER, seaBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, starCount * 16, gl.DYNAMIC_DRAW);
    attribute("manta", 4, 4, 0);
    const [view, pose, phase, ratio, elapsed] = [
      "view",
      "pose",
      "progress",
      "ratio",
      "elapsed",
    ].map((s) => gl.getUniformLocation(program, s));
    return function (radius: number, cy: number, pitch: number) {
      gl.viewport(0, 0, stars.width, stars.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (progress < 1) gl.bufferSubData(gl.ARRAY_BUFFER, 0, originBuffer);
      gl.uniform4f(view, width, height, radius, cy);
      gl.uniform4f(pose, az, cos(pitch), sin(pitch), 0);
      gl.uniform1f(phase, progress);
      gl.uniform1f(ratio, stars.width / width);
      gl.uniform1f(elapsed, discTime);
      gl.drawArrays(gl.POINTS, 0, progress < 0.38 ? specks.length : starCount);
    };
  }
  function canvasGalaxy() {
    const c = stars.getContext("2d")!;
    return function (radius: number, cy: number, angle: number) {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, width, height);
      c.globalCompositeOperation = "lighter";
      const p = smooth(0.18, 0.96, progress);
      c.save();
      c.translate(width * 0.5, cy);
      c.rotate(-0.225);
      const haze = c.createRadialGradient(0, 0, 0, 0, 0, radius * 0.23);
      haze.addColorStop(0, "#fff1a3");
      haze.addColorStop(0.22, "#fc913e99");
      haze.addColorStop(1, "#fa6c2200");
      c.globalAlpha = p;
      c.fillStyle = haze;
      c.fillRect(-radius, -radius, 2 * radius, 2 * radius);
      c.restore();
      for (let i = 0; i < starCount; i += i < specks.length ? 1 : 4) {
        const j = i * 9,
          r = starData[j],
          a = starData[j + 1] + az + discTime * 0.255 - 0.62 - (1 - p) * 2.4;
        const x = r * cos(a) * radius,
          y = (r * sin(a) * cos(angle) - starData[j + 2] * sin(angle)) * radius;
        const u = i < specks.length ? p : 1;
        const sx =
          (1 - u) * (originBuffer[i * 4] || 0) +
          u * (width * 0.5 + 0.975 * x + 0.223 * y);
        const sy =
          (1 - u) * (originBuffer[i * 4 + 1] || 0) +
          u * (cy - 0.223 * x + 0.975 * y);
        c.fillStyle = starData[j + 6] > starData[j + 8] ? "#ffaa78" : "#99daff";
        c.globalAlpha = clamp(
          starData[j + 7] *
            (i < specks.length ? smooth(0.12, 0.2, progress) : p),
          0,
          1,
        );
        const size = clamp(starData[j + 3] * 0.45, 0.65, 3);
        c.fillRect(sx, sy, size, size);
      }
    };
  }
  const paintGalaxy = galaxyRenderer();
  function updateCopy() {
    const space = progress >= 0.56;
    if (inSpace === space) return;
    inSpace = space;
    main.classList.toggle("space", space);
    root.querySelector<HTMLElement>("small")!.textContent = space
      ? "Deep space"
      : "Mobula birostris";
    root.querySelector<HTMLElement>("h1 span")!.textContent = space
      ? "Spiral"
      : "Manta";
    root.querySelector<HTMLElement>("h1 i")!.textContent = space
      ? "galaxy"
      : "ray";
    surface.setAttribute(
      "aria-label",
      space
        ? "A spinning galaxy. Tap or press Enter to bring the manta back. Drag to orbit."
        : "A luminous manta ray. Tap or press Enter to form a galaxy. Drag to orbit.",
    );
  }
  function changeScene(next: number) {
    destination = next;
    if (reduced.matches) {
      progress = next ? 0.9999 : 0.0001;
      wave = -1;
      pulse.classList.remove("lit");
    }
    pulse.querySelector("span")!.textContent = next
      ? "Return to sea"
      : "Send pulse";
    pulse
      .querySelector("path")!
      .setAttribute(
        "d",
        next
          ? "M3 9c4-6 7 6 12 0 3-3 5-2 6-1M3 16c4-6 7 6 12 0 3-3 5-2 6-1"
          : "M1 12h5l3-8 5 16 3-8h6",
      );
    byId("status").textContent = next
      ? "The ray is becoming a spiral galaxy."
      : "The stars are forming a manta ray.";
    request();
  }
  let width: number,
    height: number,
    dpr: number,
    scale: number,
    ox: number,
    oy: number,
    mobile: boolean;
  let yaw = -0.59,
    pitch = 0.775,
    targetYaw = yaw,
    targetPitch = pitch,
    drag: {
      x: number;
      y: number;
      yaw: number;
      pitch: number;
      az: number;
      elevation: number;
      space: boolean;
      id: number;
      moved: boolean;
    } | null = null,
    clock = 0,
    raf = 0,
    last = 0,
    wave = -1;
  function size() {
    width = surface.clientWidth;
    height = surface.clientHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    if (!width || !height) return;
    stars.width = surface.width = Math.round(width * dpr);
    stars.height = surface.height = Math.round(height * dpr);
    halo.width = Math.max(1, Math.round(width * 0.25));
    halo.height = Math.max(1, Math.round(height * 0.25));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mobile =
      (width <= 680 || width / height <= 0.8) &&
      !(height <= 460 && width >= height);
    scale = Math.min(
      width * (mobile ? 0.491 : 0.417),
      height * (mobile ? 0.5 : 0.717),
    );
    ox = width * (mobile ? 0.432 : 0.468);
    oy = height * (mobile ? 0.448 : 0.523);
    request();
  }
  function draw() {
    const t = clock,
      cs = cos(yaw),
      sn = sin(yaw),
      cp = cos(pitch),
      sp = sin(pitch),
      flap = t * 1.67 + 0.8;
    const roll = 0.065 * sin(t * 0.64) - 0.095,
      cr = cos(roll),
      sr = sin(roll),
      lift = 0.026 * cos(t * 1.67);
    const pen = clamp(scale / 493, 0.63, 1.36),
      energy = wave >= 0;
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = "source-over";
    for (const [a, b, d, c] of dust) {
      const x = width * a + sin(t * 0.28 + c) * 6,
        y = height * ((b + 1 - ((t * (0.002 + 0.005 * d)) % 1)) % 1),
        r = 0.25 + 1.05 * d * d * d;
      ctx.fillStyle =
        "rgba(151,228,255," + (0.23 + 0.15 * sin(c + t * 0.67)) + ")";
      ctx.fillRect(x, y, r, r);
    }
    const wavefront = wave * 1.2 - 0.08;
    let xmin = Infinity,
      xmax = -Infinity,
      ymin = Infinity,
      ymax = -Infinity;
    for (const n of nodes) {
      const f =
        wave < 0 ? -1 : 1 - abs((n.distance ?? n.d) - wavefront) / 0.115;
      const power = f > 0 ? f * f : 0;
      n.power = power;
      const x = n.x + sin(t * 1.87 + 4 * n.z) * n.sway;
      const y = n.y + n.flex * sin(flap - n.phase) + lift + 0.024 * power;
      const z = n.z,
        dep = z * cs - x * sn;
      const sx = x * cs + z * sn,
        sy = dep * sp - y * cp;
      const projection = (scale * 4.45) / (4.45 - dep * cp - y * sp);
      n.px = ox + projection * (cr * sx - sr * sy);
      n.py = oy + projection * (sr * sx + cr * sy);
      xmin = Math.min(xmin, n.px);
      xmax = Math.max(xmax, n.px);
      ymin = Math.min(ymin, n.py);
      ymax = Math.max(ymax, n.py);
    }
    // Keep both wing tips and the long tail within the frame at every orbit angle.
    const marginX = width * 0.04,
      upper = mobile ? height * 0.15 : Math.max(49, height * 0.065),
      lower = height * (mobile ? 0.736 : 0.818);
    const fit = Math.min(
      1,
      (width - 2 * marginX) / Math.max(1, xmax - xmin),
      (lower - upper) / Math.max(1, ymax - ymin),
    );
    const xOffset = clamp(
      ox * (1 - fit),
      marginX - xmin * fit,
      width - marginX - xmax * fit,
    );
    const yOffset = clamp(
      oy * (1 - fit),
      upper - ymin * fit,
      lower - ymax * fit,
    );
    for (const n of nodes) {
      n.px = n.px * fit + xOffset;
      n.py = n.py * fit + yOffset;
    }
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalAlpha = 1 - smooth(0.195, 0.44, progress);
    for (const wire of wires) {
      if (wire.echo && !energy) continue;
      const line = wire.line;
      ctx.strokeStyle = wire.ink;
      ctx.lineWidth = wire.width * pen;
      ctx.beginPath();
      if (wire.echo) {
        for (let j = 1; j < line.length; j++) {
          const p = line[j],
            d = wavefront - (p.distance ?? p.d);
          if (d > -0.03 && d < 0.32) {
            ctx.moveTo(line[j - 1].px, line[j - 1].py);
            ctx.lineTo(p.px, p.py);
          }
        }
      } else {
        ctx.moveTo(line[0].px, line[0].py);
        for (let j = 1; j < line.length; j++)
          ctx.lineTo(line[j].px, line[j].py);
      }
      ctx.stroke();
    }
    let ink = -1,
      index = 0;
    ctx.globalAlpha = 1 - smooth(0.122, 0.205, progress);
    for (const [p, r, k] of specks) {
      if (progress > 0) {
        originBuffer[index++] = p.px;
        originBuffer[index++] = p.py;
        originBuffer[index++] = Math.min(1.3, p.distance ?? p.d);
        originBuffer[index++] = r * pen;
      }
      if (progress > 0.205) continue;
      const col = p.power > 0.1 ? 4 : k;
      if (ink !== col) {
        ctx.fillStyle = colors[col] || "#e2ffff";
        ink = col;
      }
      const v = r * pen * (1 + 1.1 * p.power);
      ctx.fillRect(p.px - v * 0.5, p.py - v * 0.5, v, v);
    }
    for (const eye of eyes) {
      const x = eye.px,
        y = eye.py;
      const g = ctx.createRadialGradient(x, y, 0, x, y, pen * 16);
      g.addColorStop(0, "#ddfeff");
      g.addColorStop(0.2, "#66ffffcf");
      g.addColorStop(1, "#19bdff00");
      ctx.fillStyle = g;
      ctx.fillRect(x - 17 * pen, y - 17 * pen, 34 * pen, 34 * pen);
    }
    ctx.globalAlpha = 1;
    glow.clearRect(0, 0, halo.width, halo.height);
    glow.drawImage(surface, 0, 0, halo.width, halo.height);
  }
  function request() {
    if (!raf && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function frame(now: number) {
    raf = 0;
    const dt = last ? Math.min(0.105, (now - last) / 1000) : 0.016;
    last = now;
    clock += dt * (reduced.matches ? 0.12 : 1);
    const delta = 1 - exp(-dt * 14),
      ease = drag ? 1 : delta;
    yaw += (targetYaw - yaw) * ease;
    pitch += (targetPitch - pitch) * ease;
    az += (destAz - az) * ease;
    elevation += (destElevation - elevation) * ease;
    if (progress !== destination) {
      progress = clamp(progress + (destination ? dt / 3.15 : -dt / 2.52), 0, 1);
      sky.style.opacity = String(smooth(0.09, 0.84, progress));
      surface.style.opacity = halo.style.opacity = String(
        1 - smooth(0.4, 0.99, progress),
      );
      stars.style.visibility = progress > 0 ? "visible" : "hidden";
      root.querySelector<HTMLElement>(".designation")!.style.opacity = String(
        smooth(0, 0.15, abs(progress - 0.56)),
      );
      updateCopy();
    }
    if (progress > 0) discTime += dt * (reduced.matches ? 0.12 : 1);
    if (wave >= 0) {
      wave += dt;
      if (wave > 1.99) {
        wave = -1;
        pulse.classList.remove("lit");
      }
    }
    if (width && height) {
      if (progress < 1) draw();
      if (progress > 0) {
        const angle = clamp((mobile ? 0.83 : 1.015) + elevation, 0.12, 1.53);
        const radius = Math.min(
          width * (mobile ? 0.435 : 0.392),
          height * (mobile ? 0.352 : 0.68),
          (height * (mobile ? 0.3 : 0.401)) / (cos(angle) + 0.091),
        );
        paintGalaxy(radius, height * (mobile ? 0.44 : 0.436), angle);
      }
    }
    request();
  }
  function send(x = ox, y = oy) {
    if (destination) {
      wave = -1;
      pulse.classList.remove("lit");
      changeScene(0);
      return;
    }
    let origin = null,
      nearest = Infinity;
    for (const n of nodes) {
      const d = (n.px - x) ** 2 + (n.py - y) ** 2;
      if (d < nearest) {
        nearest = d;
        origin = n;
      }
    }
    if (!origin) return;
    for (const n of nodes)
      n.distance =
        Math.hypot(n.x - origin.x, n.y - origin.y, n.z - origin.z) * 0.82;
    wave = 0;
    pulse.classList.add("lit");
    changeScene(1);
  }
  pulse.onclick = () => send();
  const reset = () => {
    targetYaw = -0.59;
    targetPitch = 0.775;
    yaw = targetYaw + Math.atan2(sin(yaw - targetYaw), cos(yaw - targetYaw));
    az = Math.atan2(sin(az), cos(az));
    destAz = destElevation = 0;
    request();
  };
  byId("reset").onclick = reset;
  surface.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    surface.setPointerCapture(e.pointerId);
    drag = {
      x: e.clientX,
      y: e.clientY,
      yaw,
      pitch,
      az,
      elevation,
      space: inSpace,
      id: e.pointerId,
      moved: false,
    };
    targetPitch = pitch;
    targetYaw = yaw;
    destElevation = elevation;
    destAz = az;
  };
  surface.onpointermove = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7)
      return;
    drag.moved = true;
    if (drag.space) {
      destAz = drag.az + ((e.clientX - drag.x) * 4) / width;
      destElevation = clamp(
        drag.elevation + ((e.clientY - drag.y) * 2.4) / height,
        mobile ? -0.71 : -0.89,
        mobile ? 0.7 : 0.515,
      );
      return;
    }
    targetYaw = drag.yaw + ((e.clientX - drag.x) * 4) / width;
    targetPitch = clamp(
      drag.pitch + ((e.clientY - drag.y) * 2.7) / height,
      -1.48,
      1.48,
    );
    request();
  };
  surface.onpointerup = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 7) {
      const rect = surface.getBoundingClientRect();
      send(e.clientX - rect.left, e.clientY - rect.top);
    }
    drag = null;
  };
  surface.onlostpointercapture = surface.onpointercancel = () => {
    drag = null;
  };
  surface.onkeydown = (e) => {
    switch (e.key) {
      case "ArrowLeft":
        if (inSpace) destAz -= 0.21;
        else targetYaw -= 0.21;
        break;
      case "ArrowRight":
        if (inSpace) destAz += 0.21;
        else targetYaw += 0.21;
        break;
      case "ArrowUp":
        if (inSpace)
          destElevation = Math.max(
            mobile ? -0.71 : -0.89,
            destElevation - 0.12,
          );
        else targetPitch = Math.min(1.48, targetPitch + 0.16);
        break;
      case "ArrowDown":
        if (inSpace)
          destElevation = Math.min(mobile ? 0.7 : 0.515, destElevation + 0.12);
        else targetPitch = Math.max(-1.48, targetPitch - 0.16);
        break;
      case "Escape":
        if (destination) changeScene(0);
        break;
      case "Home":
        reset();
        break;
      case "Enter":
      case " ":
        if (!e.repeat) send();
        break;
      default:
        return;
    }
    e.preventDefault();
    request();
  };
  const awake = () => {
    if (!document.hidden) request();
  };
  document.addEventListener("visibilitychange", awake);
  const observer = new ResizeObserver(size);
  observer.observe(surface);
  size();
  request();
  return () => {
    cancelAnimationFrame(raf);
    observer.disconnect();
    document.removeEventListener("visibilitychange", awake);
    pulse.onclick = byId("reset").onclick = null;
    surface.onpointerdown =
      surface.onpointermove =
      surface.onpointerup =
      surface.onlostpointercapture =
      surface.onpointercancel =
      surface.onkeydown =
        null;
    disposeGalaxy();
  };
}

const css = `
[data-study="pelagic"] { position:relative; isolation:isolate; width:100%;height:100dvh; overflow:clip; color-scheme: light; & [hidden]{display:none} & *{box-sizing:border-box} & button{margin:0;line-height:normal;} & h1{font-family:inherit} & [data-stage]{position:relative; height:100%;} &[data-appearance=dark]{color-scheme:dark}
&{background:#020d18;color:#eafaff;font:15px Manrope,sans-serif;-webkit-font-smoothing:antialiased}
[data-stage]{position:relative;height:100%;isolation:isolate;overflow:clip;--pad:clamp(22px,4.45vw,104px);--top:clamp(20px,5vh,62px);
background:radial-gradient(ellipse at 53% -14%,#125169 0,transparent 48%),radial-gradient(ellipse at 45% 39%,#07304a 0,#031828 42%,#010914 88%)}
[data-stage]:before{content:"";position:absolute;inset:-8%;background:conic-gradient(from 142deg at 59% -10%,transparent,rgba(85,200,243,.05) 13deg,transparent 21deg,rgba(103,228,254,.1) 38deg,transparent 42deg,rgba(87,202,241,.055) 53deg,transparent 62deg,rgba(95,215,255,.07) 69deg,transparent 79deg);
filter:blur(17px);mask-image:linear-gradient(#000,transparent 72%);pointer-events:none}
canvas{position:absolute;inset:0;display:block;width:100%;height:100%}
[data-part="sea"]{cursor:grab;touch-action:none;-webkit-tap-highlight-color:transparent;outline-offset:-5px}
[data-part="sea"]:active{cursor:grabbing}
[data-part="halo"]{mix-blend-mode:screen;opacity:.82;filter:blur(12px);pointer-events:none}
[data-part="stars"]{pointer-events:none;mix-blend-mode:screen}
[data-part="sky"]{position:absolute;inset:0;opacity:0;pointer-events:none;background:radial-gradient(ellipse 60% 70% at 50% 43%,#101521,#080b11 76%,#05070c)}
[data-stage].space small{color:#f9c9a0}
[data-stage].space h1 i{color:#ffcea8}
[data-stage].space [data-part="pulse"]{background:#feecdc;color:#29190e}
.designation{transition:opacity .28s}
header,footer{display:flex;align-items:center;justify-content:space-between;position:absolute;left:var(--pad);right:var(--pad);pointer-events:none}
header{top:max(var(--top),env(safe-area-inset-top))}
.brand{display:flex;gap:12px;align-items:center;font-size:22px;letter-spacing:-1px;font-weight:600}
.brand svg{width:43px;height:26px}
nav{display:flex;gap:9px}svg{display:block}
button{pointer-events:auto;border:1px solid #c2e6f740;background:#12324a30;border-radius:100px;color:inherit;display:flex;align-items:center;justify-content:center;padding:0;width:44px;height:44px;font:inherit;cursor:pointer;transition:background .2s,color .2s}
button:hover{background:#a7e2ff29}button:focus-visible,canvas:focus-visible{outline:2px solid #97f4ff;outline-offset:4px}[data-part="sea"]:focus-visible{outline-offset:-5px}
button svg,.drag svg{fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;stroke-width:1.6;width:18px;height:18px}
footer{align-items:end;bottom:max(calc(var(--top) * 1.18),env(safe-area-inset-bottom))}
small{display:block;letter-spacing:.18em;font:11px/1.3 'Courier New',monospace;letter-spacing:.18em;text-transform:uppercase;color:#9fd8e5;margin:0 0 8px 4px}
h1{margin:0 0 0 -.04em;font:normal clamp(68px,min(8.4vw,15vh),190px)/.94 Georgia,'Times New Roman',serif;letter-spacing:-.067em}
h1 i{font-weight:normal;letter-spacing:-.068em;color:#a2ecfb}
.tools{display:flex;align-items:center;gap:clamp(18px,2.5vw,64px)}
.drag{display:flex;align-items:center;gap:9px;color:#b3cdd8;font-size:13px}
.drag svg{width:22px;height:22px;stroke-width:1.35}
[data-part="pulse"]{display:flex;width:auto;gap:11px;padding:0 25px;height:54px;background:#dafaff;border:0;color:#041929;font-weight:600;font-size:14px;letter-spacing:-.02em}
[data-part="pulse"] svg{width:21px;height:21px}
[data-part="pulse"]:hover,[data-part="pulse"].lit{background:#93efff}
.sr{position:absolute;clip-path:inset(100%);overflow:hidden;width:1px;height:1px;white-space:nowrap}
@media(max-width:680px),(max-aspect-ratio:4/5){
[data-stage]{--top:clamp(16px,3.6vh,46px)}.brand{font-size:20px;gap:8px}.brand svg{width:35px}footer{flex-direction:column;align-items:start;gap:clamp(17px,3.7vh,32px)}
h1{font-size:min(17.8vw,11vh)}small{font-size:10px;margin:0 0 6px 1px}
.tools{width:100%;justify-content:space-between;gap:6px}.drag{font-size:12px;gap:6px}[data-part="pulse"]{height:48px;padding:0 16px;font-size:13px;gap:8px}
[data-stage].space h1{font-size:min(15.3vw,10vh)}
}
@media(max-height:460px) and (min-aspect-ratio:1/1){
[data-stage]{--top:12px;--pad:20px}footer{flex-direction:row;align-items:end;gap:0}.tools{width:auto}.drag{display:none}[data-part="pulse"]{height:44px;padding:0 18px}h1{font-size:12vh}small{font-size:9px}.brand{font-size:18px}
}
@media(prefers-reduced-motion:reduce){button{transition:none}}
& i{font-style:italic}
&[data-appearance=light]{background:#eefaff;color:#0c3046}
&[data-appearance=light] [data-stage]{background:radial-gradient(ellipse at 62% 0%,#fcfeff,#cfedf6 60%,#9ad2e3)}
&[data-appearance=light] [data-part="sea"],&[data-appearance=light] [data-part="halo"],&[data-appearance=light] [data-part="stars"]{filter:invert(1) hue-rotate(180deg) saturate(1.5);mix-blend-mode:multiply}
&[data-appearance=light] [data-part="halo"]{filter:invert(1) hue-rotate(180deg) blur(9px)}
&[data-appearance=light] [data-part="sky"]{background:radial-gradient(ellipse at 56% 48%,#fff9f1,#e0e7fb 76%,#ccd6e6)}
&[data-appearance=light] .brand svg path{stroke:#0e5d77}
&[data-appearance=light] .brand svg path:first-child{fill:#0e5d77}
&[data-appearance=light] .drag, &[data-appearance=light] small{color:#31566a}
&[data-appearance=light] h1 i{color:#066686}
&[data-appearance=light] [data-stage].space h1 i{color:#914426}
&[data-appearance=light] [data-part="pulse"]{background:#092f48;color:white}
&[data-appearance=light] [data-stage].space [data-part="pulse"]{background:#302239;color:#fff7ed}
&[data-appearance=light] [data-part="reset"]{background:#ffffff73;border-color:#0d283b45}
&[data-appearance=light] :focus-visible{outline-color:#114473}
@media(max-width:350px){.drag{font-size:11px}.tools{gap:3px}[data-part="pulse"]{padding-inline:11px}}

}
`;
