"use client";

import {
  Fragment,
  useEffect,
  useId,
  useRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
} from "react";

const STYLE_ID = "recent-work-stack-styles";
const STYLES = ".gradient-ascii-container {\n  position: relative;\n  width: 100%;\n  height: 100%;\n  overflow: hidden;\n}\n\n.gradient-ascii-canvas {\n  position: absolute;\n  inset: 0;\n  display: block;\n  width: 100%;\n  height: 100%;\n}\n\n\n.rws-section {\r\n  --work-void: #050506;\r\n  --work-ink: #0a0a0b;\r\n  --work-paper: #f4f1ea;\r\n  --work-signal: #d0112b;\r\n  --work-signal-soft: color-mix(in srgb, var(--work-signal) 72%, white);\r\n  /* Apple liquid glass — milky frost over blurred scene */\r\n  --glass-fill: color-mix(in srgb, white 28%, transparent);\r\n  --glass-fill-mid: color-mix(in srgb, white 14%, transparent);\r\n  --glass-fill-strong: color-mix(in srgb, var(--work-paper) 94%, transparent);\r\n  --glass-chip: color-mix(in srgb, white 36%, transparent);\r\n  --glass-edge: rgba(255, 255, 255, 0.85);\r\n  --glass-rim: color-mix(in srgb, white 62%, transparent);\r\n  --glass-border: color-mix(in srgb, white 55%, transparent);\r\n  --glass-shadow:\r\n    inset 0 1px 0 var(--glass-edge),\r\n    inset 0 -0.5px 0 color-mix(in srgb, var(--work-ink) 10%, transparent),\r\n    inset 0 0 0 0.5px var(--glass-rim),\r\n    0 1px 0 color-mix(in srgb, white 40%, transparent),\r\n    0 22px 48px -22px color-mix(in srgb, var(--work-ink) 42%, transparent),\r\n    0 56px 96px -40px color-mix(in srgb, var(--work-ink) 32%, transparent);\r\n  --stack-top: calc(5.75rem + env(safe-area-inset-top, 0px));\r\n  --stack-gap: 1rem;\r\n  --stack-count: 4;\r\n  --stack-radius: 1.75rem;\r\n  --media-inset: 0.7rem;\r\n  /* Same height for every card so stacked edges stay flush */\r\n  --card-h: calc(\r\n    100dvh - var(--stack-top) - ((var(--stack-count) - 1) * var(--stack-gap)) -\r\n      1.35rem\r\n  );\r\n  /* Scroll distance between each pin — enough to read, then cover */\r\n  --card-runway: max(10rem, calc(var(--card-h) * 0.62));\r\n  /* Extra room so the full deck can sit before releasing */\r\n  --stack-hold: max(6rem, calc(var(--card-h) * 0.55));\r\n\r\n  position: relative;\r\n  z-index: 2;\r\n  background: var(--work-void);\r\n  color: var(--work-paper);\r\n  padding: clamp(4.5rem, 11vw, 7.5rem) clamp(1.25rem, 1rem + 1.8vw, 3rem) 0;\r\n  /* Do not set overflow:hidden — sticky stack depends on visible overflow */\r\n}\r\n\r\n/* Full-section track so sticky can pin for the whole stack scroll */\r\n.rws-silkBg {\r\n  position: absolute;\r\n  inset: 0;\r\n  z-index: 0;\r\n  pointer-events: none;\r\n  overflow: visible;\r\n}\r\n\r\n/* Viewport-tall pin — background stays put; only cards scroll */\r\n.rws-silkBgPin {\r\n  position: sticky;\r\n  top: 0;\r\n  width: 100%;\r\n  height: 100dvh;\r\n  background: #020203;\r\n  overflow: hidden;\r\n}\r\n\r\n.rws-silkBgPin .gradient-ascii-container,\r\n.rws-silkBgPin .gradient-ascii-canvas {\r\n  width: 100%;\r\n  height: 100%;\r\n  min-height: 100%;\r\n}\r\n\r\n.rws-inner {\r\n  position: relative;\r\n  z-index: 1;\r\n  width: min(100%, 76rem);\r\n  margin-inline: auto;\r\n}\r\n\r\n.rws-header {\r\n  display: flex;\r\n  flex-direction: column;\r\n  align-items: flex-start;\r\n  gap: 1.15rem;\r\n  margin-bottom: clamp(2.75rem, 7vw, 4.5rem);\r\n  max-width: 48rem;\r\n}\r\n\r\n.rws-heading {\r\n  margin: 0;\r\n  display: flex;\r\n  flex-wrap: wrap;\r\n  align-items: baseline;\r\n  gap: 0.35rem 0.75rem;\r\n  font-family: var(--font-display), Georgia, serif;\r\n  font-size: clamp(3.25rem, 1.4rem + 5.5vw, 5.75rem);\r\n  font-weight: 500;\r\n  letter-spacing: -0.035em;\r\n  line-height: 0.92;\r\n  color: var(--work-paper);\r\n  text-shadow:\r\n    0 2px 3px rgba(2, 2, 3, 0.65),\r\n    0 0 40px rgba(2, 2, 3, 0.5);\r\n}\r\n\r\n.rws-count {\r\n  font-family: var(--font-body), system-ui, sans-serif;\r\n  font-size: clamp(1.15rem, 0.5vw + 1rem, 1.55rem);\r\n  font-weight: 600;\r\n  letter-spacing: -0.02em;\r\n  color: var(--work-signal-soft);\r\n  text-shadow: 0 1px 18px rgba(2, 2, 3, 0.7);\r\n}\r\n\r\n.rws-intro {\r\n  margin: 0;\r\n  max-width: 38ch;\r\n  font-family: var(--font-body), system-ui, sans-serif;\r\n  font-size: clamp(1rem, 1.2vw, 1.12rem);\r\n  line-height: 1.45;\r\n  font-weight: 500;\r\n  color: color-mix(in srgb, var(--work-paper) 78%, transparent);\r\n  text-wrap: pretty;\r\n  text-shadow:\r\n    0 1px 1px rgba(2, 2, 3, 0.85),\r\n    0 0 16px rgba(2, 2, 3, 0.55);\r\n}\r\n\r\n.rws-seeAll {\r\n  display: inline-flex;\r\n  align-items: center;\r\n  gap: 0.4rem;\r\n  margin-top: 0.15rem;\r\n  font-family: var(--font-body), system-ui, sans-serif;\r\n  font-size: 1rem;\r\n  font-weight: 600;\r\n  letter-spacing: -0.01em;\r\n  color: var(--work-paper);\r\n  text-decoration: none;\r\n  border-bottom: 1.5px solid color-mix(in srgb, var(--work-paper) 55%, transparent);\r\n  padding-bottom: 0.12rem;\r\n  text-shadow: 0 1px 12px rgba(2, 2, 3, 0.55);\r\n  transition:\r\n    color 160ms ease,\r\n    border-color 160ms ease,\r\n    gap 220ms cubic-bezier(0.16, 1, 0.3, 1);\r\n}\r\n\r\n.rws-seeAll::after {\r\n  content: \"→\";\r\n  display: inline-block;\r\n  transition: transform 220ms cubic-bezier(0.16, 1, 0.3, 1);\r\n}\r\n\r\n.rws-seeAll:hover {\r\n  color: var(--work-signal-soft);\r\n  border-color: var(--work-signal-soft);\r\n  gap: 0.65rem;\r\n}\r\n\r\n.rws-seeAll:hover::after {\r\n  transform: translateX(3px);\r\n}\r\n\r\n.rws-seeAll:focus-visible {\r\n  outline: 2px solid var(--work-signal-soft);\r\n  outline-offset: 3px;\r\n  border-radius: 4px;\r\n}\r\n\r\n.rws-seeAll:active {\r\n  opacity: 0.5;\r\n}\r\n\r\n.rws-stack {\r\n  display: flex;\r\n  flex-direction: column;\r\n  padding-bottom: clamp(3rem, 10vw, 5rem);\r\n}\r\n\r\n/* Non-sticky spacers — keep sticky constraints clean (no margin on cards) */\r\n.rws-runway {\r\n  flex: 0 0 auto;\r\n  height: var(--card-runway);\r\n  pointer-events: none;\r\n  visibility: hidden;\r\n}\r\n\r\n.rws-hold {\r\n  flex: 0 0 auto;\r\n  height: var(--stack-hold);\r\n  pointer-events: none;\r\n  visibility: hidden;\r\n}\r\n\r\n.rws-card {\r\n  position: sticky;\r\n  top: calc(var(--stack-top) + (var(--stack-i, 0) * var(--stack-gap)));\r\n  z-index: calc(var(--stack-i, 0) + 1);\r\n  display: grid;\r\n  grid-template-columns: minmax(18rem, 0.9fr) minmax(0, 1.2fr);\r\n  align-items: stretch;\r\n  isolation: isolate;\r\n  overflow: hidden;\r\n  flex: 0 0 auto;\r\n  width: 100%;\r\n  height: var(--card-h);\r\n  margin: 0;\r\n  border: 0.5px solid var(--glass-border);\r\n  border-radius: var(--stack-radius);\r\n  background:\r\n    linear-gradient(\r\n      160deg,\r\n      color-mix(in srgb, white 52%, transparent) 0%,\r\n      var(--glass-fill) 36%,\r\n      var(--glass-fill-mid) 100%\r\n    );\r\n  color: var(--work-ink);\r\n  box-shadow: var(--glass-shadow);\r\n  transform-origin: center top;\r\n  /* Literal filters — Turbopack drops backdrop-filter in custom props */\r\n  -webkit-backdrop-filter: blur(56px) saturate(190%) brightness(1.08);\r\n  backdrop-filter: blur(56px) saturate(190%) brightness(1.08);\r\n}\r\n\r\n/* Specular catch + soft refraction (Apple liquid glass) */\r\n.rws-card::before {\r\n  content: \"\";\r\n  position: absolute;\r\n  inset: 0;\r\n  z-index: 0;\r\n  pointer-events: none;\r\n  border-radius: inherit;\r\n  background:\r\n    linear-gradient(\r\n      118deg,\r\n      color-mix(in srgb, white 82%, transparent) 0%,\r\n      color-mix(in srgb, white 22%, transparent) 16%,\r\n      transparent 40%\r\n    ),\r\n    linear-gradient(\r\n      to bottom,\r\n      color-mix(in srgb, white 36%, transparent) 0%,\r\n      transparent 20%\r\n    );\r\n  opacity: 1;\r\n}\r\n\r\n/* Inner rim — light catches the glass edge */\r\n.rws-card::after {\r\n  content: \"\";\r\n  position: absolute;\r\n  inset: 0;\r\n  z-index: 2;\r\n  pointer-events: none;\r\n  border-radius: inherit;\r\n  box-shadow:\r\n    inset 0 0 0 0.5px color-mix(in srgb, white 50%, transparent),\r\n    inset 0 1.5px 0 color-mix(in srgb, white 55%, transparent),\r\n    inset 0 -1px 0 color-mix(in srgb, var(--work-ink) 6%, transparent);\r\n}\r\n\r\n.rws-body,\r\n.rws-media {\r\n  position: relative;\r\n  z-index: 1;\r\n}\r\n\r\n/* Text left — image right */\r\n.rws-body {\r\n  display: flex;\r\n  flex-direction: column;\r\n  min-width: 0;\r\n  min-height: 0;\r\n  overflow: auto;\r\n  overscroll-behavior: contain;\r\n  padding: clamp(1.65rem, 3.2vw, 2.55rem) clamp(1.4rem, 2.8vw, 2.35rem)\r\n    clamp(1.45rem, 2.6vw, 2.15rem);\r\n}\r\n\r\n.rws-main {\r\n  display: grid;\r\n  align-content: start;\r\n  gap: 0.6rem;\r\n  flex: 1 1 auto;\r\n  min-height: 0;\r\n  padding-top: 0.15rem;\r\n}\r\n\r\n.rws-metaRow {\r\n  display: flex;\r\n  align-items: baseline;\r\n  justify-content: space-between;\r\n  gap: 0.75rem;\r\n  margin-bottom: 0.65rem;\r\n}\r\n\r\n.rws-index,\r\n.rws-year {\r\n  margin: 0;\r\n  font-family: var(--font-body), system-ui, sans-serif;\r\n  font-size: 0.8rem;\r\n  font-weight: 600;\r\n  letter-spacing: 0.08em;\r\n  text-transform: uppercase;\r\n  font-variant-numeric: tabular-nums;\r\n  color: color-mix(in srgb, var(--work-ink) 42%, transparent);\r\n}\r\n\r\n.rws-name {\r\n  margin: 0;\r\n  font-family: var(--font-display), Georgia, serif;\r\n  font-size: clamp(2.35rem, 1.1rem + 3.2vw, 3.85rem);\r\n  font-weight: 500;\r\n  letter-spacing: -0.035em;\r\n  line-height: 0.94;\r\n  color: var(--work-ink);\r\n  text-wrap: balance;\r\n}\r\n\r\n.rws-clientType {\r\n  margin: 0.35rem 0 0;\r\n  font-family: var(--font-body), system-ui, sans-serif;\r\n  font-size: 0.9rem;\r\n  font-weight: 600;\r\n  letter-spacing: -0.01em;\r\n  color: var(--work-signal);\r\n}\r\n\r\n.rws-oneLiner {\r\n  margin: 0.55rem 0 0;\r\n  max-width: 32ch;\r\n  font-family: var(--font-body), system-ui, sans-serif;\r\n  font-size: clamp(0.92rem, 1vw, 1.02rem);\r\n  font-weight: 500;\r\n  line-height: 1.45;\r\n  color: color-mix(in srgb, var(--work-ink) 62%, transparent);\r\n  text-wrap: pretty;\r\n}\r\n\r\n.rws-tags {\r\n  display: flex;\r\n  flex-wrap: wrap;\r\n  gap: 0.4rem;\r\n  margin: 1rem 0 0;\r\n  padding: 0;\r\n  list-style: none;\r\n}\r\n\r\n.rws-tags li {\r\n  padding: 0.38rem 0.7rem;\r\n  border: 0.5px solid color-mix(in srgb, var(--work-ink) 12%, transparent);\r\n  border-radius: 999px;\r\n  font-family: var(--font-body), system-ui, sans-serif;\r\n  font-size: 0.72rem;\r\n  font-weight: 500;\r\n  letter-spacing: -0.01em;\r\n  color: color-mix(in srgb, var(--work-ink) 68%, transparent);\r\n  background: color-mix(in srgb, white 22%, transparent);\r\n  box-shadow: inset 0 1px 0 color-mix(in srgb, white 55%, transparent);\r\n  -webkit-backdrop-filter: blur(12px) saturate(160%);\r\n  backdrop-filter: blur(12px) saturate(160%);\r\n}\r\n\r\n.rws-footer {\r\n  display: flex;\r\n  flex-wrap: wrap;\r\n  align-items: flex-end;\r\n  justify-content: space-between;\r\n  gap: 1rem 1.25rem;\r\n  margin-top: auto;\r\n  padding-top: 1.35rem;\r\n  border-top: 0.5px solid color-mix(in srgb, var(--work-ink) 10%, transparent);\r\n}\r\n\r\n.rws-metricBlock {\r\n  display: grid;\r\n  gap: 0.25rem;\r\n  min-width: 0;\r\n}\r\n\r\n.rws-metric {\r\n  margin: 0;\r\n  font-family: var(--font-display), Georgia, serif;\r\n  font-size: clamp(2.75rem, 1.4rem + 3.2vw, 4.25rem);\r\n  font-weight: 500;\r\n  letter-spacing: -0.04em;\r\n  line-height: 0.88;\r\n  color: var(--work-signal);\r\n  font-variant-numeric: tabular-nums;\r\n}\r\n\r\n.rws-metricLabel {\r\n  margin: 0;\r\n  max-width: 16ch;\r\n  font-family: var(--font-body), system-ui, sans-serif;\r\n  font-size: 0.78rem;\r\n  font-weight: 600;\r\n  letter-spacing: 0.02em;\r\n  text-transform: uppercase;\r\n  line-height: 1.25;\r\n  color: color-mix(in srgb, var(--work-ink) 52%, transparent);\r\n}\r\n\r\n.rws-cta {\r\n  display: inline-flex;\r\n  align-items: center;\r\n  gap: 0.55rem;\r\n  min-height: 3rem;\r\n  padding: 0.6rem 0.6rem 0.6rem 1.35rem;\r\n  border-radius: 999px;\r\n  background: var(--work-void);\r\n  color: #fff;\r\n  font-family: var(--font-body), system-ui, sans-serif;\r\n  font-size: 0.92rem;\r\n  font-weight: 600;\r\n  letter-spacing: -0.015em;\r\n  text-decoration: none;\r\n  box-shadow:\r\n    inset 0 1px 0 color-mix(in srgb, white 16%, transparent),\r\n    0 12px 28px -14px color-mix(in srgb, black 48%, transparent);\r\n  transition:\r\n    transform 100ms ease-out,\r\n    background 160ms ease,\r\n    box-shadow 160ms ease;\r\n}\r\n\r\n.rws-ctaIcon {\r\n  display: inline-flex;\r\n  align-items: center;\r\n  justify-content: center;\r\n  width: 1.75rem;\r\n  height: 1.75rem;\r\n  border-radius: 999px;\r\n  background: #fff;\r\n  color: var(--work-void);\r\n  font-size: 0.85rem;\r\n  line-height: 1;\r\n  font-weight: 600;\r\n}\r\n\r\n.rws-cta:hover {\r\n  background: #1a1a1c;\r\n  box-shadow:\r\n    inset 0 1px 0 color-mix(in srgb, white 18%, transparent),\r\n    0 16px 32px -14px color-mix(in srgb, black 42%, transparent);\r\n  transform: translateY(-1px);\r\n}\r\n\r\n.rws-cta:active {\r\n  transform: scale(0.97);\r\n  transition-duration: 80ms;\r\n}\r\n\r\n.rws-cta:focus-visible {\r\n  outline: 2px solid var(--work-signal-soft);\r\n  outline-offset: 3px;\r\n}\r\n\r\n.rws-ctaSoon {\r\n  background: color-mix(in srgb, var(--work-ink) 8%, transparent);\r\n  color: color-mix(in srgb, var(--work-ink) 55%, transparent);\r\n  box-shadow: inset 0 1px 0 color-mix(in srgb, white 40%, transparent);\r\n  cursor: default;\r\n}\r\n\r\n.rws-ctaSoon .rws-ctaIcon,\r\n.rws-ctaSoon:hover .rws-ctaIcon {\r\n  background: color-mix(in srgb, var(--work-ink) 12%, transparent);\r\n  color: color-mix(in srgb, var(--work-ink) 45%, transparent);\r\n}\r\n\r\n.rws-ctaSoon:hover,\r\n.rws-ctaSoon:active {\r\n  background: color-mix(in srgb, var(--work-ink) 8%, transparent);\r\n  transform: none;\r\n}\r\n\r\n.rws-media {\r\n  min-height: 0;\r\n  margin: var(--media-inset);\r\n  margin-left: 0.2rem;\r\n  overflow: hidden;\r\n  border-radius: calc(var(--stack-radius) - 0.55rem);\r\n  background: color-mix(in srgb, var(--work-ink) 6%, var(--work-paper));\r\n  box-shadow:\r\n    inset 0 0 0 0.5px color-mix(in srgb, white 45%, transparent),\r\n    inset 0 1px 0 color-mix(in srgb, white 30%, transparent),\r\n    0 12px 32px -16px color-mix(in srgb, var(--work-ink) 32%, transparent);\r\n}\r\n\r\n.rws-image {\r\n  display: block;\r\n  width: 100%;\r\n  height: 100%;\r\n  object-fit: cover;\r\n  object-position: center;\r\n  user-select: none;\r\n  transition: transform 480ms var(--ease-out, cubic-bezier(0.16, 1, 0.3, 1));\r\n}\r\n\r\n.rws-card:hover .rws-image {\r\n  transform: scale(1.055);\r\n}\r\n\r\n::selection {\r\n  background: color-mix(in srgb, var(--work-signal) 28%, transparent);\r\n  color: var(--work-ink);\r\n}\r\n\r\n/* site mobile MQ stripped for 21st embed */\r\n\r\n@media (prefers-reduced-transparency: reduce) {\r\n  .rws-card {\r\n    background: var(--glass-fill-strong);\r\n    -webkit-backdrop-filter: none;\r\n    backdrop-filter: none;\r\n  }\r\n\r\n  .rws-card::before {\r\n    opacity: 0.28;\r\n  }\r\n\r\n  .rws-card::after {\r\n    opacity: 0.5;\r\n  }\r\n\r\n  .rws-tags li {\r\n    background: color-mix(in srgb, white 70%, var(--work-paper));\r\n    -webkit-backdrop-filter: none;\r\n    backdrop-filter: none;\r\n  }\r\n}\r\n\r\n@media (prefers-contrast: more) {\r\n  .rws-card {\r\n    background: var(--work-paper);\r\n    border-width: 1px;\r\n    border-color: color-mix(in srgb, var(--work-ink) 28%, transparent);\r\n    box-shadow: none;\r\n    -webkit-backdrop-filter: none;\r\n    backdrop-filter: none;\r\n  }\r\n\r\n  .rws-card::before,\r\n  .rws-card::after {\r\n    display: none;\r\n  }\r\n}\r\n\r\n@media (prefers-reduced-motion: reduce) {\r\n  .rws-image,\r\n  .rws-cta {\r\n    transition: none;\r\n  }\r\n\r\n  .rws-card:hover .rws-image,\r\n  .rws-cta:hover,\r\n  .rws-cta:active {\r\n    transform: none;\r\n  }\r\n}\r\n\n\n\n.rws-section {\n  --font-display: \"Iowan Old Style\", \"Palatino Linotype\", Palatino, Georgia, serif;\n  --font-body: \"Segoe UI\", system-ui, -apple-system, sans-serif;\n  --stack-top: 0.85rem;\n  --stack-gap: 0.7rem;\n  --stack-radius: 1.45rem;\n  --media-inset: 0.7rem;\n  /* Tall enough that body never scrolls over itself in Studio */\n  --card-h: 30rem;\n  --card-runway: 12rem;\n  --stack-hold: 9rem;\n  padding-top: 1.75rem;\n  padding-bottom: 0;\n}\n.rws-silkBgPin {\n  height: 48rem;\n  min-height: 48rem;\n}\n.rws-header {\n  margin-bottom: 1.75rem;\n  max-width: 36rem;\n}\n.rws-heading {\n  font-size: clamp(2.25rem, 5vw, 3.25rem);\n}\n.rws-card {\n  grid-template-columns: minmax(17rem, 0.95fr) minmax(0, 1.15fr);\n  align-items: stretch;\n}\n/* No inner scroll — that was stacking copy / metric / tags on top of each other */\n.rws-body {\n  overflow: hidden;\n  padding: 1.35rem 1.35rem 1.25rem 1.5rem;\n  gap: 0;\n}\n.rws-main {\n  gap: 0.4rem;\n  overflow: hidden;\n}\n.rws-metaRow {\n  margin-bottom: 0.35rem;\n}\n.rws-name {\n  font-size: clamp(1.85rem, 2.2vw + 1rem, 2.55rem);\n}\n.rws-clientType {\n  margin-top: 0.2rem;\n  font-size: 0.82rem;\n}\n.rws-oneLiner {\n  margin-top: 0.4rem;\n  font-size: 0.92rem;\n  line-height: 1.4;\n  max-width: 34ch;\n  display: -webkit-box;\n  -webkit-box-orient: vertical;\n  -webkit-line-clamp: 3;\n  overflow: hidden;\n}\n.rws-tags {\n  margin-top: 0.7rem;\n  gap: 0.35rem;\n}\n.rws-tags li {\n  padding: 0.3rem 0.58rem;\n  font-size: 0.68rem;\n}\n.rws-footer {\n  flex-wrap: nowrap;\n  align-items: flex-end;\n  gap: 0.85rem;\n  padding-top: 1rem;\n  margin-top: auto;\n}\n.rws-metric {\n  font-size: clamp(1.9rem, 2vw + 1rem, 2.65rem);\n}\n.rws-metricLabel {\n  font-size: 0.7rem;\n  max-width: 14ch;\n}\n.rws-cta {\n  flex-shrink: 0;\n  min-height: 2.6rem;\n  padding: 0.45rem 0.45rem 0.45rem 1.1rem;\n  font-size: 0.82rem;\n}\n.rws-ctaIcon {\n  width: 1.55rem;\n  height: 1.55rem;\n  font-size: 0.78rem;\n}\n.rws-media {\n  display: block;\n  position: relative;\n  min-height: 0;\n  height: auto;\n  align-self: stretch;\n  overflow: hidden;\n}\n.rws-image {\n  position: absolute;\n  inset: 0;\n  display: block;\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n  object-position: center;\n  background: #1a1a1c;\n}\n\n/* Narrow Studio / phone — stack media above copy */\n@media (max-width: 720px) {\n  .rws-section {\n    --stack-top: 0.65rem;\n    --stack-gap: 0.5rem;\n    --stack-radius: 1.15rem;\n    --media-inset: 0.55rem;\n    --card-h: 32rem;\n    --card-runway: 10rem;\n    --stack-hold: 7rem;\n    padding-top: 1.35rem;\n  }\n\n  .rws-heading {\n    font-size: clamp(2rem, 8vw, 2.65rem);\n  }\n\n  .rws-intro {\n    font-size: 0.92rem;\n  }\n\n  .rws-card {\n    grid-template-columns: 1fr;\n    grid-template-rows: 12.5rem minmax(0, 1fr);\n  }\n\n  .rws-body {\n    order: 2;\n    padding: 0.95rem 1rem 1.05rem;\n    overflow: hidden;\n  }\n\n  .rws-media {\n    order: 1;\n    position: relative;\n    margin: var(--media-inset);\n    margin-bottom: 0;\n    height: 100%;\n    min-height: 12.5rem;\n  }\n\n  .rws-image {\n    position: absolute;\n    inset: 0;\n  }\n\n  .rws-name {\n    font-size: clamp(1.65rem, 6vw, 2.1rem);\n  }\n\n  .rws-oneLiner {\n    -webkit-line-clamp: 2;\n    max-width: none;\n  }\n\n  .rws-footer {\n    flex-wrap: wrap;\n    flex-direction: row;\n    align-items: flex-end;\n    padding-top: 0.75rem;\n    gap: 0.65rem 0.85rem;\n  }\n\n  .rws-metric {\n    font-size: clamp(1.7rem, 6vw, 2.2rem);\n  }\n}\n\n@media (max-height: 640px) {\n  .rws-section {\n    --card-h: 26rem;\n    --card-runway: 8rem;\n    --stack-hold: 5.5rem;\n    padding-top: 1.1rem;\n  }\n\n  .rws-header {\n    margin-bottom: 1.1rem;\n  }\n\n  .rws-silkBgPin {\n    height: 40rem;\n    min-height: 40rem;\n  }\n\n  .rws-oneLiner {\n    -webkit-line-clamp: 2;\n  }\n}\n";

function injectStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(STYLE_ID)) return;
  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = STYLES;
  document.head.appendChild(el);
}

function useInjectStyles() {
  injectStyles();
  useEffect(() => {
    injectStyles();
  }, []);
}

const MAX_COLORS = 8;
const MAX_CLICKS = 4;
const MAX_TRAIL = 24;
const CLICK_LIFE = 1.2;
const TRAIL_LIFE = 0.7;
const TRAIL_STEP = 0.015;
const INTRO_SECONDS = 2.4;
const ATLAS_CELL_W = 60;
const ATLAS_CELL_H = 100;
const ATLAS_COLUMNS = 16;
const FONT_SCALE = 0.78;
const DEFAULT_COLORS = ["#1e3fd8", "#f6f8ff", "#a5d8ff", "#38bdf8"];
const DEFAULT_CHARACTERS = " =+xX0S8#@";
const DEFAULT_FONT =
  '"Geist Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
const SHAPES = { horizon: 0, pinch: 1, rise: 2, eclipse: 3 } as const;
const CLICK_EFFECTS = { none: 0, wave: 1, burst: 2 } as const;

type ShapeName = keyof typeof SHAPES;
type ClickEffectName = keyof typeof CLICK_EFFECTS;

const VERTEX = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const COMMON = `
float hash12(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
`;

const FIELD = `#version 300 es
precision highp float;
precision highp int;
uniform float uAspect;
uniform float uTime;
uniform int uShape;
uniform vec3 uRamp[8];
uniform int uCount;
uniform float uScale;
uniform float uSoftness;
uniform float uFlow;
uniform vec2 uSeed;
uniform vec4 uTrail[24];
uniform float uRadius;
uniform vec4 uClicks[4];
uniform int uClickEffect;
uniform float uIntro;
uniform float uFrame;
in vec2 vUv;
layout(location = 0) out vec4 outColor;
layout(location = 1) out vec4 outAux;
${COMMON}
vec2 hash22(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.xx + q.yz) * q.zy) * 2.0 - 1.0;
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash22(i), f);
  float b = dot(hash22(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash22(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hash22(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return 0.5 + 0.5 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

vec3 labToRgb(vec3 lab) {
  float l = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  float m = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  float s = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 encode(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
}

vec3 horizon(vec2 p, float time, out float order) {
  float span = 0.5 * max(uAspect, 1.0);
  float x = p.x / span;
  float arch = -0.17 - 0.2 * x * x + 0.02 * sin(time * 0.6);
  float soft = mix(0.05, 0.22, uSoftness);
  float edge = p.y - arch;
  float rim = 0.38 * smoothstep(-soft, 0.42, edge);
  vec2 sun = vec2(0.08 * sin(time * 0.31) * span, 0.58);
  float spread = length((p - sun) / vec2(0.95 * span, 0.75));
  float sky = mix(0.55, 1.0, smoothstep(0.2, 0.95, spread));
  order = clamp(edge * 1.3, 0.0, 1.0);
  return vec3(rim, sky, smoothstep(0.18, 0.62, edge));
}

vec3 pinch(vec2 p, float time, out float order) {
  float span = 0.5 * max(uAspect, 0.75);
  float x = p.x / span;
  float sway = 0.02 * sin(x * 1.7 + time * 0.55);
  float breathe = 1.0 + 0.06 * sin(time * 0.8);
  float width = (0.13 + 0.22 * x * x) * breathe * mix(0.85, 1.2, uSoftness);
  float y = abs(p.y - sway) / width;
  float t = exp(-pow(y, 2.2)) * (0.42 + 0.58 * exp(-x * x * 1.8));
  order = clamp(abs(p.y - sway) * 2.4 + abs(x) * 0.3, 0.0, 1.0);
  return vec3(t, t, 0.0);
}

vec3 rise(vec2 p, float time, out float order) {
  float wide = max(uAspect, 0.9);
  vec2 center = vec2(0.05 * sin(time * 0.45) * wide, -0.7);
  vec2 radius = vec2(0.82 * wide, 0.64 * (1.0 + 0.04 * sin(time * 0.8)));
  float d = length((p - center) / radius);
  float soft = mix(0.6, 1.15, uSoftness);
  float t = clamp(pow(clamp(1.0 - d, 0.0, 1.0), soft) * 1.35, 0.0, 1.0);
  order = clamp((d - 0.2) * 1.3, 0.0, 1.0);
  return vec3(t, t, 0.0);
}

vec3 eclipse(vec2 p, float time, out float order) {
  float fit = min(1.0, uAspect * 1.25);
  float r = 0.23 * fit * (1.0 + 0.015 * sin(time * 0.9));
  float angle = atan(p.y, p.x);
  float rays = noise(vec2(cos(angle), sin(angle)) * 2.2 + time * 0.08) * 0.8 + 0.6;
  float d = length(p) - r;
  float reach = mix(0.07, 0.15, uSoftness) * rays * fit;
  float t = smoothstep(-0.006, 0.006 + 0.02 * uSoftness, d) * exp(-max(d, 0.0) / reach);
  order = clamp(d * 2.0, 0.0, 1.0);
  return vec3(t, t, 0.0);
}

vec4 tone(float t) {
  float x = smoothstep(0.3, 1.0, t) * float(uCount - 1);
  int index = int(floor(x));
  return vec4(mix(uRamp[index], uRamp[min(index + 1, uCount - 1)], fract(x)), smoothstep(0.0, 0.38, t));
}

void main() {
  vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
  float time = uTime;
  vec2 q = p / uScale;
  vec2 warp = vec2(
    noise(q * 1.6 + uSeed + vec2(0.0, time * 0.3)),
    noise(q * 1.6 + uSeed.yx + vec2(4.3, -time * 0.24))
  ) - 0.5;
  q += warp * uFlow * (uShape == 3 ? 0.04 : 0.18);
  float order = 0.0;
  vec3 shape;
  if (uShape == 0) shape = horizon(q, time, order);
  else if (uShape == 1) shape = pinch(q, time, order);
  else if (uShape == 2) shape = rise(q, time, order);
  else shape = eclipse(q, time, order);

  float reveal = clamp((uIntro * 1.45 - order) / 0.45, 0.0, 1.0);
  reveal = reveal * reveal * (3.0 - 2.0 * reveal);

  float scramble = 0.0;
  for (int i = 0; i < 24; i++) {
    vec4 point = uTrail[i];
    if (point.z <= 0.0) continue;
    vec2 d = p - point.xy;
    scramble = max(scramble, point.z * exp(-dot(d, d) / (uRadius * uRadius)));
  }
  for (int i = 0; i < 4; i++) {
    vec4 c = uClicks[i];
    if (c.w <= 0.0) continue;
    float d = length(p - c.xy);
    if (uClickEffect == 1) {
      scramble = max(scramble, exp(-pow((d - c.z * 0.75) / 0.06, 2.0)) * c.w);
    } else if (uClickEffect == 2) {
      float size = 0.08 + 0.22 * (1.0 - exp(-c.z * 5.0));
      scramble = max(scramble, (1.0 - smoothstep(size * 0.6, size, d)) * c.w);
    }
  }
  vec2 t = clamp(shape.xy * mix(0.7, 1.0, reveal), 0.0, 1.0);
  vec4 mixed = mix(tone(t.x), tone(t.y), shape.z);
  vec3 color = encode(labToRgb(mixed.rgb));
  float alpha = mixed.a * reveal;
  float dither = (hash12(gl_FragCoord.xy + uFrame * 13.7) - 0.5) / 255.0;
  outColor = clamp(vec4(color * alpha + dither, alpha + dither), 0.0, 1.0);
  outAux = vec4(reveal, scramble, 0.0, 1.0);
}`;

const GLYPHS = `
uniform sampler2D uField;
uniform sampler2D uAux;
uniform sampler2D uAtlas;
uniform vec2 uResolution;
uniform vec2 uCell;
uniform vec2 uOffset;
uniform vec2 uAtlasGrid;
uniform float uCount;
uniform float uDensity;
uniform float uOpacity;
uniform float uFlicker;
uniform float uDepth;
uniform float uGlyphTime;
uniform float uSeedValue;
uniform float uLight;
${COMMON}
float sampleGlyph(float index, vec2 local, vec2 coord, float soft) {
  float column = mod(index, uAtlasGrid.x);
  float row = floor(index / uAtlasGrid.x);
  vec2 atlasUv = vec2((column + local.x) / uAtlasGrid.x, (row + 1.0 - local.y) / uAtlasGrid.y);
  vec2 continuous = coord / uAtlasGrid;
  float scale = exp2(soft);
  return textureGrad(uAtlas, atlasUv, dFdx(continuous) * scale, dFdy(continuous) * scale).a;
}

vec4 glyphAt(vec2 px) {
  vec2 coord = (px - uOffset) / uCell;
  vec2 cell = floor(coord);
  vec2 local = coord - cell;
  vec2 uv = clamp(((cell + 0.5) * uCell + uOffset) / uResolution, vec2(0.0), vec2(1.0));
  vec4 field = texture(uField, uv);
  vec4 aux = texture(uAux, uv);
  vec3 visible = uLight > 0.5 ? field.rgb + (1.0 - field.a) : field.rgb;
  float luma = dot(visible, vec3(0.2126, 0.7152, 0.0722));
  float value = uLight > 0.5 ? clamp((1.0 - luma) * 1.5, 0.0, 1.0) : luma;
  float pick = hash12(cell + uSeedValue * 7.31);
  float level = hash12(cell * 1.73 + 4.1 + uSeedValue);
  float tick = floor(uGlyphTime * 9.0 + level * 9.0);
  float wobble = (hash12(cell * 2.31 + tick * 17.7) - 0.5) * uFlicker * 0.4 + (level - 0.5) * 0.1;
  float tone = clamp(pow(value, 0.75) + wobble, 0.0, 1.0);
  float index = floor(tone * (uCount - 1.0) + 0.5);
  float decode = max(aux.g, 1.0 - aux.r);
  if (decode > 0.02) {
    float frame = floor(uGlyphTime * 20.0);
    if (hash12(cell * 3.7 + frame * 5.3) < decode * 1.25) index = 1.0 + floor(hash12(cell + frame * 1.37) * (uCount - 1.0));
  }
  float present = step(pick, uDensity * mix(1.0, 0.3 + tone * 1.1, 0.55));
  float cutoff = smoothstep(0.03, 0.1, value);
  float focus = step(hash12(cell * 0.71 + 9.2 + uSeedValue), uDepth);
  float coverage = sampleGlyph(index, local, coord, focus * 1.2);
  float alpha = uOpacity * present * cutoff * coverage * mix(1.0, 0.35 + 0.65 * level, 0.55) * (1.0 - focus * 0.5);
  if (uLight < 0.5) {
    vec3 light = field.rgb * 0.55 + vec3(0.03) * field.a;
    return vec4(light * alpha, 0.6 * field.a * alpha);
  }
  vec3 ink = visible * 0.8;
  return vec4(ink * alpha, alpha);
}
`;

const HALO = `#version 300 es
precision highp float;
uniform float uDownscale;
in vec2 vUv;
out vec4 outColor;
${GLYPHS}
void main() {
  outColor = glyphAt(gl_FragCoord.xy * uDownscale);
}`;

const BLUR = `#version 300 es
precision highp float;
uniform sampler2D uSource;
uniform vec2 uStep;
in vec2 vUv;
out vec4 outColor;
void main() {
  vec4 sum = texture(uSource, vUv) * 0.2270270270;
  sum += texture(uSource, vUv + uStep * 1.3846153846) * 0.3162162162;
  sum += texture(uSource, vUv - uStep * 1.3846153846) * 0.3162162162;
  sum += texture(uSource, vUv + uStep * 3.2307692308) * 0.0702702703;
  sum += texture(uSource, vUv - uStep * 3.2307692308) * 0.0702702703;
  outColor = sum;
}`;

const COMPOSITE = `#version 300 es
precision highp float;
uniform sampler2D uHalo;
uniform float uGlow;
uniform float uGradient;
uniform float uGrain;
uniform float uFrame;
in vec2 vUv;
out vec4 outColor;
${GLYPHS}
void main() {
  vec4 base = texture(uField, vUv) * uGradient;
  vec4 glyph = glyphAt(gl_FragCoord.xy);
  vec4 halo = texture(uHalo, vUv) * uGlow;
  vec4 color;
  if (uLight < 0.5) {
    color = base + glyph + halo;
  } else {
    color = glyph + base * (1.0 - glyph.a);
    color += halo * 0.6 * (1.0 - color.a);
  }
  float grain = (hash12(gl_FragCoord.xy + uFrame * vec2(17.0, 59.0)) + hash12(gl_FragCoord.xy * 1.31 + uFrame * 7.0) - 1.0) * uGrain;
  float body = clamp(color.a, 0.0, 1.0);
  color.rgb += grain * (0.25 + body) * 0.5;
  color.a = clamp(color.a, 0.0, 1.0);
  color.rgb = clamp(color.rgb, 0.0, color.a);
  outColor = color;
}`;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const toLinear = (value: number) =>
  value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;

const toLab = ([r, g, b]: number[]) => {
  const lr = toLinear(r);
  const lg = toLinear(g);
  const lb = toLinear(b);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};

type ProgramBundle = {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
};

type Target = {
  textures: WebGLTexture[];
  framebuffer: WebGLFramebuffer | null;
  width: number;
  height: number;
};

type Atlas = {
  texture: WebGLTexture;
  count: number;
  grid: [number, number];
};

const compile = (
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
): WebGLShader | null => {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
};

const link = (
  gl: WebGL2RenderingContext,
  fragmentSource: string,
): ProgramBundle | null => {
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fragment = compile(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!vertex || !fragment || !program) return null;
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const info = gl.getActiveUniform(program, i);
    if (!info) continue;
    const name = info.name.replace(/\[0\]$/, "");
    uniforms[name] = gl.getUniformLocation(program, name);
  }
  return { program, uniforms };
};

const createTarget = (gl: WebGL2RenderingContext, count: number): Target => {
  const textures = Array.from({ length: count }, () => {
    const texture = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  });
  return { textures, framebuffer: gl.createFramebuffer(), width: 0, height: 0 };
};

const sizeTarget = (
  gl: WebGL2RenderingContext,
  target: Target,
  width: number,
  height: number,
) => {
  if (target.width === width && target.height === height) return;
  target.width = width;
  target.height = height;
  gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
  target.textures.forEach((texture, i) => {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA8,
      width,
      height,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null,
    );
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0 + i,
      gl.TEXTURE_2D,
      texture,
      0,
    );
  });
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
};

const buildAtlas = (
  gl: WebGL2RenderingContext,
  characters: string,
  fontFamily: string,
): Atlas => {
  const list = [...new Set([...characters].filter((char) => char !== "\n" && char !== "\r"))];
  if (!list.length) list.push(" ");
  const font = `300 ${Math.round(ATLAS_CELL_H * FONT_SCALE)}px ${fontFamily}`;
  const columns = Math.min(ATLAS_COLUMNS, list.length);
  const rows = Math.ceil(list.length / columns);
  const canvas = document.createElement("canvas");
  canvas.width = ATLAS_CELL_W * columns;
  canvas.height = ATLAS_CELL_H * rows;
  const context = canvas.getContext("2d");
  if (context) {
    context.font = font;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "#fff";
    list.forEach((char, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      context.fillText(
        char,
        column * ATLAS_CELL_W + ATLAS_CELL_W / 2,
        row * ATLAS_CELL_H + ATLAS_CELL_H / 2 + 3,
      );
    });
  }
  const texture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return { texture, count: list.length, grid: [columns, rows] };
};

type GradientASCIIProps = {
  colors?: string[];
  shape?: ShapeName;
  characters?: string;
  cellSize?: number;
  density?: number;
  glyphOpacity?: number;
  glow?: number;
  depthOfField?: number;
  flicker?: number;
  softness?: number;
  scale?: number;
  flow?: number;
  speed?: number;
  gradientOpacity?: number;
  grain?: number;
  variation?: number;
  mouseInteraction?: boolean;
  scrambleRadius?: number;
  clickEffect?: ClickEffectName;
  intro?: boolean;
  lightMode?: boolean;
  fontFamily?: string;
  dpr?: number;
  className?: string;
  style?: CSSProperties;
} & Omit<ComponentPropsWithoutRef<"div">, "children">;

type Settings = {
  colors: string[];
  shape: number;
  characters: string;
  cellSize: number;
  density: number;
  glyphOpacity: number;
  glow: number;
  depthOfField: number;
  flicker: number;
  softness: number;
  scale: number;
  flow: number;
  speed: number;
  gradientOpacity: number;
  grain: number;
  variation: number;
  mouseInteraction: boolean;
  scrambleRadius: number;
  clickEffect: number;
  intro: boolean;
  lightMode: boolean;
  fontFamily: string;
  dpr: number | undefined;
};

function GradientASCII({
  colors = DEFAULT_COLORS,
  shape = "horizon",
  characters = DEFAULT_CHARACTERS,
  cellSize = 18,
  density = 0.8,
  glyphOpacity = 0.85,
  glow = 0.2,
  depthOfField = 0,
  flicker = 0.2,
  softness = 0.5,
  scale = 1,
  flow = 0.5,
  speed = 1,
  gradientOpacity = 0.9,
  grain = 0.08,
  variation = 0,
  mouseInteraction = true,
  scrambleRadius = 0.1,
  clickEffect = "wave",
  intro = true,
  lightMode = false,
  fontFamily = DEFAULT_FONT,
  dpr,
  className = "",
  style,
  ...rest
}: GradientASCIIProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wakeRef = useRef<(() => void) | null>(null);
  const palette = (
    Array.isArray(colors) && colors.length ? colors : DEFAULT_COLORS
  ).slice(0, MAX_COLORS);
  const settings: Settings = {
    colors: palette.length > 1 ? palette : [palette[0], palette[0]],
    shape: SHAPES[shape] ?? 0,
    characters: characters || DEFAULT_CHARACTERS,
    cellSize: clamp(cellSize, 6, 64),
    density: clamp(density, 0, 1),
    glyphOpacity: clamp(glyphOpacity, 0, 1),
    glow: clamp(glow, 0, 2),
    depthOfField: clamp(depthOfField, 0, 1),
    flicker: clamp(flicker, 0, 1),
    softness: clamp(softness, 0, 1),
    scale: clamp(scale, 0.4, 2.5),
    flow: clamp(flow, 0, 2),
    speed: Math.max(0, speed),
    gradientOpacity: clamp(gradientOpacity, 0, 1),
    grain: clamp(grain, 0, 0.4),
    variation: Math.max(0, variation),
    mouseInteraction,
    scrambleRadius: clamp(scrambleRadius, 0.02, 0.4),
    clickEffect: CLICK_EFFECTS[clickEffect] ?? 1,
    intro,
    lightMode,
    fontFamily: fontFamily || DEFAULT_FONT,
    dpr,
  };
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const gl = canvas?.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      depth: false,
      stencil: false,
    });
    if (!container || !canvas || !gl) return undefined;

    const field = link(gl, FIELD);
    const halo = link(gl, HALO);
    const blur = link(gl, BLUR);
    const composite = link(gl, COMPOSITE);
    if (!field || !halo || !blur || !composite) return undefined;
    const vao = gl.createVertexArray();
    const fieldTarget = createTarget(gl, 2);
    const haloA = createTarget(gl, 1);
    const haloB = createTarget(gl, 1);

    const probe = document
      .createElement("canvas")
      .getContext("2d", { willReadFrequently: true });
    const colorCache = new Map<string, number[]>();
    const parse = (value: string) => {
      const key = String(value);
      const cached = colorCache.get(key);
      if (cached) return cached;
      let rgb = [0, 0, 0];
      if (probe) {
        probe.clearRect(0, 0, 1, 1);
        probe.fillStyle = "#000000";
        probe.fillStyle = key;
        probe.fillRect(0, 0, 1, 1);
        const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
        rgb = [r / 255, g / 255, b / 255];
      }
      colorCache.set(key, rgb);
      return rgb;
    };

    const reduce =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const view = { width: 1, height: 1, ratio: 1 };
    const ramp = new Float32Array(MAX_COLORS * 3);
    const clickData = new Float32Array(MAX_CLICKS * 4);
    const clicks: { x: number; y: number; age: number }[] = [];
    const trailData = new Float32Array(MAX_TRAIL * 4);
    const trail: { x: number; y: number; age: number }[] = [];
    const pointer = { x: 0, y: 0, inside: false };
    let atlas: Atlas | null = null;
    let atlasKey = "";
    let paletteKey = "";
    let time = 0;
    let glyphTime = 0;
    let introClock = settingsRef.current.intro && !reduce ? 0 : 1;
    let frameSeed = 0;
    let grainClock = 0;
    let raf = 0;
    let last = 0;
    let visible = true;
    let disposed = false;

    const syncAtlas = () => {
      const s = settingsRef.current;
      const key = `${s.fontFamily}|${s.characters}`;
      if (key === atlasKey && atlas) return;
      atlasKey = key;
      if (atlas) gl.deleteTexture(atlas.texture);
      atlas = buildAtlas(gl, s.characters, s.fontFamily);
      document.fonts?.load?.(`300 64px ${s.fontFamily}`, s.characters).then(
        () => {
          if (disposed || atlasKey !== key) return;
          if (atlas) gl.deleteTexture(atlas.texture);
          atlas = buildAtlas(gl, s.characters, s.fontFamily);
          draw();
        },
        () => {},
      );
    };

    const syncPalette = () => {
      const s = settingsRef.current;
      const key = s.colors.join(",");
      if (key === paletteKey) return;
      paletteKey = key;
      s.colors.forEach((color, i) => ramp.set(toLab(parse(color)), i * 3));
    };

    const bindGlyphs = (
      program: ProgramBundle,
      width: number,
      height: number,
    ) => {
      if (!atlas) return;
      const s = settingsRef.current;
      const u = program.uniforms;
      const cellH = s.cellSize * view.ratio;
      const cellW = cellH * (ATLAS_CELL_W / ATLAS_CELL_H);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fieldTarget.textures[0]);
      gl.uniform1i(u.uField, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, fieldTarget.textures[1]);
      gl.uniform1i(u.uAux, 1);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, atlas.texture);
      gl.uniform1i(u.uAtlas, 2);
      gl.uniform2f(u.uResolution, width, height);
      gl.uniform2f(u.uCell, cellW, cellH);
      gl.uniform2f(
        u.uOffset,
        (width - Math.ceil(width / cellW) * cellW) / 2,
        (height - Math.ceil(height / cellH) * cellH) / 2,
      );
      gl.uniform2f(u.uAtlasGrid, atlas.grid[0], atlas.grid[1]);
      gl.uniform1f(u.uCount, atlas.count);
      gl.uniform1f(u.uDensity, s.density);
      gl.uniform1f(u.uOpacity, s.glyphOpacity);
      gl.uniform1f(u.uFlicker, reduce ? 0 : s.flicker);
      gl.uniform1f(u.uDepth, s.depthOfField);
      gl.uniform1f(u.uGlyphTime, glyphTime);
      gl.uniform1f(u.uSeedValue, s.variation);
      gl.uniform1f(u.uLight, s.lightMode ? 1 : 0);
    };

    const draw = () => {
      const s = settingsRef.current;
      const aspect = view.width / view.height;
      syncAtlas();
      syncPalette();
      gl.bindVertexArray(vao);
      gl.disable(gl.BLEND);

      gl.bindFramebuffer(gl.FRAMEBUFFER, fieldTarget.framebuffer);
      gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]);
      gl.viewport(0, 0, fieldTarget.width, fieldTarget.height);
      gl.useProgram(field.program);
      const fu = field.uniforms;
      gl.uniform1f(fu.uAspect, aspect);
      gl.uniform1f(fu.uTime, time);
      gl.uniform1i(fu.uShape, s.shape);
      gl.uniform3fv(fu.uRamp, ramp);
      gl.uniform1i(fu.uCount, s.colors.length);
      gl.uniform1f(fu.uScale, s.scale);
      gl.uniform1f(fu.uSoftness, s.softness);
      gl.uniform1f(fu.uFlow, s.flow);
      gl.uniform2f(fu.uSeed, s.variation * 3.17, s.variation * 1.91);
      gl.uniform4fv(fu.uTrail, trailData);
      gl.uniform1f(fu.uRadius, s.scrambleRadius);
      gl.uniform4fv(fu.uClicks, clickData);
      gl.uniform1i(fu.uClickEffect, s.clickEffect);
      gl.uniform1f(fu.uIntro, introClock);
      gl.uniform1f(fu.uFrame, frameSeed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      const glowing = s.glow > 0.001;
      if (glowing) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, haloA.framebuffer);
        gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
        gl.viewport(0, 0, haloA.width, haloA.height);
        gl.useProgram(halo.program);
        bindGlyphs(halo, canvas.width, canvas.height);
        gl.uniform1f(halo.uniforms.uDownscale, canvas.width / haloA.width);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        gl.useProgram(blur.program);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1i(blur.uniforms.uSource, 0);
        gl.bindFramebuffer(gl.FRAMEBUFFER, haloB.framebuffer);
        gl.bindTexture(gl.TEXTURE_2D, haloA.textures[0]);
        gl.uniform2f(blur.uniforms.uStep, 1 / haloA.width, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindFramebuffer(gl.FRAMEBUFFER, haloA.framebuffer);
        gl.bindTexture(gl.TEXTURE_2D, haloB.textures[0]);
        gl.uniform2f(blur.uniforms.uStep, 0, 1 / haloA.height);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(composite.program);
      bindGlyphs(composite, canvas.width, canvas.height);
      const cu = composite.uniforms;
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, haloA.textures[0]);
      gl.uniform1i(cu.uHalo, 3);
      gl.uniform1f(cu.uGlow, glowing ? s.glow : 0);
      gl.uniform1f(cu.uGradient, s.gradientOpacity);
      gl.uniform1f(cu.uGrain, s.grain);
      gl.uniform1f(cu.uFrame, frameSeed);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const wake = () => {
      if (!raf && !disposed && visible && !document.hidden)
        raf = requestAnimationFrame(frame);
    };

    const resize = () => {
      const s = settingsRef.current;
      view.width = Math.max(1, container.clientWidth);
      view.height = Math.max(1, container.clientHeight);
      view.ratio = Math.min(s.dpr || window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(view.width * view.ratio));
      canvas.height = Math.max(1, Math.round(view.height * view.ratio));
      sizeTarget(
        gl,
        fieldTarget,
        Math.max(1, Math.round(canvas.width / 2)),
        Math.max(1, Math.round(canvas.height / 2)),
      );
      const haloWidth = Math.max(1, Math.round(canvas.width / 4));
      const haloHeight = Math.max(1, Math.round(canvas.height / 4));
      sizeTarget(gl, haloA, haloWidth, haloHeight);
      sizeTarget(gl, haloB, haloWidth, haloHeight);
      draw();
      wake();
    };

    const updateInput = (dt: number) => {
      trail.forEach((point) => {
        point.age += dt;
      });
      while (trail.length && trail[trail.length - 1]!.age > TRAIL_LIFE)
        trail.pop();
      for (let i = 0; i < MAX_TRAIL; i++) {
        const point = trail[i];
        if (!point) {
          trailData[i * 4 + 2] = 0;
          continue;
        }
        const k = 1 - point.age / TRAIL_LIFE;
        trailData.set([point.x, point.y, k * k, 0], i * 4);
      }
      clicks.forEach((click) => {
        click.age += dt;
      });
      while (clicks.length && clicks[clicks.length - 1]!.age > CLICK_LIFE)
        clicks.pop();
      for (let i = 0; i < MAX_CLICKS; i++) {
        const click = clicks[i];
        if (!click) {
          clickData[i * 4 + 3] = 0;
          continue;
        }
        const k = click.age / CLICK_LIFE;
        const envelope = Math.min(1, click.age / 0.08) * (1 - k) * (1 - k);
        clickData.set([click.x, click.y, click.age, envelope], i * 4);
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (disposed || !visible || document.hidden) return;
      const s = settingsRef.current;
      const dt = last ? clamp((now - last) / 1000, 0.001, 0.05) : 1 / 60;
      last = now;
      if (!reduce) {
        time += dt * s.speed * 0.5;
        glyphTime += dt * Math.max(s.speed, 0.15);
      }
      if (introClock < 1)
        introClock = Math.min(1, introClock + dt / INTRO_SECONDS);
      grainClock += dt;
      if (!reduce && grainClock > 1 / 24) {
        grainClock = 0;
        frameSeed = (frameSeed + 1) % 97;
      }
      updateInput(dt);
      draw();
      const busy =
        !reduce || introClock < 1 || clicks.length > 0 || trail.length > 0;
      if (busy) raf = requestAnimationFrame(frame);
      else last = 0;
    };

    const locate = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const x = (event.clientX - rect.left) / Math.max(1, rect.width);
      const y = 1 - (event.clientY - rect.top) / Math.max(1, rect.height);
      const aspect = rect.width / Math.max(1, rect.height);
      pointer.inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
      pointer.x = (x - 0.5) * aspect;
      pointer.y = y - 0.5;
    };

    const onPointerMove = (event: PointerEvent) => {
      locate(event);
      const s = settingsRef.current;
      if (!pointer.inside || !s.mouseInteraction || reduce) return;
      const head = trail[0];
      const gap = head
        ? Math.hypot(pointer.x - head.x, pointer.y - head.y)
        : Infinity;
      if (gap < TRAIL_STEP) return;
      if (head && head.age < 0.1) {
        const steps = Math.min(6, Math.floor(gap / (TRAIL_STEP * 2)));
        for (let i = 1; i <= steps; i++) {
          const k = i / (steps + 1);
          trail.unshift({
            x: head.x + (pointer.x - head.x) * k,
            y: head.y + (pointer.y - head.y) * k,
            age: 0,
          });
        }
      }
      trail.unshift({ x: pointer.x, y: pointer.y, age: 0 });
      trail.length = Math.min(trail.length, MAX_TRAIL);
      wake();
    };

    const onPointerDown = (event: PointerEvent) => {
      locate(event);
      const s = settingsRef.current;
      if (!pointer.inside || !s.clickEffect || reduce) return;
      clicks.unshift({ x: pointer.x, y: pointer.y, age: 0 });
      if (clicks.length > MAX_CLICKS) clicks.pop();
      wake();
    };

    const onVisibility = () => {
      last = 0;
      wake();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    const intersection = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) {
        last = 0;
        wake();
      }
    });
    intersection.observe(container);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    resize();
    wakeRef.current = wake;

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      wakeRef.current = null;
      resizeObserver.disconnect();
      intersection.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("visibilitychange", onVisibility);
      [fieldTarget, haloA, haloB].forEach((target) => {
        target.textures.forEach((texture) => gl.deleteTexture(texture));
        gl.deleteFramebuffer(target.framebuffer);
      });
      if (atlas) gl.deleteTexture(atlas.texture);
      gl.deleteVertexArray(vao);
      [field, halo, blur, composite].forEach((item) =>
        gl.deleteProgram(item.program),
      );
      // Avoid loseContext — blanks the canvas and fights HMR remounts
    };
  }, []);

  useEffect(() => {
    wakeRef.current?.();
  });

  return (
    <div
      ref={containerRef}
      className={`gradient-ascii-container${className ? ` ${className}` : ""}`}
      style={style}
      aria-hidden="true"
      {...rest}
    >
      <canvas
        ref={canvasRef}
        className="gradient-ascii-canvas"
        aria-hidden="true"
      />
    </div>
  );
}


export type RecentWorkProject = {
  name: string;
  year: string;
  clientType: string;
  oneLiner: string;
  tags: string[];
  metric: string;
  metricLabel: string;
  href: string;
  ready: boolean;
  imageSrc: string;
  imageAlt: string;
};

export type RecentWorkStackProps = {
  heading?: string;
  intro?: string;
  seeAllLabel?: string;
  seeAllHref?: string;
  ctaReady?: string;
  ctaSoon?: string;
  projects?: RecentWorkProject[];
  asciiColors?: string[];
  className?: string;
};

function placeholderSvg(label: string, from: string, to: string) {
  const id = label.replace(/\W+/g, "").slice(0, 12) || "g";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient><pattern id="${id}g" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M0 48V0h48" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1"/></pattern></defs><rect width="1200" height="900" fill="url(#${id})"/><rect width="1200" height="900" fill="url(#${id}g)"/><circle cx="980" cy="180" r="160" fill="rgba(255,255,255,0.08)"/><circle cx="220" cy="720" r="220" fill="rgba(0,0,0,0.18)"/><text x="72" y="120" fill="rgba(255,255,255,0.55)" font-family="Georgia,serif" font-size="28" letter-spacing="4">PROJECT</text><text x="72" y="780" fill="rgba(255,255,255,0.92)" font-family="Georgia,serif" font-size="56">${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const PLACEHOLDER_PROJECTS: RecentWorkProject[] = [
  {
    name: "Aurora Atelier",
    year: "2025",
    clientType: "Retail brand",
    oneLiner:
      "A flagship storefront with lookbooks, appointments and a quiet product story.",
    tags: ["Brand website", "Lookbook", "Booking"],
    metric: "2.8×",
    metricLabel: "qualified enquiries",
    href: "#",
    ready: true,
    imageSrc: placeholderSvg("Aurora Atelier", "#2a1810", "#d0112b"),
    imageAlt: "Placeholder retail project cover",
  },
  {
    name: "Harbor Table",
    year: "2025",
    clientType: "Hospitality",
    oneLiner:
      "Menus, reservations and kitchen alerts shaped around how the floor actually runs.",
    tags: ["Ordering site", "Menus", "WhatsApp"],
    metric: "1 tap",
    metricLabel: "order to the pass",
    href: "#",
    ready: true,
    imageSrc: placeholderSvg("Harbor Table", "#1a2420", "#3d6b5a"),
    imageAlt: "Placeholder hospitality project cover",
  },
  {
    name: "Northline Clinic",
    year: "2024",
    clientType: "Healthcare",
    oneLiner:
      "A calm site for care areas, hours and booking patients can trust at a glance.",
    tags: ["Brand website", "Booking", "Trust"],
    metric: "Clear",
    metricLabel: "care, hours and booking",
    href: "#",
    ready: false,
    imageSrc: placeholderSvg("Northline Clinic", "#1c2228", "#4a6270"),
    imageAlt: "Placeholder healthcare project cover",
  },
  {
    name: "Ledger Portal",
    year: "2024",
    clientType: "Services",
    oneLiner:
      "Accounts, documents and admin tools shaped around an existing workflow.",
    tags: ["Web application", "Portal", "Admin"],
    metric: "Own",
    metricLabel: "tools that fit the team",
    href: "#",
    ready: false,
    imageSrc: placeholderSvg("Ledger Portal", "#1a1a1c", "#4a4a50"),
    imageAlt: "Placeholder portal project cover",
  },
];

const DEFAULT_ASCII = ["#FF5729", "#ff7a4d", "#d0112b", "#4a050c"];

export default function RecentWorkStack({
  heading = "Recent work",
  intro = "A sticky stack of case cards over a live ASCII horizon. Swap in your projects when you are ready.",
  seeAllLabel = "See all work",
  seeAllHref = "#",
  ctaReady = "View case study",
  ctaSoon = "Case study soon",
  projects = PLACEHOLDER_PROJECTS,
  asciiColors = DEFAULT_ASCII,
  className = "",
}: RecentWorkStackProps) {
  useInjectStyles();
  const labelId = useId();
  const count = projects.length;
  const sectionStyle = {
    "--stack-count": String(count),
    backgroundColor: "#020203",
    color: "#f4f1ea",
  } as CSSProperties;

  return (
    <section
      className={`rws-section${className ? ` ${className}` : ""}`}
      style={sectionStyle}
      aria-labelledby="recent-work-heading"
    >
      <div className="rws-silkBg" aria-hidden="true">
        <div className="rws-silkBgPin">
          <GradientASCII
            colors={[...asciiColors]}
            shape="horizon"
            characters=" .=+*xX0S8#@"
            cellSize={16}
            density={0.88}
            glyphOpacity={0.9}
            gradientOpacity={0.85}
            glow={0.32}
            flicker={0.18}
            softness={0.45}
            scale={1.12}
            flow={0.55}
            speed={0.95}
            grain={0.07}
            mouseInteraction
            clickEffect="wave"
            intro
            lightMode={false}
          />
        </div>
      </div>

      <div className="rws-inner">
        <header className="rws-header">
          <h2 id="recent-work-heading" className="rws-heading">
            {heading}
            <span className="rws-count" aria-hidden="true">
              ({count})
            </span>
          </h2>
          <p className="rws-intro">{intro}</p>
          <a href={seeAllHref} className="rws-seeAll">
            {seeAllLabel}
          </a>
        </header>

        <div className="rws-stack">
          {projects.map((project, i) => {
            const indexLabel = `${String(i + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
            const nameId = `${labelId}-${i}`;
            const cardStyle = { "--stack-i": i } as CSSProperties;

            return (
              <Fragment key={`${project.name}-${i}`}>
                <article
                  className="rws-card"
                  style={cardStyle}
                  aria-labelledby={nameId}
                >
                  <div className="rws-body">
                    <div className="rws-main">
                      <div className="rws-metaRow">
                        <p className="rws-index">{indexLabel}</p>
                        <p className="rws-year">{project.year}</p>
                      </div>

                      <h3 className="rws-name" id={nameId}>
                        {project.name}
                      </h3>
                      <p className="rws-clientType">{project.clientType}</p>
                      <p className="rws-oneLiner">{project.oneLiner}</p>

                      <ul className="rws-tags">
                        {project.tags.map((tag) => (
                          <li key={tag}>{tag}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rws-footer">
                      <div className="rws-metricBlock">
                        <p className="rws-metric">{project.metric}</p>
                        <p className="rws-metricLabel">{project.metricLabel}</p>
                      </div>

                      {project.ready ? (
                        <a href={project.href} className="rws-cta">
                          {ctaReady}
                          <span className="rws-ctaIcon" aria-hidden="true">
                            →
                          </span>
                        </a>
                      ) : (
                        <span className="rws-cta rws-ctaSoon">
                          {ctaSoon}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="rws-media">
                    <img
                      src={project.imageSrc}
                      alt={project.imageAlt}
                      className="rws-image"
                      loading={i === 0 ? "eager" : "lazy"}
                      draggable={false}
                    />
                  </div>
                </article>

                {i < count - 1 ? (
                  <div className="rws-runway" aria-hidden="true" />
                ) : null}
              </Fragment>
            );
          })}

          <div className="rws-hold" aria-hidden="true" />
        </div>
      </div>
    </section>
  );
}
