"use client";

import * as React from "react";
import { AlertCircle, Loader2, Mic, MicOff } from "lucide-react";
import { cn } from "@/lib/utils";

/* A sphere of light rings drawn in WebGL that listens. On a dark theme the
   glow is light added onto the page; on a light theme the same shapes are
   painted as deeper ink, so it reads on white too (the theme is read from
   the page's background colour, and followed when it changes). Idle, the rings sit
   almost on top of each other and breathe; when the microphone hears you,
   they tilt apart like orbits, the glow swells from below and sparks rise
   inside. Pass `level` (0 to 1) to drive it from any audio source instead of
   the mic, e.g. a voice assistant's output. */

export interface VoiceOrbProps extends React.HTMLAttributes<HTMLDivElement> {
  /** The two colours the rings shift between. Any CSS colour, theme variables included. */
  ringColors?: [string, string];
  /** The glow that fills the sphere from below. Any CSS colour. */
  glowColor?: string;
  /** The sparks that rise while you speak. Any CSS colour. */
  sparkColor?: string;
  /** Multiplies the mic level. 1 is tuned for a normal speaking voice. */
  sensitivity?: number;
  /** Drive the orb yourself (0 to 1). Hides the mic button. */
  level?: number;
  /** Show the mic button. Default true (ignored when `level` is set). */
  showMicButton?: boolean;
}

const RINGS = 7;
const SPARKS = 18;

const VERT = `attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;

const FRAG = `precision highp float;
uniform vec2 uRes;uniform float uTime,uLevel,uHigh,uLight;
uniform vec3 uC1,uC2,uGlow,uSpark;
float hash(float n){return fract(sin(n)*43758.5453);}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*uRes)/min(uRes.x,uRes.y);
  float L=uLevel;
  float R=.3*(1.+.05*L);
  vec3 col=vec3(0.);
  for(int i=0;i<${RINGS};i++){
    float fi=float(i);float sp=fi*1.37+.4;
    float tilt=(.2+.55*L)*sin(uTime*(.45+.07*fi)+sp*2.1);
    float a=R*(1.+.018*sin(sp*3.1+uTime*.5));
    float b=a*max(abs(cos(tilt)),.08);
    vec2 c=(.01+.028*L)*vec2(sin(uTime*.7+sp),cos(uTime*.6+sp*1.3));
    float phi=sp*2.4+uTime*.08*(fi-3.);
    vec2 q=p-c;float cs=cos(phi),sn=sin(phi);
    q=vec2(cs*q.x+sn*q.y,-sn*q.x+cs*q.y);
    vec2 ab=vec2(a,b);
    float k=length(q/ab);
    float g=length(q/(ab*ab))/max(k,1e-4);
    float d=(k-1.)/max(g,1e-4);
    float ang=atan(q.y/b,q.x/a);
    float front=.55+.45*sin(ang)*sign(tilt+1e-4);
    vec3 rc=mix(uC1,uC2,.5+.5*sin(ang+fi*1.7+uTime*.3));
    rc=mix(rc,uSpark,.35*pow(max(0.,sin(ang*2.+fi*2.3+uTime*.4)),6.));
    float w=.003;
    float glow=pow(w/(abs(d)+w*.6),1.4)*.16+smoothstep(.005,0.,abs(d))*.5;
    float halo=exp(-abs(d)*55.)*.18;
    col+=rc*(glow+halo)*front*(.8+.6*L);
  }
  float r=length(p);
  float inside=smoothstep(R*1.02,R*.15,r);
  float low=smoothstep(.25*R,-.95*R,p.y);
  col+=uGlow*inside*low*(1.6+1.6*L);
  col+=uGlow*inside*.25;
  col+=uGlow*1.1*exp(-abs(r-R)*16.)*smoothstep(.15*R,-R,p.y)*(1.+L);
  col+=mix(uC1,uGlow,.5)*.09*exp(-max(r-R,0.)*10.)*(1.+1.5*L)*smoothstep(.5,.36,r);
  for(int j=0;j<${SPARKS};j++){
    float fj=float(j);
    float life=fract(uTime*(.08+.05*hash(fj))+hash(fj*3.1));
    vec2 sp=vec2((hash(fj*7.7)-.5)*1.3*R,-.7*R+life*1.2*R);
    sp.x+=.02*sin(uTime+fj);
    vec2 dp=p-sp;
    float fl=sin(life*3.1416)*(.5+.5*sin(uTime*9.+fj*5.));
    col+=uSpark*1.4e-5/(dot(dp,dp)+1.2e-5)*fl*(.03+1.4*uHigh)*step(length(sp),R*.95);
  }
  col*=smoothstep(.5,.38,r);
  col=1.-exp(-col*1.3);
  float a=max(col.r,max(col.g,col.b));
  if(uLight>.5){
    /* on a light page: the same hue, deeper, as ink laid over the white */
    vec3 hue=col/max(a,1e-3);
    float ink=pow(a,.8);
    gl_FragColor=vec4(hue*.72*ink,ink);
  }else{
    gl_FragColor=vec4(col,a);
  }
}`;

/* Any CSS colour (hex, rgb, oklch, a theme variable) to 0-1 RGB, by letting
   the browser resolve it and reading back one painted pixel. */
function toRgb(color: string): [number, number, number] {
  if (typeof document === "undefined") return [1, 1, 1];
  const probe = document.createElement("span");
  probe.style.color = color;
  probe.style.display = "none";
  document.body.appendChild(probe);
  const resolved = getComputedStyle(probe).color;
  probe.remove();
  const c = document.createElement("canvas").getContext("2d");
  if (!c) return [1, 1, 1];
  c.fillStyle = resolved;
  c.fillRect(0, 0, 1, 1);
  const [r, g, b] = c.getImageData(0, 0, 1, 1).data;
  return [r / 255, g / 255, b / 255];
}

/* true when the page's background is light */
function pageIsLight() {
  if (typeof document === "undefined") return false;
  const [r, g, b] = toRgb("var(--color-background, #fff)");
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.5;
}

type MicState = "idle" | "requesting" | "listening" | "demo" | "denied" | "unsupported";

export function VoiceOrb({
  ringColors = ["var(--color-primary)", "var(--color-muted-foreground)"],
  glowColor = "var(--color-primary)",
  sparkColor = "var(--color-foreground)",
  sensitivity = 1,
  level,
  showMicButton = true,
  className,
  ...props
}: VoiceOrbProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [mic, setMic] = React.useState<MicState>("idle");
  const [webgl, setWebgl] = React.useState(true);

  // live values the render loop reads without re-running the effect
  const live = React.useRef({ level: 0, high: 0, target: 0, targetHigh: 0 });
  /* the colours resolved to RGB, and the theme, worked out once per change
     rather than every frame: resolving goes through the DOM */
  const resolved = React.useRef({
    c1: [1, 1, 1] as [number, number, number],
    c2: [1, 1, 1] as [number, number, number],
    glow: [1, 1, 1] as [number, number, number],
    spark: [1, 1, 1] as [number, number, number],
    light: false,
  });
  React.useEffect(() => {
    const resolve = () => {
      resolved.current = {
        c1: toRgb(ringColors[0]),
        c2: toRgb(ringColors[1]),
        glow: toRgb(glowColor),
        spark: toRgb(sparkColor),
        light: pageIsLight(),
      };
    };
    resolve();
    /* follow a theme switch: a class or style change on <html>, or the OS */
    const mo = new MutationObserver(resolve);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", resolve);
    return () => {
      mo.disconnect();
      mq.removeEventListener("change", resolve);
    };
  }, [ringColors[0], ringColors[1], glowColor, sparkColor]);
  const external = React.useRef<number | undefined>(level);
  external.current = level;
  const audio = React.useRef<{
    ctx: AudioContext;
    stream: MediaStream;
    analyser: AnalyserNode;
    data: Uint8Array<ArrayBuffer>;
  } | null>(null);
  const demo = React.useRef<number | null>(null);
  const sens = React.useRef(sensitivity);
  sens.current = sensitivity;

  React.useEffect(() => {
    if (typeof navigator !== "undefined" && !navigator.mediaDevices?.getUserMedia) {
      setMic("unsupported");
    }
  }, []);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) {
      setWebgl(false);
      return;
    }
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setWebgl(false);
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u("uRes"), uTime = u("uTime"), uLevel = u("uLevel"), uHigh = u("uHigh");
    const uC1 = u("uC1"), uC2 = u("uC2"), uGlow = u("uGlow"), uSpark = u("uSpark"), uLight = u("uLight");

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let t = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = live.current;
      if (external.current !== undefined) {
        s.target = Math.max(0, Math.min(1, external.current));
        s.targetHigh = s.target;
      } else if (demo.current) {
        // a made-up voice: syllables riding on slower phrases
        const k = (now - demo.current) / 1000;
        const phrase = Math.max(0, Math.sin(k * 1.1) + 0.35);
        s.target = Math.min(1, phrase * Math.max(0, 0.35 + 0.3 * Math.sin(k * 7) * Math.sin(k * 2.3) + 0.25 * Math.sin(k * 13)));
        s.targetHigh = s.target;
      } else if (audio.current) {
        const { analyser, data } = audio.current;
        analyser.getByteFrequencyData(data);
        let sum = 0, hi = 0;
        for (let i = 2; i < 64; i++) sum += data[i];
        for (let i = 40; i < 120; i++) hi += data[i];
        s.target = Math.min(1, (sum / 62 / 255) * 2.2 * sens.current);
        s.targetHigh = Math.min(1, (hi / 80 / 255) * 3 * sens.current);
      } else {
        s.target = 0;
        s.targetHigh = 0;
      }
      // quick to rise, slow to fall, like a VU meter
      const ease = (v: number, to: number) => v + (to - v) * (to > v ? 0.3 : 0.06);
      s.level = ease(s.level, s.target);
      s.high = ease(s.high, s.targetHigh);
      t += dt * (reduce.matches ? 0.15 : 1 + s.level * 2.5);

      const c = resolved.current;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      gl.uniform1f(uLevel, s.level);
      gl.uniform1f(uHigh, s.high);
      gl.uniform3fv(uC1, c.c1);
      gl.uniform3fv(uC2, c.c2);
      gl.uniform3fv(uGlow, c.glow);
      gl.uniform3fv(uSpark, c.spark);
      gl.uniform1f(uLight, c.light ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, []);

  const stop = React.useCallback(() => {
    demo.current = null;
    const a = audio.current;
    audio.current = null;
    a?.stream.getTracks().forEach((tr) => tr.stop());
    a?.ctx.close();
    setMic((m) => (m === "listening" || m === "demo" ? "idle" : m));
  }, []);

  React.useEffect(() => stop, [stop]);

  const playDemo = () => {
    demo.current = performance.now();
    setMic("demo");
  };

  const start = async () => {
    // Chrome says upfront when the page has no right to the mic (a frame
    // without allow="microphone"): skip the request that would fail.
    const policy = (document as Document & { featurePolicy?: { allowsFeature(f: string): boolean } })
      .featurePolicy;
    if (policy && !policy.allowsFeature("microphone")) return playDemo();
    setMic("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.6;
      ctx.createMediaStreamSource(stream).connect(analyser);
      audio.current = { ctx, stream, analyser, data: new Uint8Array(analyser.frequencyBinCount) };
      setMic("listening");
    } catch (err) {
      // Inside a frame without microphone rights (a sandbox, a docs site) the
      // browser refuses without asking: play a simulated voice instead, so
      // the orb can still be seen reacting.
      const framed = window.self !== window.top;
      if (framed || (err instanceof DOMException && err.name === "NotAllowedError" && !isSecureContext)) {
        playDemo();
      } else {
        setMic("denied");
      }
    }
  };

  const listening = mic === "listening" || mic === "demo";
  const button = showMicButton && level === undefined;

  return (
    <div className={cn("flex flex-col items-center gap-6", className)} {...props}>
      <div className="relative aspect-square w-full max-w-[420px]">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={listening ? "Voice orb, listening" : "Voice orb"}
          className="absolute inset-0 h-full w-full"
        />
        {!webgl && (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
            Your browser can't draw this orb (WebGL is off).
          </div>
        )}
      </div>
      {button && (
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={listening ? stop : start}
            disabled={mic === "requesting" || mic === "unsupported"}
            aria-pressed={listening}
            aria-label={listening ? "Stop listening" : "Start listening"}
            title={listening ? "Stop listening" : "Start listening"}
            className={cn(
              "inline-flex h-14 w-14 items-center justify-center rounded-full border transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              "disabled:cursor-not-allowed disabled:opacity-50",
              listening
                ? "border-transparent bg-primary text-primary-foreground hover:bg-primary/90"
                : "border-border bg-secondary text-secondary-foreground hover:bg-secondary/80",
            )}
          >
            {mic === "requesting" ? (
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
            ) : listening ? (
              <MicOff className="h-5 w-5" aria-hidden />
            ) : (
              <Mic className="h-5 w-5" aria-hidden />
            )}
          </button>
          <p className="flex min-h-5 items-center gap-1.5 text-xs text-muted-foreground" aria-live="polite">
            {mic === "denied" && (
              <>
                <AlertCircle className="h-3.5 w-3.5" aria-hidden />
                Microphone blocked. Allow it in your browser, then try again.
              </>
            )}
            {mic === "unsupported" && (
              <>
                <AlertCircle className="h-3.5 w-3.5" aria-hidden />
                This browser has no microphone access.
              </>
            )}
            {mic === "idle" && "Tap and speak"}
            {mic === "requesting" && "Waiting for the microphone…"}
            {mic === "listening" && "Listening"}
            {mic === "demo" && "No microphone here, playing a sample voice"}
          </p>
        </div>
      )}
    </div>
  );
}

export default VoiceOrb;
