"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

type ThemePreset = "white" | "obsidian" | "prismatic";

export default function FlutedGlassCaustics() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const uniformsRef = useRef<{
    u_time: { value: number };
    u_resolution: { value: THREE.Vector2 };
    u_mouse: { value: THREE.Vector2 };
    u_targetMouse: { value: THREE.Vector2 };
    u_clickPos: { value: THREE.Vector2 };
    u_clickTime: { value: number };
    u_dispersion: { value: number };
    u_preset: { value: number };
    u_hoverIntensity: { value: number };
  }>({
    u_time: { value: 0 },
    u_resolution: { value: new THREE.Vector2(800, 580) },
    u_mouse: { value: new THREE.Vector2(0.5, 0.5) },
    u_targetMouse: { value: new THREE.Vector2(0.5, 0.5) },
    u_clickPos: { value: new THREE.Vector2(-1, -1) },
    u_clickTime: { value: -10 },
    u_dispersion: { value: 0.01 },
    u_preset: { value: 0 },
    u_hoverIntensity: { value: 0 },
  });

  // Interactive Micro-State
  const [activePreset, setActivePreset] = useState<ThemePreset>("white");
  const [dispersion, setDispersion] = useState<number>(0.012);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [rippleCount, setRippleCount] = useState<number>(0);

  // Sync Dispersion React State -> Shader Uniform
  useEffect(() => {
    uniformsRef.current.u_dispersion.value = dispersion;
  }, [dispersion]);

  // Sync Preset React State -> Shader Uniform
  useEffect(() => {
    const val = activePreset === "white" ? 0 : activePreset === "obsidian" ? 1 : 2;
    uniformsRef.current.u_preset.value = val;
  }, [activePreset]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const setSize = () => {
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 580;
      renderer.setSize(w, h);
      uniformsRef.current.u_resolution.value.set(w, h);
    };

    const vertexShader = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position, 1.0);
      }
    `;

    const fragmentShader = `
      uniform vec2 u_resolution;
      uniform vec2 u_mouse;
      uniform vec2 u_clickPos;
      uniform float u_clickTime;
      uniform float u_time;
      uniform float u_dispersion;
      uniform float u_preset;
      uniform float u_hoverIntensity;
      varying vec2 vUv;

      float hash12(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      // Studio background generator
      vec3 getStudioBg(vec2 st) {
        float r = length(st * 0.5);
        
        vec3 colLight = mix(vec3(1.0, 1.0, 1.0), vec3(0.93, 0.94, 0.96), smoothstep(0.0, 1.2, r));
        vec3 colDark  = mix(vec3(0.08, 0.08, 0.10), vec3(0.03, 0.03, 0.04), smoothstep(0.0, 1.2, r));
        vec3 colPrism = mix(vec3(0.96, 0.94, 0.98), vec3(0.88, 0.90, 0.96), smoothstep(0.0, 1.2, r));

        vec3 bg = colLight;
        if (u_preset > 0.5 && u_preset < 1.5) bg = colDark;
        if (u_preset > 1.5) bg = colPrism;

        // Interactive subtle grid
        vec2 grid = abs(fract(st * 6.0 - 0.5) - 0.5);
        float gridLine = smoothstep(0.48, 0.50, max(grid.x, grid.y));
        vec3 gridCol = (u_preset == 1.0) ? vec3(0.18, 0.19, 0.22) : vec3(0.85, 0.87, 0.90);
        bg = mix(bg, gridCol, gridLine * 0.25);

        // Graphic cards behind glass
        vec2 p = st - vec2(-0.05, 0.02);
        float card1 = step(abs(p.x + 0.22), 0.32) * step(abs(p.y - 0.08), 0.07);
        float card2 = step(abs(p.x - 0.28), 0.20) * step(abs(p.y + 0.12), 0.14);

        vec3 card1Col = (u_preset == 1.0) ? vec3(0.85, 0.87, 0.90) : vec3(0.11, 0.11, 0.13);
        vec3 card2Col = (u_preset == 1.0) ? vec3(0.60, 0.62, 0.65) : vec3(0.28, 0.29, 0.32);

        bg = mix(bg, card1Col, card1 * 0.92);
        bg = mix(bg, card2Col, card2 * 0.85);

        // Circular geometric accent
        float ring = abs(length(st - vec2(0.25, 0.20)) - 0.18);
        float ringLine = smoothstep(0.008, 0.002, ring);
        vec3 ringCol = (u_preset == 1.0) ? vec3(0.9, 0.9, 0.95) : vec3(0.12, 0.12, 0.14);
        bg = mix(bg, ringCol, ringLine * 0.65);

        // Cursor light interaction spot
        float mouseDist = length(st - (u_mouse - 0.5) * vec2(u_resolution.x / u_resolution.y, 1.0));
        float mouseLight = smoothstep(0.6, 0.0, mouseDist);
        vec3 glowCol = (u_preset == 2.0) ? vec3(0.25, 0.12, 0.35) : vec3(0.05, 0.08, 0.15);
        bg += mouseLight * glowCol * (0.5 + 0.5 * u_hoverIntensity);

        return bg;
      }

      void main() {
        vec2 aspect = vec2(u_resolution.x / u_resolution.y, 1.0);
        vec2 st = (vUv - 0.5) * aspect;
        vec2 mouseSt = (u_mouse - 0.5) * aspect;
        float t = u_time * 0.25;

        // Interactive Click Caustic Ripple Micro-Interaction
        vec2 clickSt = (u_clickPos - 0.5) * aspect;
        float clickAge = u_time - u_clickTime;
        float rippleRadius = clickAge * 1.2;
        float distToClick = length(st - clickSt);
        float rippleWave = sin(distToClick * 30.0 - clickAge * 12.0) * exp(-clickAge * 2.0) * smoothstep(0.1, 0.0, abs(distToClick - rippleRadius));
        vec2 rippleOffset = normalize(st - clickSt + 0.0001) * rippleWave * 0.04;

        // Masonry Glass Panes Grid
        float numCols = 6.0;
        float colIndex = floor(vUv.x * numCols);
        float colFract = fract(vUv.x * numCols);

        float colHash = hash12(vec2(colIndex, 1.0));
        float numRows = colHash > 0.5 ? 3.0 : 2.0;
        float rowIndex = floor(vUv.y * numRows);
        float rowFract = fract(vUv.y * numRows);

        vec2 paneId = vec2(colIndex, rowIndex);
        float seed = hash12(paneId * 17.31);

        vec2 localUv = vec2(colFract - 0.5, rowFract - 0.5);

        // Micro pane lift on hover interaction
        vec2 paneCenterUv = vec2((colIndex + 0.5) / numCols, (rowIndex + 0.5) / numRows);
        float distPaneToMouse = length(vUv - u_mouse);
        float hoverLift = smoothstep(0.3, 0.0, distPaneToMouse) * u_hoverIntensity;

        localUv.x += sin(t + seed * 6.28) * 0.005 + rippleOffset.x;
        localUv.y += cos(t * 0.8 + seed * 3.14) * 0.004 + rippleOffset.y;

        // Glass Pane SDF Bevel
        vec2 margin = vec2(0.47 - hoverLift * 0.015, 0.46 - hoverLift * 0.015);
        vec2 d = abs(localUv) - margin;
        float paneSdf = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
        float gapMask = smoothstep(0.0, 0.025, paneSdf);

        float facetX = sign(localUv.x) * pow(max(abs(localUv.x) * 2.0, 0.0), 0.6);
        float facetY = sign(localUv.y) * pow(max(abs(localUv.y) * 2.0, 0.0), 0.8);
        float ridge = sin(localUv.x * 3.14159 * 2.0 + seed * 1.5) * 0.12;

        vec3 normal = vec3(facetX * (1.8 + hoverLift * 0.5) + ridge, facetY * 0.4, 1.0);
        normal = normalize(normal);

        // Spectral Dispersion Controlled by React UI Slider
        float disp = u_dispersion * mix(1.0, 1.8, hoverLift);
        vec2 offR = normal.xy * disp * 1.35;
        vec2 offG = normal.xy * disp * 0.95;
        vec2 offB = normal.xy * disp * 0.55;

        vec3 colorR = getStudioBg(st + offR);
        vec3 colorG = getStudioBg(st + offG);
        vec3 colorB = getStudioBg(st + offB);

        vec3 finalColor = vec3(colorR.r, colorG.g, colorB.b);

        // Glass Optics & Highlights
        vec3 viewDir = vec3(0.0, 0.0, 1.0);
        vec3 lightDir = normalize(vec3(mouseSt - st, 1.3));
        vec3 halfVec = normalize(lightDir + viewDir);

        float fresnel = pow(max(1.0 - dot(normal, viewDir), 0.0), 2.5);
        float specular = pow(max(dot(normal, halfVec), 0.0), 32.0 + (1.0 - hoverLift) * 16.0);

        float bevelEdge = smoothstep(0.02, 0.0, abs(paneSdf));
        vec3 prismGlint = 0.5 + 0.5 * cos(localUv.x * 12.0 + t + vec3(0.0, 2.09, 4.18));

        float aoGroove = mix(1.0, 0.86, gapMask * 0.6);
        finalColor *= aoGroove;

        vec3 specularTint = (u_preset == 1.0) ? vec3(0.8, 0.9, 1.0) : vec3(1.0);
        finalColor += fresnel * specularTint * 0.35 * (1.0 - gapMask);
        finalColor += specular * specularTint * (0.45 + hoverLift * 0.25);
        finalColor += bevelEdge * prismGlint * (0.15 + hoverLift * 0.2);

        // Bottom Reflected Floor Plane
        if (vUv.y < 0.12) {
          float reflFade = smoothstep(0.12, 0.0, vUv.y);
          vec2 reflSt = vec2(st.x, -st.y - 0.7);
          vec3 floorRefl = getStudioBg(reflSt);
          vec3 tint = (u_preset == 1.0) ? vec3(0.05) : vec3(1.0);
          floorRefl = mix(floorRefl, tint, 0.4);
          finalColor = mix(finalColor, floorRefl, reflFade * 0.35);
        }

        finalColor = clamp(finalColor, 0.0, 1.0);
        gl_FragColor = vec4(finalColor, 1.0);
      }
    `;

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: uniformsRef.current,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    setSize();

    const onMove = (e: MouseEvent) => {
      const r = container.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = 1.0 - (e.clientY - r.top) / r.height;

      uniformsRef.current.u_targetMouse.value.x = x;
      uniformsRef.current.u_targetMouse.value.y = y;

      setMousePos({
        x: Math.round(x * 100),
        y: Math.round((1 - y) * 100),
      });
    };

    const onClick = (e: MouseEvent) => {
      const r = container.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = 1.0 - (e.clientY - r.top) / r.height;

      uniformsRef.current.u_clickPos.value.set(x, y);
      uniformsRef.current.u_clickTime.value = uniformsRef.current.u_time.value;
      setRippleCount((prev) => prev + 1);
    };

    const onMouseEnter = () => {
      setIsHovered(true);
    };

    const onMouseLeave = () => {
      setIsHovered(false);
      uniformsRef.current.u_targetMouse.value.set(0.5, 0.5);
    };

    container.addEventListener("mousemove", onMove);
    container.addEventListener("click", onClick);
    container.addEventListener("mouseenter", onMouseEnter);
    container.addEventListener("mouseleave", onMouseLeave);

    const ro = new ResizeObserver(setSize);
    ro.observe(container);

    let animationId: number;
    const startTime = performance.now();

    const renderLoop = () => {
      animationId = requestAnimationFrame(renderLoop);
      const now = (performance.now() - startTime) * 0.001;
      uniformsRef.current.u_time.value = now;

      // Smooth mouse lerping
      const u = uniformsRef.current;
      u.u_mouse.value.x += (u.u_targetMouse.value.x - u.u_mouse.value.x) * 0.08;
      u.u_mouse.value.y += (u.u_targetMouse.value.y - u.u_mouse.value.y) * 0.08;

      // Smooth hover intensity lerping
      const targetHover = isHovered ? 1.0 : 0.0;
      u.u_hoverIntensity.value += (targetHover - u.u_hoverIntensity.value) * 0.06;

      renderer.render(scene, camera);
    };

    renderLoop();

    return () => {
      cancelAnimationFrame(animationId);
      container.removeEventListener("mousemove", onMove);
      container.removeEventListener("click", onClick);
      container.removeEventListener("mouseenter", onMouseEnter);
      container.removeEventListener("mouseleave", onMouseLeave);
      ro.disconnect();
      renderer.dispose();
      geometry.dispose();
      material.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isHovered]);

  return (
    <div className="w-full bg-[#f8f9fa] dark:bg-zinc-950 p-3 md:p-6 rounded-[24px] border border-zinc-200 dark:border-zinc-800 transition-colors duration-300">
      {/* Interactive Main Canvas Card */}
      <div
        ref={containerRef}
        className="relative w-full overflow-hidden rounded-2xl bg-white border border-zinc-200/60 dark:border-zinc-800 shadow-[0_8px_40px_rgba(0,0,0,0.07)] cursor-crosshair group select-none"
        style={{ height: "580px", minHeight: "580px" }}
        aria-label="Interactive fluted glass caustics simulator"
      >
        {/* Top Floating Control Bar Micro-Interactions */}
        <div className="absolute top-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-3 pointer-events-auto">
          {/* Preset Selector Buttons */}
          <div className="flex items-center gap-1.5 p-1 rounded-full bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-zinc-200/80 dark:border-zinc-700/80 shadow-sm">
            {(
              [
                { id: "white", label: "Studio White", color: "bg-zinc-900 dark:bg-white" },
                { id: "obsidian", label: "Obsidian", color: "bg-indigo-500" },
                { id: "prismatic", label: "Prismatic", color: "bg-emerald-500" },
              ] as const
            ).map((preset) => (
              <button
                key={preset.id}
                onClick={() => setActivePreset(preset.id)}
                className={`relative px-3 py-1.5 text-xs font-medium rounded-full transition-all duration-200 flex items-center gap-2 ${
                  activePreset === preset.id
                    ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 shadow-sm scale-[1.02]"
                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800"
                }`}
              >
                <span className={`h-2 w-2 rounded-full ${preset.color}`} />
                {preset.label}
              </button>
            ))}
          </div>

          {/* Real-time Cursor & Caustic State Badges */}
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-2 rounded-full bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border border-zinc-200/80 dark:border-zinc-700/80 px-3 py-1.5 text-xs font-mono text-zinc-600 dark:text-zinc-300 shadow-sm">
              <span className={`h-1.5 w-1.5 rounded-full ${isHovered ? "bg-emerald-500 animate-ping" : "bg-amber-500"}`} />
              X: {mousePos.x}% Y: {mousePos.y}%
            </span>
            {rippleCount > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 dark:text-indigo-400 px-2.5 py-1 text-xs font-mono animate-bounce">
                Ripple #{rippleCount}
              </span>
            )}
          </div>
        </div>

        {/* Overlay Typography */}
        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-6 md:p-8 z-10">
          <div />
          <div className="transition-transform duration-300 group-hover:translate-x-1">
            <h2 className="text-[32px] md:text-[44px] font-semibold tracking-tight text-zinc-900 dark:text-white leading-none">
              Fluted panes<br />
              <span className="text-zinc-400 dark:text-zinc-500 font-normal">over ink.</span>
            </h2>
            <p className="mt-3 text-xs md:text-sm text-zinc-500 dark:text-zinc-400 max-w-[42ch] leading-relaxed">
              Click anywhere on the glass grid to send dynamic light caustic waves through the refraction matrix.
            </p>
          </div>
        </div>

        {/* Bottom Micro-Interaction Control Deck */}
        <div className="absolute bottom-4 left-4 right-4 z-20 flex flex-wrap items-center justify-between gap-4 p-3 rounded-xl bg-white/70 dark:bg-zinc-900/70 backdrop-blur-md border border-zinc-200/70 dark:border-zinc-800/70 shadow-lg pointer-events-auto">
          {/* Dispersion Intensity Interactive Slider */}
          <div className="flex items-center gap-3 flex-1 min-w-[200px]">
            <label htmlFor="dispersion-slider" className="text-xs font-medium text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
              Dispersion: <span className="font-mono text-zinc-500">{(dispersion * 1000).toFixed(0)}�m</span>
            </label>
            <input
              id="dispersion-slider"
              type="range"
              min="0.002"
              max="0.030"
              step="0.001"
              value={dispersion}
              onChange={(e) => setDispersion(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-white"
            />
          </div>

          {/* Quick Action Trigger Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setDispersion(0.012);
                setActivePreset("white");
              }}
              className="px-3 py-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
            >
              Reset
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (containerRef.current) {
                  const rect = containerRef.current.getBoundingClientRect();
                  const fakeEvent = new MouseEvent("click", {
                    clientX: rect.left + rect.width * (0.3 + Math.random() * 0.4),
                    clientY: rect.top + rect.height * (0.3 + Math.random() * 0.4),
                  });
                  containerRef.current.dispatchEvent(fakeEvent);
                }
              }}
              className="px-3 py-1.5 text-xs font-medium text-white bg-zinc-900 dark:bg-white dark:text-zinc-900 rounded-lg shadow-sm hover:opacity-90 active:scale-95 transition-all"
            >
              Trigger Caustic Ripple
            </button>
          </div>
        </div>
      </div>

      <p className="mt-3 text-center text-xs text-zinc-500 dark:text-zinc-400 flex items-center justify-center gap-1.5">
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-zinc-400 animate-pulse" />
        Interactive canvas: Hover to lift glass tiles � Click anywhere to refract caustic waves � Adjust dispersion live
      </p>
    </div>
  );
}
