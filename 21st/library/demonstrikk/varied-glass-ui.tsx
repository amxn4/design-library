import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Sliders,
  Sparkles,
  Copy,
  Check,
  Maximize2,
  Minimize2,
  Eye,
  EyeOff,
  RotateCcw,
  Grid,
  Layers,
  Palette,
  Code,
  X,
  Zap,
  MousePointer
} from 'lucide-react';

const VERTEX_SHADER = `
varying vec2 vUv;
varying vec3 vWorldPosition;

void main() {
  vUv = uv;
  vec4 worldPosition = modelMatrix * vec4(position, 1.0);
  vWorldPosition = worldPosition.xyz;
  gl_Position = projectionMatrix * viewMatrix * worldPosition;
}
`;

const FRAGMENT_SHADER = `
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uTime;
uniform vec2 uGrid;
uniform float uIOR;
uniform float uDispersion;
uniform float uConvexity;
uniform float uBevel;
uniform float uRoughness;
uniform int uBgStyle;

varying vec2 vUv;

// Procedural high-resolution background pattern generated in GLSL
vec3 getBackground(vec2 uv) {
    vec2 p = uv;
    
    // Soft pastel rainbow gradient palette on bright white background base
    vec3 c1 = vec3(1.0, 0.91, 0.93); // Soft pastel pink
    vec3 c2 = vec3(0.89, 0.95, 1.0); // Soft pastel sky blue
    vec3 c3 = vec3(0.94, 0.90, 1.0); // Soft pastel lavender
    vec3 c4 = vec3(1.0, 0.97, 0.88); // Soft pastel warm cream
    
    vec3 bgGrad = mix(
        mix(c1, c2, clamp(p.x, 0.0, 1.0)),
        mix(c3, c4, clamp(p.x, 0.0, 1.0)),
        clamp(p.y, 0.0, 1.0)
    );
    
    if (uBgStyle == 0) { // Rainbow Checkerboard
        vec2 checkUv = p * 36.0;
        vec2 checkIndex = floor(checkUv);
        float check = mod(checkIndex.x + checkIndex.y, 2.0);
        
        vec2 checkFract = fract(checkUv);
        vec2 checkAA = smoothstep(0.0, 0.06, checkFract) - smoothstep(0.94, 1.0, checkFract);
        float patternVal = checkAA.x * checkAA.y;
        
        vec3 darkTile = bgGrad * 0.88 + vec3(0.07, 0.06, 0.08);
        return mix(bgGrad, darkTile, check * patternVal);
    } else if (uBgStyle == 1) { // Fine Grid
        vec2 gridUv = fract(p * 48.0);
        float line = smoothstep(0.06, 0.0, gridUv.x) + smoothstep(0.94, 1.0, gridUv.x)
                   + smoothstep(0.06, 0.0, gridUv.y) + smoothstep(0.94, 1.0, gridUv.y);
        line = clamp(line, 0.0, 1.0);
        return mix(bgGrad, vec3(0.72, 0.78, 0.88), line * 0.4);
    } else if (uBgStyle == 2) { // Dot Matrix
        vec2 dotUv = fract(p * 32.0) - vec2(0.5);
        float dotDist = length(dotUv);
        float dots = smoothstep(0.18, 0.12, dotDist);
        return mix(bgGrad, vec3(0.68, 0.72, 0.82), dots * 0.35);
    } else { // Soft Fluid Gradient
        return bgGrad;
    }
}

void main() {
    vec2 uv = vUv;
    
    // Facet grid calculation (e.g. 3x2, 2x2, 4x2 columns x rows)
    vec2 grid = uGrid;
    vec2 st = uv * grid;
    vec2 cellUv = fract(st); // [0..1] in facet cell
    vec2 p = cellUv - vec2(0.5); // [-0.5..0.5]
    
    // Distance to facet cell boundaries
    float distToEdgeX = 0.5 - abs(p.x);
    float distToEdgeY = 0.5 - abs(p.y);
    float distToEdge = min(distToEdgeX, distToEdgeY);
    
    // Surface normal generation for convex lens facet profile
    vec2 domeGrad = p * uConvexity * 3.5;
    
    // Smooth rounded bevel tilt near boundaries
    vec2 edgeGrad = sign(p) * smoothstep(uBevel, 0.0, vec2(distToEdgeX, distToEdgeY));
    
    // Combine lens center curvature with edge bevels
    vec2 totalGrad = mix(domeGrad, edgeGrad * 2.2, smoothstep(uBevel * 1.2, 0.0, distToEdge));
    
    // Micro liquid surface ripples over time
    float liquidWave = sin(p.x * 14.0 + uTime * 1.8) * cos(p.y * 14.0 + uTime * 1.5) * 0.04 * uConvexity;
    totalGrad += vec2(liquidWave);
    
    vec3 normal = normalize(vec3(-totalGrad.x, -totalGrad.y, 1.0));
    
    // Refraction incident light vector influenced by mouse shift
    vec3 incident = normalize(vec3(uMouse.x * 0.65, uMouse.y * 0.65, -1.0));
    
    // Chromatic Dispersion RGB IOR channel splitting
    float iorR = max(1.01, uIOR - uDispersion);
    float iorG = max(1.01, uIOR);
    float iorB = max(1.01, uIOR + uDispersion);
    
    vec3 refractR = refract(incident, normal, 1.0 / iorR);
    vec3 refractG = refract(incident, normal, 1.0 / iorG);
    vec3 refractB = refract(incident, normal, 1.0 / iorB);
    
    float refScale = 0.18;
    vec2 uvR = uv + refractR.xy * refScale;
    vec2 uvG = uv + refractG.xy * refScale;
    vec2 uvB = uv + refractB.xy * refScale;
    
    // Sample high-resolution GLSL background texture per RGB split
    float colR = getBackground(uvR).r;
    float colG = getBackground(uvG).g;
    float colB = getBackground(uvB).b;
    vec3 refractColor = vec3(colR, colG, colB);
    
    // Fresnel Rim Glow Light Calculation
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    float fresnel = pow(1.0 - max(0.0, dot(normal, viewDir)), 3.0);
    vec3 fresnelColor = vec3(0.9, 0.95, 1.0) * fresnel * 0.45;
    
    // Specular Highlight response to interactive mouse light source
    vec3 lightDir = normalize(vec3(uMouse.x * 2.0, uMouse.y * 2.0, 1.5));
    vec3 halfDir = normalize(lightDir + viewDir);
    float specPower = 40.0 / max(0.05, uRoughness);
    float spec = pow(max(0.0, dot(normal, halfDir)), specPower);
    vec3 specColor = vec3(1.0) * spec * 0.75;
    
    // Facet Grooves & Edge Shading
    float groove = smoothstep(0.02, 0.0, distToEdge);
    vec3 crystalTint = vec3(0.98, 0.99, 1.0);
    
    vec3 finalColor = refractColor * crystalTint + fresnelColor + specColor;
    finalColor = mix(finalColor, finalColor * 0.78 + vec3(0.08, 0.09, 0.12), groove * 0.4);
    
    gl_FragColor = vec4(finalColor, 1.0);
}
`;

const PRESETS = {
  softPrism: {
    name: 'Soft Prism',
    cols: 3,
    rows: 2,
    dispersion: 0.04,
    ior: 1.25,
    convexity: 1.0,
    bevel: 0.15,
    roughness: 0.3,
    mouseSpeed: 0.06,
    bgStyle: 0
  },
  ultraClear: {
    name: 'Ultra Clear',
    cols: 3,
    rows: 2,
    dispersion: 0.015,
    ior: 1.12,
    convexity: 0.6,
    bevel: 0.08,
    roughness: 0.15,
    mouseSpeed: 0.08,
    bgStyle: 1
  },
  heavyDispersion: {
    name: 'Heavy Dispersion',
    cols: 4,
    rows: 2,
    dispersion: 0.085,
    ior: 1.45,
    convexity: 1.5,
    bevel: 0.22,
    roughness: 0.45,
    mouseSpeed: 0.05,
    bgStyle: 0
  },
  liquidLens: {
    name: 'Liquid Lens',
    cols: 2,
    rows: 2,
    dispersion: 0.05,
    ior: 1.35,
    convexity: 2.0,
    bevel: 0.25,
    roughness: 0.2,
    mouseSpeed: 0.12,
    bgStyle: 3
  },
  dotMatrixGlass: {
    name: 'Cyber Crystal',
    cols: 4,
    rows: 3,
    dispersion: 0.06,
    ior: 1.28,
    convexity: 1.2,
    bevel: 0.18,
    roughness: 0.25,
    mouseSpeed: 0.07,
    bgStyle: 2
  }
};

const generateCodeSnippet = (params) => {
  return `import React, { useRef } from 'react';
import * as THREE from 'https://esm.sh/three@0.160.0';
import { Canvas, useFrame, useThree } from 'https://esm.sh/@react-three/fiber@8.15.12';
import { shaderMaterial } from 'https://esm.sh/@react-three/drei@9.88.5';

// GLSL Shaders
const vertexShader = \`${VERTEX_SHADER.trim()}\`;
const fragmentShader = \`${FRAGMENT_SHADER.trim()}\`;

// Custom Liquid Glass Shader Material
const LiquidGlassMaterial = shaderMaterial(
  {
    uResolution: new THREE.Vector2(window.innerWidth, window.innerHeight),
    uMouse: new THREE.Vector2(0, 0),
    uTime: 0,
    uGrid: new THREE.Vector2(${params.cols}.0, ${params.rows}.0),
    uIOR: ${params.ior.toFixed(2)},
    uDispersion: ${params.dispersion.toFixed(3)},
    uConvexity: ${params.convexity.toFixed(2)},
    uBevel: ${params.bevel.toFixed(2)},
    uRoughness: ${params.roughness.toFixed(2)},
    uBgStyle: ${params.bgStyle}
  },
  vertexShader,
  fragmentShader
);

const LiquidGlassPlane: React.FC = () => {
  const materialRef = useRef<any>(null);
  const targetMouse = useRef({ x: 0, y: 0 });
  const currentMouse = useRef({ x: 0, y: 0 });

  const { viewport } = useThree();

  useFrame((state, delta) => {
    if (!materialRef.current) return;
    
    // Smooth lerp mouse interpolation
    currentMouse.current.x += (targetMouse.current.x - currentMouse.current.x) * ${params.mouseSpeed};
    currentMouse.current.y += (targetMouse.current.y - currentMouse.current.y) * ${params.mouseSpeed};

    materialRef.current.uTime = state.clock.getElapsedTime();
    materialRef.current.uMouse.set(currentMouse.current.x, currentMouse.current.y);
  });

  const handlePointerMove = (e: any) => {
    targetMouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
    targetMouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
  };

  return (
    <mesh onPointerMove={handlePointerMove} scale={[viewport.width, viewport.height, 1]}>
      <planeGeometry args={[1, 1]} />
      {/* @ts-ignore */}
      <liquidGlassMaterial ref={materialRef} key={LiquidGlassMaterial.key} />
    </mesh>
  );
};

export const Component: React.FC = () => {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#ffffff', overflow: 'hidden' }}>
      <Canvas camera={{ position: [0, 0, 1] }}>
        <LiquidGlassPlane />
      </Canvas>
    </div>
  );
};
export default Component;`;
};

const LiquidGlassCanvas = ({ params }) => {
  const containerRef = useRef(null);
  const targetMouse = useRef({ x: 0, y: 0 });
  const currentMouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!containerRef.current) return;

    // Dynamically load Three.js if not available globally
    let isMounted = true;
    let animationFrameId;

    const initWebGL = () => {
      const THREE = window.THREE;
      if (!THREE || !isMounted || !containerRef.current) return;

      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;

      // Scene, Camera, Renderer
      const scene = new THREE.Scene();
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      // Clear previous canvas
      containerRef.current.innerHTML = '';
      containerRef.current.appendChild(renderer.domElement);

      // Create Custom Shader Material
      const uniforms = {
        uResolution: { value: new THREE.Vector2(width, height) },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uTime: { value: 0 },
        uGrid: { value: new THREE.Vector2(params.cols, params.rows) },
        uIOR: { value: params.ior },
        uDispersion: { value: params.dispersion },
        uConvexity: { value: params.convexity },
        uBevel: { value: params.bevel },
        uRoughness: { value: params.roughness },
        uBgStyle: { value: params.bgStyle }
      };

      const material = new THREE.ShaderMaterial({
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        uniforms: uniforms
      });

      const geometry = new THREE.PlaneGeometry(2, 2);
      const mesh = new THREE.Mesh(geometry, material);
      scene.add(mesh);

      const clock = new THREE.Clock();

      // Render Loop
      const animate = () => {
        if (!isMounted) return;

        // Smooth mouse position interpolation (damped tilt effect)
        currentMouse.current.x += (targetMouse.current.x - currentMouse.current.x) * params.mouseSpeed;
        currentMouse.current.y += (targetMouse.current.y - currentMouse.current.y) * params.mouseSpeed;

        uniforms.uTime.value = clock.getElapsedTime();
        uniforms.uMouse.value.set(currentMouse.current.x, currentMouse.current.y);

        // Update parameters on the fly
        uniforms.uGrid.value.set(params.cols, params.rows);
        uniforms.uIOR.value = params.ior;
        uniforms.uDispersion.value = params.dispersion;
        uniforms.uConvexity.value = params.convexity;
        uniforms.uBevel.value = params.bevel;
        uniforms.uRoughness.value = params.roughness;
        uniforms.uBgStyle.value = params.bgStyle;

        renderer.render(scene, camera);
        animationFrameId = requestAnimationFrame(animate);
      };

      animate();

      // Handle Resize
      const handleResize = () => {
        if (!containerRef.current) return;
        const w = containerRef.current.clientWidth;
        const h = containerRef.current.clientHeight;
        renderer.setSize(w, h);
        uniforms.uResolution.value.set(w, h);
      };

      window.addEventListener('resize', handleResize);

      return () => {
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(animationFrameId);
        renderer.dispose();
        geometry.dispose();
        material.dispose();
      };
    };

    // Load Three.js script if not present
    if (window.THREE) {
      const cleanup = initWebGL();
      return cleanup;
    } else {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
      script.async = true;
      script.onload = () => {
        initWebGL();
      };
      document.head.appendChild(script);
      return () => {
        isMounted = false;
        if (animationFrameId) cancelAnimationFrame(animationFrameId);
      };
    }
  }, [params]);

  // Track Mouse Movement
  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    targetMouse.current = { x, y };
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="w-full h-full cursor-grab active:cursor-grabbing select-none"
    />
  );
};

export function Component() {
  const [params, setParams] = useState(PRESETS.softPrism);
  const [selectedPresetKey, setSelectedPresetKey] = useState('softPrism');
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState('cdn'); // 'cdn' | 'npm'

  // Apply preset values
  const applyPreset = (key) => {
    if (PRESETS[key]) {
      setParams(PRESETS[key]);
      setSelectedPresetKey(key);
    }
  };

  // Fullscreen toggle handler
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
        setIsFullscreen(false);
      }
    }
  };

  // Copy code snippet to clipboard
  const handleCopyCode = () => {
    const snippet = generateCodeSnippet(params);
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const bgStyleNames = ['Rainbow Checkerboard', 'Fine Grid', 'Dot Matrix', 'Soft Fluid Gradient'];

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-white font-sans text-slate-800">
      {}
      <LiquidGlassCanvas params={params} />

      {}
      <div className="absolute top-4 left-4 right-4 z-20 flex items-center justify-between pointer-events-none">
        {/* Title Badge */}


        {/* Action Buttons */}
        <div className="pointer-events-auto flex items-center gap-2">
          {/* Quick Presets Bar */}
          <div className="hidden md:flex items-center gap-1.5 bg-white/70 backdrop-blur-md p-1.5 rounded-2xl shadow-lg border border-white/50">
            {Object.entries(PRESETS).map(([key, preset]) => (
              <button
                key={key}
                onClick={() => applyPreset(key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                  selectedPresetKey === key
                    ? 'bg-slate-900 text-white shadow-md shadow-slate-900/20 scale-[1.02]'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                {preset.name}
              </button>
            ))}
          </div>


        </div>
      </div>

      {}
      {isPanelOpen && (
        <div className="absolute top-20 right-4 bottom-6 z-20 w-80 max-w-[calc(100vw-2rem)] bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/60 p-5 overflow-y-auto flex flex-col justify-between transition-all duration-300 animate-in fade-in slide-in-from-right-4">
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-slate-200/60">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-purple-600" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">Glass Parameters</h2>
              </div>
              <button
                onClick={() => setParams(PRESETS.softPrism)}
                className="flex items-center gap-1 text-[11px] font-medium text-slate-500 hover:text-slate-800 transition-colors"
                title="Reset to defaults"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>

            {/* Facet Grid Controls */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Grid className="w-3.5 h-3.5 text-slate-500" /> Facet Grid Layout
                </label>
                <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-md">
                  {params.cols} × {params.rows}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <span className="text-[10px] text-slate-400 font-medium">Columns</span>
                  <input
                    type="range"
                    min="1"
                    max="6"
                    value={params.cols}
                    onChange={(e) => setParams({ ...params, cols: parseInt(e.target.value) })}
                    className="w-full accent-purple-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-medium">Rows</span>
                  <input
                    type="range"
                    min="1"
                    max="4"
                    value={params.rows}
                    onChange={(e) => setParams({ ...params, rows: parseInt(e.target.value) })}
                    className="w-full accent-purple-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
                  />
                </div>
              </div>
            </div>

            {/* Chromatic Dispersion Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-pink-500" /> Chromatic Dispersion (RGB)
                </label>
                <span className="text-xs font-bold text-slate-600">{params.dispersion.toFixed(3)}</span>
              </div>
              <input
                type="range"
                min="0.00"
                max="0.12"
                step="0.005"
                value={params.dispersion}
                onChange={(e) => setParams({ ...params, dispersion: parseFloat(e.target.value) })}
                className="w-full accent-pink-500 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
              />
            </div>

            {/* Refraction Index (IOR) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-sky-500" /> Index of Refraction (IOR)
                </label>
                <span className="text-xs font-bold text-slate-600">{params.ior.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="1.00"
                max="1.60"
                step="0.02"
                value={params.ior}
                onChange={(e) => setParams({ ...params, ior: parseFloat(e.target.value) })}
                className="w-full accent-sky-500 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
              />
            </div>

            {/* Lens Convexity */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-500" /> Convex Lens Curvature
                </label>
                <span className="text-xs font-bold text-slate-600">{params.convexity.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.2"
                max="2.5"
                step="0.05"
                value={params.convexity}
                onChange={(e) => setParams({ ...params, convexity: parseFloat(e.target.value) })}
                className="w-full accent-amber-500 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
              />
            </div>

            {/* Bevel Width */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">Bevel Edge Width</label>
                <span className="text-xs font-bold text-slate-600">{params.bevel.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.02"
                max="0.35"
                step="0.01"
                value={params.bevel}
                onChange={(e) => setParams({ ...params, bevel: parseFloat(e.target.value) })}
                className="w-full accent-purple-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
              />
            </div>

            {/* Glass Roughness */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700">Specular Highlight Roughness</label>
                <span className="text-xs font-bold text-slate-600">{params.roughness.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.05"
                max="1.2"
                step="0.05"
                value={params.roughness}
                onChange={(e) => setParams({ ...params, roughness: parseFloat(e.target.value) })}
                className="w-full accent-purple-600 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
              />
            </div>

            {/* Mouse Tilt Sensitivity */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <MousePointer className="w-3.5 h-3.5 text-indigo-500" /> Cursor Tilt Damping
                </label>
                <span className="text-xs font-bold text-slate-600">{params.mouseSpeed.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.01"
                max="0.20"
                step="0.01"
                value={params.mouseSpeed}
                onChange={(e) => setParams({ ...params, mouseSpeed: parseFloat(e.target.value) })}
                className="w-full accent-indigo-500 cursor-pointer h-1.5 bg-slate-200 rounded-lg"
              />
            </div>

            {/* Background Pattern Style Selector */}
            <div className="space-y-2 pt-2 border-t border-slate-200/60">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-emerald-500" /> Background Refraction Pattern
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {bgStyleNames.map((name, idx) => (
                  <button
                    key={idx}
                    onClick={() => setParams({ ...params, bgStyle: idx })}
                    className={`px-2.5 py-2 text-[11px] font-medium rounded-xl text-left transition-all ${
                      params.bgStyle === idx
                        ? 'bg-purple-100 text-purple-900 border border-purple-300 font-semibold'
                        : 'bg-slate-100/70 hover:bg-slate-200/70 text-slate-600'
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Hint */}
          <div className="pt-4 mt-4 border-t border-slate-200/60 text-[11px] text-slate-500 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Move cursor to tilt glass light & refraction</span>
          </div>
        </div>
      )}

      {}
      {isCodeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 text-slate-100 rounded-3xl w-full max-w-3xl max-h-[85vh] shadow-2xl border border-slate-800 flex flex-col overflow-hidden animate-in fade-in zoom-in-95">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
              <div className="flex items-center gap-2.5">
                <Code className="w-5 h-5 text-purple-400" />
                <div>
                  <h3 className="text-sm font-bold text-white">Component Code Export</h3>
                  <p className="text-xs text-slate-400">Standalone React + TypeScript WebGL Shader</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold rounded-xl shadow-md transition-all active:scale-95"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-300" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy Snippet'}</span>
                </button>

                <button
                  onClick={() => setIsCodeModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Content / Code Preview */}
            <div className="p-6 overflow-y-auto font-mono text-xs text-slate-300 space-y-4 leading-relaxed bg-slate-950">
              <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800/80 text-[11px] text-slate-400 font-sans">
                💡 <span className="font-semibold text-slate-200">Sandbox Ready:</span> Uses CDN imports via{' '}
                <code className="text-purple-300 bg-slate-800 px-1 py-0.5 rounded">esm.sh</code> for Three.js and
                React Three Fiber, requiring no NPM installation in sandbox environments (21st.dev, CodeSandbox).
              </div>

              <pre className="overflow-x-auto p-4 rounded-xl bg-slate-900 border border-slate-800 text-pink-300">
                {generateCodeSnippet(params)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}