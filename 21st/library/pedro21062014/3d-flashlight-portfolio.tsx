"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  Compass,
  Eye,
  Flashlight,
  Lightbulb,
  Sparkles,
  X,
} from "lucide-react";

export interface PortfolioProject {
  id: string;
  title: string;
  category: string;
  year: string;
  description: string;
  metrics: string;
  tags: string[];
  accent: string;
  preview?: React.ReactNode;
  href?: string;
}

export interface PortfolioStat {
  label: string;
  value: string;
}

export interface PortfolioProfile {
  name: string;
  initials?: string;
  avatarUrl?: string;
  role: string;
  location: string;
  availability: string;
  headline: string;
  bio: string;
  email: string;
  github?: string;
  stats?: PortfolioStat[];
  highlights?: string[];
}

export interface FlashlightPortfolioProps {
  profile: PortfolioProfile;
  projects: PortfolioProject[];
  skills: string[];
  secretNote?: string;
  beamRadius?: number;
  beamColor?: string;
  beamIntensity?: number;
  flashlightFinish?: string;
  flashlightOn?: boolean;
  roomLightsOn?: boolean;
  className?: string;
}

type ZoneId = "hero" | "projects" | "skills" | "contact";

function createProceduralEnvMap(renderer: THREE.WebGLRenderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x1b2030);

  const light1 = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  light1.position.set(6, 7, 6);
  light1.lookAt(0, 0, 0);
  envScene.add(light1);

  const light2 = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: 0x93c5fd, side: THREE.DoubleSide })
  );
  light2.position.set(-7, -4, 5);
  light2.lookAt(0, 0, 0);
  envScene.add(light2);

  const light3 = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfef3c7, side: THREE.DoubleSide })
  );
  light3.position.set(0, 8, -6);
  light3.lookAt(0, 0, 0);
  envScene.add(light3);

  const envRT = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  light1.geometry.dispose();
  (light1.material as THREE.Material).dispose();
  light2.geometry.dispose();
  (light2.material as THREE.Material).dispose();
  light3.geometry.dispose();
  (light3.material as THREE.Material).dispose();

  return envRT;
}

function EditorialPortraitFallback({ name }: { name: string }) {
  return (
    <svg
      viewBox="0 0 320 380"
      aria-label={`Retrato de ${name}`}
      className="h-full w-full object-cover"
    >
      <defs>
        <linearGradient id="studio-bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#18181f" />
          <stop offset="60%" stopColor="#0d0e13" />
          <stop offset="100%" stopColor="#07080b" />
        </linearGradient>
        <radialGradient id="studio-halo" cx="72%" cy="28%" r="55%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.28" />
          <stop offset="45%" stopColor="#94a3b8" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="skin-tone" x1="25%" y1="10%" x2="80%" y2="95%">
          <stop offset="0%" stopColor="#e4e4e7" />
          <stop offset="48%" stopColor="#71717a" />
          <stop offset="100%" stopColor="#18181b" />
        </linearGradient>
        <linearGradient id="coat-tone" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#27272a" />
          <stop offset="55%" stopColor="#141418" />
          <stop offset="100%" stopColor="#09090b" />
        </linearGradient>
        <linearGradient id="rim-light" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#e4e4e7" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="320" height="380" fill="url(#studio-bg)" />
      <rect width="320" height="380" fill="url(#studio-halo)" />

      <line
        x1="0"
        y1="265"
        x2="320"
        y2="265"
        stroke="rgba(255,255,255,0.06)"
        strokeWidth="1"
      />

      <path
        d="M34,380 C44,302 88,266 130,256 L190,256 C234,266 278,302 288,380 Z"
        fill="url(#coat-tone)"
      />
      <path
        d="M126,256 L136,222 L184,222 L194,256 C174,274 146,274 126,256 Z"
        fill="#18181b"
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="1"
      />

      <path
        d="M138,200 L182,200 L180,248 C166,256 154,256 140,248 Z"
        fill="#3f3f46"
      />
      <ellipse cx="160" cy="204" rx="28" ry="16" fill="#09090b" opacity="0.55" />

      <path
        d="M114,140 C114,92 134,72 162,72 C192,72 208,94 208,142 C208,184 186,216 160,216 C134,216 114,184 114,140 Z"
        fill="url(#skin-tone)"
      />
      <path
        d="M114,140 C114,94 134,72 158,72 C145,104 142,162 156,214 C132,212 114,182 114,140 Z"
        fill="#09090b"
        opacity="0.62"
      />

      <path
        d="M110,136 C106,86 132,58 166,60 C198,62 214,88 212,130 C206,106 192,92 162,92 C136,92 122,106 114,136 Z"
        fill="#0f0f13"
      />

      <g fill="none" stroke="rgba(255,255,255,0.42)" strokeWidth="1.6">
        <rect x="125" y="130" width="27" height="17" rx="5" />
        <rect x="166" y="130" width="27" height="17" rx="5" />
        <line x1="152" y1="137" x2="166" y2="137" />
      </g>

      <path
        d="M166,60 C198,62 214,88 212,130 C212,168 194,202 174,214"
        fill="none"
        stroke="url(#rim-light)"
        strokeWidth="1.8"
      />
      <path
        d="M190,256 C234,266 278,302 288,380"
        fill="none"
        stroke="url(#rim-light)"
        strokeWidth="1.4"
      />
    </svg>
  );
}

function DefaultProjectArtwork({ accent }: { accent: string }) {
  return (
    <div
      className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/10"
      style={{
        background: `radial-gradient(circle at 75% 25%, ${accent}38, rgba(10,12,16,0.96) 72%)`,
      }}
    >
      <div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />
      <div
        className="absolute -bottom-8 -right-8 h-28 w-28 rounded-full blur-2xl"
        style={{ backgroundColor: `${accent}55` }}
      />
    </div>
  );
}

export function FlashlightPortfolio({
  profile,
  projects,
  skills,
  secretNote = "Easter Egg: cada pixel iluminado em tempo real.",
  beamRadius = 300,
  beamColor = "#FFF4D2",
  beamIntensity = 1.4,
  flashlightFinish = "#262B38",
  flashlightOn = true,
  roomLightsOn = false,
  className = "",
}: FlashlightPortfolioProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const heroRef = useRef<HTMLDivElement>(null);
  const projectsRef = useRef<HTMLDivElement>(null);
  const skillsRef = useRef<HTMLDivElement>(null);
  const contactRef = useRef<HTMLDivElement>(null);

  const [isFlashlightOn, setIsFlashlightOn] = useState(flashlightOn);
  const [roomLights, setRoomLights] = useState(roomLightsOn);
  const [selectedProject, setSelectedProject] =
    useState<PortfolioProject | null>(null);
  const [discoveredZones, setDiscoveredZones] = useState<Set<ZoneId>>(
    () => new Set()
  );
  const [secretFound, setSecretFound] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [pointer, setPointer] = useState({ x: 380, y: 240 });
  const [webglReady, setWebglReady] = useState(true);

  const safeBeamColor =
    beamColor && /^#[0-9A-Fa-f]{3,8}$/.test(beamColor)
      ? beamColor.toLowerCase() === "#000000"
        ? "#FFF4D2"
        : beamColor
      : "#FFF4D2";

  const pointerRef = useRef({ x: 380, y: 240, active: false });
  const stateRef = useRef({
    isFlashlightOn,
    roomLights,
    beamRadius,
    beamColor: safeBeamColor,
    beamIntensity,
    flashlightFinish,
  });

  stateRef.current = {
    isFlashlightOn,
    roomLights,
    beamRadius,
    beamColor: safeBeamColor,
    beamIntensity,
    flashlightFinish,
  };

  useEffect(() => {
    setIsFlashlightOn(flashlightOn);
  }, [flashlightOn]);

  useEffect(() => {
    setRoomLights(roomLightsOn);
  }, [roomLightsOn]);

  useEffect(() => {
    setAvatarFailed(false);
  }, [profile.avatarUrl]);

  const checkZoneDiscovery = useCallback(
    (clientX: number, clientY: number) => {
      if (!stateRef.current.isFlashlightOn && !stateRef.current.roomLights) {
        return;
      }

      const zoneRefs: Array<{ id: ZoneId; el: HTMLDivElement | null }> = [
        { id: "hero", el: heroRef.current },
        { id: "projects", el: projectsRef.current },
        { id: "skills", el: skillsRef.current },
        { id: "contact", el: contactRef.current },
      ];

      setDiscoveredZones((prev) => {
        let changed = false;
        const next = new Set(prev);
        for (const z of zoneRefs) {
          if (!z.el || next.has(z.id)) continue;
          const rect = z.el.getBoundingClientRect();
          const pad = beamRadius * 0.55;
          if (
            clientX >= rect.left - pad &&
            clientX <= rect.right + pad &&
            clientY >= rect.top - pad &&
            clientY <= rect.bottom + pad
          ) {
            next.add(z.id);
            changed = true;
          }
        }
        return changed ? next : prev;
      });

      if (containerRef.current) {
        const cRect = containerRef.current.getBoundingClientRect();
        const relX = clientX - cRect.left;
        const relY = clientY - cRect.top;
        if (relX > cRect.width - 190 && relY < 165) {
          setSecretFound(true);
        }
      }
    },
    [beamRadius]
  );

  useEffect(() => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const startX = rect.width * 0.45;
      const startY = rect.height * 0.32;
      setPointer({ x: startX, y: startY });
      pointerRef.current = { x: startX, y: startY, active: false };
      checkZoneDiscovery(rect.left + startX, rect.top + startY);
    }
  }, [checkZoneDiscovery]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        setIsFlashlightOn((v) => !v);
      } else if (e.key.toLowerCase() === "l") {
        setRoomLights((v) => !v);
      } else if (e.key === "Escape") {
        setSelectedProject(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Three.js 3D Procedural Flashlight + Dual-Stage Volumetric Beam (no particles)
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      setWebglReady(false);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;

    const scene = new THREE.Scene();
    const envRT = createProceduralEnvMap(renderer);
    scene.environment = envRT.texture;

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0, 10);

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.15);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
    keyLight.position.set(4, 6, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 1.8);
    rimLight.position.set(-6, -3, 4);
    scene.add(rimLight);

    const flashlightPivot = new THREE.Group();
    scene.add(flashlightPivot);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(stateRef.current.flashlightFinish),
      metalness: 0.58,
      roughness: 0.3,
      envMapIntensity: 1.35,
    });

    const gripMat = new THREE.MeshStandardMaterial({
      color: 0x111318,
      metalness: 0.6,
      roughness: 0.48,
      envMapIntensity: 0.9,
    });

    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.9,
      roughness: 0.16,
      envMapIntensity: 1.7,
    });

    const copperRingMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.9,
      roughness: 0.2,
      envMapIntensity: 1.5,
    });

    const switchLedMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 2.0,
      roughness: 0.2,
    });

    const emitterMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: new THREE.Color(stateRef.current.beamColor),
      emissiveIntensity: 4.5,
      roughness: 0.08,
    });

    const lensMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.36,
      roughness: 0.04,
      metalness: 0.05,
      reflectivity: 0.98,
      clearcoat: 1.0,
    });

    const disposables: Array<{ dispose: () => void }> = [
      bodyMat,
      gripMat,
      titaniumMat,
      copperRingMat,
      switchLedMat,
      emitterMat,
      lensMat,
      envRT,
    ];

    const addPart = (
      geo: THREE.BufferGeometry,
      mat: THREE.Material,
      pos: [number, number, number] = [0, 0, 0],
      rot: [number, number, number] = [0, 0, 0]
    ) => {
      disposables.push(geo);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...pos);
      mesh.rotation.set(...rot);
      flashlightPivot.add(mesh);
      return mesh;
    };

    // Tail Cap & Lanyard Loop
    addPart(
      new THREE.CylinderGeometry(0.185, 0.165, 0.16, 36),
      bodyMat,
      [0, 0, -0.82],
      [Math.PI / 2, 0, 0]
    );
    addPart(
      new THREE.TorusGeometry(0.065, 0.015, 14, 28),
      titaniumMat,
      [0, 0, -0.92],
      [0, Math.PI / 2, 0]
    );

    // Knurled Grip Barrel
    addPart(
      new THREE.CylinderGeometry(0.18, 0.18, 0.86, 36),
      bodyMat,
      [0, 0, -0.32],
      [Math.PI / 2, 0, 0]
    );
    for (let i = 0; i < 11; i++) {
      addPart(
        new THREE.TorusGeometry(0.184, 0.012, 10, 32),
        gripMat,
        [0, 0, -0.66 + i * 0.064],
        [0, 0, 0]
      );
    }

    // Switch Collar + Tactile Button
    addPart(
      new THREE.CylinderGeometry(0.195, 0.185, 0.2, 36),
      titaniumMat,
      [0, 0, 0.2],
      [Math.PI / 2, 0, 0]
    );
    addPart(
      new THREE.CylinderGeometry(0.06, 0.068, 0.05, 24),
      gripMat,
      [0, 0.19, 0.2],
      [0, 0, 0]
    );
    const powerButton = addPart(
      new THREE.CylinderGeometry(0.044, 0.044, 0.04, 24),
      switchLedMat,
      [0, 0.215, 0.2],
      [0, 0, 0]
    );

    // Flared Heat-Sink Head & Cooling Fins
    addPart(
      new THREE.CylinderGeometry(0.295, 0.198, 0.36, 40),
      bodyMat,
      [0, 0, 0.48],
      [Math.PI / 2, 0, 0]
    );
    for (let i = 0; i < 3; i++) {
      addPart(
        new THREE.TorusGeometry(0.244 + i * 0.018, 0.014, 12, 36),
        gripMat,
        [0, 0, 0.38 + i * 0.07],
        [0, 0, 0]
      );
    }

    // Copper Ring + Machined Bezel
    addPart(
      new THREE.TorusGeometry(0.296, 0.014, 14, 40),
      copperRingMat,
      [0, 0, 0.65],
      [0, 0, 0]
    );
    addPart(
      new THREE.CylinderGeometry(0.31, 0.298, 0.12, 40, 1, true),
      titaniumMat,
      [0, 0, 0.72],
      [Math.PI / 2, 0, 0]
    );

    // Reflector + High-Output LED + Lens
    const reflectorMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.98,
      roughness: 0.06,
      side: THREE.DoubleSide,
    });
    disposables.push(reflectorMat);
    addPart(
      new THREE.CylinderGeometry(0.28, 0.09, 0.13, 36, 1, true),
      reflectorMat,
      [0, 0, 0.7],
      [Math.PI / 2, 0, 0]
    );
    addPart(new THREE.SphereGeometry(0.095, 24, 24), emitterMat, [0, 0, 0.66]);
    addPart(
      new THREE.CylinderGeometry(0.288, 0.288, 0.015, 36),
      lensMat,
      [0, 0, 0.77],
      [Math.PI / 2, 0, 0]
    );

    const lensBounceLight = new THREE.PointLight(
      new THREE.Color(stateRef.current.beamColor),
      2.6,
      4.0
    );
    lensBounceLight.position.set(0, 0, 0.9);
    flashlightPivot.add(lensBounceLight);

    const makeBeamShader = (opacityDefault: number) => {
      const uniforms = {
        uColor: { value: new THREE.Color(stateRef.current.beamColor) },
        uOpacity: { value: opacityDefault },
      };
      const mat = new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide,
        vertexShader: `
          varying vec2 vUv;
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            vUv = uv;
            vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vViewDir = normalize(-mvPos.xyz);
            gl_Position = projectionMatrix * mvPos;
          }
        `,
        fragmentShader: `
          uniform vec3 uColor;
          uniform float uOpacity;
          varying vec2 vUv;
          varying vec3 vNormal;
          varying vec3 vViewDir;
          void main() {
            float longitudinal = pow(1.0 - vUv.y, 1.35);
            float rimFade = pow(abs(dot(normalize(vNormal), normalize(vViewDir))), 1.75);
            float alpha = longitudinal * rimFade * uOpacity;
            gl_FragColor = vec4(uColor, alpha);
          }
        `,
      });
      disposables.push(mat);
      return { mat, uniforms };
    };

    const outerBeam = makeBeamShader(0.4);
    const beamLength = 5.1;
    const outerGeo = new THREE.CylinderGeometry(
      1.95,
      0.28,
      beamLength,
      44,
      1,
      true
    );
    disposables.push(outerGeo);
    const outerMesh = new THREE.Mesh(outerGeo, outerBeam.mat);
    outerMesh.rotation.x = Math.PI / 2;
    outerMesh.position.set(0, 0, 0.77 + beamLength / 2);
    flashlightPivot.add(outerMesh);

    const innerBeam = makeBeamShader(0.35);
    const innerGeo = new THREE.CylinderGeometry(
      0.88,
      0.16,
      beamLength * 0.92,
      36,
      1,
      true
    );
    disposables.push(innerGeo);
    const innerMesh = new THREE.Mesh(innerGeo, innerBeam.mat);
    innerMesh.rotation.x = Math.PI / 2;
    innerMesh.position.set(0, 0, 0.77 + (beamLength * 0.92) / 2);
    flashlightPivot.add(innerMesh);

    const updateSize = () => {
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    updateSize();
    const resizeObserver = new ResizeObserver(updateSize);
    resizeObserver.observe(container);

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const currentPos = new THREE.Vector3(1.6, -1.2, 3.3);
    const currentAim = new THREE.Vector3(0, 0, 0);
    let currentGlow = stateRef.current.isFlashlightOn ? 1 : 0;
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const {
        isFlashlightOn: on,
        beamRadius: bRadius,
        beamColor: bColor,
        beamIntensity: bIntensity,
        flashlightFinish: finish,
      } = stateRef.current;

      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      const halfH = Math.tan(THREE.MathUtils.degToRad(40) / 2) * 10;
      const halfW = halfH * (w / h);

      const nx = (pointerRef.current.x / w) * 2 - 1;
      const ny = -(pointerRef.current.y / h) * 2 + 1;

      const idleOffsetX =
        !pointerRef.current.active && !prefersReducedMotion
          ? Math.sin(elapsed * 0.9) * 0.55
          : 0;
      const idleOffsetY =
        !pointerRef.current.active && !prefersReducedMotion
          ? Math.cos(elapsed * 0.7) * 0.35
          : 0;

      const targetAim = new THREE.Vector3(
        nx * halfW + idleOffsetX,
        ny * halfH + idleOffsetY,
        0
      );

      const offsetX = nx > 0.3 ? -1.48 : 1.48;
      const offsetY = ny < -0.35 ? 1.18 : -1.18;
      const targetBody = new THREE.Vector3(
        THREE.MathUtils.clamp(targetAim.x + offsetX, -halfW + 0.85, halfW - 0.85),
        THREE.MathUtils.clamp(targetAim.y + offsetY, -halfH + 0.7, halfH - 0.7),
        3.25
      );

      const lerpSpeed = prefersReducedMotion ? 1 : 0.12;
      currentAim.lerp(targetAim, lerpSpeed);
      currentPos.lerp(targetBody, lerpSpeed * 0.86);

      flashlightPivot.position.copy(currentPos);
      if (!prefersReducedMotion) {
        flashlightPivot.position.y += Math.sin(elapsed * 2.1) * 0.032;
      }
      flashlightPivot.lookAt(currentAim);
      flashlightPivot.rotateZ(THREE.MathUtils.clamp(nx * -0.25, -0.35, 0.35));

      const targetGlow = on ? 1 : 0;
      currentGlow += (targetGlow - currentGlow) * 0.16;

      try {
        bodyMat.color.set(finish);
      } catch {
        // ignore intermediate invalid color strings
      }

      let parsedBeamColor: THREE.Color;
      try {
        parsedBeamColor = new THREE.Color(bColor);
      } catch {
        parsedBeamColor = new THREE.Color("#FFF4D2");
      }

      const coneScale = THREE.MathUtils.clamp(bRadius / 300, 0.45, 2.0);
      outerMesh.scale.set(coneScale, coneScale, 1);
      innerMesh.scale.set(coneScale, coneScale, 1);

      outerBeam.uniforms.uColor.value.copy(parsedBeamColor);
      outerBeam.uniforms.uOpacity.value = Math.min(
        currentGlow * 0.36 * bIntensity,
        0.72
      );

      innerBeam.uniforms.uColor.value.set(0xffffff).lerp(parsedBeamColor, 0.4);
      innerBeam.uniforms.uOpacity.value = Math.min(
        currentGlow * 0.32 * bIntensity,
        0.65
      );

      emitterMat.emissive.copy(parsedBeamColor);
      emitterMat.emissiveIntensity = 0.08 + currentGlow * 4.5 * bIntensity;

      lensBounceLight.color.copy(parsedBeamColor);
      lensBounceLight.intensity = currentGlow * 2.6 * bIntensity;

      switchLedMat.color.setHex(on ? 0x10b981 : 0xef4444);
      switchLedMat.emissive.setHex(on ? 0x10b981 : 0xef4444);
      switchLedMat.emissiveIntensity = on ? 2.0 : 0.75;
      powerButton.position.y = on ? 0.205 : 0.22;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setPointer({ x, y });
    pointerRef.current = { x, y, active: true };
    checkZoneDiscovery(e.clientX, e.clientY);
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(profile.email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 1800);
  };

  const effectiveLight = roomLights || isFlashlightOn;
  const discoveryCount = discoveredZones.size;
  const effectiveRadius = Math.max(
    90,
    beamRadius * (0.78 + beamIntensity * 0.18)
  );

  const maskGradient = useMemo(() => {
    if (roomLights) return "none";
    if (!isFlashlightOn) {
      return `radial-gradient(150px circle at ${pointer.x}px ${pointer.y}px, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)`;
    }
    return `radial-gradient(${effectiveRadius}px circle at ${pointer.x}px ${pointer.y}px, rgba(255,255,255,1) 0%, rgba(255,255,255,0.98) 46%, rgba(255,255,255,0.55) 74%, rgba(255,255,255,0.07) 100%)`;
  }, [roomLights, isFlashlightOn, effectiveRadius, pointer.x, pointer.y]);

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerDown={handlePointerMove}
      className={`relative min-h-[840px] w-full overflow-hidden rounded-[24px] border border-white/[0.08] bg-[#07080b] text-zinc-100 select-none shadow-2xl ${className}`}
    >
      {/* Ultra-Subtle Editorial Dot Matrix */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.1]"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Strong Dual-Layer Surface Illumination Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: roomLights
            ? 0.24
            : isFlashlightOn
              ? Math.min(0.42 * beamIntensity, 0.78)
              : 0,
          background: roomLights
            ? `radial-gradient(circle at 50% 18%, ${safeBeamColor}, transparent 75%)`
            : `radial-gradient(${effectiveRadius * 0.56}px circle at ${pointer.x}px ${pointer.y}px, rgba(255,255,255,0.55), transparent 70%), radial-gradient(${effectiveRadius * 1.32}px circle at ${pointer.x}px ${pointer.y}px, ${safeBeamColor}, transparent 76%)`,
          mixBlendMode: "screen",
        }}
      />

      {/* Minimalist Top Bar */}
      <header className="relative z-30 flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] bg-black/50 px-6 py-3.5 backdrop-blur-md">
        <div className="flex items-center gap-3 text-xs text-zinc-400">
          <Compass className="h-3.5 w-3.5 text-amber-300" />
          <span className="font-mono text-[11px] uppercase tracking-widest text-zinc-300">
            {profile.name} — Portfolio
          </span>
          <span className="h-3 w-px bg-white/15" />
          <span className="font-mono text-[11px] text-zinc-400">
            {discoveryCount}/4 descobertas
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsFlashlightOn((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11.5px] font-medium transition-all ${
              isFlashlightOn
                ? "border-amber-300/45 bg-amber-300/15 text-amber-100"
                : "border-white/10 bg-white/[0.04] text-zinc-400 hover:text-white"
            }`}
          >
            <Flashlight className="h-3 w-3" />
            {isFlashlightOn ? "Lanterna ON" : "Lanterna OFF"}
          </button>

          <button
            type="button"
            onClick={() => setRoomLights((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11.5px] font-medium transition-all ${
              roomLights
                ? "border-sky-300/45 bg-sky-300/15 text-sky-100"
                : "border-white/10 bg-white/[0.04] text-zinc-400 hover:text-white"
            }`}
          >
            <Lightbulb className="h-3 w-3" />
            {roomLights ? "Luzes Acesas" : "Acender Sala"}
          </button>
        </div>
      </header>

      {/* Masked Minimalist Editorial Portfolio */}
      <div
        className="relative z-10 mx-auto max-w-5xl px-6 pb-20 pt-8 sm:px-10"
        style={{
          WebkitMaskImage: roomLights ? "none" : maskGradient,
          maskImage: roomLights ? "none" : maskGradient,
          opacity: effectiveLight ? 1 : 0.1,
          transition: "opacity 280ms ease",
        }}
      >
        <div className="mb-8 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 text-xs text-zinc-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            <span>{profile.availability}</span>
            <span className="text-zinc-600">•</span>
            <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
              {profile.location}
            </span>
          </div>

          <div
            className={`transition-opacity duration-500 ${
              secretFound || roomLights ? "opacity-100" : "opacity-25"
            }`}
          >
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-amber-200/90">
              <Sparkles className="h-3 w-3" />
              {secretNote}
            </span>
          </div>
        </div>

        {/* Zone 1: Asymmetric Minimalist Hero + Editorial Portrait */}
        <section
          ref={heroRef}
          className="mb-12 grid items-center gap-8 md:grid-cols-12"
        >
          <div className="md:col-span-8">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-amber-200/80">
              {profile.role}
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-[1.1] tracking-[-0.03em] text-white sm:text-5xl">
              {profile.headline}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-[15px]">
              {profile.bio}
            </p>

            {profile.stats && profile.stats.length > 0 && (
              <div className="mt-7 flex flex-wrap items-center gap-8 border-t border-white/[0.08] pt-5">
                {profile.stats.map((st) => (
                  <div key={st.label}>
                    <div className="text-xl font-semibold tracking-tight text-white">
                      {st.value}
                    </div>
                    <div className="text-[11px] text-zinc-500">{st.label}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-4 md:flex md:justify-end">
            <div className="group relative w-44 sm:w-52">
              <div className="relative aspect-[4/4.8] overflow-hidden rounded-2xl border border-white/15 bg-zinc-900 shadow-2xl">
                {profile.avatarUrl && !avatarFailed ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.name}
                    onError={() => setAvatarFailed(true)}
                    className="h-full w-full object-cover grayscale contrast-115 transition-all duration-500 group-hover:scale-[1.03] group-hover:grayscale-0"
                  />
                ) : (
                  <EditorialPortraitFallback name={profile.name} />
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10" />
              </div>
              <div className="mt-2.5 flex items-center justify-between font-mono text-[10.5px] text-zinc-500">
                <span>{profile.name}</span>
                <span>2026</span>
              </div>
            </div>
          </div>
        </section>

        {/* Zone 2: Minimalist Selected Work Gallery */}
        <section ref={projectsRef} className="mb-12">
          <div className="mb-5 flex items-baseline justify-between border-b border-white/[0.08] pb-3">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
              Trabalhos Selecionados
            </h2>
            <span className="text-[11px] text-zinc-500">
              Clique para ver o case
            </span>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {projects.map((project, idx) => (
              <button
                key={project.id}
                type="button"
                onClick={() => setSelectedProject(project)}
                className="group flex flex-col text-left transition-transform duration-200 hover:-translate-y-1"
              >
                <div className="relative w-full overflow-hidden rounded-xl border border-white/[0.1] bg-zinc-900/80 transition-colors group-hover:border-white/25">
                  {project.preview ?? (
                    <DefaultProjectArtwork accent={project.accent} />
                  )}
                </div>

                <div className="mt-3 flex items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-[11px] text-zinc-500">
                      0{idx + 1}
                    </span>
                    <h3 className="text-[15px] font-medium tracking-tight text-white transition-colors group-hover:text-amber-200">
                      {project.title}
                    </h3>
                  </div>
                  <span className="font-mono text-[11px] text-zinc-500">
                    {project.year}
                  </span>
                </div>

                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                  {project.category} — {project.description}
                </p>
              </button>
            ))}
          </div>
        </section>

        {/* Zone 3 & 4: Clean Editorial Footer Grid */}
        <div className="grid gap-8 border-t border-white/[0.08] pt-8 md:grid-cols-12">
          <section ref={skillsRef} className="md:col-span-5">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
              Especialidades
            </h2>
            <div className="mt-3.5 flex flex-wrap gap-x-3 gap-y-2 text-xs text-zinc-300">
              {skills.map((skill, idx) => (
                <React.Fragment key={skill}>
                  <span className="transition-colors hover:text-white">
                    {skill}
                  </span>
                  {idx < skills.length - 1 && (
                    <span className="text-zinc-600">/</span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </section>

          <section className="md:col-span-3">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
              Reconhecimento
            </h2>
            <ul className="mt-3.5 space-y-1.5 text-xs text-zinc-300">
              {(
                profile.highlights ?? [
                  "Awwwards Site of the Day",
                  "FWA of the Day",
                  "21st.dev Featured",
                ]
              ).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section
            ref={contactRef}
            className="flex flex-col justify-between md:col-span-4 md:items-end md:text-right"
          >
            <div>
              <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500">
                Contato
              </h2>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="mt-3 inline-flex items-center gap-2 text-base font-medium tracking-tight text-white underline decoration-white/25 underline-offset-4 transition hover:text-amber-200 hover:decoration-amber-200/60"
              >
                {copiedEmail ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    E-mail copiado
                  </>
                ) : (
                  profile.email
                )}
              </button>
            </div>

            {profile.github && (
              <a
                href={profile.github}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-xs text-zinc-400 transition hover:text-white"
              >
                GitHub
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            )}
          </section>
        </div>
      </div>

      {/* Three.js 3D Flashlight Overlay */}
      {webglReady && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 h-full w-full"
        />
      )}

      {/* Subtle Bottom Hint */}
      <div className="pointer-events-none absolute bottom-3 left-6 right-6 z-30 flex items-center justify-between text-[11px] text-zinc-500">
        <span className="inline-flex items-center gap-1.5">
          <Eye className="h-3.5 w-3.5 text-amber-300/75" />
          Espaço: Lanterna • L: Luz da sala
        </span>
        {discoveryCount === 4 && (
          <span className="font-mono text-[10.5px] text-emerald-400">
            100% explorado
          </span>
        )}
      </div>

      {/* Minimalist Project Case Modal */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="absolute inset-0 z-40 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-lg rounded-2xl border border-white/15 bg-zinc-950/95 p-6 shadow-2xl"
            >
              <button
                type="button"
                aria-label="Fechar detalhes"
                onClick={() => setSelectedProject(null)}
                className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-black/60 text-zinc-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="mb-5">
                {selectedProject.preview ?? (
                  <DefaultProjectArtwork accent={selectedProject.accent} />
                )}
              </div>

              <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
                <span>{selectedProject.category}</span>
                <span>{selectedProject.year}</span>
              </div>
              <h3 className="mt-1.5 text-2xl font-semibold tracking-tight text-white">
                {selectedProject.title}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">
                {selectedProject.description}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <span
                  className="text-xs font-medium"
                  style={{ color: selectedProject.accent }}
                >
                  {selectedProject.metrics}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProject.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-zinc-300"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default FlashlightPortfolio;