"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { FontLoader } from "three/examples/jsm/loaders/FontLoader.js";
import { TextGeometry } from "three/examples/jsm/geometries/TextGeometry.js";
import RAPIER from "@dimforge/rapier3d-compat";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const FONT_URL =
  "https://cdn.jsdelivr.net/npm/three@0.169.0/examples/fonts/helvetiker_bold.typeface.json";
const TILE_VIDEO_URL =
  "https://cdn.21st.dev/assets/mirror/2e/2e404c2ca8f46964e3ddde1a93ce07c6db12c6007eb360d832d7de68b50305bd.mp4";

const TICKER_ITEMS = [
  { label: "Solstiq", className: "glaze-wm-solstiq" },
  { label: "MAVERO", className: "glaze-wm-mavero" },
  { label: "KILNWORKS", className: "glaze-wm-kilnworks" },
  { label: "FORGELY", className: "glaze-wm-forgely" },
  { label: "VELDA", className: "glaze-wm-velda" },
  { label: "Nova&Kin", className: "glaze-wm-novakin" },
  { label: "TERRAVO", className: "glaze-wm-terravo" },
  { label: "Orbelle", className: "glaze-wm-orbelle" },
];

function buildSquirclePath(): string {
  const n = 4.2;
  const steps = 160;
  const exp = 2 / n;
  let d = "";
  for (let i = 0; i < steps; i++) {
    const theta = (i / steps) * Math.PI * 2;
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    const x = 0.5 + 0.5 * Math.sign(c) * Math.pow(Math.abs(c), exp);
    const y = 0.5 + 0.5 * Math.sign(s) * Math.pow(Math.abs(s), exp);
    d += (i === 0 ? "M" : "L") + x.toFixed(5) + " " + y.toFixed(5);
  }
  return d + "Z";
}

export interface GlazeLandingProps {
  onGetStarted?: () => void;
  onLogin?: () => void;
}

export function GlazeLanding({ onGetStarted, onLogin }: GlazeLandingProps) {
  const [isCompact, setIsCompact] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const loaderRef = useRef<HTMLDivElement | null>(null);
  const loaderLineRef = useRef<HTMLSpanElement | null>(null);
  const headerLeftRef = useRef<HTMLDivElement | null>(null);
  const headerRightRef = useRef<HTMLDivElement | null>(null);

  const heroRef = useRef<HTMLElement | null>(null);
  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroLine0Ref = useRef<HTMLSpanElement | null>(null);
  const heroLine1Ref = useRef<HTMLSpanElement | null>(null);
  const heroSubtitleRef = useRef<HTMLParagraphElement | null>(null);
  const heroCtaRef = useRef<HTMLAnchorElement | null>(null);

  const marqueeRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const timelineSectionRef = useRef<HTMLElement | null>(null);
  const timelineBoxRef = useRef<HTMLDivElement | null>(null);
  const playheadRef = useRef<HTMLDivElement | null>(null);
  const playheadPillRef = useRef<HTMLDivElement | null>(null);
  const statementHeadingRef = useRef<HTMLHeadingElement | null>(null);

  const tileRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tileCanvasRefs = useRef<(HTMLCanvasElement | null)[]>([]);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const blockRefs = useRef<(HTMLDivElement | null)[]>([]);
  const innerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sentenceSlotRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const isPlayingRef = useRef(true);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const squirclePath = useMemo(() => buildSquirclePath(), []);

  // Header scroll compact state
  useEffect(() => {
    const onScroll = () => setIsCompact(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Loader + 3D Keychain + Rapier Physics
  useEffect(() => {
    const heroEl = heroRef.current;
    const canvas = heroCanvasRef.current;
    if (!heroEl || !canvas) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;
    let rafId = 0;

    let sceneReady = false;
    let minTimeReady = false;
    let exitStarted = false;
    let startEntrancePhysics: (() => void) | null = null;
    let loaderTimeline: gsap.core.Timeline | null = null;
    const entranceTweens: gsap.core.Tween[] = [];

    const heroLines = [heroLine0Ref.current, heroLine1Ref.current].filter(Boolean);
    const subAndCta = [heroSubtitleRef.current, heroCtaRef.current].filter(Boolean);
    const headerPills = [headerLeftRef.current, headerRightRef.current].filter(Boolean);

    if (!reducedMotion) {
      gsap.set(heroLines, { yPercent: 105 });
      gsap.set(subAndCta, { y: 24, opacity: 0 });
      gsap.set(headerPills, { y: -20, opacity: 0 });
    } else {
      setLoaderDone(true);
      isPlayingRef.current = false;
      setIsPaused(true);
    }

    const startPageEntrance = () => {
      if (reducedMotion || disposed) return;
      entranceTweens.push(
        gsap.to(heroLines, {
          yPercent: 0,
          duration: 1.2,
          delay: 0.35,
          ease: "expo.out",
        }),
        gsap.to(subAndCta, {
          y: 0,
          opacity: 1,
          duration: 1.0,
          delay: 0.55,
          stagger: 0.1,
          ease: "expo.out",
        }),
        gsap.to(headerPills, {
          y: 0,
          opacity: 1,
          duration: 0.9,
          delay: 0.4,
          stagger: 0.08,
          ease: "expo.out",
        })
      );
      if (startEntrancePhysics) startEntrancePhysics();
    };

    const maybeExitLoader = () => {
      if (reducedMotion || disposed || exitStarted || !sceneReady || !minTimeReady) return;
      exitStarted = true;
      const loaderEl = loaderRef.current;
      const loaderLine = loaderLineRef.current;
      if (!loaderEl || !loaderLine) {
        setLoaderDone(true);
        startPageEntrance();
        return;
      }
      loaderTimeline = gsap.timeline();
      loaderTimeline.to(loaderLine, {
        yPercent: -110,
        duration: 0.55,
        ease: "expo.in",
      });
      loaderTimeline.to(
        loaderEl,
        {
          clipPath: "inset(0 0 100% 0)",
          duration: 0.8,
          ease: "expo.inOut",
          onStart: startPageEntrance,
          onComplete: () => {
            if (!disposed) setLoaderDone(true);
          },
        },
        "-=0.15"
      );
    };

    let loaderDelayedCall: gsap.core.Tween | null = null;
    let minTimer = 0;
    let failsafeTimer = 0;

    if (!reducedMotion) {
      if (loaderLineRef.current) {
        loaderDelayedCall = gsap.delayedCall(0.15, () => {
          if (loaderLineRef.current) {
            gsap.to(loaderLineRef.current, {
              yPercent: 0,
              duration: 0.7,
              ease: "expo.out",
            });
          }
        });
      }
      minTimer = window.setTimeout(() => {
        minTimeReady = true;
        maybeExitLoader();
      }, 1400);
      failsafeTimer = window.setTimeout(() => {
        sceneReady = true;
        minTimeReady = true;
        maybeExitLoader();
      }, 6000);
    }

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0xe3e9f2, 0);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 1.05;
    pmrem.dispose();

    const rimLight = new THREE.DirectionalLight(0xffffff, 1.6);
    rimLight.position.set(-29, -14.8, -35);
    rimLight.target.position.set(0, 2.2, 0);
    scene.add(rimLight, rimLight.target);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.1);
    keyLight.position.set(6, 10, 12);
    scene.add(keyLight);

    const cameraRig = new THREE.Group();
    cameraRig.position.set(0, reducedMotion ? 0 : -4, 10);
    scene.add(cameraRig);

    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 500);
    cameraRig.add(camera);

    const updateHeroSize = () => {
      const w = heroEl.clientWidth || window.innerWidth;
      const h = heroEl.clientHeight || window.innerHeight;
      const aspect = w / h;
      camera.aspect = aspect;
      if (aspect >= 0.9) {
        camera.position.set(0, 1.06, -4.4);
      } else {
        camera.position.set(0, -0.9, 2.2);
      }
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    };
    updateHeroSize();
    window.addEventListener("resize", updateHeroSize);

    let heroObserver: IntersectionObserver | null = null;
    let onPointerMove: ((e: PointerEvent) => void) | null = null;
    let physicsTimeline: gsap.core.Timeline | null = null;
    let world: RAPIER.World | null = null;
    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const materialsToDispose: THREE.Material[] = [];
    const texturesToDispose: THREE.Texture[] = [];

    (async () => {
      const fontLoader = new FontLoader();
      const [, font] = await Promise.all([
        RAPIER.init(),
        new Promise<Awaited<ReturnType<FontLoader["loadAsync"]>>>((resolve, reject) => {
          fontLoader.load(FONT_URL, resolve, undefined, reject);
        }),
      ]);
      if (disposed) return;

      world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
      const G_NONE = 1 << 0;
      const G_TAGS = 1 << 1;
      const G_CHAIN = 1 << 2;
      const makeGroups = (mem: number, filt: number) => ((mem << 16) | filt) >>> 0;

      const steelRingMat = new THREE.MeshStandardMaterial({
        color: 0xcfd3da,
        metalness: 1,
        roughness: 0.18,
      });
      const steelLinkMat = new THREE.MeshStandardMaterial({
        color: 0xa9afba,
        metalness: 1,
        roughness: 0.2,
      });
      const cobaltBeadMat = new THREE.MeshPhysicalMaterial({
        color: 0x1430e0,
        roughness: 0.12,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
      });
      materialsToDispose.push(steelRingMat, steelLinkMat, cobaltBeadMat);

      const startRingGeo = new THREE.TorusGeometry(0.12, 0.0144, 16, 32);
      startRingGeo.rotateY(Math.PI / 2);
      const endRingGeo = new THREE.TorusGeometry(0.08, 0.0096, 16, 32);
      endRingGeo.rotateY(Math.PI / 2);
      const steelLinkGeo = new THREE.TorusGeometry(0.062, 0.02, 12, 24);
      steelLinkGeo.scale(1, 1.5, 1);
      const beadLinkGeo = new THREE.SphereGeometry(0.068, 24, 24);
      const hangingLoopGeo = new THREE.TorusGeometry(0.075, 0.0225, 16, 32);
      hangingLoopGeo.rotateY(Math.PI / 2);
      const mainRingGeo = new THREE.TorusGeometry(0.5, 0.04, 24, 64);

      geometriesToDispose.push(
        startRingGeo,
        endRingGeo,
        steelLinkGeo,
        beadLinkGeo,
        hangingLoopGeo,
        mainRingGeo
      );

      const mainRingMesh = new THREE.Mesh(mainRingGeo, steelRingMat);
      mainRingMesh.position.set(0, 3.2, 0);
      scene.add(mainRingMesh);

      const createHoloTexture = () => {
        const c = document.createElement("canvas");
        c.width = 256;
        c.height = 320;
        const ctx = c.getContext("2d")!;
        const grad = ctx.createLinearGradient(0, 0, 256, 320);
        const stops = [
          "#b8f1ff",
          "#c9b8ff",
          "#ffc2ec",
          "#fff1b8",
          "#b8ffd9",
          "#9fc4ff",
          "#e2b8ff",
        ];
        stops.forEach((col, idx) => grad.addColorStop(idx / (stops.length - 1), col));
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 320);

        let seed = 42;
        const rand = () => {
          seed = (seed * 16807) % 2147483647;
          return (seed - 1) / 2147483646;
        };
        ctx.globalAlpha = 0.18;
        for (let i = 0; i < 26; i++) {
          ctx.fillStyle = i % 2 === 0 ? "#ffffff" : "#8fa0ff";
          ctx.beginPath();
          ctx.ellipse(
            rand() * 256,
            rand() * 320,
            14 + rand() * 44,
            10 + rand() * 38,
            rand() * Math.PI,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        texturesToDispose.push(tex);
        return tex;
      };

      const createCassetteGroup = () => {
        const group = new THREE.Group();
        const shellGeo = new RoundedBoxGeometry(0.8, 1.02, 0.15, 5, 0.06);
        const shellMat = new THREE.MeshPhysicalMaterial({
          color: 0xe9eeff,
          roughness: 0.08,
          transmission: 1,
          thickness: 0.35,
          ior: 1.42,
          iridescence: 1,
          iridescenceIOR: 1.7,
          iridescenceThicknessRange: [180, 820],
          clearcoat: 1,
          clearcoatRoughness: 0.05,
        });
        const shell = new THREE.Mesh(shellGeo, shellMat);
        shell.renderOrder = 2;
        group.add(shell);

        const labelGeo = new RoundedBoxGeometry(0.58, 0.8, 0.05, 4, 0.03);
        const labelMat = new THREE.MeshPhysicalMaterial({
          map: createHoloTexture(),
          metalness: 0.45,
          roughness: 0.18,
          iridescence: 1,
          iridescenceIOR: 1.9,
          iridescenceThicknessRange: [250, 900],
          clearcoat: 1,
        });
        group.add(new THREE.Mesh(labelGeo, labelMat));

        const windowGeo = new RoundedBoxGeometry(0.2, 0.5, 0.07, 4, 0.02);
        const windowMat = new THREE.MeshPhysicalMaterial({
          color: 0x2a3a8c,
          metalness: 0.3,
          roughness: 0.25,
          clearcoat: 1,
        });
        group.add(new THREE.Mesh(windowGeo, windowMat));

        const reelGeo = new THREE.TorusGeometry(0.07, 0.026, 16, 32);
        const reelTop = new THREE.Mesh(reelGeo, steelRingMat);
        reelTop.position.set(0, 0.17, 0.03);
        const reelBot = new THREE.Mesh(reelGeo, steelRingMat);
        reelBot.position.set(0, -0.17, 0.03);
        const loop = new THREE.Mesh(hangingLoopGeo, steelRingMat);
        loop.position.set(0, 0.59, 0);
        group.add(reelTop, reelBot, loop);

        geometriesToDispose.push(shellGeo, labelGeo, windowGeo, reelGeo);
        materialsToDispose.push(shellMat, labelMat, windowMat);
        return group;
      };

      const createBeadCharmGroup = () => {
        const group = new THREE.Group();
        const geo = new THREE.SphereGeometry(0.085, 32, 32);
        geometriesToDispose.push(geo);
        group.add(new THREE.Mesh(geo, cobaltBeadMat));
        return group;
      };

      const createPearlRingGroup = () => {
        const group = new THREE.Group();
        const torusGeo = new THREE.TorusGeometry(0.33, 0.15, 36, 72);
        const pearlMat = new THREE.MeshPhysicalMaterial({
          color: 0xf7f4f2,
          metalness: 0.05,
          roughness: 0.26,
          iridescence: 0.9,
          iridescenceIOR: 1.35,
          iridescenceThicknessRange: [300, 700],
          sheen: 1,
          sheenColor: new THREE.Color(0xffe6f6),
          sheenRoughness: 0.4,
          clearcoat: 1,
          clearcoatRoughness: 0.12,
        });
        const loop = new THREE.Mesh(hangingLoopGeo, steelRingMat);
        loop.position.set(0, 0.56, 0);
        group.add(new THREE.Mesh(torusGeo, pearlMat), loop);
        geometriesToDispose.push(torusGeo);
        materialsToDispose.push(pearlMat);
        return group;
      };

      const createLetterGGroup = () => {
        const group = new THREE.Group();
        const textGeo = new TextGeometry("G", {
          font,
          size: 0.74,
          depth: 0.1,
          curveSegments: 10,
          bevelEnabled: true,
          bevelThickness: 0.1,
          bevelSize: 0.055,
          bevelSegments: 8,
        });
        textGeo.center();
        const gMat = new THREE.MeshPhysicalMaterial({
          color: 0xff5512,
          roughness: 0.22,
          clearcoat: 1,
          clearcoatRoughness: 0.06,
        });
        const loop = new THREE.Mesh(hangingLoopGeo, steelRingMat);
        loop.position.set(0, 0.54, 0);
        group.add(new THREE.Mesh(textGeo, gMat), loop);
        geometriesToDispose.push(textGeo);
        materialsToDispose.push(gMat);
        return group;
      };

      const createHouseKeyGroup = () => {
        const group = new THREE.Group();
        const shape = new THREE.Shape();
        shape.absarc(0, 0.36, 0.21, -0.32 * Math.PI, 1.32 * Math.PI, false);
        shape.lineTo(-0.06, 0.12);
        shape.lineTo(-0.06, -0.62);
        shape.lineTo(0.01, -0.7);
        shape.lineTo(0.06, -0.66);
        shape.lineTo(0.11, -0.6);
        shape.lineTo(0.065, -0.52);
        shape.lineTo(0.11, -0.45);
        shape.lineTo(0.065, -0.37);
        shape.lineTo(0.11, -0.3);
        shape.lineTo(0.065, -0.22);
        shape.lineTo(0.11, -0.14);
        shape.lineTo(0.06, -0.08);
        shape.lineTo(0.06, 0.12);
        shape.closePath();

        const hole = new THREE.Path();
        hole.absarc(0, 0.44, 0.055, 0, Math.PI * 2, true);
        shape.holes.push(hole);

        const keyGeo = new THREE.ExtrudeGeometry(shape, {
          depth: 0.045,
          bevelEnabled: true,
          bevelThickness: 0.012,
          bevelSize: 0.012,
          bevelSegments: 3,
          curveSegments: 28,
        });
        keyGeo.translate(0, 0.065, -0.045 / 2);

        const keyMat = new THREE.MeshPhysicalMaterial({
          color: 0xe4e6ea,
          metalness: 1,
          roughness: 0.16,
          clearcoat: 0.4,
        });
        const keyLoopGeo = new THREE.TorusGeometry(0.07, 0.021, 16, 32);
        keyLoopGeo.rotateY(Math.PI / 2);
        const loop = new THREE.Mesh(keyLoopGeo, steelRingMat);
        loop.position.set(0, 0.6, 0);
        group.add(new THREE.Mesh(keyGeo, keyMat), loop);
        geometriesToDispose.push(keyGeo, keyLoopGeo);
        materialsToDispose.push(keyMat);
        return group;
      };

      const charmSpecs = [
        {
          theta: -50,
          phi: -64,
          z: -0.2,
          collider: { type: "cuboid" as const, hx: 0.42, hy: 0.52, hz: 0.15 },
          density: 1.4,
          offset: 0.64,
          links: 8,
          linkLen: 0.06,
          isBead: false,
          mesh: createCassetteGroup(),
        },
        {
          theta: -18,
          phi: -16,
          z: 0.4,
          collider: { type: "ball" as const, r: 0.12 },
          density: 30,
          offset: 0.22,
          links: 9,
          linkLen: 0.135,
          isBead: true,
          mesh: createBeadCharmGroup(),
        },
        {
          theta: 14,
          phi: 10,
          z: 0.8,
          collider: { type: "cuboid" as const, hx: 0.5, hy: 0.5, hz: 0.12 },
          density: 1.4,
          offset: 0.62,
          links: 9,
          linkLen: 0.06,
          isBead: false,
          mesh: createPearlRingGroup(),
        },
        {
          theta: 40,
          phi: 46,
          z: 0.15,
          collider: { type: "cuboid" as const, hx: 0.42, hy: 0.48, hz: 0.12 },
          density: 1.4,
          offset: 0.6,
          links: 10,
          linkLen: 0.06,
          isBead: false,
          mesh: createLetterGGroup(),
        },
        {
          theta: 84,
          phi: 88,
          z: -0.25,
          collider: { type: "cuboid" as const, hx: 0.22, hy: 0.64, hz: 0.05 },
          density: 4,
          offset: 0.7,
          links: 9,
          linkLen: 0.06,
          isBead: false,
          mesh: createHouseKeyGroup(),
        },
      ];

      const allBodies: RAPIER.RigidBody[] = [];
      interface ChainRuntime {
        isBead: boolean;
        startRingBody: RAPIER.RigidBody;
        startRingMesh: THREE.Mesh;
        linkBodies: RAPIER.RigidBody[];
        smoothedDirs: THREE.Vector3[];
        instMesh: THREE.InstancedMesh;
        endRingBody: RAPIER.RigidBody;
        endRingMesh: THREE.Mesh;
        charmBody: RAPIER.RigidBody;
        charmMesh: THREE.Group;
      }
      const chains: ChainRuntime[] = [];

      const createDynamicBody = (x: number, y: number, z: number) => {
        const desc = RAPIER.RigidBodyDesc.dynamic()
          .setTranslation(x, y, z)
          .setLinearDamping(2.3)
          .setAngularDamping(2.9)
          .setCanSleep(true);
        const b = world!.createRigidBody(desc);
        if (!reducedMotion) b.setGravityScale(-0.25, true);
        allBodies.push(b);
        return b;
      };

      for (const spec of charmSpecs) {
        const thetaRad = ((spec.theta - 90) * Math.PI) / 180;
        const bx = 0.5 * Math.cos(thetaRad);
        const by = 3.2 + 0.5 * Math.sin(thetaRad);
        const bz = 0;

        const anchorBody = world.createRigidBody(
          RAPIER.RigidBodyDesc.fixed().setTranslation(bx, by, bz)
        );

        const startRingBody = createDynamicBody(bx, by, bz);
        world.createCollider(
          RAPIER.ColliderDesc.cuboid(0.12 * 0.12, 0.12, 0.12)
            .setDensity(5)
            .setCollisionGroups(makeGroups(G_CHAIN, G_TAGS | G_CHAIN)),
          startRingBody
        );
        const startRingMesh = new THREE.Mesh(startRingGeo, steelRingMat);
        scene.add(startRingMesh);

        world.createImpulseJoint(
          RAPIER.JointData.spherical({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }),
          anchorBody,
          startRingBody,
          true
        );

        const linkBodies: RAPIER.RigidBody[] = [];
        const smoothedDirs: THREE.Vector3[] = [];
        for (let i = 0; i < spec.links; i++) {
          const lb = createDynamicBody(bx, by - 0.12 - i * spec.linkLen, bz);
          world.createCollider(
            RAPIER.ColliderDesc.ball(0.1)
              .setDensity(1)
              .setCollisionGroups(makeGroups(G_CHAIN, G_NONE)),
            lb
          );
          linkBodies.push(lb);
          smoothedDirs.push(new THREE.Vector3(0, -1, 0));

          if (i === 0) {
            world.createImpulseJoint(
              RAPIER.JointData.spherical({ x: 0, y: -0.12, z: 0 }, { x: 0, y: 0, z: 0 }),
              startRingBody,
              lb,
              true
            );
          } else {
            world.createImpulseJoint(
              RAPIER.JointData.spherical({ x: 0, y: -spec.linkLen, z: 0 }, { x: 0, y: 0, z: 0 }),
              linkBodies[i - 1],
              lb,
              true
            );
          }
        }

        const instMesh = new THREE.InstancedMesh(
          spec.isBead ? beadLinkGeo : steelLinkGeo,
          spec.isBead ? cobaltBeadMat : steelLinkMat,
          spec.links
        );
        instMesh.frustumCulled = false;
        scene.add(instMesh);

        const endRingY = by - 0.12 - spec.links * spec.linkLen - 0.08;
        const endRingBody = createDynamicBody(bx, endRingY, bz);
        world.createCollider(
          RAPIER.ColliderDesc.cuboid(0.08 * 0.12, 0.08, 0.08)
            .setDensity(5)
            .setCollisionGroups(makeGroups(G_CHAIN, G_TAGS | G_CHAIN)),
          endRingBody
        );
        const endRingMesh = new THREE.Mesh(endRingGeo, steelRingMat);
        scene.add(endRingMesh);

        world.createImpulseJoint(
          RAPIER.JointData.spherical({ x: 0, y: -0.08, z: 0 }, { x: 0, y: 0, z: 0 }),
          linkBodies[linkBodies.length - 1],
          endRingBody,
          true
        );

        const charmBody = createDynamicBody(bx, endRingY - spec.offset, spec.z);
        const colDesc =
          spec.collider.type === "ball"
            ? RAPIER.ColliderDesc.ball(spec.collider.r)
            : RAPIER.ColliderDesc.cuboid(spec.collider.hx, spec.collider.hy, spec.collider.hz);
        colDesc.setDensity(spec.density).setCollisionGroups(makeGroups(G_TAGS, G_TAGS));
        world.createCollider(colDesc, charmBody);
        scene.add(spec.mesh);

        world.createImpulseJoint(
          RAPIER.JointData.fixed(
            { x: 0, y: 0, z: 0 },
            { x: 0, y: 0, z: 0, w: 1 },
            { x: 0, y: spec.offset, z: 0 },
            { x: 0, y: 0, z: 0, w: 1 }
          ),
          endRingBody,
          charmBody,
          true
        );

        const phiRad = ((spec.phi - 90) * Math.PI) / 180;
        charmBody.addForce(
          { x: 0.7 * Math.cos(phiRad), y: 0.7 * Math.sin(phiRad), z: spec.z },
          true
        );

        chains.push({
          isBead: spec.isBead,
          startRingBody,
          startRingMesh,
          linkBodies,
          smoothedDirs,
          instMesh,
          endRingBody,
          endRingMesh,
          charmBody,
          charmMesh: spec.mesh,
        });
      }

      const _vZ = new THREE.Vector3();
      const _q = new THREE.Quaternion();
      const _rotY = new THREE.Quaternion();
      const _worldY = new THREE.Vector3(0, 1, 0);
      const _idQuat = new THREE.Quaternion();
      const _pA = new THREE.Vector3();
      const _pB = new THREE.Vector3();
      const _dir = new THREE.Vector3();
      const _up = new THREE.Vector3(0, 1, 0);
      const _linkQuat = new THREE.Quaternion();
      const _twistQuat = new THREE.Quaternion();
      const _scaleOne = new THREE.Vector3(1, 1, 1);
      const _mat4 = new THREE.Matrix4();
      const _raycaster = new THREE.Raycaster();
      const _ndc = new THREE.Vector2();
      const _planeZ0 = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
      const _hitP = new THREE.Vector3();

      const YAW_15 = THREE.MathUtils.degToRad(15);
      const YAW_12 = THREE.MathUtils.degToRad(12);

      const clampBodyYaw = (body: RAPIER.RigidBody, limit: number) => {
        const r = body.rotation();
        _q.set(r.x, r.y, r.z, r.w);
        _vZ.set(0, 0, 1).applyQuaternion(_q);
        const yaw = Math.atan2(_vZ.x, _vZ.z);
        if (Math.abs(yaw) > limit) {
          const clamped = THREE.MathUtils.clamp(yaw, -limit, limit);
          _rotY.setFromAxisAngle(_worldY, clamped - yaw);
          _q.premultiply(_rotY);
          body.setRotation({ x: _q.x, y: _q.y, z: _q.z, w: _q.w }, false);
          const av = body.angvel();
          body.setAngvel({ x: av.x, y: 0, z: av.z }, false);
        }
      };

      const syncVisuals = (dt: number) => {
        for (const ch of chains) {
          clampBodyYaw(ch.startRingBody, YAW_15);
          clampBodyYaw(ch.endRingBody, YAW_12);
          clampBodyYaw(ch.charmBody, YAW_12);

          if (!ch.charmBody.isSleeping()) {
            const cr = ch.charmBody.rotation();
            _q.set(cr.x, cr.y, cr.z, cr.w);
            _q.slerp(_idQuat, 0.001);
            ch.charmBody.setRotation({ x: _q.x, y: _q.y, z: _q.z, w: _q.w }, false);
          }

          const srP = ch.startRingBody.translation();
          const srR = ch.startRingBody.rotation();
          ch.startRingMesh.position.set(srP.x, srP.y, srP.z);
          ch.startRingMesh.quaternion.set(srR.x, srR.y, srR.z, srR.w);

          const erP = ch.endRingBody.translation();
          const erR = ch.endRingBody.rotation();
          ch.endRingMesh.position.set(erP.x, erP.y, erP.z);
          ch.endRingMesh.quaternion.set(erR.x, erR.y, erR.z, erR.w);

          const cmP = ch.charmBody.translation();
          const cmR = ch.charmBody.rotation();
          ch.charmMesh.position.set(cmP.x, cmP.y, cmP.z);
          ch.charmMesh.quaternion.set(cmR.x, cmR.y, cmR.z, cmR.w);

          const N = ch.linkBodies.length;
          const alpha = Math.min(1, 10 * dt);
          for (let i = 0; i < N; i++) {
            const tA = ch.linkBodies[i].translation();
            _pA.set(tA.x, tA.y, tA.z);
            if (i < N - 1) {
              const tB = ch.linkBodies[i + 1].translation();
              _pB.set(tB.x, tB.y, tB.z);
              _dir.subVectors(_pB, _pA);
            } else {
              const tPrev = ch.linkBodies[i - 1].translation();
              _pB.set(tPrev.x, tPrev.y, tPrev.z);
              _dir.subVectors(_pA, _pB);
            }
            if (_dir.lengthSq() > 1e-8) {
              _dir.normalize();
              ch.smoothedDirs[i].lerp(_dir, alpha).normalize();
            }

            if (ch.isBead) {
              _linkQuat.identity();
            } else {
              _linkQuat.setFromUnitVectors(_up, ch.smoothedDirs[i]);
              const twistRad = THREE.MathUtils.degToRad(i * 16 + (i % 2) * 90);
              _twistQuat.setFromAxisAngle(_up, twistRad);
              _linkQuat.multiply(_twistQuat);
            }

            _mat4.compose(_pA, _linkQuat, _scaleOne);
            ch.instMesh.setMatrixAt(i, _mat4);
          }
          ch.instMesh.instanceMatrix.needsUpdate = true;
        }
      };

      let gravityLockedToOne = false;
      const setAllGravityScale = (g: number) => {
        if (gravityLockedToOne) return;
        if (g >= 1) gravityLockedToOne = true;
        for (const b of allBodies) b.setGravityScale(g, true);
      };

      if (reducedMotion) {
        for (let s = 0; s < 240; s++) {
          world.step();
          syncVisuals(1 / 60);
        }
        renderer.render(scene, camera);
        sceneReady = true;
        return;
      }

      world.step();
      syncVisuals(1 / 60);
      renderer.render(scene, camera);
      sceneReady = true;
      maybeExitLoader();

      startEntrancePhysics = () => {
        if (disposed) return;
        const dummy = { progress: 0 };
        physicsTimeline = gsap.timeline({
          defaults: { duration: 1.5, ease: "elastic.out(1,1)" },
          delay: 0.5,
        });
        physicsTimeline.to(cameraRig.position, { y: 0 }, 0);
        physicsTimeline.to(
          dummy,
          {
            progress: 1,
            ease: "none",
            onUpdate: () => setAllGravityScale(dummy.progress >= 1 ? 1 : -0.25),
            onComplete: () => setAllGravityScale(1),
          },
          0
        );
      };

      let pointerInside = false;
      onPointerMove = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        if (e.clientY >= rect.top && e.clientY <= rect.bottom && rect.height > 0 && rect.width > 0) {
          pointerInside = true;
          _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        } else {
          pointerInside = false;
        }
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });

      const applyMousePush = (dt: number) => {
        if (!pointerInside || dt > 0.1) return;
        camera.updateMatrixWorld();
        _raycaster.setFromCamera(_ndc, camera);
        if (!_raycaster.ray.intersectPlane(_planeZ0, _hitP)) return;

        for (const ch of chains) {
          const p = ch.charmBody.translation();
          const dx = p.x - _hitP.x;
          const dy = p.y - _hitP.y;
          const dz = p.z - _hitP.z;
          const d = Math.hypot(dx, dy, dz);
          if (d > 0 && d < 2) {
            const factor = (4.4 * Math.pow(1 - d / 2, 2) * dt) / d;
            ch.charmBody.applyImpulse({ x: dx * factor, y: dy * factor, z: dz * factor }, true);
          }
        }
      };

      let heroVisible = true;
      heroObserver = new IntersectionObserver(
        (entries) => {
          heroVisible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0 }
      );
      heroObserver.observe(heroEl);

      let lastTime = performance.now();
      let accumulator = 0;
      const FIXED_DT = 1 / 60;

      const animateHero = (now: number) => {
        if (disposed) return;
        rafId = requestAnimationFrame(animateHero);
        if (!heroVisible) {
          lastTime = now;
          return;
        }
        const rawDt = (now - lastTime) / 1000;
        lastTime = now;
        const dt = Math.min(rawDt, 0.1);
        accumulator += dt;

        while (accumulator >= FIXED_DT) {
          applyMousePush(FIXED_DT);
          world!.step();
          accumulator -= FIXED_DT;
        }
        syncVisuals(dt || FIXED_DT);
        renderer.render(scene, camera);
      };
      rafId = requestAnimationFrame(animateHero);
    })();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(minTimer);
      window.clearTimeout(failsafeTimer);
      loaderDelayedCall?.kill();
      loaderTimeline?.kill();
      physicsTimeline?.kill();
      entranceTweens.forEach((tw) => tw.kill());
      window.removeEventListener("resize", updateHeroSize);
      if (onPointerMove) window.removeEventListener("pointermove", onPointerMove);
      heroObserver?.disconnect();
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      texturesToDispose.forEach((t) => t.dispose());
      envRT.dispose();
      renderer.dispose();
      world?.free();
    };
  }, []);

  // Logo ticker loop
  useEffect(() => {
    const marquee = marqueeRef.current;
    const track = trackRef.current;
    const list = listRef.current;
    if (!marquee || !track || !list) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let visible = true;
    const obs = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0 }
    );
    obs.observe(marquee);

    let x = 0;
    let boost = 0;
    let prevScrollY = window.scrollY;
    const onScroll = () => {
      const cur = window.scrollY;
      boost += Math.abs(cur - prevScrollY) * 2.2;
      prevScrollY = cur;
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let rafId = 0;
    let lastT = performance.now();
    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min((now - lastT) / 1000, 0.1);
      lastT = now;
      if (!visible) return;
      const listWidth = list.offsetWidth;
      if (listWidth <= 0) return;

      const isPhone = window.innerWidth <= 820;
      const speedScale = (window.innerWidth / 1536) * (isPhone ? 2.4 : 1);
      x -= (70 + boost) * dt * speedScale;
      if (x <= -listWidth) x += listWidth;
      boost *= Math.pow(0.04, dt);
      track.style.transform = `translate3d(${x}px, 0, 0)`;
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Timeline video, playhead & tile glow
  useEffect(() => {
    const section = timelineSectionRef.current;
    const playhead = playheadRef.current;
    const playheadPill = playheadPillRef.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const updateSizes = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      tileRefs.current.forEach((tile, i) => {
        const canvas = tileCanvasRefs.current[i];
        if (!tile || !canvas) return;
        const w = tile.clientWidth;
        if (w > 0) {
          tile.style.setProperty("--tile-glow", (w * 0.15).toFixed(2) + "px");
          const size = Math.max(1, Math.round(w * dpr));
          if (canvas.width !== size || canvas.height !== size) {
            canvas.width = size;
            canvas.height = size;
          }
        }
      });
    };
    updateSizes();
    window.addEventListener("resize", updateSizes);

    let t = 2.4;
    const renderPlayhead = () => {
      if (playhead) playhead.style.left = `${8 + 89.6 * (t / 6)}%`;
      const sec = Math.floor(t);
      const cs = Math.floor((t - sec) * 100);
      if (playheadPill) {
        playheadPill.textContent = `00:${String(sec).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
      }
    };
    renderPlayhead();

    if (reducedMotion) {
      return () => window.removeEventListener("resize", updateSizes);
    }

    const video = document.createElement("video");
    video.src = TILE_VIDEO_URL;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.crossOrigin = "anonymous";
    video.preload = "auto";
    video.style.cssText =
      "position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-9999px;top:-9999px";
    document.body.appendChild(video);
    videoRef.current = video;

    let videoReady = false;
    const markVideoReady = () => {
      if (videoReady || video.readyState < 2) return;
      videoReady = true;
      tileCanvasRefs.current.forEach((c) => c?.classList.add("is-ready"));
    };
    video.addEventListener("loadeddata", markVideoReady);
    video.addEventListener("canplay", markVideoReady);
    video.play().catch(() => {});

    const K = 1280 / 2418;
    const srcW = 572 * K;
    const yTop = 65.5 * (720 / 1360);
    const yBot = 709.5 * (720 / 1360);
    const crops: [number, number][] = [
      [262 * K, yTop],
      [922.5 * K, yTop],
      [1585 * K, yTop],
      [262 * K, yBot],
      [922.5 * K, yBot],
    ];

    let sectionNear = true;
    const secObs = new IntersectionObserver(
      (entries) => {
        sectionNear = entries[0]?.isIntersecting ?? true;
        if (sectionNear && isPlayingRef.current && video.paused) {
          video.play().catch(() => {});
        }
      },
      { rootMargin: "200px 0px 200px 0px", threshold: 0 }
    );
    if (section) secObs.observe(section);

    let rafId = 0;
    let lastT = performance.now();
    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min((now - lastT) / 1000, 0.1);
      lastT = now;

      if (isPlayingRef.current) {
        t = (t + dt) % 6;
        renderPlayhead();
      }
      if (sectionNear && video.readyState >= 2) {
        markVideoReady();
        if (isPlayingRef.current || !videoReady) {
          for (let i = 0; i < 5; i++) {
            const c = tileCanvasRefs.current[i];
            const ctx = c?.getContext("2d");
            if (ctx && c && c.width > 0) {
              try {
                ctx.drawImage(video, crops[i][0], crops[i][1], srcW, srcW, 0, 0, c.width, c.height);
              } catch {
                // Ignore cross-origin draw errors
              }
            }
          }
        }
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      secObs.disconnect();
      window.removeEventListener("resize", updateSizes);
      video.pause();
      video.remove();
      videoRef.current = null;
    };
  }, []);

  // Timeline <-> Statement FLIP flight & first reveal
  useEffect(() => {
    const section = timelineSectionRef.current;
    const timelineBox = timelineBoxRef.current;
    const sentenceEl = statementHeadingRef.current;
    if (!section || !sentenceEl) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let inSentence = false;
    let flightTl: gsap.core.Timeline | null = null;
    let revealTween: gsap.core.Tween | null = null;
    let firstRevealDone = false;

    const getTargetTransform = (i: number) => {
      const s = sentenceSlotRefs.current[i]?.getBoundingClientRect();
      const t = slotRefs.current[i]?.getBoundingClientRect();
      if (!s || !t || t.width === 0) return { x: 0, y: 0, scale: 1 };
      return {
        scale: s.width / t.width,
        x: s.left - t.left + (s.width - t.width) / 2,
        y: s.top - t.top + (s.height - t.height) / 2,
      };
    };

    const snapToCurrentState = () => {
      flightTl?.kill();
      flightTl = null;
      for (let i = 0; i < 5; i++) {
        const block = blockRefs.current[i];
        if (!block) continue;
        const target = inSentence ? getTargetTransform(i) : { x: 0, y: 0, scale: 1 };
        gsap.set(block, { x: target.x, y: target.y, scale: target.scale, rotation: 0 });
      }
    };

    const flyTo = (targetInSentence: boolean) => {
      if (inSentence === targetInSentence) return;
      inSentence = targetInSentence;

      if (reducedMotion) {
        snapToCurrentState();
        return;
      }

      flightTl?.kill();
      flightTl = gsap.timeline();

      for (let i = 0; i < 5; i++) {
        const block = blockRefs.current[i];
        if (!block) continue;
        const start = inSentence ? i * 0.1 : i * 0.05;
        const target = inSentence ? getTargetTransform(i) : { scale: 1, x: 0, y: 0 };
        const angle = Math.random() * 30 - 15;

        flightTl.to(
          block,
          { x: target.x, y: target.y, scale: target.scale, duration: 1.5, ease: "power2.inOut" },
          start
        );
        flightTl.to(block, { rotation: angle, duration: 0.75, ease: "power2.in" }, start);
        flightTl.to(block, { rotation: 0, duration: 0.75, ease: "power2.out" }, start + 0.75);
      }
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(snapToCurrentState);
    } else {
      snapToCurrentState();
    }

    let lastWidth = window.innerWidth;
    const onResize = () => {
      if (window.innerWidth !== lastWidth) {
        lastWidth = window.innerWidth;
        snapToCurrentState();
      }
    };
    window.addEventListener("resize", onResize);

    let sectionOnScreen = false;
    const secObs = new IntersectionObserver(
      (entries) => {
        sectionOnScreen = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0 }
    );
    secObs.observe(section);

    let revealObs: IntersectionObserver | null = null;
    if (!reducedMotion && timelineBox && innerRefs.current[0]) {
      revealObs = new IntersectionObserver(
        (entries) => {
          if (entries[0]?.isIntersecting && !firstRevealDone) {
            firstRevealDone = true;
            revealObs?.disconnect();
            if (!inSentence && innerRefs.current[0]) {
              revealTween = gsap.from(innerRefs.current[0], {
                y: -300,
                rotation: 15,
                duration: 2,
                ease: "power1.out",
              });
            }
          }
        },
        { rootMargin: "0px 0px 300px 0px", threshold: 0 }
      );
      revealObs.observe(timelineBox);
    }

    let prevY = window.scrollY;
    const onScroll = () => {
      const curY = window.scrollY;
      const delta = curY - prevY;
      prevY = curY;
      if (!sectionOnScreen || delta === 0) return;

      const r = sentenceEl.getBoundingClientRect();
      if (!(r.top < window.innerHeight && r.bottom > 0)) return;

      if (delta > 0 && !inSentence) flyTo(true);
      else if (delta < 0 && inSentence) flyTo(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      flightTl?.kill();
      revealTween?.kill();
      secObs.disconnect();
      revealObs?.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const togglePause = () => {
    const next = !isPlayingRef.current;
    isPlayingRef.current = next;
    setIsPaused(!next);
    const video = videoRef.current;
    if (video) {
      if (next) video.play().catch(() => {});
      else video.pause();
    }
  };

  const scrollToSection = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    rootRef.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div className="glaze-root" ref={rootRef}>
      <svg width="0" height="0" style={{ position: "absolute", pointerEvents: "none" }} aria-hidden="true">
        <defs>
          <clipPath id="glaze-squircle-clip" clipPathUnits="objectBoundingBox">
            <path d={squirclePath} />
          </clipPath>
        </defs>
      </svg>

      {!loaderDone && (
        <div className="glaze-loader" ref={loaderRef} aria-hidden="true">
          <p className="glaze-loader-line-wrap">
            <span className="glaze-loader-line" ref={loaderLineRef}>
              Press play on fresh ideas.
            </span>
          </p>
        </div>
      )}

      <header className={`glaze-header${isCompact ? " is-compact" : ""}`}>
        <div className="glaze-header-pill glaze-header-left" ref={headerLeftRef}>
          <a
            href="#glaze-hero"
            onClick={scrollToSection("glaze-hero")}
            className="glaze-brand-logo"
            aria-label="Glaze home"
          >
            Glaze<span className="glaze-brand-dot" aria-hidden="true" />
          </a>
          <nav className="glaze-header-nav" aria-label="Primary navigation">
            <a href="#glaze-timeline" onClick={scrollToSection("glaze-timeline")}>Co-Create</a>
            <a href="#glaze-timeline" onClick={scrollToSection("glaze-timeline")}>Product</a>
            <a href="#glaze-statement" onClick={scrollToSection("glaze-statement")}>Blocks</a>
            <a href="#glaze-timeline" onClick={scrollToSection("glaze-timeline")}>Templates</a>
            <a href="#glaze-statement" onClick={scrollToSection("glaze-statement")}>Pricing</a>
            <a href="#glaze-ticker" onClick={scrollToSection("glaze-ticker")}>Blog</a>
          </nav>
          <button
            type="button"
            className="glaze-more-btn"
            aria-label="More navigation options"
            onClick={() => {
              if (isCompact) setIsCompact(false);
              else rootRef.current?.querySelector("#glaze-timeline")?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            <svg viewBox="0 0 4 16" fill="currentColor" aria-hidden="true">
              <circle cx="2" cy="2" r="2" />
              <circle cx="2" cy="14" r="2" />
            </svg>
          </button>
        </div>

        <div className="glaze-header-pill glaze-header-right" ref={headerRightRef}>
          <a
            href="#glaze-timeline"
            className="glaze-login-link"
            onClick={(e) => {
              if (onLogin) {
                e.preventDefault();
                onLogin();
              } else {
                scrollToSection("glaze-timeline")(e);
              }
            }}
          >
            Login
          </a>
          <a
            href="#glaze-timeline"
            className="glaze-try-chip"
            onClick={(e) => {
              if (onGetStarted) {
                e.preventDefault();
                onGetStarted();
              } else {
                scrollToSection("glaze-timeline")(e);
              }
            }}
          >
            Try for free
          </a>
        </div>
      </header>

      <main>
        <section className="glaze-hero" id="glaze-hero" ref={heroRef}>
          <canvas className="glaze-hero-canvas" ref={heroCanvasRef} aria-hidden="true" />
          <div className="glaze-hero-content">
            <h1 className="glaze-hero-title">
              <span className="glaze-hero-line-mask">
                <span className="glaze-hero-line-inner" ref={heroLine0Ref}>
                  Crafted for
                </span>
              </span>
              <span className="glaze-hero-line-mask">
                <span className="glaze-hero-line-inner" ref={heroLine1Ref}>
                  Motion
                </span>
              </span>
            </h1>
            <div className="glaze-hero-right">
              <p className="glaze-hero-subtitle" ref={heroSubtitleRef}>
                Glaze, the first video editor
                <br />
                you can build on.
              </p>
              <a
                href="#glaze-timeline"
                className="glaze-hero-cta"
                ref={heroCtaRef}
                onClick={(e) => {
                  if (onGetStarted) {
                    e.preventDefault();
                    onGetStarted();
                  } else {
                    scrollToSection("glaze-timeline")(e);
                  }
                }}
              >
                Get Started
              </a>
            </div>
          </div>
        </section>

        <section className="glaze-ticker-section" id="glaze-ticker">
          <p className="glaze-ticker-caption">
            Teams from top studios and agencies build with Glaze
          </p>
          <div className="glaze-ticker-marquee" ref={marqueeRef}>
            <div className="glaze-ticker-track" ref={trackRef}>
              <div className="glaze-ticker-list" ref={listRef}>
                {TICKER_ITEMS.map((item) => (
                  <span key={item.label} className={`glaze-ticker-item ${item.className}`}>
                    {item.label}
                  </span>
                ))}
              </div>
              <div className="glaze-ticker-list" aria-hidden="true">
                {TICKER_ITEMS.map((item) => (
                  <span key={`clone-${item.label}`} className={`glaze-ticker-item ${item.className}`}>
                    {item.label}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="glaze-timeline-section" id="glaze-timeline" ref={timelineSectionRef}>
          <div className="glaze-timeline-block">
            <div className="glaze-timeline-box" ref={timelineBoxRef}>
              <div className="glaze-timeline-panel" />

              <button
                type="button"
                className="glaze-pause-btn"
                aria-label={isPaused ? "Play timeline" : "Pause timeline"}
                onClick={togglePause}
              >
                {isPaused ? (
                  <svg viewBox="0 0 11 12" fill="currentColor" aria-hidden="true">
                    <path d="M1 0.5L10.5 6L1 11.5V0.5Z" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 11 12" fill="currentColor" aria-hidden="true">
                    <rect x="0" y="0" width="3.5" height="12" rx="1" />
                    <rect x="7.5" y="0" width="3.5" height="12" rx="1" />
                  </svg>
                )}
              </button>

              <div className="glaze-ruler" aria-hidden="true">
                {[0, 1, 2, 3, 4, 5, 6].map((sec, idx) => (
                  <React.Fragment key={sec}>
                    <span className="glaze-ruler-label">{sec}s</span>
                    {idx < 6 && (
                      <>
                        <i className="glaze-ruler-tick" />
                        <i className="glaze-ruler-tick" />
                      </>
                    )}
                  </React.Fragment>
                ))}
              </div>

              <span className="glaze-track-label glaze-label-v1">V1</span>
              <span className="glaze-track-label glaze-label-v2">V2</span>

              <div className="glaze-track-lane glaze-track-v1" />
              <div className="glaze-track-lane glaze-track-v2" />

              {[0, 1, 2, 3, 4].map((idx) => (
                <div
                  key={idx}
                  className={`glaze-clip-slot glaze-clip-slot-${idx}`}
                  ref={(el) => {
                    slotRefs.current[idx] = el;
                  }}
                >
                  <div
                    className="glaze-clip-block"
                    ref={(el) => {
                      blockRefs.current[idx] = el;
                    }}
                  >
                    <div
                      className="glaze-clip-inner"
                      ref={(el) => {
                        innerRefs.current[idx] = el;
                      }}
                    >
                      <div
                        className={`glaze-tile glaze-tile-${idx}`}
                        ref={(el) => {
                          tileRefs.current[idx] = el;
                        }}
                      >
                        <canvas
                          ref={(el) => {
                            tileCanvasRefs.current[idx] = el;
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="glaze-playhead" ref={playheadRef}>
                <div className="glaze-playhead-pill" ref={playheadPillRef}>
                  00:02.40
                </div>
              </div>
            </div>
          </div>

          <div className="glaze-statement-block" id="glaze-statement">
            <h2 className="glaze-statement-heading" ref={statementHeadingRef}>
              Glaze{" "}
              <span
                className="glaze-slot"
                ref={(el) => {
                  sentenceSlotRefs.current[0] = el;
                }}
              />{" "}
              is the first video{" "}
              <span
                className="glaze-slot"
                ref={(el) => {
                  sentenceSlotRefs.current[1] = el;
                }}
              />{" "}
              editor where creatives can{" "}
              <span
                className="glaze-slot"
                ref={(el) => {
                  sentenceSlotRefs.current[2] = el;
                }}
              />{" "}
              build and remix{" "}
              <span
                className="glaze-slot"
                ref={(el) => {
                  sentenceSlotRefs.current[3] = el;
                }}
              />{" "}
              custom design tools{" "}
              <span
                className="glaze-slot"
                ref={(el) => {
                  sentenceSlotRefs.current[4] = el;
                }}
              />{" "}
              right on timeline.
            </h2>
          </div>

          <div className="glaze-timeline-spacer" />
        </section>
      </main>
    </div>
  );
}

export default GlazeLanding;