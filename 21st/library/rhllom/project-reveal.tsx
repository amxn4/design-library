"use client";

import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  type ReactNode,
  type CSSProperties,
} from "react";

// ─── Component Props ──────────────────────────────────────────────────────────

export interface ShutterRevealProps {
  revealContent?: ReactNode;
  children?: ReactNode;
  heroContent?: ReactNode;
  eyebrow?: string;
  title?: ReactNode;
  description?: string;
  accentColor?: string;
  shutterTint?: string;
  borderRadius?: number;
  revealDistance?: string | number;
  className?: string;
  onFullyOpen?: () => void;
  onFullyClosed?: () => void;
  onProgress?: (progress: number) => void;
}

// ─── Mathematical Clip-Path Generator ─────────────────────────────────────────

function getCoverClipPath(p: number): string {
  if (p <= 0.0001) {
    return "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)";
  }
  if (p >= 0.999) {
    return "polygon(0% 0%, 0% 0%, 0% 0%)";
  }

  const C = 200 * (1 - p);
  const curv = 2.4;

  let P0: [number, number];
  let P4: [number, number];
  let CP: [number, number];

  if (C > 100) {
    P0 = [100, C - 100];
    P4 = [C - 100, 100];
    CP = [C / 2 - curv, C / 2 - curv];
  } else {
    P0 = [C, 0];
    P4 = [0, C];
    CP = [Math.max(0, C / 2 - curv), Math.max(0, C / 2 - curv)];
  }

  const P1: [number, number] = [
    P0[0] * 0.75 + CP[0] * 0.25,
    P0[1] * 0.75 + CP[1] * 0.25,
  ];
  const P2: [number, number] = [CP[0], CP[1]];
  const P3: [number, number] = [
    P4[0] * 0.75 + CP[0] * 0.25,
    P4[1] * 0.75 + CP[1] * 0.25,
  ];

  const steps = 14;
  const curvePts: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const mt2 = mt * mt;
    const mt3 = mt2 * mt;
    const mt4 = mt3 * mt;
    const t2 = t * t;
    const t3 = t2 * t;
    const t4 = t3 * t;

    const x =
      mt4 * P0[0] +
      4 * mt3 * t * P1[0] +
      6 * mt2 * t2 * P2[0] +
      4 * mt * t3 * P3[0] +
      t4 * P4[0];
    const y =
      mt4 * P0[1] +
      4 * mt3 * t * P1[1] +
      6 * mt2 * t2 * P2[1] +
      4 * mt * t3 * P3[1] +
      t4 * P4[1];

    curvePts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
  }

  if (C > 100) {
    return `polygon(0% 0%, 100% 0%, ${curvePts.join(", ")}, 0% 100%)`;
  }
  return `polygon(0% 0%, ${curvePts.join(", ")})`;
}

// ─── Component Styles ─────────────────────────────────────────────────────────

const SHUTTER_REVEAL_STYLES = `
:root {
  /* LIGHT: Warm Architectural Champagne & Ivory */
  --sr-page-bg:          #F5F3EF;
  --sr-surface:          #FAF9F6;
  --sr-surface-subtle:   #EFEBE5;
  
  --sr-shutter-base:     #EEE9E4;
  --sr-shutter-highlight:#FFFDFC;
  --sr-shutter-mid:      #E4DDD7;
  --sr-shutter-groove:   #C7B8B3;

  --sr-accent:           #A9575B;
  --sr-accent-soft:      rgba(169, 87, 91, 0.08);
  --sr-accent-border:    rgba(169, 87, 91, 0.22);

  --sr-text:             #181514;
  --sr-text-muted:       #756E68;

  --sr-border:           rgba(60, 45, 40, 0.12);
  --sr-radius:           14px;
}

.dark, [data-theme="dark"] {
  /* DARK: Warm Graphite, Anodized Charcoal & Muted Oxide Red */
  --sr-page-bg:          #11100F;
  --sr-surface:          #1A1715;
  --sr-surface-subtle:   #211D1B;

  --sr-shutter-base:     #211E1C;
  --sr-shutter-highlight:#514944;
  --sr-shutter-mid:      #1A1715;
  --sr-shutter-groove:   #0D0C0B;

  --sr-accent:           #B45C60;
  --sr-accent-soft:      rgba(180, 92, 96, 0.14);
  --sr-accent-border:    rgba(180, 92, 96, 0.28);

  --sr-text:             #F5F0EA;
  --sr-text-muted:       #A49B94;

  --sr-border:           rgba(255, 245, 235, 0.10);
  --sr-radius:           14px;
}

.sr-section {
  position: relative;
  width: 100%;
}

.sr-sticky {
  --expand: 0;
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: calc(28px * (1 - var(--expand, 0)));
  box-sizing: border-box;
  overflow: hidden;
}

.sr-frame {
  --expand: 0;
  position: relative;
  width: 100%;
  max-width: calc(1140px + (100% - 1140px) * var(--expand, 0));
  height: calc(clamp(480px, 62.5vw, 712px) + (100vh - clamp(480px, 62.5vw, 712px)) * var(--expand, 0));
  border-radius: calc(var(--sr-radius, 14px) * (1 - var(--expand, 0)));
  overflow: hidden;
  border: 1px solid var(--sr-border);
  background: var(--sr-shutter-base);
  box-shadow:
    0 0 0 1px rgba(255, 255, 255, 0.5) inset,
    0 4px 14px rgba(60, 45, 40, 0.04),
    0 20px 60px rgba(60, 45, 40, 0.07);
}

.dark .sr-frame, [data-theme="dark"] .sr-frame {
  border: 1px solid rgba(255, 245, 235, calc(0.10 * (1 - var(--expand, 0))));
  box-shadow:
    0 0 0 1px rgba(255, 245, 235, calc(0.04 * (1 - var(--expand, 0)))) inset,
    0 4px 16px rgba(0, 0, 0, calc(0.35 * (1 - var(--expand, 0)))),
    0 24px 64px rgba(0, 0, 0, calc(0.55 * (1 - var(--expand, 0))));
}

.sr-product {
  position: absolute;
  inset: 0;
  z-index: 0;
  overflow: hidden;
  border-radius: inherit;
}

.sr-product > * {
  width: 100%;
  height: 100%;
}

.sr-shadow {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  opacity: 0;
  will-change: opacity;
  --fp: 100%;
  --fa: 148deg;

  background:
    linear-gradient(
      var(--fa, 148deg),
      transparent 0%,
      transparent calc(var(--fp) - 0.2%),
      rgba(40, 30, 26, 0.28) var(--fp),
      rgba(40, 30, 26, 0.16) calc(var(--fp) + 1.2%),
      rgba(40, 30, 26, 0.07) calc(var(--fp) + 3.5%),
      transparent calc(var(--fp) + 6.5%),
      transparent 100%
    ),
    linear-gradient(
      var(--fa, 148deg),
      transparent 0%,
      transparent calc(var(--fp) - 0.5%),
      rgba(40, 30, 26, 0.12) calc(var(--fp) + 0.8%),
      rgba(40, 30, 26, 0.06) calc(var(--fp) + 4.5%),
      rgba(40, 30, 26, 0.02) calc(var(--fp) + 12%),
      transparent calc(var(--fp) + 20%),
      transparent 100%
    );
}

.dark .sr-shadow, [data-theme="dark"] .sr-shadow {
  background:
    linear-gradient(
      var(--fa, 148deg),
      transparent 0%,
      transparent calc(var(--fp) - 0.2%),
      rgba(0, 0, 0, 0.65) var(--fp),
      rgba(0, 0, 0, 0.40) calc(var(--fp) + 1.2%),
      rgba(0, 0, 0, 0.18) calc(var(--fp) + 3.5%),
      transparent calc(var(--fp) + 6.5%),
      transparent 100%
    );
}

/* ─── Light Mode Shutter Material (Warm Ivory / Champagne Metal) ─────────────── */

.sr-cover {
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: hidden;
  will-change: clip-path;
  user-select: none;
  border-radius: inherit;
  --fp: 100%;
  --fw: 3.0%;
  --fa: 148deg;

  background-color: var(--sr-shutter-base);
  background-image:
    linear-gradient(
      var(--fa, 148deg),
      transparent 0%,
      transparent calc(var(--fp) - var(--fw) * 3.4),
      rgba(255, 255, 255, 0.15) calc(var(--fp) - var(--fw) * 2.5),
      rgba(60, 45, 40, 0.12) calc(var(--fp) - var(--fw) * 1.8),
      rgba(60, 45, 40, 0.28) calc(var(--fp) - var(--fw) * 1.05),
      rgba(255, 253, 252, 0.60) calc(var(--fp) - var(--fw) * 0.70),
      rgba(255, 255, 255, 0.95) calc(var(--fp) - var(--fw) * 0.36),
      rgba(250, 247, 243, 0.85) calc(var(--fp) - var(--fw) * 0.12),
      rgba(60, 45, 40, 0.35) var(--fp),
      transparent calc(var(--fp) + 0.3%),
      transparent 100%
    ),
    repeating-linear-gradient(
      90deg,
      transparent 0px, transparent 2px,
      rgba(0, 0, 0, 0.015) 2px,
      rgba(255, 255, 255, 0.02) 3px,
      transparent 3px
    ),
    repeating-linear-gradient(
      180deg,
      transparent 0px, transparent 82px,
      rgba(60, 45, 40, 0.08) 82px,
      rgba(60, 45, 40, 0.14) 83.5px,
      rgba(255, 255, 255, 0.25) 84px,
      transparent 84px
    ),
    repeating-linear-gradient(
      180deg,
      #FFFDFC 0px,
      #FAF7F3 1.2px,
      #EEE8E2 3.5px,
      #E7DFD7 10px,
      #DFD6CE 18px,
      #D5CBC2 24.5px,
      rgba(169, 87, 91, 0.15) 25.5px,
      #C7B8B3 26.5px,
      rgba(60, 45, 40, 0.25) 27.2px,
      #EEE9E4 28px
    ),
    linear-gradient(
      135deg,
      rgba(255, 253, 252, 0.45) 0%,
      rgba(250, 247, 243, 0.20) 25%,
      transparent 55%,
      rgba(60, 45, 40, 0.06) 80%,
      rgba(60, 45, 40, 0.12) 100%
    );
}

.sr-cover::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  box-shadow:
    inset 16px 0 24px -8px rgba(60, 45, 40, 0.14),
    inset 2px 0 0 rgba(255, 255, 255, 0.6),
    inset -16px 0 24px -8px rgba(60, 45, 40, 0.14),
    inset -2px 0 0 rgba(255, 255, 255, 0.6),
    inset 0 3px 6px -1px rgba(60, 45, 40, 0.18),
    inset 0 1px 0 rgba(255, 255, 255, 0.8),
    inset 0 -3px 6px -1px rgba(60, 45, 40, 0.14);
}

/* ─── Dark Mode Shutter Material (Anodized Graphite Aluminum) ──────────────── */

.dark .sr-cover, [data-theme="dark"] .sr-cover {
  background-color: var(--sr-shutter-base);
  background-image:
    linear-gradient(
      var(--fa, 148deg),
      transparent 0%,
      transparent calc(var(--fp) - var(--fw) * 3.4),
      rgba(255, 255, 255, 0.04) calc(var(--fp) - var(--fw) * 2.5),
      rgba(0, 0, 0, 0.35) calc(var(--fp) - var(--fw) * 1.8),
      rgba(0, 0, 0, 0.65) calc(var(--fp) - var(--fw) * 1.05),
      rgba(255, 245, 235, 0.15) calc(var(--fp) - var(--fw) * 0.70),
      rgba(255, 245, 235, 0.35) calc(var(--fp) - var(--fw) * 0.36),
      rgba(255, 245, 235, 0.18) calc(var(--fp) - var(--fw) * 0.12),
      rgba(0, 0, 0, 0.55) var(--fp),
      transparent calc(var(--fp) + 0.3%),
      transparent 100%
    ),
    repeating-linear-gradient(
      90deg,
      transparent 0px, transparent 2px,
      rgba(255, 255, 255, 0.015) 2px,
      rgba(0, 0, 0, 0.04) 3px,
      transparent 3px
    ),
    repeating-linear-gradient(
      180deg,
      transparent 0px, transparent 82px,
      rgba(0, 0, 0, 0.45) 82px,
      rgba(0, 0, 0, 0.75) 83.5px,
      rgba(255, 245, 235, 0.06) 84px,
      transparent 84px
    ),
    repeating-linear-gradient(
      180deg,
      #514944 0px,
      #38322E 1.2px,
      #292523 3.5px,
      #24201E 10px,
      #1F1B1A 18px,
      #171413 24.5px,
      rgba(157, 86, 89, 0.22) 25.5px,
      #0D0C0B 26.5px,
      #060505 27.2px,
      #211E1C 28px
    ),
    linear-gradient(
      135deg,
      rgba(255, 245, 235, 0.06) 0%,
      rgba(255, 245, 235, 0.02) 25%,
      transparent 50%,
      rgba(0, 0, 0, 0.25) 80%,
      rgba(0, 0, 0, 0.45) 100%
    );
}

.dark .sr-cover::after, [data-theme="dark"] .sr-cover::after {
  box-shadow:
    inset 16px 0 24px -8px rgba(0, 0, 0, 0.6),
    inset 2px 0 0 rgba(255, 245, 235, 0.05),
    inset -16px 0 24px -8px rgba(0, 0, 0, 0.6),
    inset -2px 0 0 rgba(255, 245, 235, 0.05),
    inset 0 3px 6px -1px rgba(0, 0, 0, 0.7),
    inset 0 1px 0 rgba(255, 245, 235, 0.08),
    inset 0 -3px 6px -1px rgba(0, 0, 0, 0.6);
}

.sr-cover-content {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: clamp(24px, 4vw, 48px);
  text-align: center;
  box-sizing: border-box;
  pointer-events: none;
  gap: 12px;
  z-index: 1;
}

/* ─── Typography & Badges ─────────────────────────────────────────────────── */

.sr-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--sr-accent);
  background: var(--sr-accent-soft);
  border: 1px solid var(--sr-accent-border);
  padding: 4px 14px;
  border-radius: 6px;
  margin-bottom: 2px;
  box-shadow: 0 1px 2px rgba(60, 45, 40, 0.04);
}

.dark .sr-eyebrow, [data-theme="dark"] .sr-eyebrow {
  color: #B45C60;
  background: rgba(180, 92, 96, 0.12);
  border-color: rgba(180, 92, 96, 0.28);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
}

.sr-title {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0px;
  font-size: clamp(42px, 6vw, 74px);
  line-height: 0.94;
  letter-spacing: -0.045em;
  color: var(--sr-text);
  margin: 0;
  max-width: 720px;
  text-align: center;
}

.sr-title-l1 {
  display: block;
  font-weight: 750;
  letter-spacing: -0.04em;
  -webkit-text-stroke: 4.5px var(--sr-shutter-base);
  paint-order: stroke fill;
  filter: drop-shadow(0 2px 5px rgba(60, 45, 40, 0.08));
}

.sr-title-l2 {
  display: block;
  font-weight: 850;
  letter-spacing: -0.05em;
  -webkit-text-stroke: 5px var(--sr-shutter-base);
  paint-order: stroke fill;
  filter: drop-shadow(0 2px 6px rgba(60, 45, 40, 0.10));
}

.sr-title em {
  font-family: var(--font-instrument-serif), "Cormorant Garamond", Georgia, serif;
  font-style: italic;
  font-weight: 400;
  letter-spacing: -0.015em;
  padding: 0 4px;
  color: var(--sr-text);
  -webkit-text-stroke: 4px var(--sr-shutter-base);
  paint-order: stroke fill;
}

.dark .sr-title-l1, [data-theme="dark"] .sr-title-l1 {
  -webkit-text-stroke: 4.5px var(--sr-shutter-base);
  filter: drop-shadow(0 3px 8px rgba(0, 0, 0, 0.5));
}

.dark .sr-title-l2, [data-theme="dark"] .sr-title-l2 {
  -webkit-text-stroke: 5px var(--sr-shutter-base);
  filter: drop-shadow(0 3px 10px rgba(0, 0, 0, 0.6));
}

.dark .sr-title em, [data-theme="dark"] .sr-title em {
  -webkit-text-stroke: 4px var(--sr-shutter-base);
}

.sr-description {
  font-size: clamp(12.5px, 1.3vw, 14.5px);
  font-weight: 450;
  color: var(--sr-text-muted);
  max-width: 440px;
  line-height: 1.5;
  margin: 6px 0 0;
  text-align: center;
  background: var(--sr-surface);
  border: 1px solid var(--sr-border);
  border-radius: 8px;
  padding: 6px 18px;
  box-shadow: 0 1px 4px rgba(60, 45, 40, 0.03);
}

.dark .sr-description, [data-theme="dark"] .sr-description {
  color: #A49B94;
  background: #1A1715;
  border-color: rgba(255, 245, 235, 0.10);
  box-shadow: 0 1px 6px rgba(0, 0, 0, 0.3);
}

/* ─── Minimal Architectural Scroll Hint ───────────────────────────────────── */

.sr-scroll-hint {
  position: absolute;
  bottom: 22px;
  left: 28px;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--sr-text-muted);
  transition: opacity 0.3s ease;
  pointer-events: none;
  opacity: 0.85;
}

.sr-hint-sub {
  font-size: 9px;
  color: var(--sr-accent);
  letter-spacing: 0.15em;
  margin-bottom: 2px;
}

.sr-hint-label {
  line-height: 1.1;
  -webkit-text-stroke: 2.5px var(--sr-shutter-base);
  paint-order: stroke fill;
}

.sr-hint-icon {
  font-size: 13px;
  line-height: 1;
  margin-top: 2px;
  color: var(--sr-accent);
  animation: sr-bob 2.6s ease-in-out infinite;
}

@keyframes sr-bob {
  0%, 100% { transform: translateY(0); opacity: 0.5; }
  50%      { transform: translateY(4px); opacity: 1; }
}

@media (max-width: 900px) {
  .sr-sticky { padding: calc(16px * (1 - var(--expand, 0))); }
  .sr-frame { height: calc(clamp(400px, 70vw, 560px) + (100vh - clamp(400px, 70vw, 560px)) * var(--expand, 0)); }
  .sr-title { font-size: clamp(34px, 5.5vw, 52px); }
}

@media (max-width: 640px) {
  .sr-sticky { padding: calc(10px * (1 - var(--expand, 0))); }
  .sr-frame {
    height: calc(clamp(340px, 80vw, 480px) + (100vh - clamp(340px, 80vw, 480px)) * var(--expand, 0));
    border-radius: calc(10px * (1 - var(--expand, 0)));
  }
  .sr-title { font-size: clamp(28px, 6vw, 38px); }
  .sr-description { font-size: 11.5px; padding: 4px 14px; }
}

@media (prefers-reduced-motion: reduce) {
  .sr-cover, .sr-shadow, .sr-scroll-hint { display: none; }
  .sr-sticky { padding: 0; }
  .sr-frame { max-width: 100%; height: 100vh; border-radius: 0; border: none; }
}
`;

// ─── Default Architectural Revealed Hero ──────────────────────────────────────

function DefaultRevealHero() {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "var(--sr-page-bg, #F5F3EF)",
        color: "var(--sr-text, #181514)",
        boxSizing: "border-box",
        overflow: "hidden",
        fontFamily: 'var(--font-geist-sans), -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      <nav
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "16px 32px",
          borderBottom: "1px solid var(--sr-border, rgba(60, 45, 40, 0.08))",
          background: "rgba(245, 243, 239, 0.85)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, fontWeight: 700, fontSize: 15, letterSpacing: "-0.03em" }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--sr-accent, #A9575B)" }} />
            <span>Nova</span>
          </div>
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 550,
              color: "var(--sr-text-muted, #756E68)",
              letterSpacing: "0.04em",
              textTransform: "uppercase",
              paddingLeft: 10,
              borderLeft: "1px solid var(--sr-border, rgba(60, 45, 40, 0.12))",
            }}
          >
            Architectural Infrastructure
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontSize: 12.5, color: "var(--sr-text-muted, #756E68)", cursor: "pointer" }}>Docs</span>
          <button
            type="button"
            style={{
              padding: "7px 16px",
              fontSize: 12.5,
              fontWeight: 550,
              borderRadius: 6,
              background: "var(--sr-text, #181514)",
              color: "var(--sr-surface, #FAF9F6)",
              border: "none",
              cursor: "pointer",
            }}
          >
            Get Started
          </button>
        </div>
      </nav>

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "32px 36px 40px",
          textAlign: "center",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 10,
            fontWeight: 600,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: "var(--sr-accent, #A9575B)",
            background: "var(--sr-accent-soft, rgba(169, 87, 91, 0.08))",
            border: "1px solid var(--sr-accent-border, rgba(169, 87, 91, 0.22))",
            borderRadius: 6,
            padding: "4px 12px",
            marginBottom: 20,
          }}
        >
          Architectural Infrastructure
        </div>

        <h1
          style={{
            fontSize: "clamp(38px, 5.2vw, 68px)",
            fontWeight: 750,
            letterSpacing: "-0.04em",
            lineHeight: 1.04,
            margin: "0 0 16px",
            maxWidth: 680,
            color: "var(--sr-text, #181514)",
          }}
        >
          Infrastructure that<br />
          feels <em style={{ fontFamily: 'var(--font-instrument-serif), Georgia, serif', fontStyle: "italic", fontWeight: 400 }}>invisible</em>.
        </h1>

        <p
          style={{
            fontSize: "clamp(14px, 1.4vw, 16.5px)",
            color: "var(--sr-text-muted, #756E68)",
            maxWidth: 480,
            lineHeight: 1.6,
            margin: "0 0 28px",
          }}
        >
          Build, deploy and scale without fighting your infrastructure.
        </p>

        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 32 }}>
          <button
            type="button"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              background: "var(--sr-text, #181514)",
              color: "var(--sr-surface, #FAF9F6)",
              padding: "8px 18px",
              borderRadius: 6,
              fontSize: 12.5,
              fontWeight: 550,
              border: "none",
              cursor: "pointer",
            }}
          >
            <span>Start building</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </button>
          <button
            type="button"
            style={{
              display: "inline-flex",
              alignItems: "center",
              background: "transparent",
              color: "var(--sr-text, #181514)",
              border: "1px solid var(--sr-border, rgba(60, 45, 40, 0.14))",
              padding: "8px 18px",
              borderRadius: 6,
              fontSize: 12.5,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            Documentation
          </button>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 32,
            padding: "12px 32px",
            background: "var(--sr-surface, #FAF9F6)",
            border: "1px solid var(--sr-border, rgba(60, 45, 40, 0.12))",
            borderRadius: 8,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <span style={{ fontSize: 18, fontWeight: 750, letterSpacing: "-0.02em" }}>1.2s</span>
            <span style={{ fontSize: 9.5, fontWeight: 600, letterSpacing: "0.10em", textTransform: "uppercase", color: "var(--sr-text-muted, #756E68)", marginTop: 2 }}>deploy</span>
          </div>
          <div style={{ width: 1, height: 22, background: "var(--sr-border, rgba(60, 45, 40, 0.12))" }} />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <span style={{ fontSize: 18, fontWeight: 750, letterSpacing: "-0.02em" }}>27</span>
            <span style={{ fontSize: 9.5, fontWeight: 600, letterSpacing: "0.10em", textTransform: "uppercase", color: "var(--sr-text-muted, #756E68)", marginTop: 2 }}>regions</span>
          </div>
          <div style={{ width: 1, height: 22, background: "var(--sr-border, rgba(60, 45, 40, 0.12))" }} />
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <span style={{ fontSize: 18, fontWeight: 750, letterSpacing: "-0.02em" }}>99.99%</span>
            <span style={{ fontSize: 9.5, fontWeight: 600, letterSpacing: "0.10em", textTransform: "uppercase", color: "var(--sr-text-muted, #756E68)", marginTop: 2 }}>uptime</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function ShutterReveal({
  heroContent,
  revealContent,
  children,
  eyebrow = "ARCHITECTURAL INFRASTRUCTURE",
  title = (
    <>
      <span className="sr-title-l1">Open</span>
      <span className="sr-title-l2">
        the <em>next</em> layer.
      </span>
    </>
  ),
  description = "A digital experience designed to reveal itself.",
  accentColor,
  shutterTint,
  borderRadius = 14,
  revealDistance = "185vh",
  className,
  onFullyOpen,
  onFullyClosed,
  onProgress,
}: ShutterRevealProps) {
  const contentToReveal = revealContent ?? children ?? <DefaultRevealHero />;
  const sectionRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);

  const [reducedMotion, setReducedMotion] = useState(false);
  const rafRef = useRef(0);
  const prevRef = useRef(0);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const update = useCallback(
    (raw: number) => {
      if (!coverRef.current || !stickyRef.current || !frameRef.current) return;

      onProgress?.(raw);

      // Phase 1: Shutter Roll (0.00 -> 0.75)
      const shutterRaw = Math.min(1, raw / 0.75);
      const shutterP =
        shutterRaw < 0.5
          ? 4 * shutterRaw * shutterRaw * shutterRaw
          : 1 - Math.pow(-2 * shutterRaw + 2, 3) / 2;

      const rect = coverRef.current.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const angleRad = Math.atan2(rect.height, rect.width);
        const angleDeg = (180 - (angleRad * 180) / Math.PI).toFixed(1);
        coverRef.current.style.setProperty("--fa", `${angleDeg}deg`);
        if (shadowRef.current) {
          shadowRef.current.style.setProperty("--fa", `${angleDeg}deg`);
        }
      }

      const foldPos = (1 - shutterP) * 100;
      const foldWidth = 3.0;

      coverRef.current.style.clipPath = getCoverClipPath(shutterP);
      coverRef.current.style.setProperty("--fp", `${foldPos}%`);
      coverRef.current.style.setProperty("--fw", `${foldWidth}%`);

      if (shutterRaw >= 0.995) {
        coverRef.current.style.pointerEvents = "none";
        coverRef.current.style.opacity = "0";
      } else {
        coverRef.current.style.pointerEvents = "auto";
        coverRef.current.style.opacity = "1";
      }

      // Cast occlusion shadow
      if (shadowRef.current) {
        const shadowFade =
          shutterP > 0.01 && shutterP < 0.98
            ? Math.min(1, shutterP * 6, (1 - shutterP) * 10)
            : 0;
        shadowRef.current.style.setProperty("--fp", `${foldPos}%`);
        shadowRef.current.style.opacity = String(shadowFade * 0.7);
        shadowRef.current.style.display = shutterRaw >= 0.995 ? "none" : "block";
      }

      if (hintRef.current) {
        hintRef.current.style.opacity = raw < 0.025 ? "0.85" : "0";
      }

      // Phase 2: Frame Expansion (0.75 -> 1.00)
      const expandRaw = Math.max(0, Math.min(1, (raw - 0.75) / 0.25));
      const expandProgress =
        expandRaw < 0.5
          ? 4 * expandRaw * expandRaw * expandRaw
          : 1 - Math.pow(-2 * expandRaw + 2, 3) / 2;

      stickyRef.current.style.setProperty("--expand", expandProgress.toFixed(4));
      frameRef.current.style.setProperty("--expand", expandProgress.toFixed(4));
    },
    [onProgress]
  );

  useEffect(() => {
    if (reducedMotion) {
      update(1);
      return;
    }

    const el = sectionRef.current;
    if (!el) return;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      rafRef.current = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight || document.documentElement.clientHeight || 800;
        const range = el.offsetHeight - vh;
        if (range <= 0) {
          ticking = false;
          return;
        }

        const raw = Math.max(0, Math.min(1, -rect.top / range));
        update(raw);

        if (raw >= 0.98 && prevRef.current < 0.98) onFullyOpen?.();
        if (raw <= 0.02 && prevRef.current > 0.02) onFullyClosed?.();
        prevRef.current = raw;

        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll, true);
      cancelAnimationFrame(rafRef.current);
    };
  }, [reducedMotion, update, onFullyOpen, onFullyClosed]);

  const formattedHeight =
    typeof revealDistance === "number" ? `${revealDistance}vh` : revealDistance;

  const customStyles: CSSProperties = {
    height: formattedHeight,
    ...(accentColor ? ({ "--sr-accent": accentColor } as CSSProperties) : {}),
    ...(shutterTint ? ({ "--sr-shutter-base": shutterTint } as CSSProperties) : {}),
    ...(borderRadius !== undefined
      ? ({ "--sr-radius": `${borderRadius}px` } as CSSProperties)
      : {}),
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: SHUTTER_REVEAL_STYLES }} />
      <section
        ref={sectionRef}
        className={`sr-section ${className ?? ""}`.trim()}
        style={customStyles}
      >
        <div ref={stickyRef} className="sr-sticky">
          <div ref={frameRef} className="sr-frame">
            <div className="sr-product">{contentToReveal}</div>
            <div ref={shadowRef} className="sr-shadow" aria-hidden="true" />
            <div
              ref={coverRef}
              className="sr-cover"
              role="img"
              aria-label="Rolling architectural shutter reveal"
            >
              <div className="sr-cover-content">
                {heroContent ? (
                  heroContent
                ) : (
                  <>
                    {eyebrow && <span className="sr-eyebrow">{eyebrow}</span>}
                    {title && <h1 className="sr-title">{title}</h1>}
                    {description && <p className="sr-description">{description}</p>}
                  </>
                )}
              </div>
            </div>
            <div ref={hintRef} className="sr-scroll-hint" aria-hidden="true">
              <span className="sr-hint-sub">01 — REVEAL</span>
              <span className="sr-hint-label">SCROLL</span>
              <span className="sr-hint-icon">↓</span>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export { ShutterReveal as Component };
export default ShutterReveal;
