"use client";

import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export interface PaperFoldSectionProps {
  ceoRole?: string;
  companyName?: string;
  className?: string;
}

/**
 * GLSL Vertex Shader: Implements a 2-fold inside letter animation that opens 2 times.
 * - Top Panel (pos.y >= c1): Flat and upright at the top.
 * - Middle Panel (c2 <= pos.y < c1): Hinged at Crease 1 (c1), folds inside over Top Panel.
 *   Acts as outer cover flap when folded (highest Z, blank back facing camera).
 *   OPEN 1: Swings forward (+Z towards viewer) and downwards around Crease 1.
 * - Bottom Panel (pos.y < c2): Hinged at Crease 2 (c2), folds inside over Middle Panel.
 *   Sandwiched between Top and Middle when folded.
 *   OPEN 2: Swings forward (+Z towards viewer) and downwards around Crease 2.
 */
export const vertexShader = `
uniform float uProgress;
uniform float uFold1;      // 1.0 (folded inside) -> 0.0 (open flat) for Fold 1
uniform float uFold2;      // 1.0 (folded inside) -> 0.0 (open flat) for Fold 2
uniform vec2 uPaperSize;   // width, height

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldPos;
varying float vCreaseDist;

const float PI = 3.14159265358979323846;

void main() {
    vUv = uv;
    vec3 pos = position;
    vec3 norm = normal;

    float h = uPaperSize.y;
    float L = h / 3.0;   // Height of each third
    float c1 = h / 6.0;  // Upper crease line (+H/6)
    float c2 = -h / 6.0; // Lower crease line (-H/6)

    // Fold angles (from ~178 deg when folded inside to 0 deg when flat open)
    float theta1 = uFold1 * 3.10;
    float theta2 = uFold2 * 3.10;

    // Strict physical layer offsets:
    // When folded: Middle Panel is the outer front cover (z = +0.030).
    // Bottom Panel is tucked inside between Top (z = 0) and Middle (z = +0.015).
    float midThickness = 0.030 * uFold1;
    float botThickness = 0.015 * uFold2;

    // 1. TOP PANEL (pos.y >= c1): Flat and upright at the top
    if (pos.y >= c1) {
        norm = normal;
        pos.z = 0.0;
    }
    // 2. MIDDLE PANEL (c2 <= pos.y < c1): Outer cover flap
    else if (pos.y >= c2) {
        float d1 = c1 - pos.y;
        float cos1 = cos(theta1);
        float sin1 = sin(theta1);

        pos.y = c1 - d1 * cos1;
        pos.z = d1 * sin1 + midThickness;

        norm.x = normal.x;
        norm.y = sin1;
        norm.z = cos1;
    }
    // 3. BOTTOM PANEL (pos.y < c2): Tucked inside flap
    else {
        float d2 = c2 - pos.y;
        float totalAngle = theta1 + theta2;

        float cos1 = cos(theta1);
        float sin1 = sin(theta1);
        float cosTot = cos(totalAngle);
        float sinTot = sin(totalAngle);

        pos.y = c1 - L * cos1 - d2 * cosTot;
        pos.z = L * sin1 + d2 * sinTot + botThickness;

        norm.x = normal.x;
        norm.y = sinTot;
        norm.z = cosTot;
    }

    // Distance to nearest fold crease for soft contact shadows
    float dist1 = abs(position.y - c1);
    float dist2 = abs(position.y - c2);
    vCreaseDist = min(dist1, dist2);

    // Subtle tactile paper curl at edges
    float curl = sin(position.x * 2.5) * cos(position.y * 2.0) * 0.003 * (1.0 - uProgress);
    pos.z += curl;

    vNormal = normalize(normalMatrix * norm);
    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;

    gl_Position = projectionMatrix * viewMatrix * worldPos;
}
`;

/**
 * GLSL Front Fragment Shader: Clean high-key editorial stationery.
 */
export const frontFragmentShader = `
vec4 renderFront(sampler2D frontTex, vec2 uv, vec3 normal, vec3 worldPos, float creaseDist, vec3 lightPos) {
    vec4 texColor = texture2D(frontTex, uv);

    vec3 N = normalize(normal);
    vec3 L = normalize(vec3(0.4, 0.8, 2.5));

    // High-key paper lighting (always bright, warm, and legible; never ash grey)
    float diff = max(dot(N, L), 0.0);
    float paperLight = diff * 0.08 + 0.94;

    // Subtle soft ambient occlusion along the fold creases
    float creaseShadow = smoothstep(0.0, 0.12, creaseDist);
    float foldAO = mix(0.88, 1.0, creaseShadow);

    vec3 color = texColor.rgb * paperLight * foldAO;
    return vec4(color, texColor.a);
}
`;

/**
 * GLSL Back Fragment Shader: Clean tactile stationery back face.
 */
export const backFragmentShader = `
vec4 renderBack(sampler2D backTex, vec2 uv, vec3 normal, vec3 worldPos, float creaseDist, vec3 lightPos) {
    vec2 backUv = vec2(1.0 - uv.x, uv.y);
    vec4 texColor = texture2D(backTex, backUv);

    vec3 N = normalize(-normal);
    vec3 L = normalize(vec3(0.4, 0.8, 2.5));

    float diff = max(dot(N, L), 0.0);
    float paperLight = diff * 0.08 + 0.94;

    float creaseShadow = smoothstep(0.0, 0.11, creaseDist);
    float foldAO = mix(0.88, 1.0, creaseShadow);

    vec3 color = texColor.rgb * paperLight * foldAO;
    return vec4(color, texColor.a);
}
`;

/**
 * Unified double-sided fragment shader selecting front or back pass via gl_FrontFacing
 */
const mainFragmentShader = `
uniform sampler2D uFrontTexture;
uniform sampler2D uBackTexture;
uniform vec3 uLightPos;
uniform float uProgress;
uniform float uFold1;
uniform float uFold2;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vWorldPos;
varying float vCreaseDist;

${frontFragmentShader}
${backFragmentShader}

void main() {
    bool isFront = gl_FrontFacing;

    // Safety guard: In Three.js PlaneGeometry, vUv.y < 0.333 is the BOTTOM panel (pos.y < c2).
    // When the bottom panel is folded inside (uFold2 > 0.15 and uFold1 > 0.15),
    // ensure its front-facing text is never rendered on the outside of the folded paper.
    if (isFront && vUv.y < 0.333 && uFold2 > 0.15 && uFold1 > 0.15) {
        isFront = false;
    }

    if (isFront) {
        gl_FragColor = renderFront(uFrontTexture, vUv, vNormal, vWorldPos, vCreaseDist, uLightPos);
    } else {
        gl_FragColor = renderBack(uBackTexture, vUv, vNormal, vWorldPos, vCreaseDist, uLightPos);
    }
}
`;

const PAPER_WIDTH = 2.4;
const PAPER_HEIGHT = 3.4;

export function PaperFoldSection({
  ceoRole = "Executive Director",
  companyName = "Studio & Partners",
  className = "",
}: PaperFoldSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    // Mathematical Responsive Framing Helper:
    // Computes camera distance Z so the paper (2.4 x 3.4) is framed with optimal safe margins
    // on ANY device (mobile portrait, mobile landscape, tablet, desktop, ultra-wide).
    const getResponsiveZ = (w: number, h: number, fov: number): number => {
      const aspect = w / h;
      const vFovRad = (fov * Math.PI) / 180;
      const tanHalfFov = Math.tan(vFovRad / 2);

      const isPortrait = aspect < 1.0;
      // In portrait (mobile/tablet), allow paper to comfortably fill width with safe side margins
      const maxFillRatioX = isPortrait ? (w < 480 ? 0.88 : 0.82) : 0.85;
      // In landscape (desktops/laptops/landscape mobile), allow paper to comfortably fit viewport height
      const maxFillRatioY = isPortrait ? 0.82 : 0.76;

      const zWidth = (PAPER_WIDTH / maxFillRatioX) / (2 * tanHalfFov * aspect);
      const zHeight = (PAPER_HEIGHT / maxFillRatioY) / (2 * tanHalfFov);

      return Math.max(zWidth, zHeight);
    };

    // 1. Scene, Camera, Renderer Setup
    const scene = new THREE.Scene();
    const initialW = container.clientWidth || window.innerWidth;
    const initialH = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(
      42,
      initialW / initialH,
      0.1,
      100
    );
    camera.position.set(0, 0, getResponsiveZ(initialW, initialH, 42));

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(initialW, initialH);

    // 2. High-Resolution Canvas Texture Generation for Front & Back
    const frontCanvas = document.createElement("canvas");
    frontCanvas.width = 1400;
    frontCanvas.height = 2000;
    const fctx = frontCanvas.getContext("2d");

    const backCanvas = document.createElement("canvas");
    backCanvas.width = 1400;
    backCanvas.height = 2000;
    const bctx = backCanvas.getContext("2d");

    const frontTexture = new THREE.CanvasTexture(frontCanvas);
    frontTexture.colorSpace = THREE.SRGBColorSpace;
    frontTexture.generateMipmaps = true;
    frontTexture.minFilter = THREE.LinearMipmapLinearFilter;

    const backTexture = new THREE.CanvasTexture(backCanvas);
    backTexture.colorSpace = THREE.SRGBColorSpace;
    backTexture.generateMipmaps = true;
    backTexture.minFilter = THREE.LinearMipmapLinearFilter;

    // Helper: Wrap text on canvas with high typographic precision
    const drawWrappedText = (
      ctx: CanvasRenderingContext2D,
      text: string,
      x: number,
      y: number,
      maxWidth: number,
      lineHeight: number
    ): number => {
      const words = text.split(" ");
      let currentLine = "";
      let currentY = y;

      for (let i = 0; i < words.length; i++) {
        const testLine = currentLine + words[i] + " ";
        const metrics = ctx.measureText(testLine);
        if (metrics.width > maxWidth && i > 0) {
          ctx.fillText(currentLine.trim(), x, currentY);
          currentLine = words[i] + " ";
          currentY += lineHeight;
        } else {
          currentLine = testLine;
        }
      }
      if (currentLine) {
        ctx.fillText(currentLine.trim(), x, currentY);
        currentY += lineHeight;
      }
      return currentY;
    };

    // Helper: Procedural subtle paper fiber noise
    const applyPaperTexture = (
      ctx: CanvasRenderingContext2D,
      w: number,
      h: number,
      baseColor: string
    ) => {
      ctx.fillStyle = baseColor;
      ctx.fillRect(0, 0, w, h);

      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const noise = (Math.random() - 0.5) * 6;
        data[i] = Math.min(255, Math.max(0, data[i] + noise));
        data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise));
        data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise));
      }
      ctx.putImageData(imgData, 0, 0);

      ctx.strokeStyle = "rgba(0, 0, 0, 0.035)";
      ctx.lineWidth = 1;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(80, h / 3);
      ctx.lineTo(w - 80, h / 3);
      ctx.moveTo(80, (h * 2) / 3);
      ctx.lineTo(w - 80, (h * 2) / 3);
      ctx.stroke();
      ctx.setLineDash([]);
    };

    if (bctx) {
      applyPaperTexture(bctx, 1400, 2000, "#F7F5F0");
      backTexture.needsUpdate = true;
    }

    const renderFrontContent = () => {
      if (!fctx) return;
      applyPaperTexture(fctx, 1400, 2000, "#FBF9F5");

      const startX = 180;
      const maxWidth = 1040;
      const bodyLineHeight = 54;
      const paragraphMargin = 42;

      // Heading: Lorem Ipsum
      fctx.textAlign = "left";
      fctx.fillStyle = "#181818";
      fctx.font = "italic 46px 'Georgia', 'Newsreader', 'Times New Roman', serif";
      fctx.fillText("Lorem Ipsum Dolor", startX, 190);

      // Salutation
      fctx.font = "400 34px 'Georgia', 'Newsreader', 'Times New Roman', serif";
      fctx.fillStyle = "#222222";
      fctx.fillText("Lorem ipsum dolor sit amet,", startX, 260);

      fctx.font = "400 34px 'Georgia', 'Newsreader', 'Times New Roman', serif";
      fctx.fillStyle = "#181818";

      let cursorY = 340;

      // Paragraph 1
      cursorY =
        drawWrappedText(
          fctx,
          "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer nec odio. Praesent libero. Sed cursus ante dapibus diam. Sed nisi. Nulla quis sem at nibh elementum imperdiet. Duis sagittis ipsum. Praesent mauris. Fusce nec tellus sed augue semper porta. Mauris massa. Vestibulum lacinia arcu eget nulla.",
          startX,
          cursorY,
          maxWidth,
          bodyLineHeight
        ) + paragraphMargin;

      // Paragraph 2
      cursorY =
        drawWrappedText(
          fctx,
          "Class aptent taciti sociosqu ad litora torquent per conubia nostra, per inceptos himenaeos. Curabitur sodales ligula in libero. Sed dignissim lacinia nunc. Curabitur tortor. Pellentesque nibh. Aenean quam. In scelerisque sem at dolor. Maecenas mattis. Sed convallis tristique sem. Proin ut ligula vel nunc egestas porttitor.",
          startX,
          cursorY,
          maxWidth,
          bodyLineHeight
        ) + paragraphMargin;

      // Paragraph 3
      cursorY =
        drawWrappedText(
          fctx,
          "Morbi lectus risus, iaculis vel, suscipit quis, luctus non, massa. Fusce ac turpis quis ligula lacinia aliquet. Mauris ipsum. Nulla metus metus, ullamcorper vel, tincidunt sed, euismod in, nibh. Quisque volutpat condimentum velit.",
          startX,
          cursorY,
          maxWidth,
          bodyLineHeight
        ) + paragraphMargin;

      // Paragraph 4
      cursorY =
        drawWrappedText(
          fctx,
          "Nam nec ante. Sed lacinia, urna non tincidunt mattis, tortor neque adipiscing diam, a cursus ipsum ante quis turpis. Nulla facilisi. Ut fringilla. Suspendisse potenti.",
          startX,
          cursorY,
          maxWidth,
          bodyLineHeight
        );

      const signOffY = Math.max(cursorY + 60, 1680);
      fctx.font = "bold 27px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      fctx.fillStyle = "#181818";
      fctx.fillText(ceoRole, startX, signOffY);

      fctx.font = "600 22px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
      fctx.fillStyle = "rgba(24, 24, 24, 0.65)";
      fctx.fillText(companyName, startX, signOffY + 36);

      frontTexture.needsUpdate = true;
    };

    renderFrontContent();

    // 3. 3D Plane Mesh & Shader Material
    const paperW = PAPER_WIDTH;
    const paperH = PAPER_HEIGHT;
    const geometry = new THREE.PlaneGeometry(paperW, paperH, 48, 160);

    const uniforms = {
      uProgress: { value: 0.0 },
      uFold1: { value: 1.0 }, // 1.0 = folded inside, 0.0 = open flat
      uFold2: { value: 1.0 }, // 1.0 = folded inside, 0.0 = open flat
      uPaperSize: { value: new THREE.Vector2(paperW, paperH) },
      uFrontTexture: { value: frontTexture },
      uBackTexture: { value: backTexture },
      uLightPos: { value: new THREE.Vector3(1.2, 2.5, 4.0) },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader: mainFragmentShader,
      uniforms,
      side: THREE.DoubleSide,
      transparent: false,
      depthWrite: true,
      depthTest: true,
      wireframe: false,
    });

    const paperMesh = new THREE.Mesh(geometry, material);
    scene.add(paperMesh);

    // Initial folded position: centered on folded upper-third
    paperMesh.position.y = -0.95;
    paperMesh.rotation.x = 0.12;
    paperMesh.rotation.y = -0.06;
    paperMesh.rotation.z = 0.02;

    // 4. GSAP ScrollTrigger Scrubbing: Classic Standalone Pinning
    let animationFrameId: number;
    const render = () => {
      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(render);
    };
    render();

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top top",
        end: () => `+=${Math.round(window.innerHeight * 2.2)}`,
        pin: true,
        scrub: 1.0,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;

          // OPEN 1: Fold 1 (Middle section) opens forward & down (0.05 -> 0.52)
          const p1 = Math.max(0, Math.min(1, (p - 0.05) / 0.47));
          const fold1Val = 1.0 - gsap.parseEase("power2.inOut")(p1);
          uniforms.uFold1.value = fold1Val;

          // OPEN 2: Fold 2 (Bottom section) opens forward & down (0.48 -> 0.92)
          const p2 = Math.max(0, Math.min(1, (p - 0.48) / 0.44));
          const fold2Val = 1.0 - gsap.parseEase("power2.inOut")(p2);
          uniforms.uFold2.value = fold2Val;

          uniforms.uProgress.value = p;

          // Smoothly shift vertical position from folded upper-third to centered
          paperMesh.position.y = THREE.MathUtils.lerp(-0.95, 0.0, p);

          // Smooth paper rotation toward true flat reading angle
          paperMesh.rotation.x = THREE.MathUtils.lerp(0.12, 0.0, p);
          paperMesh.rotation.y = THREE.MathUtils.lerp(-0.06, 0.0, p);
          paperMesh.rotation.z = THREE.MathUtils.lerp(0.02, 0.0, p);


        },
      });
    }, containerRef);

    let lastW = container.clientWidth;
    let lastH = container.clientHeight;

    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;

      const widthChanged = Math.abs(w - lastW) > 2;
      const heightChanged = Math.abs(h - lastH) > 60; // Ignore mobile address bar jitter

      camera.aspect = w / h;
      camera.position.z = getResponsiveZ(w, h, camera.fov);
      camera.updateProjectionMatrix();

      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(w, h);

      if (widthChanged || heightChanged) {
        lastW = w;
        lastH = h;
        ScrollTrigger.refresh();
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize();

    // Hook Lenis scroll to ScrollTrigger for synchronized momentum across touch and wheel
    const lenis = (window as unknown as { lenis?: { on: (event: string, cb: () => void) => void; off: (event: string, cb: () => void) => void; resize: () => void } }).lenis;
    if (lenis?.on) {
      lenis.on("scroll", ScrollTrigger.update);
    }

    setTimeout(() => {
      ScrollTrigger.refresh();
      lenis?.resize();
    }, 200);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      if (lenis?.off) {
        lenis.off("scroll", ScrollTrigger.update);
      }
      ctx.revert();
      geometry.dispose();
      material.dispose();
      frontTexture.dispose();
      backTexture.dispose();

      renderer.dispose();
    };
  }, [ceoRole, companyName]);

  return (
    <section
      ref={containerRef}
      className={`relative w-full h-screen h-[100dvh] bg-[#ECEAE5] overflow-hidden flex items-center justify-center select-none touch-pan-y ${className}`}
    >
      <canvas
        ref={canvasRef}
        className="relative z-10 w-full h-full outline-none touch-pan-y"
      />
    </section>
  );
}

export default PaperFoldSection;
