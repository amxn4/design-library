"use client"

// TV mount height planner (from mediawall-ui by GetMediaWall).
// Screen centre at seated eye height, raised up to 4" to clear furniture by 3".
// Same maths as https://getmediawall.com/design-your-wall. Typical values only:
// the TV and mount makers' instructions win.

import * as React from "react"

const K = Math.sqrt(16 * 16 + 9 * 9)
const r1 = (x: number) => Math.round(x * 10) / 10

export type MountType = "fixed" | "tilt" | "full_motion"
const STANDOFF: Record<MountType, number> = { fixed: 1.5, tilt: 2.5, full_motion: 3.5 }

export function planMount(diagonal: number, eyeHeight = 42, furniture = 0, mount: MountType = "fixed", tvDepth = 2.5) {
  if (!Number.isFinite(diagonal) || diagonal < 10 || diagonal > 300) throw new Error("TV size must be between 10 and 300 inches")
  if (!Number.isFinite(eyeHeight) || eyeHeight < 20 || eyeHeight > 90) throw new Error("Eye height must be between 20 and 90 inches")
  if (!Number.isFinite(furniture) || furniture < 0 || furniture > 80) throw new Error("Furniture height must be between 0 and 80 inches")
  const width = (diagonal * 16) / K
  const h = (diagonal * 9) / K
  let center = eyeHeight
  const notes: string[] = []
  const gap = () => center - h / 2 - furniture
  if (furniture > 0 && gap() < 3) {
    const raise = Math.min(4, 3 - gap())
    center += raise
    if (gap() >= 3 - 1e-9) notes.push(`Raised the centre by ${r1(raise)}" so the TV clears the furniture by 3".`)
    else {
      const g = gap()
      notes.push(
        `Raised the centre by the 4" maximum; the bottom edge is still ${g >= 0 ? `only ${r1(g)}" above` : `${r1(-g)}" below the top of`} the furniture.`,
      )
      notes.push("The furniture is too tall for an eye-level TV: consider a lower console or accept a higher screen.")
    }
  }
  if (center > 50) notes.push('Screen centre above 50": expect neck strain; a tilting or pull-down mount helps.')
  return {
    widthIn: r1(width),
    heightIn: r1(h),
    centerIn: r1(center),
    bottomIn: r1(center - h / 2),
    topIn: r1(center + h / 2),
    gapIn: furniture > 0 ? r1(gap()) : null,
    frontFromWallIn: r1(tvDepth + STANDOFF[mount]),
    notes,
  }
}

export interface TvMountHeightProps {
  defaultDiagonal?: number
  defaultFurnitureIn?: number
  defaultEyeHeightIn?: number
  units?: "imperial" | "metric"
}

export function Component({ defaultDiagonal = 65, defaultFurnitureIn = 24, defaultEyeHeightIn = 42, units = "imperial" }: TvMountHeightProps) {
  const [diagonal, setDiagonal] = React.useState(String(defaultDiagonal))
  const [furniture, setFurniture] = React.useState(String(defaultFurnitureIn))
  const [eye, setEye] = React.useState(String(defaultEyeHeightIn))
  const [mount, setMount] = React.useState<MountType>("fixed")

  let m: ReturnType<typeof planMount> | null = null
  let error = ""
  try {
    m = planMount(Number(diagonal), Number(eye), Number(furniture || 0), mount)
  } catch (e) {
    error = (e as Error).message
  }
  const len = (inches: number) => (units === "metric" ? `${r1(inches * 2.54)} cm` : `${inches}"`)

  const S = 2.6
  const wallH = 96
  const W = wallH * S * 1.25
  const y = (inches: number) => (wallH - inches) * S
  const f = Number(furniture) || 0

  const field = "h-9 w-full rounded-md border border-neutral-300 bg-white px-2.5 text-sm text-neutral-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"

  return (
    <div className="w-full max-w-3xl rounded-xl border border-neutral-200 bg-white p-5 text-neutral-900 shadow-sm dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-100">
      <h3 className="text-base font-semibold">TV mount height</h3>
      <p className="mb-4 text-sm text-neutral-500">Screen centre at seated eye height, clear of the furniture below.</p>
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="grid gap-1 text-xs font-medium">
          TV size (in)
          <input className={field} inputMode="decimal" value={diagonal} onChange={(e) => setDiagonal(e.target.value)} />
        </label>
        <label className="grid gap-1 text-xs font-medium">
          Furniture top (in)
          <input className={field} inputMode="decimal" value={furniture} onChange={(e) => setFurniture(e.target.value)} />
        </label>
        <label className="grid gap-1 text-xs font-medium">
          Eye height (in)
          <input className={field} inputMode="decimal" value={eye} onChange={(e) => setEye(e.target.value)} />
        </label>
        <label className="grid gap-1 text-xs font-medium">
          Mount
          <select className={field} value={mount} onChange={(e) => setMount(e.target.value as MountType)}>
            <option value="fixed">Fixed</option>
            <option value="tilt">Tilting</option>
            <option value="full_motion">Full motion</option>
          </select>
        </label>
      </div>
      {m ? (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <svg
            width={W}
            height={wallH * S}
            viewBox={`0 0 ${W} ${wallH * S}`}
            role="img"
            aria-label={`Wall elevation: TV centre ${m.centerIn} inches from the floor`}
            className="h-auto max-w-full shrink-0 rounded-md border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900"
          >
            {f > 0 && <rect x={W * 0.12} y={y(f)} width={W * 0.76} height={f * S} className="fill-neutral-300 dark:fill-neutral-700" />}
            <rect x={(W - m.widthIn * S) / 2} y={y(m.topIn)} width={m.widthIn * S} height={m.heightIn * S} rx={3} className="fill-neutral-900 dark:fill-neutral-200" />
            <line x1={0} x2={W} y1={y(m.centerIn)} y2={y(m.centerIn)} className="stroke-blue-600" strokeDasharray="4 3" />
            <text x={W - 6} y={y(m.centerIn) - 5} textAnchor="end" className="fill-blue-600 text-[10px] font-medium">
              centre {len(m.centerIn)}
            </text>
          </svg>
          <div className="grid gap-2 text-sm">
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
              <dt className="text-neutral-500">Screen centre</dt>
              <dd className="font-medium tabular-nums">{len(m.centerIn)} from the floor</dd>
              <dt className="text-neutral-500">Bottom / top</dt>
              <dd className="tabular-nums">
                {len(m.bottomIn)} / {len(m.topIn)}
              </dd>
              {m.gapIn !== null &&
                (m.gapIn >= 0 ? (
                  <>
                    <dt className="text-neutral-500">Gap above furniture</dt>
                    <dd className="tabular-nums">{len(m.gapIn)}</dd>
                  </>
                ) : (
                  <>
                    <dt className="text-neutral-500">Overlaps furniture by</dt>
                    <dd className="font-medium tabular-nums text-red-600">{len(-m.gapIn)}</dd>
                  </>
                ))}
              <dt className="text-neutral-500">TV front from wall</dt>
              <dd className="tabular-nums">{len(m.frontFromWallIn)}</dd>
            </dl>
            {m.notes.length > 0 && (
              <ul className="list-disc space-y-1 pl-5 text-neutral-500">
                {m.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            )}
            <p className="text-xs text-neutral-500">
              Typical values; the TV and mount makers' instructions win. Planner:{" "}
              <a className="underline" href="https://getmediawall.com/design-your-wall">
                getmediawall.com
              </a>
            </p>
          </div>
        </div>
      ) : (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  )
}
