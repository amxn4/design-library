"use client";

import * as React from "react";

interface PeriodData {
  label: string;
  value: number;
  trend: string;
  days: number;
  points: number[];
}

interface MetricDisplayProps {
  /** Card heading, shown in the header. */
  title?: string;
  /** Replaces the default checkmark/chart icon in the header. */
  icon?: React.ReactNode;
  /** Sample dataset keyed by period id. Replace with your real records. */
  periods?: Record<string, PeriodData>;
  /** Which period key is selected on mount. */
  initialPeriod?: string;
  /** Fired whenever the selected period changes. */
  onChange?: (detail: {
    kind: "metric";
    action: "period";
    period: string;
  }) => void;
  className?: string;
}

const DEFAULT_PERIODS: Record<string, PeriodData> = {
  week: {
    label: "7 days",
    value: 1248,
    trend: "+12.4%",
    days: 7,
    points: [49, 39, 44, 23, 28, 15, 8],
  },
  month: {
    label: "30 days",
    value: 5862,
    trend: "+18.2%",
    days: 30,
    points: [53, 42, 37, 41, 22, 27, 7],
  },
  quarter: {
    label: "90 days",
    value: 17430,
    trend: "+9.6%",
    days: 90,
    points: [50, 53, 38, 30, 35, 18, 9],
  },
};

// M3 motion tokens from the original buttons.css (--motion-duration-medium-4 / standard easing).
const ANIMATION_DURATION = 400;
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

function DefaultIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M5 16 11 10l4 4 5-8M15 6h5v5" />
    </svg>
  );
}

export default function MetricDisplay({
  title = "Project views",
  icon,
  periods = DEFAULT_PERIODS,
  initialPeriod = "week",
  onChange,
  className,
}: MetricDisplayProps) {
  const periodKeys = React.useMemo(() => Object.keys(periods), [periods]);
  const [period, setPeriod] = React.useState(initialPeriod);
  const [displayValue, setDisplayValue] = React.useState(
    periods[initialPeriod]?.value ?? 0,
  );
  const [points, setPoints] = React.useState<number[]>(
    periods[initialPeriod]?.points ?? [],
  );
  const [liveMessage, setLiveMessage] = React.useState("");
  const rafRef = React.useRef(0);
  const reducedRef = React.useRef(false);

  React.useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedRef.current = mql.matches;
    const handler = () => {
      reducedRef.current = mql.matches;
      if (mql.matches) {
        cancelAnimationFrame(rafRef.current);
        const m = periods[period];
        if (m) {
          setDisplayValue(m.value);
          setPoints([...m.points]);
        }
      }
    };
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [period, periods]);

  React.useEffect(() => () => cancelAnimationFrame(rafRef.current), []);

  const handlePeriod = (value: string) => {
    if (value === period || !periods[value]) return;
    const target = periods[value];
    const fromValue = displayValue;
    const fromPoints = points;
    setPeriod(value);

    cancelAnimationFrame(rafRef.current);
    if (reducedRef.current) {
      setDisplayValue(target.value);
      setPoints([...target.points]);
    } else {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / ANIMATION_DURATION);
        const e = easeOutCubic(t);
        setDisplayValue(fromValue + (target.value - fromValue) * e);
        setPoints(fromPoints.map((p, i) => p + (target.points[i] - p) * e));
        if (t < 1) rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    }

    setLiveMessage(
      `${target.value.toLocaleString("en-US")} project views in ${target.days} days.`,
    );
    onChange?.({ kind: "metric", action: "period", period: value });
  };

  const current = periods[period];
  const roundedValue = Math.round(displayValue).toLocaleString("en-US");
  const sparkPoints = points.map((y, i) => `${(i * 260) / 6},${y}`).join(" ");

  return (
    <div
      className={`dd-demo${className ? ` ${className}` : ""}`}
      data-display="metric"
      tabIndex={-1}
    >
      <div className="dd-scene">
        <section className="dd-card dd-card--metric" aria-label="Metric card">
          <div className="dd-head">
            <h3>{title}</h3>
            <span className="dd-icon">{icon ?? <DefaultIcon />}</span>
          </div>
          <div className="dd-segments" role="group" aria-label="Metric period">
            {periodKeys.map((key) => (
              <button
                key={key}
                type="button"
                data-action="period"
                data-value={key}
                aria-pressed={period === key}
                onClick={() => handlePeriod(key)}
              >
                {periods[key].label}
              </button>
            ))}
          </div>
          <div className="dd-metric">
            <span aria-hidden="true">{roundedValue}</span>
            <span className="dd-sr">{roundedValue} project views</span>
            <span className="dd-trend">{current?.trend}</span>
          </div>
          <p className="dd-muted">
            Compared with the previous {current?.days} days
          </p>
          <svg
            className="dd-spark"
            viewBox="0 0 260 64"
            preserveAspectRatio="none"
            role="img"
            aria-label={`Project views trend for ${current?.days} days. Total ${current?.value.toLocaleString("en-US")}.`}
          >
            <path className="dd-spark-guide" d="M0 62h260M0 32h260" />
            <polyline points={sparkPoints} />
          </svg>
          <div className="dd-foot">
            <span>{current?.days} days ago</span>
            <span>Today</span>
          </div>
        </section>
      </div>
      <p className="dd-caption">Switch the period to compare sample totals.</p>
      <span
        className="dd-sr"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {liveMessage}
      </span>
    </div>
  );
}
