"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

interface DatasetPreset {
  id: string;
  label: string;
  metricBadge: string;
  metricSub: string;
  heights: number[];
  defaultActive: number;
}

const DATASETS: DatasetPreset[] = [
  {
    id: "velocity",
    label: "Velocity",
    metricBadge: "+148%",
    metricSub: "PEAK VELOCITY",
    heights: [0.68, 1.04, 1.38, 1.72, 2.08, 2.95, 2.42],
    defaultActive: 5, // Q6
  },
  {
    id: "revenue",
    label: "ARR Growth",
    metricBadge: "$4.2M",
    metricSub: "NET RUN RATE",
    heights: [0.82, 1.15, 1.48, 1.92, 2.45, 2.32, 3.05],
    defaultActive: 6, // Q7
  },
  {
    id: "throughput",
    label: "Throughput",
    metricBadge: "99.94%",
    metricSub: "EDGE SLA",
    heights: [1.1, 1.32, 1.56, 2.24, 2.75, 2.45, 2.68],
    defaultActive: 4, // Q5
  },
];

const QUARTERS = ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7"];

interface BarOverlayPos {
  idx: number;
  labelX: number;
  labelY: number;
  topX: number;
  topY: number;
}

function createCrystalFaceTexture(mode: "active" | "smoke" | "crystal", side: "front" | "side" | "top"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext("2d")!;

  if (side === "top") {
    const g = ctx.createLinearGradient(0, 0, 128, 256);
    if (mode === "active") {
      g.addColorStop(0, "#E0F7FF");
      g.addColorStop(0.55, "#A5F3FC");
      g.addColorStop(1, "#FEF08A");
    } else if (mode === "smoke") {
      g.addColorStop(0, "#C7C4BC");
      g.addColorStop(1, "#9E9B94");
    } else {
      g.addColorStop(0, "#FFFFFF");
      g.addColorStop(1, "#E4E2DC");
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 256);
  } else {
    const g = ctx.createLinearGradient(0, 256, 0, 0);
    if (mode === "active") {
      // Glowing molten amber-gold base transitioning into luminous crystal cyan top
      g.addColorStop(0.0, side === "front" ? "#EA580C" : "#C2410C");
      g.addColorStop(0.32, side === "front" ? "#F59E0B" : "#D97706");
      g.addColorStop(0.58, "#FDE047");
      g.addColorStop(0.78, side === "front" ? "#22D3EE" : "#0891B2");
      g.addColorStop(1.0, side === "front" ? "#CFFAFE" : "#67E8F9");
    } else if (mode === "smoke") {
      // Sleek architectural smoked crystal (high contrast against warm-alabaster grid)
      g.addColorStop(0.0, side === "front" ? "#6D6A63" : "#4E4B45");
      g.addColorStop(0.5, side === "front" ? "#9C9890" : "#76726B");
      g.addColorStop(1.0, side === "front" ? "#D0CDC6" : "#A29E96");
    } else {
      // Translucent architectural frosted-silver crystal
      g.addColorStop(0.0, side === "front" ? "#9E9A92" : "#7B7770");
      g.addColorStop(0.55, side === "front" ? "#D5D2CA" : "#ABA79E");
      g.addColorStop(1.0, side === "front" ? "#F5F4F0" : "#DCD9D0");
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 256);

    // Specular beveled vertical crystal glint along left/right glass wall
    const spec = ctx.createLinearGradient(0, 0, 128, 0);
    spec.addColorStop(0.0, "rgba(255,255,255,0.42)");
    spec.addColorStop(0.14, "rgba(255,255,255,0.08)");
    spec.addColorStop(0.75, "rgba(255,255,255,0.0)");
    spec.addColorStop(0.92, "rgba(255,255,255,0.36)");
    spec.addColorStop(1.0, "rgba(255,255,255,0.55)");
    ctx.fillStyle = spec;
    ctx.fillRect(0, 0, 128, 256);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCausticStreakTexture(active: boolean): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 64, 256, 64);
  if (active) {
    grad.addColorStop(0.0, "rgba(234, 88, 12, 0.88)");
    grad.addColorStop(0.28, "rgba(245, 158, 11, 0.72)");
    grad.addColorStop(0.58, "rgba(6, 182, 212, 0.65)");
    grad.addColorStop(1.0, "rgba(246, 245, 242, 0.0)");
  } else {
    grad.addColorStop(0.0, "rgba(85, 82, 76, 0.42)");
    grad.addColorStop(0.55, "rgba(105, 102, 95, 0.18)");
    grad.addColorStop(1.0, "rgba(246, 245, 242, 0.0)");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 128);
  return new THREE.CanvasTexture(c);
}

export function CrystalElevationDataviz(): React.ReactElement {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [presetId, setPresetId] = useState<string>("velocity");
  const [activeIdx, setActiveIdx] = useState<number>(5);
  const [positions, setPositions] = useState<BarOverlayPos[]>([]);
  const [stageSize, setStageSize] = useState<{ w: number; h: number }>({ w: 1228, h: 618 });

  const preset = DATASETS.find((d) => d.id === presetId) ?? DATASETS[0];

  const simRef = useRef({
    targetHeights: [...DATASETS[0].heights],
    curHeights: [...DATASETS[0].heights],
    activeIdx: 5,
  });

  useEffect(() => {
    simRef.current.targetHeights = [...preset.heights];
  }, [preset]);

  useEffect(() => {
    simRef.current.activeIdx = activeIdx;
  }, [activeIdx]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 1228;
    const height = container.clientHeight || 618;
    setStageSize({ w: width, h: height });

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf6f5f2);

    const aspect = width / height;
    const frustum = 5.2;
    const camera = new THREE.OrthographicCamera(
      (-frustum * aspect) / 2,
      (frustum * aspect) / 2,
      frustum / 2,
      -frustum / 2,
      0.1,
      50
    );
    camera.position.set(6.2, 5.1, 7.6);
    camera.lookAt(0.25, 0.9, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    // Fine precision blueprint grid floor
    const grid = new THREE.GridHelper(20, 34, 0xd8d3c9, 0xe6e2d9);
    grid.position.y = 0;
    scene.add(grid);

    const texSets = {
      active: [
        createCrystalFaceTexture("active", "side"), // +x
        createCrystalFaceTexture("active", "side"), // -x
        createCrystalFaceTexture("active", "top"), // +y
        createCrystalFaceTexture("active", "top"), // -y
        createCrystalFaceTexture("active", "front"), // +z
        createCrystalFaceTexture("active", "front"), // -z
      ],
      smoke: [
        createCrystalFaceTexture("smoke", "side"),
        createCrystalFaceTexture("smoke", "side"),
        createCrystalFaceTexture("smoke", "top"),
        createCrystalFaceTexture("smoke", "top"),
        createCrystalFaceTexture("smoke", "front"),
        createCrystalFaceTexture("smoke", "front"),
      ],
      crystal: [
        createCrystalFaceTexture("crystal", "side"),
        createCrystalFaceTexture("crystal", "side"),
        createCrystalFaceTexture("crystal", "top"),
        createCrystalFaceTexture("crystal", "top"),
        createCrystalFaceTexture("crystal", "front"),
        createCrystalFaceTexture("crystal", "front"),
      ],
    };

    const activeCausticTex = createCausticStreakTexture(true);
    const passiveCausticTex = createCausticStreakTexture(false);

    const colWidth = 0.56;
    const spacing = 0.94;
    const startX = -((QUARTERS.length - 1) * spacing) / 2;

    const barShellGeo = new THREE.BoxGeometry(colWidth, 1, colWidth);
    const edgeGeo = new THREE.EdgesGeometry(barShellGeo);
    const streakGeo = new THREE.PlaneGeometry(1.9, 0.52);

    const barMeshes: Array<{
      group: THREE.Group;
      faceMats: THREE.MeshBasicMaterial[];
      edges: THREE.LineSegments;
      edgeMat: THREE.LineBasicMaterial;
      streak: THREE.Mesh;
      streakMat: THREE.MeshBasicMaterial;
      isSmoke: boolean;
      appliedMode: string;
      x: number;
    }> = [];

    for (let i = 0; i < QUARTERS.length; i++) {
      const x = startX + i * spacing;
      const group = new THREE.Group();
      group.position.set(x, 0, 0);
      scene.add(group);

      const isSmoke = i === 3;
      const mode: "active" | "smoke" | "crystal" =
        i === simRef.current.activeIdx ? "active" : isSmoke ? "smoke" : "crystal";

      const faceMats = texSets[mode].map(
        (tex) =>
          new THREE.MeshBasicMaterial({
            map: tex,
            transparent: true,
            opacity: mode === "active" ? 0.92 : 0.84,
          })
      );

      const shell = new THREE.Mesh(barShellGeo, faceMats);
      shell.position.y = 0.5;
      group.add(shell);

      const edgeMat = new THREE.LineBasicMaterial({
        color: mode === "active" ? 0xffffff : 0xf4f4f5,
        transparent: true,
        opacity: mode === "active" ? 0.98 : 0.65,
      });
      const edges = new THREE.LineSegments(edgeGeo, edgeMat);
      edges.position.y = 0.5;
      group.add(edges);

      const streakMat = new THREE.MeshBasicMaterial({
        map: mode === "active" ? activeCausticTex : passiveCausticTex,
        transparent: true,
        depthWrite: false,
        opacity: mode === "active" ? 0.95 : 0.72,
      });
      const streak = new THREE.Mesh(streakGeo, streakMat);
      streak.rotation.x = -Math.PI / 2;
      streak.rotation.z = -0.34;
      streak.position.set(x + 0.78, 0.005, 0.28);
      scene.add(streak);

      barMeshes.push({
        group,
        faceMats,
        edges,
        edgeMat,
        streak,
        streakMat,
        isSmoke,
        appliedMode: mode,
        x,
      });
    }

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1228;
      const h = container.clientHeight || 618;
      setStageSize({ w, h });
      const a = w / h;
      camera.left = (-frustum * a) / 2;
      camera.right = (frustum * a) / 2;
      camera.top = frustum / 2;
      camera.bottom = -frustum / 2;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    let raf = 0;
    let prev = performance.now();
    const projV = new THREE.Vector3();

    const animate = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;
      const sim = simRef.current;

      const cw = container.clientWidth || width;
      const ch = container.clientHeight || height;
      const nextPos: BarOverlayPos[] = [];

      for (let i = 0; i < barMeshes.length; i++) {
        const b = barMeshes[i];
        sim.curHeights[i] += (sim.targetHeights[i] - sim.curHeights[i]) * Math.min(1, dt * 8.5);
        const hVal = sim.curHeights[i];
        const desiredMode: "active" | "smoke" | "crystal" =
          i === sim.activeIdx ? "active" : b.isSmoke ? "smoke" : "crystal";

        b.group.scale.y = hVal;

        if (b.appliedMode !== desiredMode) {
          b.appliedMode = desiredMode;
          b.faceMats.forEach((m, fIdx) => {
            m.map = texSets[desiredMode][fIdx];
            m.opacity = desiredMode === "active" ? 0.92 : 0.84;
            m.needsUpdate = true;
          });
          b.edgeMat.color.setHex(desiredMode === "active" ? 0xffffff : 0xf4f4f5);
          b.edgeMat.opacity = desiredMode === "active" ? 0.98 : 0.65;
          b.streakMat.map = desiredMode === "active" ? activeCausticTex : passiveCausticTex;
          b.streakMat.opacity = desiredMode === "active" ? 0.95 : 0.72;
          b.streakMat.needsUpdate = true;
        }

        b.streak.scale.x = 0.65 + hVal * 0.28;

        projV.set(b.x, 0, 0.62).project(camera);
        const lx = (projV.x * 0.5 + 0.5) * cw;
        const ly = (-projV.y * 0.5 + 0.5) * ch;

        projV.set(b.x, hVal, 0).project(camera);
        const tx = (projV.x * 0.5 + 0.5) * cw;
        const ty = (-projV.y * 0.5 + 0.5) * ch;

        nextPos.push({ idx: i, labelX: lx, labelY: ly, topX: tx, topY: ty });
      }

      renderer.render(scene, camera);
      setPositions(nextPos);
      raf = requestAnimationFrame(animate);
    };

    raf = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      Object.values(texSets)
        .flat()
        .forEach((t) => t.dispose());
      activeCausticTex.dispose();
      passiveCausticTex.dispose();
      barShellGeo.dispose();
      edgeGeo.dispose();
      streakGeo.dispose();
      barMeshes.forEach((b) => {
        b.faceMats.forEach((m) => m.dispose());
        b.edgeMat.dispose();
        b.streakMat.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  const activeBar = positions[activeIdx];
  const calloutX = stageSize.w - 170;
  const calloutY = 98;

  return (
    <div className="relative h-[620px] w-full overflow-hidden rounded-3xl border border-black/10 bg-[#F6F5F2] shadow-2xl select-none">
      <div ref={mountRef} className="absolute inset-0" />

      <div className="pointer-events-none absolute top-6 left-8 z-20 flex items-center gap-4">
        <span className="font-mono text-[12px] font-semibold tracking-[0.14em] text-zinc-900">
          MOMENTUM // CRYSTAL TELEMETRY
        </span>
        <span className="hidden h-px w-48 bg-zinc-400/50 md:block" />
      </div>

      <div className="pointer-events-auto absolute bottom-5 left-8 z-30 flex items-center gap-1.5 rounded-full border border-black/10 bg-white/80 p-1 shadow-sm backdrop-blur-md">
        {DATASETS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => {
              setPresetId(d.id);
              setActiveIdx(d.defaultActive);
            }}
            className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-medium transition ${
              presetId === d.id ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-black/5"
            }`}
          >
            {d.label}
          </button>
        ))}
      </div>

      <svg
        viewBox={`0 0 ${stageSize.w} ${stageSize.h}`}
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      >
        {activeBar && (
          <g>
            <polyline
              fill="none"
              stroke="#18181B"
              strokeWidth="1.35"
              points={`${activeBar.topX},${activeBar.topY} ${calloutX - 72},${calloutY} ${calloutX + 120},${calloutY}`}
            />
            <circle cx={activeBar.topX} cy={activeBar.topY} r={3.5} fill="#18181B" />
          </g>
        )}
      </svg>

      <div className="pointer-events-none absolute top-7 right-9 z-20 text-right">
        <div className="font-sans text-[42px] leading-none font-normal tracking-tight text-zinc-950">
          {preset.metricBadge}
        </div>
        <div className="mt-2 font-mono text-[10.5px] font-semibold tracking-[0.14em] text-zinc-700 uppercase">
          {preset.metricSub} · {QUARTERS[activeIdx]}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 z-30">
        {positions.map((pos) => {
          const isAct = pos.idx === activeIdx;
          return (
            <React.Fragment key={QUARTERS[pos.idx]}>
              <button
                type="button"
                aria-label={`Select ${QUARTERS[pos.idx]}`}
                onMouseEnter={() => setActiveIdx(pos.idx)}
                onClick={() => setActiveIdx(pos.idx)}
                style={{
                  left: pos.topX - 28,
                  top: Math.min(pos.topY - 12, pos.labelY - 80),
                  width: 56,
                  height: Math.max(70, pos.labelY - pos.topY + 28),
                }}
                className="pointer-events-auto absolute cursor-pointer bg-transparent focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setActiveIdx(pos.idx)}
                style={{
                  left: pos.labelX,
                  top: pos.labelY,
                  transform: "translate(-50%, 6px)",
                }}
                className={`pointer-events-auto absolute cursor-pointer rounded-md px-2 py-0.5 font-mono text-[12px] transition ${
                  isAct ? "bg-zinc-900 font-bold text-white" : "font-medium text-zinc-700 hover:bg-black/5"
                }`}
              >
                {QUARTERS[pos.idx]}
              </button>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

export default CrystalElevationDataviz;