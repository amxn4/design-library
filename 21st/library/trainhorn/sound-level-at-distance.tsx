"use client";

import * as React from "react";

// #region math
/** Feet per metre (exact: 1 ft = 0.3048 m). */
export const FT_PER_M = 1 / 0.3048;

export type DistanceUnit = "ft" | "m";

export interface ReferenceLevel {
  db: number;
  label: string;
}

/** Common comparison points (dBA, approximate). */
export const REFERENCE_LEVELS: ReferenceLevel[] = [
  { db: 85, label: "OSHA 8-hr limit" },
  { db: 120, label: "Rock concert" },
  { db: 140, label: "Threshold of pain" },
];

/**
 * Free-field point source, inverse-square law:
 * L2 = L1 - 20 * log10(d2 / d1)  (-6.02 dB per doubling of distance).
 * Returns NaN for non-finite or non-positive distances.
 */
export function dbAtDistance(sourceDb: number, refDistance: number, distance: number): number {
  if (![sourceDb, refDistance, distance].every(Number.isFinite)) return NaN;
  if (refDistance <= 0 || distance <= 0) return NaN;
  return sourceDb - 20 * Math.log10(distance / refDistance);
}

/** Distance (same unit as refDistance) at which the level falls to targetDb. */
export function distanceForDb(sourceDb: number, refDistance: number, targetDb: number): number {
  if (![sourceDb, refDistance, targetDb].every(Number.isFinite) || refDistance <= 0) return NaN;
  return refDistance * Math.pow(10, (sourceDb - targetDb) / 20);
}

export function feetToUnit(ft: number, unit: DistanceUnit): number {
  return unit === "m" ? ft / FT_PER_M : ft;
}

export function formatDistance(ft: number, unit: DistanceUnit): string {
  const v = feetToUnit(ft, unit);
  if (!Number.isFinite(v)) return "-";
  const digits = v < 10 ? 1 : 0;
  return `${v.toLocaleString("en-US", { maximumFractionDigits: digits })} ${unit}`;
}

/** Position of a dB value on a 0..1 scale between min and max (clamped). */
export function meterFraction(db: number, min = 40, max = 160): number {
  if (!Number.isFinite(db)) return 0;
  return Math.min(1, Math.max(0, (db - min) / (max - min)));
}

export type Band = "safe" | "caution" | "danger" | "pain";

export function bandFor(db: number): Band {
  if (db >= 140) return "pain";
  if (db >= 120) return "danger";
  if (db >= 85) return "caution";
  return "safe";
}
// #endregion math

const BAND_STYLE: Record<Band, { bar: string; text: string; label: string }> = {
  safe: { bar: "bg-emerald-500", text: "text-emerald-700 dark:text-emerald-400", label: "Below OSHA 85 dB" },
  caution: { bar: "bg-amber-500", text: "text-amber-700 dark:text-amber-400", label: "Hearing protection advised" },
  danger: { bar: "bg-orange-600", text: "text-orange-700 dark:text-orange-400", label: "Concert-level loud" },
  pain: { bar: "bg-red-600", text: "text-red-700 dark:text-red-400", label: "At or above pain threshold" },
};

export interface SoundLevelAtDistanceProps {
  /** Source level in dB measured (or rated) at refDistanceFt. */
  sourceDb: number;
  /** Distance of the source rating, in feet. Default 10 ft. */
  refDistanceFt?: number;
  /** Listener distance, in feet. */
  distanceFt: number;
  /** Unit used to display distances. Default "ft". */
  unit?: DistanceUnit;
  /** Optional name of the source, e.g. "Train horn". */
  sourceLabel?: string;
  /** Meter range in dB. Default 40..160. */
  min?: number;
  max?: number;
  className?: string;
}

export function SoundLevelAtDistance({
  sourceDb,
  refDistanceFt = 10,
  distanceFt,
  unit = "ft",
  sourceLabel = "Source",
  min = 40,
  max = 160,
  className = "",
}: SoundLevelAtDistanceProps) {
  const id = React.useId();
  const db = dbAtDistance(sourceDb, refDistanceFt, distanceFt);
  const valid = Number.isFinite(db);
  const band = bandFor(db);
  const style = BAND_STYLE[band];
  const pct = meterFraction(db, min, max) * 100;
  const shown = valid ? db.toFixed(1) : "-";
  const safeAtFt = distanceForDb(sourceDb, refDistanceFt, 85);

  return (
    <figure
      className={`w-full max-w-xl rounded-xl border border-zinc-200 bg-white p-5 text-zinc-900 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 ${className}`}
      aria-labelledby={`${id}-title`}
    >
      <figcaption id={`${id}-title`} className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
        {sourceLabel} at {formatDistance(distanceFt, unit)}
      </figcaption>

      <div className="mt-1 flex items-baseline gap-2" aria-live="polite">
        <span className="font-mono text-4xl font-bold tabular-nums">{shown}</span>
        <span className="text-lg text-zinc-500">dB</span>
        {valid && <span className={`ml-auto text-sm font-medium ${style.text}`}>{style.label}</span>}
      </div>

      <div
        role="meter"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={valid ? Number(db.toFixed(1)) : min}
        aria-valuetext={valid ? `${shown} decibels, ${style.label.toLowerCase()}` : "Invalid input"}
        aria-labelledby={`${id}-title`}
        className="relative mt-6 h-4 w-full rounded-full bg-zinc-100 dark:bg-zinc-800"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-300 ${style.bar}`}
          style={{ width: `${pct}%` }}
        />
        {REFERENCE_LEVELS.map((r) => {
          const left = meterFraction(r.db, min, max) * 100;
          return (
            <div key={r.db} className="absolute -top-1 h-6 w-px bg-zinc-900/60 dark:bg-zinc-100/60" style={{ left: `${left}%` }} aria-hidden="true">
              <span className="absolute -top-5 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] text-zinc-500">
                {r.db}
              </span>
            </div>
          );
        })}
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500">
        {REFERENCE_LEVELS.map((r) => (
          <li key={r.db}>
            <span className="font-mono">{r.db} dB</span> {r.label}
          </li>
        ))}
      </ul>

      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-zinc-100 pt-4 text-sm dark:border-zinc-800">
        <div>
          <dt className="text-zinc-500">Rated level</dt>
          <dd className="font-mono">
            {sourceDb} dB @ {formatDistance(refDistanceFt, unit)}
          </dd>
        </div>
        <div>
          <dt className="text-zinc-500">Falls below 85 dB at</dt>
          <dd className="font-mono">{formatDistance(safeAtFt, unit)}</dd>
        </div>
      </dl>

      <p className="mt-3 text-[11px] leading-snug text-zinc-400">
        Inverse-square estimate for a point source in free field (-6.02 dB per doubling of distance). Ignores air
        absorption, wind, terrain and reflections.
      </p>
    </figure>
  );
}

export default SoundLevelAtDistance;
