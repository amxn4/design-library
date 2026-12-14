import { useEffect, useRef } from "react";
import * as THREE from "three";
import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export interface HomunculusDisplayProps {
  /** Portrait image URLs, laid out in a grid. Defaults to a built-in set of 20. */
  images?: string[];
  /** Number of columns in the grid. */
  cols?: number;
  /** Centered title, one entry per line. */
  titleLines?: string[];
  /** Small label in the top right corner. */
  menuLabel?: string;
  /** Vertical hint in the bottom right corner. */
  scrollHint?: string;
  /** Paper texture laid over the scene with a difference blend. */
  paperUrl?: string;
  paperOpacity?: number;
  /** Vertical guide lines behind the scene. */
  showLines?: boolean;
  /** Noise FBO scale along X (cr). */
  noiseScaleX?: number;
  /** Noise FBO scale along Y (cg). */
  noiseScaleY?: number;
  /** How fast the noise field evolves. */
  noiseSpeed?: number;
  /** How fast the warp field evolves. */
  timeSpeed?: number;
  /** Mouse trail decay per frame (closer to 1 = longer trail). */
  trailDecay?: number;
  /** Strength of the mouse distortion while morphing. */
  meEase?: number;
  /** Strength of the mouse trail mask while morphing. */
  mfBlack?: number;
  /** Warp strength. */
  distA?: number;
  /** Warp frequency. */
  distB?: number;
  /** Scroll distance (px) over which the scene settles from morph to grid. */
  morphDistance?: number;
  /** Smoothing applied to scroll movement. */
  scrollEase?: number;
  /** Smoothing applied to the morph amount. */
  morphEase?: number;
  /** Extra classes for the root. Defaults to full viewport height. */
  className?: string;
}

/* -------------------------------------------------------------------------- */
/*                                  Defaults                                  */
/* -------------------------------------------------------------------------- */

// ------------------------------------------------------------
// IMAGE SOURCES: 20 unique portraits
// ------------------------------------------------------------
export const URLS = [
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Abaddon%2C%20Lord%20of%20Decay.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Asmodeus%2C%20Soul%20Devourer.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Astaroth%2C%20Harbinger%20of%20Ruin.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Azazel%2C%20Herald%20of%20Despair.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Baal%2C%20Prince%20of%20Blight.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Beelzebub%2C%20Bringer%20of%20Pestilence.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Belial%2C%20Eternal%20Tormentor.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Belphegor%2C%20Fiend%20of%20the%20Pit.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Dagon%2C%20Voice%20of%20the%20Deep.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Foras%2C%20Plaguebearer.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Leviathan%2C%20Warden%20of%20Abyss.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Lilith%2C%20Queen%20of%20Night.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Mammon%2C%20Corruptor%20of%20Flesh.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Marbas%2C%20Twilight%20Beast.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Moloch%2C%20Idol%20of%20Blood.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Orobas%2C%20Oathbreaker.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Paimon%2C%20Keeper%20of%20Secrets.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Phenex%2C%20Ashen%20Phoenix.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Verrine%2C%20Shadow%20of%20Greed.jfif',
  'https://pub-bc5f390d4689422399113d2304d11c12.r2.dev/Vine%2C%20Crown%20of%20Thorns.jfif'
];

const PAPER_URL = 'https://cdn.21st.dev/assets/mirror/52/52244788ab5377bb57dd25c8725b3dcfcdbf123ea3fffe63c206697e1dd37c0f.png';

// ------------------------------------------------------------
// ORIGINAL NOISE SHADER
// ------------------------------------------------------------
const noiseVtx = `
varying vec2 vUv;
void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const noiseFrg = `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
    const vec2 C=vec2(1.0/6.0,1.0/3.0);
    const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy));
    vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz);
    vec3 l=1.0-g;
    vec3 i1=min(g.xyz,l.zxy);
    vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx;
    vec3 x2=x0-i2+C.yyy;
    vec3 x3=x0-D.yyy;
    i=mod289(i);
    vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=0.142857142857;
    vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.0*floor(p*ns.z*ns.z);
    vec4 x_=floor(j*ns.z);
    vec4 y_=floor(j-7.0*x_);
    vec4 x=x_*ns.x+ns.yyyy;
    vec4 y=y_*ns.x+ns.yyyy;
    vec4 h=1.0-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy);
    vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.0+1.0;
    vec4 s1=floor(b1)*2.0+1.0;
    vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
    vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x);
    vec3 p1=vec3(a0.zw,h.y);
    vec3 p2=vec3(a1.xy,h.z);
    vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
    vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
    m=m*m;
    return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
uniform float cr;
uniform float cg;
uniform float cb;
varying vec2 vUv;
void main(){
    float v=snoise(vec3(cr*vUv.x,cg*vUv.y,cb));
    gl_FragColor=vec4(v,v,v,1.0);
}`;

// ------------------------------------------------------------
// ORIGINAL MOUSE TRAIL SHADER
// ------------------------------------------------------------
const mouseVtx = `
varying vec2 vUv;
void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const mouseFrg = `
uniform sampler2D uPrev;
uniform vec2 uMouse;
uniform float uDecay;
varying vec2 vUv;
void main(){
    vec4 prev=texture2D(uPrev,vUv);
    float d=length(vUv-uMouse);
    float spot=smoothstep(0.10,0.0,d);
    float val=clamp(prev.r*uDecay+spot,0.0,1.0);
    gl_FragColor=vec4(val,val,val,1.0);
}`;

// ------------------------------------------------------------
// THUMBNAIL SHADER
// ------------------------------------------------------------
const thumbVtx = `
varying vec2 vUv;
void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const thumbFrg = `
uniform sampler2D uTex;
varying vec2 vUv;
void main() {
    gl_FragColor = texture2D(uTex, vUv);
}`;

// ------------------------------------------------------------
// ORIGINAL MORPH / DISPLAY SHADER
// ------------------------------------------------------------
const displayVtx = `
varying vec2 vUv;
void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const displayFrg = `
uniform sampler2D uScene;
uniform sampler2D uMouse;
uniform sampler2D uNoise;
uniform float time;
uniform float ease;
uniform float alpha;
uniform float meEase;
uniform float mfBlack;
uniform float distA;
uniform float distB;
varying vec2 vUv;

void main(){
    vec3 noiseC=texture2D(uNoise,vec2(vUv.x*0.3,vUv.y*0.3)).rgb;

    vec2 ppp=-1.0+2.0*vUv;
    float wscale=1.6;

    ppp+=0.1*cos((1.5*wscale)*ppp.yx+1.1*time+vec2(0.1,1.1));
    ppp+=0.1*cos((2.3*wscale)*ppp.yx+1.3*time+vec2(3.2,3.4));
    ppp+=0.1*cos((2.2*wscale)*ppp.yx+1.7*time+vec2(1.8,5.2));
    ppp+=distA*cos((distB*wscale)*ppp.yx+1.4*time+vec2(6.3,3.9));

    float r=length(ppp);

    float vx=(vUv.x*ease)+(r*(1.0-ease));
    float vy=(vUv.y*ease)+(r*(1.0-ease)*0.5);

    vec4 mfColor=texture2D(uMouse,vUv);
    float mfSin=sin(mfColor.r*3.14159);

    // Mouse distortion and masking decay completely at the settled state.
    float mouseInfluence=meEase*(1.0-ease);
    vec2 effectUv=vec2(vx,vy)+mouseInfluence*vec2(mfSin,mfSin);

    vec4 col=texture2D(uScene,effectUv);

    float aa=col.a*alpha-(noiseC.r*0.5*(1.0-ease));
    float mouseMask=mfBlack*(1.0-ease);

    gl_FragColor=vec4(
        col.rgb,
        clamp(aa,0.0,1.0)*(1.0-mfColor.r*mouseMask)
    );
}`;

/* -------------------------------------------------------------------------- */
/*                              Homunculus Display                            */
/* -------------------------------------------------------------------------- */

export default function HomunculusDisplay({
  images = URLS,
  cols = 3,
  titleLines = ['GUILD ENTRANCE', '↓THIS WAY↓'],
  menuLabel = 'GUILDED MEMBERS ONLY',
  scrollHint = 'scroll',
  paperUrl = PAPER_URL,
  paperOpacity = 0.2,
  showLines = true,
  noiseScaleX = 7,
  noiseScaleY = 5,
  noiseSpeed = 0.6,
  timeSpeed = 0.24,
  trailDecay = 0.95,
  meEase = 0.08,
  mfBlack = 0.4,
  distA = 0.64,
  distB = 2.5,
  morphDistance = 400,
  scrollEase = 0.12,
  morphEase = 0.055,
  className,
}: HomunculusDisplayProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<{ rebuild: () => void } | null>(null);

  // Live values: read every frame so sliders update without rebuilding the scene
  const paramsRef = useRef({
    cols, noiseScaleX, noiseScaleY, noiseSpeed, timeSpeed, trailDecay,
    meEase, mfBlack, distA, distB, morphDistance, scrollEase, morphEase,
  });
  paramsRef.current = {
    cols, noiseScaleX, noiseScaleY, noiseSpeed, timeSpeed, trailDecay,
    meEase, mfBlack, distA, distB, morphDistance, scrollEase, morphEase,
  };

  const imagesKey = images.join('\n');

  useEffect(() => {
    const root = rootRef.current;
    const spacer = spacerRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!root || !spacer || !stage || !canvas) return;

    const URLS = images;
    let disposed = false;

    const getSize = () => ({
      W: Math.max(root.clientWidth, 1),
      H: Math.max(root.clientHeight, 1),
    });
    let { W, H } = getSize();
    stage.style.height = `${H}px`;

    // ------------------------------------------------------------
    // THEME BACKGROUND (read from the root's computed background)
    // ------------------------------------------------------------
    const probe = document.createElement('canvas');
    probe.width = 1;
    probe.height = 1;
    const probeCtx = probe.getContext('2d', { willReadFrequently: true })!;
    const bgColor = new THREE.Color(0x0f0f0f);
    const readBackground = () => {
      probeCtx.clearRect(0, 0, 1, 1);
      probeCtx.fillStyle = '#0f0f0f';
      probeCtx.fillStyle = getComputedStyle(root).backgroundColor;
      probeCtx.fillRect(0, 0, 1, 1);
      const d = probeCtx.getImageData(0, 0, 1, 1).data;
      bgColor.setRGB(d[0] / 255, d[1] / 255, d[2] / 255, THREE.SRGBColorSpace);
    };
    readBackground();
    const themeObserver = new MutationObserver(readBackground);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme', 'style'],
    });

    // ------------------------------------------------------------
    // RENDERER AND RENDER TARGETS
    // ------------------------------------------------------------
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H);
    renderer.setClearColor(bgColor, 1);

    const mkRT = (w: number, h: number) => new THREE.WebGLRenderTarget(w, h, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: false,
      stencilBuffer: false
    });

    // Noise FBO
    const noiseRT = mkRT(256, 256);
    const noiseScene = new THREE.Scene();
    const noiseCam = new THREE.OrthographicCamera(-128, 128, 128, -128, 0, 100);
    noiseCam.position.z = 10;

    const noiseMat = new THREE.ShaderMaterial({
      vertexShader: noiseVtx,
      fragmentShader: noiseFrg,
      uniforms: {
        cr: { value: 7 },
        cg: { value: 5 },
        cb: { value: 0 }
      }
    });
    const noiseGeo = new THREE.PlaneGeometry(256, 256);
    noiseScene.add(new THREE.Mesh(noiseGeo, noiseMat));

    // Mouse ping-pong FBO
    let mouseRTA = mkRT(256, 256);
    let mouseRTB = mkRT(256, 256);
    const mouseScene = new THREE.Scene();
    const mouseCam = new THREE.OrthographicCamera(-128, 128, 128, -128, 0, 100);
    mouseCam.position.z = 10;

    const mouseMat = new THREE.ShaderMaterial({
      vertexShader: mouseVtx,
      fragmentShader: mouseFrg,
      uniforms: {
        uPrev: { value: mouseRTA.texture },
        uMouse: { value: new THREE.Vector2(9999, 9999) },
        uDecay: { value: 0.95 }
      }
    });
    const mouseGeo = new THREE.PlaneGeometry(256, 256);
    mouseScene.add(new THREE.Mesh(mouseGeo, mouseMat));

    const mouseUV = new THREE.Vector2(9999, 9999);
    const handleMouseMove = (e: MouseEvent) => {
      const rect = root.getBoundingClientRect();
      mouseUV.set((e.clientX - rect.left) / W, 1.0 - (e.clientY - rect.top) / H);
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Screen-sized thumbnail render target
    let dummyRT = mkRT(W, H);
    dummyRT.texture.wrapS = THREE.RepeatWrapping;
    dummyRT.texture.wrapT = THREE.RepeatWrapping;

    const dummyScene = new THREE.Scene();
    const dummyCam = new THREE.OrthographicCamera(
      -W / 2, W / 2,
      H / 2, -H / 2,
      0, 2000
    );
    dummyCam.position.z = 1000;

    // Background plane sits behind the thumbnail planes.
    const backgroundMat = new THREE.MeshBasicMaterial({ color: 0x0f0f0f });
    const backgroundGeo = new THREE.PlaneGeometry(99999, 99999);
    const backgroundMesh = new THREE.Mesh(backgroundGeo, backgroundMat);
    backgroundMesh.position.z = -10;
    dummyScene.add(backgroundMesh);

    // ------------------------------------------------------------
    // LOAD EVERY IMAGE INDEPENDENTLY
    // ------------------------------------------------------------
    const loader = new THREE.TextureLoader();
    const textures: (THREE.Texture | undefined)[] = new Array(URLS.length);
    const imageFinished: boolean[] = new Array(URLS.length).fill(false);
    let finishedCount = 0;
    let failedCount = 0;
    let gridBuilt = false;

    const fallbackCanvas = document.createElement('canvas');
    fallbackCanvas.width = 64;
    fallbackCanvas.height = 64;
    const fallbackCtx = fallbackCanvas.getContext('2d')!;
    fallbackCtx.fillStyle = '#202020';
    fallbackCtx.fillRect(0, 0, 64, 64);
    fallbackCtx.strokeStyle = '#777';
    fallbackCtx.strokeRect(3, 3, 58, 58);
    fallbackCtx.fillStyle = '#ddd';
    fallbackCtx.font = '10px Arial';
    fallbackCtx.textAlign = 'center';
    fallbackCtx.fillText('IMAGE', 32, 35);

    const fallbackTexture = new THREE.CanvasTexture(fallbackCanvas);
    fallbackTexture.colorSpace = THREE.SRGBColorSpace;

    function settleImage(index: number, texture: THREE.Texture | null, success: boolean) {
      if (disposed) {
        if (texture) texture.dispose();
        return;
      }
      if (imageFinished[index]) return;
      imageFinished[index] = true;

      if (success && texture) {
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        texture.wrapS = THREE.ClampToEdgeWrapping;
        texture.wrapT = THREE.ClampToEdgeWrapping;
        texture.colorSpace = THREE.SRGBColorSpace;
        textures[index] = texture;
      } else {
        failedCount++;
        textures[index] = fallbackTexture;
        console.error('Image failed:', URLS[index]);
      }

      finishedCount++;

      if (finishedCount === URLS.length && !gridBuilt) {
        gridBuilt = true;
        buildGrid();
      }
    }

    URLS.forEach((url, index) => {
      loader.load(
        url,
        texture => settleImage(index, texture, true),
        undefined,
        () => settleImage(index, null, false)
      );
    });

    // ------------------------------------------------------------
    // GALLERY LAYOUT
    // ------------------------------------------------------------
    let COLS = paramsRef.current.cols;
    let ROWS = Math.ceil(URLS.length / COLS);
    let GAP_X = 0;
    let CELL_W = 0;
    let MAX_IMAGE_H = 0;
    let GAP_Y = 0;
    let galleryHeight = H;
    let thumbMeshes: THREE.Mesh[] = [];

    function calculateGridDimensions() {
      COLS = Math.max(1, Math.round(paramsRef.current.cols));
      ROWS = Math.ceil(URLS.length / COLS);

      GAP_X = W / COLS;
      CELL_W = GAP_X * 0.82;

      // A portrait may use the full cell width or height, whichever
      // keeps its original aspect ratio inside the cell.
      MAX_IMAGE_H = Math.min(CELL_W * 1.45, H * 0.58);
      GAP_Y = MAX_IMAGE_H * 1.22;

      // Exact height occupied by the rows of unique cards.
      galleryHeight = MAX_IMAGE_H + (ROWS - 1) * GAP_Y;

      // This is the important scroll fix:
      // document height is derived from actual gallery content height.
      // Extra breathing room lets the last row settle fully in view.
      const bottomBreathingRoom = H * 0.22;
      const documentHeight = Math.max(
        H,
        galleryHeight + bottomBreathingRoom
      );

      spacer!.style.height = `${Math.ceil(documentHeight)}px`;
      spacer!.style.minHeight = `${Math.ceil(documentHeight)}px`;
    }

    function fittedSize(texture: THREE.Texture) {
      const image = (texture.image || {}) as any;
      const imageWidth = image.naturalWidth || image.width || 1;
      const imageHeight = image.naturalHeight || image.height || 1;
      const aspect = imageWidth / imageHeight;

      let width = CELL_W;
      let height = width / aspect;

      if (height > MAX_IMAGE_H) {
        height = MAX_IMAGE_H;
        width = height * aspect;
      }

      return { width, height };
    }

    function disposeGrid() {
      for (const mesh of thumbMeshes) {
        dummyScene.remove(mesh);
        mesh.geometry.dispose();
        (mesh.material as THREE.Material).dispose();
      }
      thumbMeshes = [];
    }

    function buildGrid() {
      disposeGrid();
      calculateGridDimensions();

      // One mesh per image. No repeated cards or placeholder rows.
      for (let i = 0; i < URLS.length; i++) {
        const texture = textures[i] || fallbackTexture;
        const size = fittedSize(texture);

        const material = new THREE.ShaderMaterial({
          vertexShader: thumbVtx,
          fragmentShader: thumbFrg,
          uniforms: { uTex: { value: texture } },
          depthWrite: true
        });

        const mesh = new THREE.Mesh(
          new THREE.PlaneGeometry(size.width, size.height),
          material
        );

        const col = i % COLS;
        const row = Math.floor(i / COLS);

        mesh.position.x = (col - (COLS - 1) / 2) * GAP_X;
        mesh.position.y =
          H / 2
          - MAX_IMAGE_H / 2
          - row * GAP_Y;
        mesh.position.z = 0;

        dummyScene.add(mesh);
        thumbMeshes.push(mesh);
      }

      // Clamp a restored scroll position to the new document.
      root!.scrollTop = Math.min(root!.scrollTop, root!.scrollHeight - H);

      console.info(
        `Gallery ready: ${URLS.length} portraits, ${ROWS} rows, ${failedCount} failed loads.`
      );
    }

    apiRef.current = {
      rebuild: () => {
        if (gridBuilt) buildGrid();
      },
    };

    // ------------------------------------------------------------
    // MAIN DISPLAY
    // ------------------------------------------------------------
    const mainScene = new THREE.Scene();
    const mainCam = new THREE.OrthographicCamera(
      -W / 2, W / 2,
      H / 2, -H / 2,
      0, 100
    );
    mainCam.position.z = 10;

    const displayMat = new THREE.ShaderMaterial({
      vertexShader: displayVtx,
      fragmentShader: displayFrg,
      uniforms: {
        uScene: { value: dummyRT.texture },
        uMouse: { value: mouseRTA.texture },
        uNoise: { value: noiseRT.texture },
        time: { value: 0 },
        ease: { value: 0.0 },
        alpha: { value: 0.9 },
        meEase: { value: 0.08 },
        mfBlack: { value: 0.4 },
        distA: { value: 0.64 },
        distB: { value: 2.5 }
      },
      transparent: true,
      depthWrite: false
    });

    const displayMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(W, H),
      displayMat
    );
    mainScene.add(displayMesh);

    // ------------------------------------------------------------
    // MORPH CONTROL
    // ------------------------------------------------------------
    let easeTarget = 0;
    let alphaTarget = 0.9;
    let scrollSmooth = 0;

    function updateMorphTarget() {
      // Preserve the original quick morph-in behavior.
      const t = Math.min(root!.scrollTop / Math.max(paramsRef.current.morphDistance, 1), 1.0);
      easeTarget = t;
      alphaTarget = 0.7 + t * 0.3;
    }
    root.addEventListener('scroll', updateMorphTarget, { passive: true });

    // ------------------------------------------------------------
    // RESIZE
    // ------------------------------------------------------------
    let resizeTimer: number | undefined;

    const resizeObserver = new ResizeObserver(() => {
      clearTimeout(resizeTimer);

      resizeTimer = window.setTimeout(() => {
        const size = getSize();
        if (size.W === W && size.H === H) return;
        W = size.W;
        H = size.H;
        stage.style.height = `${H}px`;

        renderer.setSize(W, H);

        dummyRT.dispose();
        dummyRT = mkRT(W, H);
        dummyRT.texture.wrapS = THREE.RepeatWrapping;
        dummyRT.texture.wrapT = THREE.RepeatWrapping;
        displayMat.uniforms.uScene.value = dummyRT.texture;

        for (const cam of [dummyCam, mainCam]) {
          cam.left = -W / 2;
          cam.right = W / 2;
          cam.top = H / 2;
          cam.bottom = -H / 2;
          cam.updateProjectionMatrix();
        }

        displayMesh.geometry.dispose();
        displayMesh.geometry = new THREE.PlaneGeometry(W, H);

        if (gridBuilt) buildGrid();
        updateMorphTarget();
      }, 120);
    });
    resizeObserver.observe(root);

    // ------------------------------------------------------------
    // RENDER LOOP
    // ------------------------------------------------------------
    let lastTime = performance.now();
    let time = 0;
    let noiseCb = 0;
    let ease = 0;
    let alpha = 0.9;

    renderer.setAnimationLoop(() => {
      const p = paramsRef.current;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      time += dt * p.timeSpeed;
      noiseCb += dt * p.noiseSpeed;

      ease += (easeTarget - ease) * p.morphEase;
      alpha += (alphaTarget - alpha) * p.morphEase;

      // Positive world-Y translation moves the cards upward on screen.
      // Use the actual scroll offset, with no arbitrary 0.9 multiplier.
      scrollSmooth += (root.scrollTop - scrollSmooth) * p.scrollEase;

      for (let i = 0; i < thumbMeshes.length; i++) {
        const mesh = thumbMeshes[i];
        const row = Math.floor(i / COLS);

        const initialY =
          H / 2
          - MAX_IMAGE_H / 2
          - row * GAP_Y;

        mesh.position.y = initialY + scrollSmooth;
      }

      // Live-tunable uniforms
      noiseMat.uniforms.cr.value = p.noiseScaleX;
      noiseMat.uniforms.cg.value = p.noiseScaleY;
      mouseMat.uniforms.uDecay.value = p.trailDecay;
      displayMat.uniforms.meEase.value = p.meEase;
      displayMat.uniforms.mfBlack.value = p.mfBlack;
      displayMat.uniforms.distA.value = p.distA;
      displayMat.uniforms.distB.value = p.distB;
      backgroundMat.color.copy(bgColor);

      // 1. Noise FBO
      noiseMat.uniforms.cb.value = noiseCb;
      renderer.setRenderTarget(noiseRT);
      renderer.setClearColor(0x000000, 1);
      renderer.clear();
      renderer.render(noiseScene, noiseCam);

      // 2. Mouse ping-pong FBO
      mouseMat.uniforms.uPrev.value = mouseRTA.texture;
      mouseMat.uniforms.uMouse.value = mouseUV;

      renderer.setRenderTarget(mouseRTB);
      renderer.setClearColor(0x000000, 1);
      renderer.clear();
      renderer.render(mouseScene, mouseCam);

      const oldMouseRT = mouseRTA;
      mouseRTA = mouseRTB;
      mouseRTB = oldMouseRT;

      displayMat.uniforms.uMouse.value = mouseRTA.texture;

      // 3. Thumbnail grid FBO
      renderer.setRenderTarget(dummyRT);
      renderer.setClearColor(bgColor, 1);
      renderer.clear();
      renderer.render(dummyScene, dummyCam);

      // 4. Final display
      displayMat.uniforms.time.value = time;
      displayMat.uniforms.ease.value = ease;
      displayMat.uniforms.alpha.value = alpha;

      renderer.setRenderTarget(null);
      renderer.setClearColor(bgColor, 1);
      renderer.clear();
      renderer.render(mainScene, mainCam);

      const title = titleRef.current;
      if (title) title.style.opacity = String(1.0 - ease * 0.85);
    });

    return () => {
      disposed = true;
      apiRef.current = null;
      renderer.setAnimationLoop(null);
      clearTimeout(resizeTimer);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('mousemove', handleMouseMove);
      root.removeEventListener('scroll', updateMorphTarget);

      disposeGrid();
      for (const t of textures) if (t && t !== fallbackTexture) t.dispose();
      fallbackTexture.dispose();

      noiseRT.dispose();
      mouseRTA.dispose();
      mouseRTB.dispose();
      dummyRT.dispose();
      noiseMat.dispose();
      mouseMat.dispose();
      displayMat.dispose();
      backgroundMat.dispose();
      noiseGeo.dispose();
      mouseGeo.dispose();
      backgroundGeo.dispose();
      displayMesh.geometry.dispose();
      renderer.dispose();
    };
  }, [imagesKey]);

  // Changing the column count rebuilds the grid without recreating the scene
  useEffect(() => {
    apiRef.current?.rebuild();
  }, [cols]);

  return (
    <div
      ref={rootRef}
      className={cn(
        "relative isolate w-full h-[100dvh] overflow-x-hidden overflow-y-auto bg-background text-foreground",
        "[scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden",
        className
      )}
    >
      <div ref={spacerRef} className="relative w-full min-h-full">
        <div ref={stageRef} className="sticky top-0 w-full h-[100dvh] overflow-hidden">
          <canvas
            ref={canvasRef}
            aria-label="Scroll-morphing portrait gallery"
            className="absolute inset-0 z-[1] w-full h-full"
          />

          <div
            aria-hidden="true"
            className="absolute inset-0 z-[5] bg-cover pointer-events-none"
            style={{
              backgroundImage: `url('${paperUrl}')`,
              mixBlendMode: 'difference',
              opacity: paperOpacity,
            }}
          />

          {showLines && (
            <div aria-hidden="true" className="absolute inset-0 z-[2] pointer-events-none">
              {['50%', '30%', '70%', '10%', '90%'].map((left) => (
                <div
                  key={left}
                  className="absolute top-0 w-px h-full bg-foreground/[0.14]"
                  style={{ left }}
                />
              ))}
            </div>
          )}

          <div className="absolute top-5 right-[22px] z-10 text-foreground/70 text-xs tracking-[0.08em] font-sans pointer-events-none">
            {menuLabel}
          </div>

          <div className="absolute inset-0 z-10 pointer-events-none flex items-center justify-center">
            <div
              ref={titleRef}
              className="text-foreground text-center uppercase leading-none select-none"
              style={{
                fontFamily: "'Arial Black', Arial, sans-serif",
                fontSize: 'clamp(3rem, 9vw, 9rem)',
                fontWeight: 900,
                letterSpacing: '0.18em',
              }}
            >
              {titleLines.map((line, i) => (
                <span key={i}>
                  {line}
                  {i < titleLines.length - 1 && <br />}
                </span>
              ))}
            </div>
          </div>

          <div
            className="absolute right-8 bottom-10 z-10 text-foreground text-[11px] tracking-[0.2em] font-sans opacity-50 pointer-events-none"
            style={{ writingMode: 'vertical-rl' }}
          >
            {scrollHint}
          </div>
        </div>
      </div>
    </div>
  );
}

export const Component = HomunculusDisplay;
