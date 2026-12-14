"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, motion } from "framer-motion";
import {
  Compass,
  Fuel,
  Gauge,
  Heart,
  Landmark,
  LocateFixed,
  MapPin,
  Mic,
  MicOff,
  Shield,
  Star,
  Wallet,
} from "lucide-react";

/**
 * Merges Tailwind CSS class names with conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Represents a clickable dispatch objective synced with the GPS radar.
 */
export interface GtaRoleplayObjective {
  /** Unique identifier for the objective. */
  id: string;
  /** Short mission or district title. */
  title: string;
  /** Formatted payout string. */
  payout: string;
  /** Street label displayed beneath the minimap when tracked. */
  street: string;
  /** Distance readout displayed alongside the street label. */
  distance: string;
  /** Target point coordinates on the 220x140 radar grid. */
  coords: {
    x: number;
    y: number;
  };
}

/**
 * Configuration props for the tactical 3-zone GTA 5 roleplay HUD.
 */
export interface GtaRoleplayHudProps {
  /** Server title shown in the top status bar. */
  serverName?: string;
  /** Server region tag shown beside the server name. */
  serverRegion?: string;
  /** Current connected player count. */
  onlineCount?: number;
  /** Liquid cash balance in dollars. */
  cashBalance?: number;
  /** Bank account balance in dollars. */
  bankBalance?: number;
  /** Active wanted level from 0 to 5 stars. */
  wantedStars?: number;
  /** Initial voice microphone mute state. */
  initialVoiceMuted?: boolean;
  /** Player health percentage from 0 to 100. */
  healthPercent?: number;
  /** Player armor percentage from 0 to 100. */
  armorPercent?: number;
  /** Current vehicle speed in km/h. */
  speed?: number;
  /** Maximum speedometer scale in km/h. */
  maxSpeed?: number;
  /** Remaining fuel percentage from 0 to 100. */
  fuelPercent?: number;
  /** Dispatch objectives available for selection and GPS tracking. */
  objectives?: GtaRoleplayObjective[];
  /** Identifier of the objective tracked on initial render. */
  initialObjectiveId?: string;
  /** Optional Tailwind classes applied to the outer HUD frame. */
  className?: string;
  /** Callback fired when the user clicks a wanted star. */
  onWantedStarsChange?: (stars: number) => void;
  /** Callback fired when the voice mic button is toggled. */
  onVoiceToggle?: (muted: boolean) => void;
  /** Callback fired when GPS tracking is updated to an objective. */
  onTrackObjective?: (objective: GtaRoleplayObjective) => void;
}

const DEFAULT_OBJECTIVES: GtaRoleplayObjective[] = [
  {
    id: "vinewood",
    title: "Vinewood Motel",
    payout: "$18,500",
    street: "Vinewood Blvd",
    distance: "480m",
    coords: { x: 164, y: 40 },
  },
  {
    id: "pillbox",
    title: "Pillbox Hill",
    payout: "$6,400",
    street: "Elgin Ave",
    distance: "620m",
    coords: { x: 48, y: 108 },
  },
  {
    id: "del-perro",
    title: "Del Perro Pier",
    payout: "$12,000",
    street: "Del Perro Fwy",
    distance: "1.1km",
    coords: { x: 178, y: 114 },
  },
];

const PLAYER_POS = { x: 110, y: 88 };
const ZOOM_LEVELS = [1, 2, 3] as const;
const ZOOM_SCALE: Record<(typeof ZOOM_LEVELS)[number], number> = {
  1: 1,
  2: 1.32,
  3: 1.68,
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function formatCurrency(amount: number): string {
  return `$${Math.max(0, Math.round(amount)).toLocaleString("en-US")}`;
}

function deriveGear(speed: number): string {
  if (speed <= 2) return "N";
  if (speed < 28) return "G1";
  if (speed < 55) return "G2";
  if (speed < 84) return "G3";
  if (speed < 120) return "G4";
  if (speed < 160) return "G5";
  return "G6";
}

function buildRoutePath(target: { x: number; y: number }): string {
  const midX = PLAYER_POS.x + Math.round((target.x - PLAYER_POS.x) * 0.55);
  return `M ${PLAYER_POS.x} ${PLAYER_POS.y} L ${midX} ${PLAYER_POS.y} L ${midX} ${target.y} L ${target.x} ${target.y}`;
}

/**
 * Clean 3-zone tactical HUD for GTA 5 and FiveM roleplay interfaces.
 * Renders a top status bar, bottom-left GPS radar and vitals card,
 * and bottom-right dispatch objective selector and speedometer gauge.
 */
export function GtaRoleplayHud({
  serverName = "LOS SANTOS RP",
  serverRegion = "US-EAST",
  onlineCount = 745,
  cashBalance = 48250,
  bankBalance = 1489000,
  wantedStars = 3,
  initialVoiceMuted = false,
  healthPercent = 85,
  armorPercent = 60,
  speed = 89,
  maxSpeed = 240,
  fuelPercent = 68,
  objectives = DEFAULT_OBJECTIVES,
  initialObjectiveId = "vinewood",
  className,
  onWantedStarsChange,
  onVoiceToggle,
  onTrackObjective,
}: GtaRoleplayHudProps) {
  const dotPatternId = React.useId();
  const safeObjectives =
    objectives.length > 0 ? objectives : DEFAULT_OBJECTIVES;

  const [activeWanted, setActiveWanted] = React.useState<number>(() =>
    clamp(wantedStars, 0, 5)
  );
  const [voiceMuted, setVoiceMuted] = React.useState<boolean>(initialVoiceMuted);
  const [zoom, setZoom] = React.useState<(typeof ZOOM_LEVELS)[number]>(1);
  const [selectedObjectiveId, setSelectedObjectiveId] = React.useState<string>(
    () =>
      safeObjectives.find((item) => item.id === initialObjectiveId)?.id ??
      safeObjectives[0].id
  );
  const [trackedObjectiveId, setTrackedObjectiveId] = React.useState<string>(
    () =>
      safeObjectives.find((item) => item.id === initialObjectiveId)?.id ??
      safeObjectives[0].id
  );
  const [isThrottling, setIsThrottling] = React.useState<boolean>(false);
  const [simSpeed, setSimSpeed] = React.useState<number>(() =>
    clamp(speed, 0, maxSpeed)
  );
  const [simFuel, setSimFuel] = React.useState<number>(() =>
    clamp(fuelPercent, 0, 100)
  );

  React.useEffect(() => {
    setActiveWanted(clamp(wantedStars, 0, 5));
  }, [wantedStars]);

  React.useEffect(() => {
    if (!isThrottling) {
      setSimSpeed(clamp(speed, 0, maxSpeed));
    }
  }, [speed, maxSpeed, isThrottling]);

  React.useEffect(() => {
    setSimFuel(clamp(fuelPercent, 0, 100));
  }, [fuelPercent]);

  React.useEffect(() => {
    const baseSpeed = clamp(speed, 0, maxSpeed);
    const targetSpeed = isThrottling
      ? clamp(Math.max(baseSpeed + 76, 152), 0, maxSpeed)
      : baseSpeed;

    if (Math.abs(simSpeed - targetSpeed) < 1 && !isThrottling) {
      return;
    }

    const timer = window.setInterval(() => {
      setSimSpeed((current) => {
        const diff = targetSpeed - current;
        if (Math.abs(diff) <= 1.2) {
          return targetSpeed;
        }
        return current + diff * (isThrottling ? 0.14 : 0.12);
      });
      if (isThrottling) {
        setSimFuel((current) => Math.max(8, Number((current - 0.08).toFixed(2))));
      }
    }, 90);

    return () => window.clearInterval(timer);
  }, [isThrottling, speed, maxSpeed, simSpeed]);

  const selectedObjective =
    safeObjectives.find((item) => item.id === selectedObjectiveId) ??
    safeObjectives[0];
  const trackedObjective =
    safeObjectives.find((item) => item.id === trackedObjectiveId) ??
    safeObjectives[0];

  const clampedHealth = clamp(healthPercent, 0, 100);
  const clampedArmor = clamp(armorPercent, 0, 100);
  const displaySpeed = Math.round(clamp(simSpeed, 0, maxSpeed));
  const displayFuel = Math.round(clamp(simFuel, 0, 100));
  const speedRatio = maxSpeed > 0 ? clamp(simSpeed / maxSpeed, 0, 1) : 0;

  const arcRadius = 46;
  const arcSpan = 220;
  const circumference = 2 * Math.PI * arcRadius;
  const arcLength = (circumference * arcSpan) / 360;
  const arcDashOffset = arcLength * (1 - speedRatio);

  const radarScale = ZOOM_SCALE[zoom];
  const radarTransform = `translate(${PLAYER_POS.x} ${PLAYER_POS.y}) scale(${radarScale}) translate(${-PLAYER_POS.x} ${-PLAYER_POS.y})`;
  const routePath = buildRoutePath(trackedObjective.coords);
  const isSelectedTracked = selectedObjective.id === trackedObjective.id;

  const handleStarClick = (star: number) => {
    const next = star === activeWanted ? star - 1 : star;
    setActiveWanted(next);
    onWantedStarsChange?.(next);
  };

  const handleVoiceToggle = () => {
    setVoiceMuted((prev) => {
      const next = !prev;
      onVoiceToggle?.(next);
      return next;
    });
  };

  const handleTrackGps = () => {
    setTrackedObjectiveId(selectedObjective.id);
    onTrackObjective?.(selectedObjective);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={cn(
          "relative w-full overflow-hidden rounded-2xl border border-border bg-muted/25 p-5 sm:p-6 min-h-[540px] flex flex-col justify-between gap-12 text-foreground",
          className
        )}
      >
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full text-border"
        >
          <defs>
            <pattern
              id={dotPatternId}
              width="16"
              height="16"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="1.5" cy="1.5" r="1" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${dotPatternId})`} />
        </svg>

        <div className="relative z-10 flex flex-1 flex-col justify-between gap-12">
          {/* Zone 1: Top Status Bar */}
          <header className="rounded-2xl border border-border bg-card/95 backdrop-blur-md px-5 py-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-semibold tracking-tight text-foreground">
                {serverName}
              </span>
              <span className="rounded-full border border-border bg-muted/60 px-2.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
                {serverRegion}
              </span>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                <span
                  aria-hidden="true"
                  className="h-2 w-2 rounded-full bg-primary"
                />
                <span>{onlineCount.toLocaleString("en-US")} online</span>
              </div>
            </div>

            <div
              role="group"
              aria-label="Wanted level"
              className="flex items-center gap-1"
            >
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= activeWanted;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleStarClick(star)}
                    aria-label={`Set wanted level to ${star} ${
                      star === 1 ? "star" : "stars"
                    }`}
                    aria-pressed={active}
                    className="rounded-md p-1 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  >
                    <Star
                      className={cn(
                        "h-4 w-4 transition-colors",
                        active
                          ? "fill-primary text-primary"
                          : "text-muted-foreground/30"
                      )}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3 text-xs tabular-nums">
                <div className="flex items-center gap-1.5">
                  <Wallet
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-muted-foreground"
                  />
                  <span className="font-mono font-medium text-foreground">
                    {formatCurrency(cashBalance)}
                  </span>
                </div>
                <span aria-hidden="true" className="h-3.5 w-px bg-border" />
                <div className="flex items-center gap-1.5">
                  <Landmark
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-muted-foreground"
                  />
                  <span className="font-mono font-medium text-foreground">
                    {formatCurrency(bankBalance)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleVoiceToggle}
                aria-pressed={voiceMuted}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  voiceMuted
                    ? "border-border bg-muted text-muted-foreground hover:text-foreground"
                    : "border-border bg-background text-foreground hover:bg-muted/60"
                )}
              >
                {voiceMuted ? (
                  <MicOff aria-hidden="true" className="h-3.5 w-3.5" />
                ) : (
                  <Mic aria-hidden="true" className="h-3.5 w-3.5 text-primary" />
                )}
                <span>{voiceMuted ? "Muted" : "Voice on"}</span>
              </button>
            </div>
          </header>

          {/* Bottom Zones */}
          <div className="flex flex-col lg:flex-row items-stretch lg:items-end justify-between gap-4">
            {/* Zone 2: Bottom-Left Minimap & Vitals Card */}
            <section
              aria-label="Minimap and player vitals"
              className="rounded-2xl border border-border bg-card p-4 w-full lg:w-[320px] shrink-0 flex flex-col gap-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Compass
                    aria-hidden="true"
                    className="h-3.5 w-3.5 text-muted-foreground"
                  />
                  <span className="text-xs font-semibold tracking-tight text-foreground">
                    GPS Radar
                  </span>
                </div>

                <div
                  role="group"
                  aria-label="Minimap zoom"
                  className="flex items-center gap-1"
                >
                  {ZOOM_LEVELS.map((level) => {
                    const active = zoom === level;
                    return (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setZoom(level)}
                        aria-pressed={active}
                        className={cn(
                          "rounded-md px-2 py-0.5 font-mono text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                          active
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {level}x
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="relative h-36 w-full overflow-hidden rounded-xl border border-border bg-muted/35">
                <svg
                  viewBox="0 0 220 140"
                  role="img"
                  aria-label={`Street radar showing route to ${trackedObjective.title}`}
                  className="h-full w-full"
                >
                  <g
                    transform={radarTransform}
                    className="transition-transform duration-200 ease-out"
                  >
                    {/* City blocks */}
                    <rect
                      x="18"
                      y="16"
                      width="36"
                      height="24"
                      rx="3"
                      className="fill-card/80 stroke-border"
                      strokeWidth="0.8"
                    />
                    <rect
                      x="68"
                      y="16"
                      width="48"
                      height="24"
                      rx="3"
                      className="fill-card/80 stroke-border"
                      strokeWidth="0.8"
                    />
                    <rect
                      x="130"
                      y="16"
                      width="52"
                      height="24"
                      rx="3"
                      className="fill-card/80 stroke-border"
                      strokeWidth="0.8"
                    />
                    <rect
                      x="18"
                      y="52"
                      width="36"
                      height="32"
                      rx="3"
                      className="fill-card/80 stroke-border"
                      strokeWidth="0.8"
                    />
                    <rect
                      x="68"
                      y="52"
                      width="48"
                      height="32"
                      rx="3"
                      className="fill-card/80 stroke-border"
                      strokeWidth="0.8"
                    />
                    <rect
                      x="130"
                      y="52"
                      width="52"
                      height="32"
                      rx="3"
                      className="fill-card/80 stroke-border"
                      strokeWidth="0.8"
                    />
                    <rect
                      x="18"
                      y="96"
                      width="36"
                      height="28"
                      rx="3"
                      className="fill-card/80 stroke-border"
                      strokeWidth="0.8"
                    />
                    <rect
                      x="68"
                      y="96"
                      width="48"
                      height="28"
                      rx="3"
                      className="fill-card/80 stroke-border"
                      strokeWidth="0.8"
                    />
                    <rect
                      x="130"
                      y="96"
                      width="52"
                      height="28"
                      rx="3"
                      className="fill-card/80 stroke-border"
                      strokeWidth="0.8"
                    />

                    {/* Street network */}
                    <path
                      d="M 0 46 H 220 M 0 90 H 220 M 61 0 V 140 M 123 0 V 140 M 190 0 V 140"
                      className="stroke-border fill-none"
                      strokeWidth="1.4"
                    />
                    <path
                      d="M 0 10 H 220 M 0 130 H 220 M 11 0 V 140"
                      className="stroke-border fill-none"
                      strokeWidth="0.9"
                    />

                    {/* Active GPS Route */}
                    <path
                      d={routePath}
                      className="stroke-primary fill-none"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Waypoint Dot */}
                    <circle
                      cx={trackedObjective.coords.x}
                      cy={trackedObjective.coords.y}
                      r="7"
                      className="fill-primary/20"
                    />
                    <circle
                      cx={trackedObjective.coords.x}
                      cy={trackedObjective.coords.y}
                      r="3.5"
                      className="fill-primary"
                    />

                    {/* Player Heading Chevron */}
                    <polygon
                      points={`${PLAYER_POS.x},${PLAYER_POS.y - 6} ${
                        PLAYER_POS.x + 5
                      },${PLAYER_POS.y + 5} ${PLAYER_POS.x},${
                        PLAYER_POS.y + 2.5
                      } ${PLAYER_POS.x - 5},${PLAYER_POS.y + 5}`}
                      className="fill-foreground stroke-card"
                      strokeWidth="1.2"
                    />
                  </g>
                </svg>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-1.5 min-w-0">
                  <MapPin
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0 text-primary"
                  />
                  <span className="truncate font-medium text-foreground">
                    {trackedObjective.street} · {trackedObjective.distance}
                  </span>
                </div>
                <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                  {trackedObjective.title}
                </span>
              </div>

              <div className="flex flex-col gap-2.5 pt-0.5">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-medium text-foreground">
                      <Heart
                        aria-hidden="true"
                        className="h-3.5 w-3.5 text-primary"
                      />
                      Health
                    </span>
                    <span className="font-mono tabular-nums text-foreground">
                      {clampedHealth}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <motion.div
                      className="h-full rounded-full bg-primary"
                      initial={false}
                      animate={{ width: `${clampedHealth}%` }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-medium text-foreground">
                      <Shield
                        aria-hidden="true"
                        className="h-3.5 w-3.5 text-muted-foreground"
                      />
                      Armor
                    </span>
                    <span className="font-mono tabular-nums text-foreground">
                      {clampedArmor}%
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                    <motion.div
                      className="h-full rounded-full bg-foreground/75"
                      initial={false}
                      animate={{ width: `${clampedArmor}%` }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Zone 3: Bottom-Right Dispatch Objective & Speedometer */}
            <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-end">
              {/* Active Objective Card */}
              <section
                aria-label="Dispatch objectives"
                className="rounded-2xl border border-border bg-card p-4 w-full sm:w-[290px] flex flex-col gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-tight text-foreground">
                    Active Dispatch
                  </span>
                  <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                    {safeObjectives.length} contracts
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  {safeObjectives.map((objective) => {
                    const selected = objective.id === selectedObjective.id;
                    const tracked = objective.id === trackedObjective.id;
                    return (
                      <button
                        key={objective.id}
                        type="button"
                        onClick={() => setSelectedObjectiveId(objective.id)}
                        aria-pressed={selected}
                        className={cn(
                          "w-full rounded-xl border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                          selected
                            ? "border-primary bg-primary/5"
                            : "border-border bg-background hover:bg-muted/50"
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 text-xs font-medium text-foreground truncate">
                            {tracked && (
                              <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                              />
                            )}
                            <span className="truncate">{objective.title}</span>
                          </span>
                          <span className="shrink-0 font-mono text-xs font-medium tabular-nums text-muted-foreground">
                            {objective.payout}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleTrackGps}
                  className={cn(
                    "inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    isSelectedTracked
                      ? "border border-border bg-muted/60 text-foreground hover:bg-muted"
                      : "bg-primary text-primary-foreground hover:bg-primary/90"
                  )}
                >
                  <LocateFixed aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{isSelectedTracked ? "GPS Active" : "Track GPS"}</span>
                </button>
              </section>

              {/* Speedometer Card */}
              <section
                aria-label="Vehicle speedometer"
                className="rounded-2xl border border-border bg-card p-4 w-full sm:w-[220px] flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold tracking-tight text-foreground">
                    Telemetry
                  </span>
                  <span className="rounded-md border border-border bg-muted px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-foreground">
                    {deriveGear(displaySpeed)}
                  </span>
                </div>

                <div className="relative flex flex-col items-center justify-center pt-1">
                  <svg
                    viewBox="0 0 120 88"
                    aria-hidden="true"
                    className="h-24 w-32 overflow-visible"
                  >
                    <g transform="rotate(160 60 54)">
                      <circle
                        cx="60"
                        cy="54"
                        r={arcRadius}
                        className="fill-none stroke-border"
                        strokeWidth="7"
                        strokeLinecap="round"
                        strokeDasharray={`${arcLength} ${circumference}`}
                      />
                      <circle
                        cx="60"
                        cy="54"
                        r={arcRadius}
                        className="fill-none stroke-primary transition-[stroke-dashoffset] duration-150 ease-out"
                        strokeWidth="7"
                        strokeLinecap="round"
                        strokeDasharray={`${arcLength} ${circumference}`}
                        strokeDashoffset={arcDashOffset}
                      />
                    </g>
                  </svg>
                  <div className="absolute inset-x-0 bottom-2 flex flex-col items-center">
                    <span className="text-3xl font-bold tracking-tight tabular-nums leading-none text-foreground">
                      {displaySpeed}
                    </span>
                    <span className="mt-1 font-mono text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                      KM/H
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-medium text-foreground">
                      <Fuel
                        aria-hidden="true"
                        className="h-3.5 w-3.5 text-muted-foreground"
                      />
                      Fuel
                    </span>
                    <span className="font-mono tabular-nums text-foreground">
                      {displayFuel}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-[width] duration-150 ease-out"
                      style={{ width: `${displayFuel}%` }}
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsThrottling((prev) => !prev)}
                  aria-pressed={isThrottling}
                  className={cn(
                    "inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    isThrottling
                      ? "bg-primary text-primary-foreground hover:bg-primary/90"
                      : "border border-border bg-muted/50 text-foreground hover:bg-muted"
                  )}
                >
                  <Gauge aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{isThrottling ? "Coast" : "Throttle"}</span>
                </button>
              </section>
            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

export default GtaRoleplayHud;
