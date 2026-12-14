import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Local physics and visual tokens to keep the component 100% portable
 * across any shadcn/ui + Tailwind v4 project without external CSS files.
 */
const COMPONENT_THEME = {
  "--ease-spring": "cubic-bezier(0.22, 1, 0.36, 1)",
  "--prism-transition": "480ms",
} as React.CSSProperties;

/**
 * Normalized 0–1 coordinates for the three axes of the triangular radar prism.
 */
export interface GoalMetrics {
  /** Top vertex weight (0 to 1), e.g., Cost */
  top: number;
  /** Bottom-left vertex weight (0 to 1), e.g., Availability */
  left: number;
  /** Bottom-right vertex weight (0 to 1), e.g., Performance */
  right: number;
}

/**
 * Labels for the three corners of the triangular prism chart.
 */
export interface GoalAxes {
  top: string;
  left: string;
  right: string;
}

/**
 * Data contract for each selectable priority choice.
 */
export interface GoalOption {
  id: string;
  label: string;
  heading: string;
  description: string;
  metrics: GoalMetrics;
  /** Optional axis key to subtly highlight when this goal is active */
  highlightAxis?: keyof GoalAxes | null;
}

/**
 * Accent color palettes for the luminous triangular radar prism.
 * Defaults to "cyan" to preserve the signature studio aesthetic.
 */
const ACCENT_PALETTES = {
  cyan: {
    fillStops: ["#1A5C7E", "#2981AC", "#48B2DF", "#76D6FF"],
    sheenStops: ["#9BE5FF", "#4BC1F2", "#0E3B54"],
    strokeStops: ["#7CCAEF", "#6DD0FA", "#B8EDFF"],
    ambient: ["#38BDF8", "#0EA5E9"],
    bloom: "#40BDF5",
    wireOverlay: "#DDF5FF",
    axisRing: "rgba(110, 210, 255, 0.38)",
  },
  violet: {
    fillStops: ["#3B2475", "#5B3BB0", "#845EF7", "#B197FC"],
    sheenStops: ["#D0BFFF", "#9775FA", "#2B1859"],
    strokeStops: ["#9775FA", "#B197FC", "#E5DBFF"],
    ambient: ["#8B5CF6", "#7C3AED"],
    bloom: "#9775FA",
    wireOverlay: "#F3EBFF",
    axisRing: "rgba(177, 151, 252, 0.42)",
  },
  emerald: {
    fillStops: ["#0F5947", "#158065", "#27B892", "#5EEAD4"],
    sheenStops: ["#99F6E4", "#34D399", "#083D31"],
    strokeStops: ["#6EE7B7", "#5EEAD4", "#CCFBF1"],
    ambient: ["#10B981", "#059669"],
    bloom: "#34D399",
    wireOverlay: "#E6FFF8",
    axisRing: "rgba(94, 234, 212, 0.38)",
  },
  amber: {
    fillStops: ["#783E10", "#B45B12", "#EA8C24", "#FCD34D"],
    sheenStops: ["#FDE68A", "#F59E0B", "#4D2506"],
    strokeStops: ["#FBBF24", "#FCD34D", "#FEF3C7"],
    ambient: ["#F59E0B", "#D97706"],
    bloom: "#FBBF24",
    wireOverlay: "#FFF9E6",
    axisRing: "rgba(252, 211, 77, 0.4)",
  },
} as const;

export type AccentPreset = keyof typeof ACCENT_PALETTES;

/**
 * Default axes matching the reference showcase.
 */
export const DEFAULT_GOAL_AXES: GoalAxes = {
  top: "Cost",
  left: "Availability",
  right: "Performance",
};

/**
 * Default priority options matching the reference showcase.
 */
export const DEFAULT_GOAL_OPTIONS: GoalOption[] = [
  {
    id: "performance",
    label: "Performance",
    heading: "Goals updated",
    description:
      "We focus on reducing latency and keeping the UI consistently responsive, even under heavy traffic loads.",
    metrics: { top: 0.15, left: 0.55, right: 1.0 },
    highlightAxis: null,
  },
  {
    id: "availability",
    label: "Availability",
    heading: "Goals updated",
    description:
      "We prioritize multi-region failover and zero-downtime resilience to keep critical services online around the clock.",
    metrics: { top: 0.25, left: 1.0, right: 0.52 },
    highlightAxis: "left",
  },
  {
    id: "cost",
    label: "Cost",
    heading: "Goals updated",
    description:
      "We optimize compute allocation and auto-scale idle resources aggressively to minimize monthly infrastructure spend.",
    metrics: { top: 0.9, left: 0.46, right: 0.46 },
    highlightAxis: "top",
  },
  {
    id: "revenue",
    label: "Revenue",
    heading: "Goals updated",
    description:
      "We balance conversion-critical speed with high checkout uptime to maximize revenue impact during peak demand.",
    metrics: { top: 0.48, left: 0.78, right: 0.84 },
    highlightAxis: null,
  },
];

/**
 * CVA variants for the outer container shell.
 */
const aiGoalsCardVariants = cva(
  [
    "relative w-full rounded-[34px] p-[12px] sm:p-[13px]",
    "bg-card border border-border/60 text-card-foreground",
    "shadow-[0_20px_55px_rgba(0,0,0,0.045),0_2px_8px_rgba(0,0,0,0.02)]",
    "dark:shadow-[0_24px_64px_rgba(0,0,0,0.55),0_2px_10px_rgba(0,0,0,0.3)]",
    "antialiased select-none",
  ].join(" "),
  {
    variants: {
      size: {
        default: "max-w-[840px]",
        compact: "max-w-[740px]",
        wide: "max-w-[920px]",
      },
    },
    defaultVariants: {
      size: "default",
    },
  }
);

export interface AiGoalsCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange">,
    VariantProps<typeof aiGoalsCardVariants> {
  /** Render the outer wrapper as a child slot element */
  asChild?: boolean;
  /** Muted first line of the left-panel headline */
  titleMuted?: string;
  /** Emphasized second line of the left-panel headline */
  titleEmphasis?: string;
  /** Supporting copy below the headline */
  subtitle?: string;
  /** Selectable priority goals that drive the triangular prism chart */
  goals?: GoalOption[];
  /** Labels for the three triangle corners */
  axes?: GoalAxes;
  /** Uncontrolled initial goal ID */
  defaultGoalId?: string;
  /** Controlled active goal ID */
  value?: string;
  /** Callback fired when the selected goal changes */
  onValueChange?: (goalId: string, goal: GoalOption) => void;
  /** Primary action button label */
  ctaLabel?: string;
  /** Button label while the training animation/promise is running */
  trainingLabel?: string;
  /** Optional handler invoked when the CTA button is clicked (supports async) */
  onTrain?: (activeGoal: GoalOption) => void | Promise<void>;
  /** Luminous prism color preset */
  accent?: AccentPreset;
}

// Geometry constants for the 360 x 236 triangular radar coordinate space
const TRIANGLE_GEO = {
  origin: { x: 180, y: 134 },
  top: { x: 180, y: 45 },
  left: { x: 88, y: 186 },
  right: { x: 272, y: 186 },
} as const;

type Point2D = { x: number; y: number };

/**
 * Maps normalized 0–1 axis metrics to exact 2D SVG polygon points.
 */
function metricsToPoints(metrics: GoalMetrics): [Point2D, Point2D, Point2D] {
  const clamp = (v: number) => Math.max(0.08, Math.min(1, v));
  const lerp = (a: Point2D, b: Point2D, t: number): Point2D => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  });

  return [
    lerp(TRIANGLE_GEO.origin, TRIANGLE_GEO.top, clamp(metrics.top)),
    lerp(TRIANGLE_GEO.origin, TRIANGLE_GEO.left, clamp(metrics.left)),
    lerp(TRIANGLE_GEO.origin, TRIANGLE_GEO.right, clamp(metrics.right)),
  ];
}

function formatPoints(pts: readonly Point2D[]): string {
  return pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Fan ray endpoints along the triangle base (10 equal segments across 184px).
 */
const FAN_RAY_X = [106.4, 124.8, 143.2, 161.6, 180, 198.4, 216.8, 235.2, 253.6];

/**
 * Interactive AI Goals Preference Card with a luminous triangular radar prism.
 * Fully keyboard navigable, dark/light theme auto-compatible via shadcn tokens,
 * and portable in a single self-contained file.
 */
const AiGoalsCard = React.forwardRef<HTMLDivElement, AiGoalsCardProps>(
  (
    {
      className,
      style,
      size,
      asChild = false,
      titleMuted = "Shaped by Your Choices,",
      titleEmphasis = "Driven by Your Vision",
      subtitle = "We will use that context when making future suggestions.",
      goals = DEFAULT_GOAL_OPTIONS,
      axes = DEFAULT_GOAL_AXES,
      defaultGoalId,
      value,
      onValueChange,
      ctaLabel = "Train your AI",
      trainingLabel = "Training AI...",
      onTrain,
      accent = "cyan",
      ...props
    },
    ref
  ) => {
    const Comp = asChild ? Slot : "div";
    const uniqueId = React.useId().replace(/:/g, "");
    const palette = ACCENT_PALETTES[accent] ?? ACCENT_PALETTES.cyan;

    // Resolve safe initial goal
    const safeGoals = goals.length > 0 ? goals : DEFAULT_GOAL_OPTIONS;
    const initialId = defaultGoalId ?? safeGoals[0].id;

    const [internalGoalId, setInternalGoalId] = React.useState<string>(initialId);
    const [hasInteracted, setHasInteracted] = React.useState<boolean>(false);
    const [isTraining, setIsTraining] = React.useState<boolean>(false);
    const [copyFading, setCopyFading] = React.useState<boolean>(false);

    const activeGoalId = value ?? internalGoalId;
    const activeGoal = React.useMemo(
      () => safeGoals.find((g) => g.id === activeGoalId) ?? safeGoals[0],
      [safeGoals, activeGoalId]
    );

    // Displayed copy state for smooth crossfade
    const [displayedCopy, setDisplayedCopy] = React.useState({
      heading: activeGoal.heading,
      description: activeGoal.description,
    });

    // Animated polygon coordinates
    const [animatedPoints, setAnimatedPoints] = React.useState<
      [Point2D, Point2D, Point2D]
    >(() => metricsToPoints(activeGoal.metrics));

    const currentPointsRef = React.useRef<[Point2D, Point2D, Point2D]>(
      animatedPoints
    );
    const rafRef = React.useRef<number | null>(null);
    const copyTimerRef = React.useRef<number | null>(null);
    const pillRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

    /**
     * Smoothly animates the triangular prism polygon to target points.
     */
    const animateToPoints = React.useCallback(
      (target: [Point2D, Point2D, Point2D], duration = 480) => {
        if (rafRef.current !== null) {
          cancelAnimationFrame(rafRef.current);
        }

        const start = currentPointsRef.current.map((p) => ({ ...p })) as [
          Point2D,
          Point2D,
          Point2D,
        ];
        const startTime = performance.now();

        const tick = (now: number) => {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = easeOutCubic(progress);

          const next = start.map((sp, i) => ({
            x: sp.x + (target[i].x - sp.x) * eased,
            y: sp.y + (target[i].y - sp.y) * eased,
          })) as [Point2D, Point2D, Point2D];

          currentPointsRef.current = next;
          setAnimatedPoints(next);

          if (progress < 1) {
            rafRef.current = requestAnimationFrame(tick);
          } else {
            rafRef.current = null;
          }
        };

        rafRef.current = requestAnimationFrame(tick);
      },
      []
    );

    // Sync animation & crossfade when activeGoal changes
    const prevGoalIdRef = React.useRef<string>(activeGoal.id);
    React.useEffect(() => {
      if (prevGoalIdRef.current === activeGoal.id) return;
      prevGoalIdRef.current = activeGoal.id;

      animateToPoints(metricsToPoints(activeGoal.metrics), 500);

      setCopyFading(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setDisplayedCopy({
          heading: activeGoal.heading,
          description: activeGoal.description,
        });
        setCopyFading(false);
      }, 130);
    }, [activeGoal, animateToPoints]);

    // Cleanup timers & animation frames on unmount
    React.useEffect(() => {
      return () => {
        if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
        if (copyTimerRef.current !== null)
          window.clearTimeout(copyTimerRef.current);
      };
    }, []);

    /**
     * Selects a goal option and notifies controlled consumers safely.
     */
    const selectGoal = React.useCallback(
      (goal: GoalOption) => {
        setHasInteracted(true);
        if (value === undefined) {
          setInternalGoalId(goal.id);
        }
        try {
          onValueChange?.(goal.id, goal);
        } catch (err) {
          console.error("AiGoalsCard onValueChange error:", err);
        }
      },
      [value, onValueChange]
    );

    /**
     * Full roving keyboard navigation (Arrow keys, Home, End) across goal pills.
     */
    const handlePillKeyDown = (
      event: React.KeyboardEvent<HTMLButtonElement>,
      index: number
    ) => {
      const count = safeGoals.length;
      let nextIndex: number | null = null;

      switch (event.key) {
        case "ArrowRight":
        case "ArrowDown":
          nextIndex = (index + 1) % count;
          break;
        case "ArrowLeft":
        case "ArrowUp":
          nextIndex = (index - 1 + count) % count;
          break;
        case "Home":
          nextIndex = 0;
          break;
        case "End":
          nextIndex = count - 1;
          break;
        default:
          return;
      }

      event.preventDefault();
      const targetGoal = safeGoals[nextIndex];
      if (targetGoal) {
        selectGoal(targetGoal);
        pillRefs.current[nextIndex]?.focus();
      }
    };

    /**
     * Allows clicking a chart axis pill to jump to a matching goal if present.
     */
    const handleAxisClick = (axisLabel: string) => {
      const match = safeGoals.find(
        (g) => g.label.toLowerCase() === axisLabel.toLowerCase()
      );
      if (match) {
        selectGoal(match);
      }
    };

    /**
     * Triggers the tactile recalibration pulse and optional async onTrain hook.
     */
    const handleTrainClick = async () => {
      if (isTraining) return;
      setIsTraining(true);

      const contracted: [Point2D, Point2D, Point2D] = [
        { x: TRIANGLE_GEO.origin.x, y: TRIANGLE_GEO.origin.y - 16 },
        { x: TRIANGLE_GEO.origin.x - 24, y: TRIANGLE_GEO.origin.y + 12 },
        { x: TRIANGLE_GEO.origin.x + 24, y: TRIANGLE_GEO.origin.y + 12 },
      ];

      animateToPoints(contracted, 320);

      try {
        await Promise.all([
          new Promise<void>((resolve) => window.setTimeout(resolve, 660)),
          Promise.resolve(onTrain?.(activeGoal)),
        ]);
      } catch (err) {
        console.error("AiGoalsCard onTrain error:", err);
      } finally {
        animateToPoints(metricsToPoints(activeGoal.metrics), 560);
        setIsTraining(false);
      }
    };

    // Split goals neatly into 2 balanced rows when 4 goals exist (matching signature layout)
    const firstRow = safeGoals.slice(0, 2);
    const secondRow = safeGoals.slice(2);
    const polygonString = formatPoints(animatedPoints);

    // Unique SVG Def IDs to prevent cross-instance collisions
    const ids = {
      polyFill: `${uniqueId}-polyFill`,
      tipSheen: `${uniqueId}-tipSheen`,
      polyStroke: `${uniqueId}-polyStroke`,
      ambientGlow: `${uniqueId}-ambientGlow`,
      softGlow: `${uniqueId}-softGlow`,
      gridFade: `${uniqueId}-gridFade`,
    };

    const renderChoicePill = (goal: GoalOption, index: number) => {
      const isSelected = goal.id === activeGoal.id;
      return (
        <button
          key={goal.id}
          ref={(el) => {
            pillRefs.current[index] = el;
          }}
          type="button"
          role="radio"
          aria-checked={isSelected}
          tabIndex={isSelected ? 0 : -1}
          onClick={() => selectGoal(goal)}
          onKeyDown={(e) => handlePillKeyDown(e, index)}
          className={cn(
            "relative rounded-full px-[15px] py-[6.5px] text-[12.5px] font-normal tracking-[-0.01em]",
            "bg-card text-card-foreground border border-border/80",
            "shadow-[0_1.5px_3px_rgba(0,0,0,0.06),0_1px_1px_rgba(0,0,0,0.03),inset_0_1px_0_rgba(255,255,255,0.9)]",
            "dark:bg-secondary dark:text-secondary-foreground dark:border-border",
            "dark:shadow-[0_2px_6px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.08)]",
            "hover:bg-accent hover:text-accent-foreground hover:-translate-y-[0.5px]",
            "active:translate-y-[0.5px] transition-all duration-150 cursor-pointer",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
            hasInteracted &&
              isSelected &&
              "border-foreground/25 ring-1 ring-foreground/10 dark:border-foreground/35 dark:ring-foreground/15"
          )}
        >
          {goal.label}
        </button>
      );
    };

    return (
      <Comp
        ref={ref}
        className={cn(aiGoalsCardVariants({ size }), className)}
        style={{ ...COMPONENT_THEME, ...style }}
        {...props}
      >
        {/* Inner Recessed Neutral Tray */}
        <div
          className={cn(
            "w-full rounded-[24px] p-[11px] sm:p-[12px]",
            "bg-muted/85 dark:bg-background/90",
            "shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] dark:shadow-[inset_0_1px_3px_rgba(0,0,0,0.45)]",
            "flex flex-col md:flex-row gap-[16px] md:gap-[18px]"
          )}
        >
          {/* ==================== LEFT CONTROL PANEL ==================== */}
          <section
            aria-label="Priority selection"
            className={cn(
              "w-full md:w-[342px] md:min-h-[472px] shrink-0 rounded-[20px]",
              "px-[24px] pt-[38px] pb-[24px] flex flex-col justify-between",
              "bg-secondary/65 dark:bg-card/75 border border-border/50",
              "shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
            )}
          >
            <div>
              {/* Dual-tone Editorial Headline */}
              <h2 className="text-[21.5px] sm:text-[22.5px] font-medium leading-[1.28] tracking-[-0.028em]">
                <span className="block text-muted-foreground">{titleMuted}</span>
                <span className="block text-foreground">{titleEmphasis}</span>
              </h2>

              {/* Supporting Copy */}
              <p className="mt-[20px] text-[13px] leading-[1.52] tracking-[-0.008em] text-muted-foreground max-w-[250px]">
                {subtitle}
              </p>

              {/* Keyboard-Navigable Priority Choice Pills */}
              <div
                role="radiogroup"
                aria-label="Optimization priorities"
                className="mt-[44px] flex flex-col gap-[10px]"
              >
                <div className="flex flex-wrap items-center gap-[9px]">
                  {firstRow.map((goal, idx) => renderChoicePill(goal, idx))}
                </div>
                {secondRow.length > 0 && (
                  <div className="flex flex-wrap items-center gap-[9px]">
                    {secondRow.map((goal, idx) =>
                      renderChoicePill(goal, idx + firstRow.length)
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Glossy 3D Primary CTA Button */}
            <div className="mt-[56px] md:mt-auto pt-[16px]">
              <button
                type="button"
                onClick={handleTrainClick}
                disabled={isTraining}
                aria-busy={isTraining}
                className={cn(
                  "group relative inline-flex items-center gap-[9px] rounded-full overflow-hidden",
                  "pl-[16px] pr-[20px] py-[10.5px] text-[13px] font-medium tracking-[-0.01em]",
                  "bg-primary text-primary-foreground border border-primary/80",
                  "shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.34),inset_0_-1px_1px_rgba(0,0,0,0.65),0_6px_14px_-2px_rgba(0,0,0,0.26),0_2px_4px_rgba(0,0,0,0.2)]",
                  "dark:shadow-[inset_0_1px_0.5px_rgba(255,255,255,0.5),inset_0_-1px_1px_rgba(0,0,0,0.25),0_6px_16px_-2px_rgba(0,0,0,0.55)]",
                  "hover:brightness-110 hover:-translate-y-[0.5px] active:translate-y-[0.5px]",
                  "transition-all duration-150 cursor-pointer disabled:cursor-wait",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                )}
              >
                {/* Glossy top-to-bottom specular bevel overlay */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-black/45 dark:from-white/20 dark:to-black/15"
                />

                {/* Orbital Progress Ring Icon */}
                <svg
                  className={cn(
                    "relative z-10 w-[14px] h-[14px] shrink-0",
                    isTraining && "animate-spin"
                  )}
                  style={isTraining ? { animationDuration: "850ms" } : undefined}
                  viewBox="0 0 16 16"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <circle
                    cx="8"
                    cy="8"
                    r="5.6"
                    stroke="currentColor"
                    strokeOpacity="0.28"
                    strokeWidth="1.45"
                  />
                  <path
                    d="M8 2.4A5.6 5.6 0 0 1 13.6 8A5.6 5.6 0 0 1 11.4 12.45"
                    stroke="currentColor"
                    strokeOpacity="0.92"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
                <span className="relative z-10">
                  {isTraining ? trainingLabel : ctaLabel}
                </span>
              </button>
            </div>
          </section>

          {/* ==================== RIGHT ELEVATED PRISM STAGE ==================== */}
          <section
            aria-live="polite"
            className={cn(
              "relative w-full flex-1 md:min-h-[472px] rounded-[20px]",
              "px-[26px] sm:px-[34px] pt-[38px] pb-[28px]",
              "flex flex-col justify-between overflow-hidden",
              // Uses inverted shadcn foreground/background tokens so the prism stage
              // stays an elevated obsidian display card in both Light and Dark themes.
              "bg-foreground text-background dark:bg-background dark:text-foreground",
              "border border-background/10 dark:border-border/80",
              "shadow-[0_44px_70px_-10px_rgba(0,0,0,0.36),0_22px_36px_-8px_rgba(0,0,0,0.25),0_8px_16px_-4px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.09)]",
              "dark:shadow-[0_36px_64px_-10px_rgba(0,0,0,0.75),0_14px_28px_-6px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.07)]"
            )}
          >
            {/* Subtle top-to-bottom studio depth gradient overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/[0.06] via-transparent to-black/55"
            />

            {/* Header Copy */}
            <header className="relative z-10">
              <h3
                className={cn(
                  "text-[21.5px] sm:text-[22.5px] font-medium leading-[1.25] tracking-[-0.022em] transition-opacity duration-200",
                  copyFading ? "opacity-40" : "opacity-100"
                )}
              >
                {displayedCopy.heading}
              </h3>
              <p
                className={cn(
                  "mt-[14px] text-[13px] leading-[1.52] tracking-[-0.005em] max-w-[325px]",
                  "text-background/60 dark:text-muted-foreground transition-opacity duration-200",
                  copyFading ? "opacity-30" : "opacity-100"
                )}
              >
                {displayedCopy.description}
              </p>
            </header>

            {/* Triangular Prism Radar Visualization */}
            <div className="relative z-10 mt-[24px] sm:mt-[18px] w-full flex items-center justify-center">
              <div className="relative w-full max-w-[360px] aspect-[360/236]">
                {/* Top Axis Pill */}
                <button
                  type="button"
                  onClick={() => handleAxisClick(axes.top)}
                  style={
                    activeGoal.highlightAxis === "top"
                      ? { borderColor: palette.axisRing }
                      : undefined
                  }
                  className={cn(
                    "absolute top-[4px] left-1/2 -translate-x-1/2 rounded-full px-[14px] py-[4.5px]",
                    "text-[11.5px] font-normal tracking-[-0.005em] whitespace-nowrap cursor-pointer",
                    "bg-background/10 text-background/65 border border-background/10",
                    "dark:bg-card/75 dark:text-muted-foreground dark:border-border",
                    "shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_2px_6px_rgba(0,0,0,0.35)]",
                    "hover:text-background dark:hover:text-foreground transition-colors duration-200",
                    "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                    activeGoal.highlightAxis === "top" &&
                      "text-background/95 dark:text-foreground"
                  )}
                >
                  {axes.top}
                </button>

                {/* SVG Triangular Prism Radar */}
                <svg
                  viewBox="0 0 360 236"
                  className="w-full h-full overflow-visible"
                  role="img"
                  aria-label={`Priority balance chart: ${axes.top} ${Math.round(
                    activeGoal.metrics.top * 100
                  )}%, ${axes.left} ${Math.round(
                    activeGoal.metrics.left * 100
                  )}%, ${axes.right} ${Math.round(
                    activeGoal.metrics.right * 100
                  )}%`}
                >
                  <defs>
                    <linearGradient
                      id={ids.polyFill}
                      x1="18%"
                      y1="12%"
                      x2="96%"
                      y2="94%"
                    >
                      <stop
                        offset="0%"
                        stopColor={palette.fillStops[0]}
                        stopOpacity="0.72"
                      />
                      <stop
                        offset="36%"
                        stopColor={palette.fillStops[1]}
                        stopOpacity="0.82"
                      />
                      <stop
                        offset="72%"
                        stopColor={palette.fillStops[2]}
                        stopOpacity="0.93"
                      />
                      <stop
                        offset="100%"
                        stopColor={palette.fillStops[3]}
                        stopOpacity="0.98"
                      />
                    </linearGradient>

                    <radialGradient
                      id={ids.tipSheen}
                      cx="84%"
                      cy="84%"
                      r="55%"
                    >
                      <stop
                        offset="0%"
                        stopColor={palette.sheenStops[0]}
                        stopOpacity="0.65"
                      />
                      <stop
                        offset="48%"
                        stopColor={palette.sheenStops[1]}
                        stopOpacity="0.18"
                      />
                      <stop
                        offset="100%"
                        stopColor={palette.sheenStops[2]}
                        stopOpacity="0"
                      />
                    </radialGradient>

                    <linearGradient
                      id={ids.polyStroke}
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop
                        offset="0%"
                        stopColor={palette.strokeStops[0]}
                        stopOpacity="0.45"
                      />
                      <stop
                        offset="55%"
                        stopColor={palette.strokeStops[1]}
                        stopOpacity="0.68"
                      />
                      <stop
                        offset="100%"
                        stopColor={palette.strokeStops[2]}
                        stopOpacity="0.95"
                      />
                    </linearGradient>

                    <radialGradient
                      id={ids.ambientGlow}
                      cx="62%"
                      cy="74%"
                      r="36%"
                    >
                      <stop
                        offset="0%"
                        stopColor={palette.ambient[0]}
                        stopOpacity="0.16"
                      />
                      <stop
                        offset="55%"
                        stopColor={palette.ambient[1]}
                        stopOpacity="0.05"
                      />
                      <stop offset="100%" stopColor="#000000" stopOpacity="0" />
                    </radialGradient>

                    <filter
                      id={ids.softGlow}
                      x="-20%"
                      y="-20%"
                      width="140%"
                      height="140%"
                    >
                      <feGaussianBlur stdDeviation="4.5" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>

                    <linearGradient
                      id={ids.gridFade}
                      x1="0%"
                      y1="0%"
                      x2="0%"
                      y2="100%"
                    >
                      <stop
                        offset="0%"
                        stopColor="#FFFFFF"
                        stopOpacity="0.22"
                      />
                      <stop
                        offset="40%"
                        stopColor="#FFFFFF"
                        stopOpacity="0.15"
                      />
                      <stop
                        offset="100%"
                        stopColor="#FFFFFF"
                        stopOpacity="0.11"
                      />
                    </linearGradient>
                  </defs>

                  {/* Soft Ambient Backlight */}
                  <ellipse
                    cx="204"
                    cy="166"
                    rx="95"
                    ry="52"
                    fill={`url(#${ids.ambientGlow})`}
                  />

                  {/* Wireframe Pyramid Shell + Interior Fan Rays */}
                  <g>
                    <polygon
                      points="180,45 88,186 272,186"
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.145)"
                      strokeWidth="0.9"
                      strokeLinejoin="round"
                    />

                    <g stroke={`url(#${ids.gridFade})`} strokeWidth="0.75">
                      {FAN_RAY_X.map((x) => (
                        <line
                          key={x}
                          x1="180"
                          y1="45"
                          x2={x}
                          y2="186"
                          stroke={
                            x === 180 ? "rgba(255, 255, 255, 0.16)" : undefined
                          }
                          strokeWidth={x === 180 ? "0.85" : undefined}
                        />
                      ))}
                    </g>

                    {/* Faint Nested Triangles for Radar Depth */}
                    <g
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.045)"
                      strokeWidth="0.65"
                    >
                      <polygon points="180,75 114,173 246,173" />
                      <polygon points="180,104 140,160 220,160" />
                    </g>
                  </g>

                  {/* Luminous Data Prism Polygon */}
                  <g>
                    <polygon
                      points={polygonString}
                      fill={palette.bloom}
                      fillOpacity="0.16"
                      filter={`url(#${ids.softGlow})`}
                    />
                    <polygon
                      points={polygonString}
                      fill={`url(#${ids.polyFill})`}
                      stroke={`url(#${ids.polyStroke})`}
                      strokeWidth="0.95"
                      strokeLinejoin="round"
                    />
                    <polygon
                      points={polygonString}
                      fill={`url(#${ids.tipSheen})`}
                      pointerEvents="none"
                    />
                  </g>

                  {/* Subtle Front Prism Rays Crossing the Wedge */}
                  <g opacity="0.12" pointerEvents="none">
                    {[143.2, 161.6, 180, 198.4, 216.8, 235.2].map((x) => (
                      <line
                        key={x}
                        x1="180"
                        y1="45"
                        x2={x}
                        y2="186"
                        stroke={palette.wireOverlay}
                        strokeWidth={x === 180 ? "0.75" : "0.65"}
                      />
                    ))}
                  </g>
                </svg>

                {/* Bottom-Left Axis Pill */}
                <button
                  type="button"
                  onClick={() => handleAxisClick(axes.left)}
                  style={
                    activeGoal.highlightAxis === "left"
                      ? { borderColor: palette.axisRing }
                      : undefined
                  }
                  className={cn(
                    "absolute bottom-[6px] left-[2.5%] sm:left-[3%] rounded-full px-[15px] py-[5px]",
                    "text-[11.5px] font-normal tracking-[-0.005em] whitespace-nowrap cursor-pointer",
                    "bg-background/10 text-background/65 border border-background/10",
                    "dark:bg-card/75 dark:text-muted-foreground dark:border-border",
                    "shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_2px_6px_rgba(0,0,0,0.35)]",
                    "hover:text-background dark:hover:text-foreground transition-colors duration-200",
                    "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                    activeGoal.highlightAxis === "left" &&
                      "text-background/95 dark:text-foreground"
                  )}
                >
                  {axes.left}
                </button>

                {/* Bottom-Right Axis Pill */}
                <button
                  type="button"
                  onClick={() => handleAxisClick(axes.right)}
                  style={
                    activeGoal.highlightAxis === "right"
                      ? { borderColor: palette.axisRing }
                      : undefined
                  }
                  className={cn(
                    "absolute bottom-[6px] right-[0%] sm:right-[1%] rounded-full px-[15px] py-[5px]",
                    "text-[11.5px] font-normal tracking-[-0.005em] whitespace-nowrap cursor-pointer",
                    "bg-background/10 text-background/65 border border-background/10",
                    "dark:bg-card/75 dark:text-muted-foreground dark:border-border",
                    "shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_2px_6px_rgba(0,0,0,0.35)]",
                    "hover:text-background dark:hover:text-foreground transition-colors duration-200",
                    "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring",
                    activeGoal.highlightAxis === "right" &&
                      "text-background/95 dark:text-foreground"
                  )}
                >
                  {axes.right}
                </button>
              </div>
            </div>
          </section>
        </div>
      </Comp>
    );
  }
);

AiGoalsCard.displayName = "AiGoalsCard";

export { AiGoalsCard, aiGoalsCardVariants };