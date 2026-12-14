import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";

export const saasDynamicTextSchema = z.object({
  hookVerb: z.string().default("Give"),
  hookQualifier: z.string().default("your"),
  hookAudience: z.string().default("team"),
  hookHighlight: z.string().default("superpowers"),
  bridgeWord1: z.string().default("Help"),
  bridgeWord2: z.string().default("them"),
  bridgeWord3: z.string().default("unlock"),
  bridgeWord4: z.string().default("their"),
  outroLead: z.string().default("potential"),
  outroConnector: z.string().default("with"),
  counterSuffix: z.string().default("better"),
  maxMultiplier: z.number().int().min(2).max(99).default(10),
  brandWord: z.string().default("Feedback"),
  accentStart: z.string().default("#EC287A"),
  accentMid: z.string().default("#C812C6"),
  accentEnd: z.string().default("#8C1AF2"),
  audioSrc: z.string().optional(),
});

export type SaasDynamicTextProps = z.infer<typeof saasDynamicTextSchema>;

export const SAAS_DYNAMIC_TEXT_DEFAULTS: SaasDynamicTextProps = {
  hookVerb: "Give",
  hookQualifier: "your",
  hookAudience: "team",
  hookHighlight: "superpowers",
  bridgeWord1: "Help",
  bridgeWord2: "them",
  bridgeWord3: "unlock",
  bridgeWord4: "their",
  outroLead: "potential",
  outroConnector: "with",
  counterSuffix: "better",
  maxMultiplier: 10,
  brandWord: "Feedback",
  accentStart: "#EC287A",
  accentMid: "#C812C6",
  accentEnd: "#8C1AF2",
};

export const SAAS_DYNAMIC_TEXT_CONFIG = {
  id: "SaasDynamicTextVideo",
  width: 1920,
  height: 1080,
  fps: 30,
  durationInFrames: 223,
} as const;

const STAGE_WIDTH = 736;
const STAGE_HEIGHT = 414;

const SCENE_BOUNDS = {
  scene01: { from: 0, durationInFrames: 83 },
  scene02: { from: 83, durationInFrames: 63 },
  scene03: { from: 146, durationInFrames: 77 },
} as const;

const COLORS = {
  scene01Bg: "#F5F5F5",
  scene01ArcPink: "rgba(238, 152, 224, 0.44)",
  scene01MutedGrey: "#878391",
  scene01CursorFill: "#FFFFFF",
  scene01CursorStroke: "#5E1B99",

  whiteBg: "#FDFDFD",
  pureWhite: "#FFFFFF",
  nearBlack: "#111111",

  auroraBlue: "#B0C0FF",
  auroraPurple: "#A864F2",
  auroraPink: "#F492EC",

  ring1: "#DC8BFA",
  ring2: "#E9B5FC",
  ring3: "#F3D3FD",
  ring4: "#FAECFE",

  pillBgStart: "#F6EBFE",
  pillBgMid: "#ECE5FE",
  pillBgEnd: "#E0D9FD",
  pillBorder: "rgba(176, 134, 242, 0.50)",
  pillShadow: "rgba(148, 86, 226, 0.16)",

  feedbackPinkStart: "#F53E7C",
  feedbackPinkEnd: "#DF2E8E",
} as const;

const FONT_FAMILY =
  '"Inter", "Inter Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';

const CLAMP = {
  extrapolateLeft: "clamp" as const,
  extrapolateRight: "clamp" as const,
};

const easeOutCubic = Easing.out(Easing.cubic);
const easeInOutCubic = Easing.inOut(Easing.cubic);
const easeOutQuad = Easing.out(Easing.quad);
const easeInQuad = Easing.in(Easing.quad);

function clampedInterpolate(
  frame: number,
  inputRange: [number, number],
  outputRange: [number, number],
  easing?: (t: number) => number
): number {
  return interpolate(frame, inputRange, outputRange, {
    ...CLAMP,
    ...(easing ? { easing } : {}),
  });
}

function lerpRgb(
  t: number,
  from: [number, number, number],
  to: [number, number, number]
): string {
  const c = Math.max(0, Math.min(1, t));
  const r = Math.round(from[0] + (to[0] - from[0]) * c);
  const g = Math.round(from[1] + (to[1] - from[1]) * c);
  const b = Math.round(from[2] + (to[2] - from[2]) * c);
  return `rgb(${r}, ${g}, ${b})`;
}

interface HandCursorProps {
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
  rotation?: number;
}

const HandCursor: React.FC<HandCursorProps> = ({
  x,
  y,
  scale = 1,
  opacity = 1,
  rotation = -14,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 52,
        height: 54,
        opacity,
        transform: `translate(-16px, -6px) rotate(${rotation}deg) scale(${scale})`,
        transformOrigin: "16px 6px",
        pointerEvents: "none",
      }}
    >
      <svg
        width="52"
        height="54"
        viewBox="0 0 48 50"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M17.5 6.5C17.5 4.567 19.067 3 21 3C22.933 3 24.5 4.567 24.5 6.5V20.5H26C26 18.567 27.567 17 29.5 17C31.433 17 33 18.567 33 20.5V21.5H34.2C36.02 21.5 37.5 22.98 37.5 24.8V26.2C39.15 26.2 40.5 27.55 40.5 29.2V34.5C40.5 40.85 35.35 46 29 46H23.2C18.7 46 15.1 43.3 13.2 39.2L7.7 28.4C6.75 26.6 7.45 24.35 9.25 23.4C10.95 22.5 13.05 23.1 14.05 24.75L17.5 30.2V6.5Z"
          fill={COLORS.scene01CursorFill}
          stroke={COLORS.scene01CursorStroke}
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="24.5"
          y1="20.5"
          x2="24.5"
          y2="27.5"
          stroke={COLORS.scene01CursorStroke}
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <line
          x1="31.5"
          y1="21.5"
          x2="31.5"
          y2="28"
          stroke={COLORS.scene01CursorStroke}
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <line
          x1="37"
          y1="25.5"
          x2="37"
          y2="30"
          stroke={COLORS.scene01CursorStroke}
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

const Scene01: React.FC<
  Pick<
    SaasDynamicTextProps,
    | "hookVerb"
    | "hookQualifier"
    | "hookAudience"
    | "hookHighlight"
    | "accentStart"
    | "accentMid"
    | "accentEnd"
  >
> = ({
  hookVerb,
  hookQualifier,
  hookAudience,
  hookHighlight,
  accentStart,
  accentMid,
  accentEnd,
}) => {
  const frame = useCurrentFrame();

  const arcScale = clampedInterpolate(frame, [0, 82], [0.97, 1.06]);
  const arcShiftX = clampedInterpolate(frame, [0, 82], [14, -14]);
  const arcShiftY = clampedInterpolate(frame, [0, 82], [6, -8]);

  const giveScale = clampedInterpolate(frame, [0, 12], [3.12, 1.0], easeOutCubic);
  const giveYOffset = clampedInterpolate(frame, [0, 12], [-10, 0], easeOutCubic);

  const qualifierTargetWidth = Math.max(96, hookQualifier.length * 28.5);
  const audienceTargetWidth = Math.max(108, hookAudience.length * 31.5);

  const yourOpacity = clampedInterpolate(frame, [13, 16], [0, 1], easeOutQuad);
  const yourWidth = clampedInterpolate(
    frame,
    [12, 16],
    [0, qualifierTargetWidth],
    easeOutCubic
  );

  const teamOpacity = clampedInterpolate(frame, [19, 22], [0, 1], easeOutQuad);
  const teamWidth = clampedInterpolate(
    frame,
    [18, 22],
    [0, audienceTargetWidth],
    easeOutCubic
  );

  const trackPanX = clampedInterpolate(frame, [29, 57], [0, -232], easeInOutCubic);
  const greyMix = clampedInterpolate(frame, [36, 48], [0, 1], easeOutQuad);

  const superOpacity = clampedInterpolate(frame, [38, 41], [0, 1], easeOutQuad);
  const superBaseScale = clampedInterpolate(frame, [39, 58], [0.68, 1.0], easeOutCubic);

  let clickScale = 1.0;
  if (frame >= 67 && frame < 70) {
    clickScale = clampedInterpolate(frame, [67, 70], [1.0, 0.84], easeOutQuad);
  } else if (frame >= 70 && frame <= 72) {
    clickScale = 0.84;
  } else if (frame > 72 && frame <= 76) {
    clickScale = clampedInterpolate(frame, [72, 76], [0.84, 1.02], easeOutCubic);
  } else if (frame > 76) {
    clickScale = clampedInterpolate(frame, [76, 82], [1.02, 1.32], easeInQuad);
  }

  const releaseShiftX = clampedInterpolate(frame, [76, 82], [0, -48], easeInQuad);
  const gradPos = ((frame - 38) * 3.8 + 200) % 200;

  const cursorOpacity = clampedInterpolate(frame, [46, 48], [0, 1]);
  const cursorX =
    frame <= 60
      ? clampedInterpolate(frame, [46, 60], [635, 368], easeOutCubic)
      : 368 + clampedInterpolate(frame, [76, 82], [0, -10], easeInQuad);
  const cursorY =
    frame <= 60
      ? clampedInterpolate(frame, [46, 60], [405, 220], easeOutCubic)
      : 220 +
        (frame >= 67 && frame <= 72
          ? clampedInterpolate(frame, [67, 70], [0, -5], easeOutQuad)
          : clampedInterpolate(frame, [72, 76], [-5, 0], easeOutQuad));

  const cursorApproachScale = clampedInterpolate(
    frame,
    [46, 60],
    [0.72, 1.05],
    easeOutCubic
  );
  const cursorClickScale =
    frame >= 67 && frame < 70
      ? clampedInterpolate(frame, [67, 70], [1.0, 0.8], easeOutQuad)
      : frame >= 70 && frame <= 72
        ? 0.8
        : frame > 72 && frame <= 76
          ? clampedInterpolate(frame, [72, 76], [0.8, 1.02], easeOutCubic)
          : frame > 76
            ? clampedInterpolate(frame, [76, 82], [1.02, 1.28], easeInQuad)
            : 1.0;

  const giveGradient =
    frame < 13
      ? `linear-gradient(90deg, ${accentStart} 0%, ${accentMid} 100%)`
      : `linear-gradient(90deg, ${accentStart} 0%, ${accentMid} 55%, ${accentEnd} 100%)`;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.scene01Bg,
        overflow: "hidden",
        fontFamily: FONT_FAMILY,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 255 + arcShiftX,
          top: -375 + arcShiftY,
          width: 710,
          height: 625,
          borderRadius: "50%",
          border: `60px solid ${COLORS.scene01ArcPink}`,
          filter: "blur(34px)",
          transform: `rotate(-14deg) scale(${arcScale})`,
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `translate(${trackPanX + releaseShiftX}px, ${giveYOffset}px)`,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            whiteSpace: "nowrap",
            fontWeight: 600,
            letterSpacing: "-0.025em",
            lineHeight: 1.05,
          }}
        >
          <div
            style={{
              position: "relative",
              display: "inline-flex",
              alignItems: "baseline",
              fontSize: 47,
              transform: `scale(${giveScale})`,
              transformOrigin: "center center",
            }}
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "baseline",
                backgroundImage: giveGradient,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                opacity: 1 - greyMix,
              }}
            >
              <span>{hookVerb}</span>
              <span
                style={{
                  display: "inline-block",
                  maxWidth: yourWidth,
                  overflow: "hidden",
                  opacity: yourOpacity,
                  paddingLeft: yourWidth > 5 ? 12 : 0,
                }}
              >
                {hookQualifier}
              </span>
              <span
                style={{
                  display: "inline-block",
                  maxWidth: teamWidth,
                  overflow: "hidden",
                  opacity: teamOpacity,
                  paddingLeft: teamWidth > 5 ? 12 : 0,
                }}
              >
                {hookAudience}
              </span>
            </span>

            {greyMix > 0 && (
              <span
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  display: "inline-flex",
                  alignItems: "baseline",
                  color: COLORS.scene01MutedGrey,
                  opacity: greyMix,
                }}
              >
                <span>{hookVerb}</span>
                <span
                  style={{
                    display: "inline-block",
                    maxWidth: yourWidth,
                    overflow: "hidden",
                    opacity: yourOpacity,
                    paddingLeft: yourWidth > 5 ? 12 : 0,
                  }}
                >
                  {hookQualifier}
                </span>
                <span
                  style={{
                    display: "inline-block",
                    maxWidth: teamWidth,
                    overflow: "hidden",
                    opacity: teamOpacity,
                    paddingLeft: teamWidth > 5 ? 12 : 0,
                  }}
                >
                  {hookAudience}
                </span>
              </span>
            )}
          </div>

          {frame >= 38 && (
            <span
              style={{
                display: "inline-block",
                marginLeft: 24,
                fontSize: 68,
                fontWeight: 600,
                letterSpacing: "-0.028em",
                opacity: superOpacity,
                transform: `scale(${superBaseScale * clickScale})`,
                transformOrigin: "center center",
                backgroundImage: `linear-gradient(90deg, ${accentStart} 0%, ${accentMid} 25%, ${accentEnd} 50%, ${accentMid} 75%, ${accentStart} 100%)`,
                backgroundSize: "240% 100%",
                backgroundPosition: `${gradPos}% 50%`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              {hookHighlight}
            </span>
          )}
        </div>
      </div>

      {frame >= 46 && (
        <HandCursor
          x={cursorX}
          y={cursorY}
          scale={cursorApproachScale * cursorClickScale}
          opacity={cursorOpacity}
        />
      )}
    </AbsoluteFill>
  );
};

const Scene02: React.FC<
  Pick<
    SaasDynamicTextProps,
    "bridgeWord1" | "bridgeWord2" | "bridgeWord3" | "bridgeWord4"
  >
> = ({ bridgeWord1, bridgeWord2, bridgeWord3, bridgeWord4 }) => {
  const frame = useCurrentFrame();

  const auroraScale = clampedInterpolate(frame, [0, 8], [0.72, 1.0], easeOutCubic);
  const driftX = Math.sin(frame * 0.085) * 22;
  const driftY = Math.cos(frame * 0.07) * 12;

  const helpScale = clampedInterpolate(frame, [0, 8], [0.46, 1.0], easeOutCubic);

  const pan1 = clampedInterpolate(frame, [8, 16], [0, -195], easeOutCubic);
  const pan2 = clampedInterpolate(frame, [29, 44], [0, -735], easeInOutCubic);
  const exitShift = clampedInterpolate(frame, [57, 62], [0, -34], easeOutCubic);

  const themOpacity = clampedInterpolate(frame, [9, 12], [0, 1]);
  const unlockOpacity = clampedInterpolate(frame, [31, 34], [0, 1]);
  const theirOpacity = clampedInterpolate(frame, [38, 42], [0, 1]);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.whiteBg,
        overflow: "hidden",
        fontFamily: FONT_FAMILY,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${auroraScale})`,
          transformOrigin: "center center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 35 + driftX * 0.7,
            top: 175 + driftY,
            width: 320,
            height: 195,
            borderRadius: "50%",
            background: COLORS.auroraBlue,
            filter: "blur(56px)",
            opacity: 0.68,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 175 - driftX * 0.5,
            top: 125 - driftY * 0.6,
            width: 410,
            height: 215,
            borderRadius: "50%",
            background: COLORS.auroraPurple,
            filter: "blur(58px)",
            opacity: 0.76,
            transform: "rotate(-12deg)",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 420 + driftX * 0.6,
            top: 25 + driftY * 0.5,
            width: 440,
            height: 195,
            borderRadius: "50%",
            background: COLORS.auroraPink,
            filter: "blur(54px)",
            opacity: 0.76,
            transform: "rotate(-18deg)",
          }}
        />
      </div>

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "flex-start",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            whiteSpace: "nowrap",
            color: COLORS.pureWhite,
            fontSize: 122,
            fontWeight: 600,
            letterSpacing: "-0.032em",
            lineHeight: 1.0,
            marginLeft: 235,
            marginTop: -6,
            transform: `translateX(${pan1 + pan2 + exitShift}px)`,
          }}
        >
          <span
            style={{
              display: "inline-block",
              transform: `scale(${helpScale})`,
              transformOrigin: "center center",
            }}
          >
            {bridgeWord1}
          </span>
          <span style={{ marginLeft: 32, opacity: themOpacity }}>
            {bridgeWord2}
          </span>
          <span style={{ marginLeft: 130, opacity: unlockOpacity }}>
            {bridgeWord3}
          </span>
          <span style={{ marginLeft: 34, opacity: theirOpacity }}>
            {bridgeWord4}
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

function getCounterState(
  localFrame: number,
  maxMultiplier: number
): { num: string; showBetter: boolean } {
  if (localFrame < 31) return { num: "", showBetter: false };
  const progress = clampedInterpolate(localFrame, [31, 52], [0, 1], easeOutQuad);
  const current = Math.max(
    1,
    Math.min(maxMultiplier, Math.round(1 + (maxMultiplier - 1) * progress))
  );
  return {
    num: `${current}x`,
    showBetter: localFrame >= 34,
  };
}

const Scene03: React.FC<
  Pick<
    SaasDynamicTextProps,
    "outroLead" | "outroConnector" | "counterSuffix" | "maxMultiplier" | "brandWord"
  >
> = ({ outroLead, outroConnector, counterSuffix, maxMultiplier, brandWord }) => {
  const frame = useCurrentFrame();

  const connectorTargetWidth = Math.max(76, outroConnector.length * 23.5);
  const withOpacity = clampedInterpolate(frame, [5, 8], [0, 1], easeOutQuad);
  const withWidth = clampedInterpolate(
    frame,
    [4, 10],
    [0, connectorTargetWidth],
    easeOutCubic
  );

  const textShiftProgress = clampedInterpolate(
    frame,
    [19, 30],
    [0, 1],
    easeInOutCubic
  );
  const textExitX = clampedInterpolate(frame, [62, 70], [0, -250], easeInOutCubic);
  const textColorT = clampedInterpolate(frame, [20, 26], [0, 1], easeOutQuad);
  const textColor = lerpRgb(textColorT, [17, 17, 17], [255, 255, 255]);
  const textFontSize = 40 - 17 * textShiftProgress;
  const textCenterX = 368 - 140 * textShiftProgress + textExitX;

  const ringsBloom = clampedInterpolate(frame, [19, 32], [0, 1], easeOutCubic);
  const recenterProgress = clampedInterpolate(
    frame,
    [63, 75],
    [0, 1],
    easeInOutCubic
  );

  const hubCx = 455 + (368 - 455) * recenterProgress;
  const hubScale = 1.0 + 0.72 * recenterProgress;

  const pillOpen = clampedInterpolate(frame, [28, 34], [0, 1], easeOutCubic);
  const pillOpacity = clampedInterpolate(frame, [28, 30], [0, 1]);

  const isBrandReveal = frame >= 69;
  const counter = getCounterState(frame, maxMultiplier);

  const rings = [
    { w: 610, h: 434, color: COLORS.ring4, delay: 0 },
    { w: 492, h: 336, color: COLORS.ring3, delay: 1.5 },
    { w: 382, h: 236, color: COLORS.ring2, delay: 3 },
    { w: 288, h: 142, color: COLORS.ring1, delay: 4.5 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.whiteBg,
        overflow: "hidden",
        fontFamily: FONT_FAMILY,
      }}
    >
      {frame >= 19 && (
        <div
          style={{
            position: "absolute",
            left: hubCx,
            top: 207,
            transform: `translate(-50%, -50%) scale(${hubScale})`,
            transformOrigin: "center center",
            pointerEvents: "none",
          }}
        >
          {rings.map((ring, idx) => {
            const p = clampedInterpolate(
              frame - ring.delay,
              [19, 31],
              [0, 1],
              easeOutCubic
            );
            const rScale = 0.35 + 0.65 * p;
            return (
              <div
                key={idx}
                style={{
                  position: "absolute",
                  left: -ring.w / 2,
                  top: -ring.h / 2,
                  width: ring.w,
                  height: ring.h,
                  borderRadius: 999,
                  backgroundColor: ring.color,
                  opacity: p * ringsBloom,
                  transform: `scale(${rScale})`,
                  transformOrigin: "center center",
                }}
              />
            );
          })}
        </div>
      )}

      <div
        style={{
          position: "absolute",
          left: textCenterX,
          top: 207,
          transform: "translate(-50%, -50%)",
          display: "inline-flex",
          alignItems: "baseline",
          whiteSpace: "nowrap",
          fontSize: textFontSize,
          fontWeight: textShiftProgress > 0.5 ? 500 : 600,
          letterSpacing: "-0.02em",
          color: textColor,
          opacity: frame >= 70 ? 0 : 1,
        }}
      >
        <span>{outroLead}</span>
        <span
          style={{
            display: "inline-block",
            maxWidth: withWidth * (textFontSize / 40),
            overflow: "hidden",
            opacity: withOpacity,
            paddingLeft: withWidth > 4 ? 10 * (textFontSize / 40) : 0,
          }}
        >
          {outroConnector}
        </span>
      </div>

      {frame >= 28 && (
        <div
          style={{
            position: "absolute",
            left: hubCx,
            top: 207,
            minWidth: 206,
            paddingLeft: 24,
            paddingRight: 24,
            height: 62,
            borderRadius: 999,
            transform: `translate(-50%, -50%) scale(${
              (0.22 + 0.78 * pillOpen) * hubScale
            })`,
            transformOrigin: "center center",
            opacity: pillOpacity,
            background: `linear-gradient(115deg, ${COLORS.pillBgStart} 0%, ${COLORS.pillBgMid} 50%, ${COLORS.pillBgEnd} 100%)`,
            border: `1.5px solid ${COLORS.pillBorder}`,
            boxShadow: `0 6px 20px ${COLORS.pillShadow}, inset 0 1px 1px rgba(255,255,255,0.85)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          {!isBrandReveal ? (
            <div
              style={{
                display: "inline-flex",
                alignItems: "baseline",
                gap: 6,
                fontSize: 22,
                fontWeight: 600,
                letterSpacing: "-0.02em",
                fontVariantNumeric: "tabular-nums",
                color: COLORS.nearBlack,
                opacity: counter.num ? 1 : 0,
              }}
            >
              <span>{counter.num}</span>
              {counter.showBetter && <span>{counterSuffix}</span>}
            </div>
          ) : (
            <div
              style={{
                fontSize: 24,
                fontWeight: 600,
                letterSpacing: "-0.02em",
                whiteSpace: "nowrap",
                backgroundImage: `linear-gradient(90deg, ${COLORS.feedbackPinkStart} 0%, ${COLORS.feedbackPinkEnd} 100%)`,
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              {brandWord}
            </div>
          )}
        </div>
      )}
    </AbsoluteFill>
  );
};

export const SaasDynamicTextVideo: React.FC<Partial<SaasDynamicTextProps>> = (
  rawProps
) => {
  const props: SaasDynamicTextProps = {
    ...SAAS_DYNAMIC_TEXT_DEFAULTS,
    ...rawProps,
  };
  const { width, height } = useVideoConfig();
  const stageScale = Math.min(width / STAGE_WIDTH, height / STAGE_HEIGHT);

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.whiteBg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      {props.audioSrc ? <Audio src={props.audioSrc} /> : null}

      <div
        style={{
          position: "relative",
          width: STAGE_WIDTH,
          height: STAGE_HEIGHT,
          transform: `scale(${stageScale})`,
          transformOrigin: "center center",
          overflow: "hidden",
        }}
      >
        <Sequence
          from={SCENE_BOUNDS.scene01.from}
          durationInFrames={SCENE_BOUNDS.scene01.durationInFrames}
          name="Scene01_Hook"
        >
          <Scene01
            hookVerb={props.hookVerb}
            hookQualifier={props.hookQualifier}
            hookAudience={props.hookAudience}
            hookHighlight={props.hookHighlight}
            accentStart={props.accentStart}
            accentMid={props.accentMid}
            accentEnd={props.accentEnd}
          />
        </Sequence>

        <Sequence
          from={SCENE_BOUNDS.scene02.from}
          durationInFrames={SCENE_BOUNDS.scene02.durationInFrames}
          name="Scene02_AuroraBridge"
        >
          <Scene02
            bridgeWord1={props.bridgeWord1}
            bridgeWord2={props.bridgeWord2}
            bridgeWord3={props.bridgeWord3}
            bridgeWord4={props.bridgeWord4}
          />
        </Sequence>

        <Sequence
          from={SCENE_BOUNDS.scene03.from}
          durationInFrames={SCENE_BOUNDS.scene03.durationInFrames}
          name="Scene03_PillReveal"
        >
          <Scene03
            outroLead={props.outroLead}
            outroConnector={props.outroConnector}
            counterSuffix={props.counterSuffix}
            maxMultiplier={props.maxMultiplier}
            brandWord={props.brandWord}
          />
        </Sequence>
      </div>
    </AbsoluteFill>
  );
};

export default SaasDynamicTextVideo;
