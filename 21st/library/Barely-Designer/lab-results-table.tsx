"use client"

import * as React from "react"
import { Checkbox, DropdownMenu, Popover } from "radix-ui"
import { ArrowDownIcon, ArrowUpIcon, CheckIcon, ChevronDownIcon, CircleAlertIcon, InfoIcon, ListFilterIcon, TriangleAlertIcon } from "lucide-react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

/*
 * Lab Results Table. Demo UI, dummy data.
 * - Values snap onto a shared decimal point (tabular numerals, integer part shifted by whole `ch`).
 * - "Abnormal only" collapses the in-range rows; critical, error and warning rows stay anchored.
 * - A row expands into a sparkline of recent readings with the reference band and the critical limit.
 * Severity is a distinct shape + a text label, never colour alone: Critical octagon, Error circle,
 * Warning triangle, Info "i". In-range rows get a neutral "Within range" label (no green tick).
 * Severity rules and critical limits: proposed, pending clinical sign-off.
 * Self-contained for 21st CLI drafts (no shadcn registry deps): shadcn's checkbox, dropdown-menu and
 * popover styling is inlined on the Radix primitives. Colours are Clinical Precision DS tokens
 * (light from the DS; dark reuses the same DS ramps, as in Severity Alert Ladder).
 */

const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

export type LabSeverity = "critical" | "error" | "warning" | "info" | "normal"

export type LabResult = {
  id: string
  test: string
  panel: string
  /** Keep as authored text so trailing zeros and precision survive ("6.40", "0.012"). */
  value: string
  unit: string
  flag?: "H" | "L"
  severity: LabSeverity
  /** Shown in the Reference column, e.g. "3.5–5.1". */
  range: string
  low?: number
  high?: number
  criticalLow?: number
  criticalHigh?: number
  /** One-line rule or note shown in the popover and the trend panel. */
  note?: string
  /** Oldest to newest; the last value is the current result. */
  history?: number[]
  historyLabel?: string
}

const ABNORMAL: LabSeverity[] = ["critical", "error", "warning"]
export const isAbnormal = (r: LabResult) => ABNORMAL.includes(r.severity)

function Octagon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d="M7.86 2h8.28L22 7.86v8.28L16.14 22H7.86L2 16.14V7.86z" fill="currentColor" />
      <path d="M12 7v6.5M12 17v.01" stroke="var(--lrt-ink)" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

export const SEVERITY: Record<LabSeverity, { label: string; icon?: React.ComponentType<{ className?: string }>; badge: string; icon_: string; line: string }> = {
  critical: {
    label: "Critical",
    icon: Octagon,
    badge: "border-[#E11D48] bg-[#FFF1F2] text-[#BE123C] [--lrt-ink:#FFF1F2] dark:border-[#F43F5E] dark:bg-[#881337] dark:text-[#FFF1F2] dark:[--lrt-ink:#881337]",
    icon_: "text-[#E11D48] dark:text-[#FFF1F2]",
    line: "stroke-[#E11D48] dark:stroke-[#FB7185]",
  },
  error: {
    label: "Error",
    icon: CircleAlertIcon,
    badge: "border-[#C34B36] bg-[#F9EEED] text-[#9C3A2A] dark:border-[#C75A48] dark:bg-[#571E15] dark:text-[#F3DEDA]",
    icon_: "text-[#C34B36] dark:text-[#F3DEDA]",
    line: "stroke-[#C34B36] dark:stroke-[#D87E6F]",
  },
  warning: {
    label: "Warning",
    icon: TriangleAlertIcon,
    badge: "border-[#A16235] bg-[#FAF4EE] text-[#834C26] dark:border-[#C97A43] dark:bg-[#292B33] dark:text-[#E9C39F]",
    icon_: "text-[#A16235] dark:text-[#E9C39F]",
    line: "stroke-[#A16235] dark:stroke-[#E1A878]",
  },
  info: {
    label: "Info",
    icon: InfoIcon,
    badge: "border-[#4571AD] bg-[#EFF6FB] text-[#243E64] dark:border-[#669ADC] dark:bg-[#292B33] dark:text-[#AACDF1]",
    icon_: "text-[#4571AD] dark:text-[#AACDF1]",
    line: "stroke-[#4571AD] dark:stroke-[#87B6EC]",
  },
  normal: {
    label: "Within range",
    badge: "border-[#C0C3CD] bg-[#FFFFFF] text-[#434856] dark:border-[#5E6477] dark:bg-[#292B33] dark:text-[#E8E9ED]",
    icon_: "",
    line: "stroke-[#304AD5] dark:stroke-[#9DACEF]",
  },
}

export function LabSeverityBadge({ severity, className }: { severity: LabSeverity; className?: string }) {
  const s = SEVERITY[severity]
  const Icon = s.icon
  return (
    <span data-severity={severity} className={cn("inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-[13px] font-medium whitespace-nowrap", s.badge, className)}>
      {Icon && <Icon className={cn("size-4 shrink-0", s.icon_)} />}
      {s.label}
    </span>
  )
}

// Keyframes live with the component so it stays a single drop-in file.
const STYLES = `
@keyframes lrt-draw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
@keyframes lrt-in { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
.lrt-draw { stroke-dasharray: 1; animation: lrt-draw 900ms cubic-bezier(.215,.61,.355,1) 120ms both }
.lrt-in { animation: lrt-in 400ms cubic-bezier(.215,.61,.355,1) 500ms both }
@media (prefers-reduced-motion: reduce) { .lrt-draw, .lrt-in { animation: none } }
`

const FOCUS =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-[#304AD5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFFFF] dark:focus-visible:ring-[#9DACEF] dark:focus-visible:ring-offset-[#292B33]"
// shadcn button (outline) base, recoloured with DS neutrals.
const BUTTON = cn(
  "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-md border px-3 text-sm font-medium whitespace-nowrap transition-colors motion-reduce:transition-none [&_svg]:size-4 [&_svg]:shrink-0",
  "border-[#81889C] bg-[#FFFFFF] text-[#1D1F25] hover:bg-[#EFF6FB] dark:border-[#81889C] dark:bg-[#292B33] dark:text-[#F3F4F6] dark:hover:bg-[#1D1F25]",
  FOCUS,
)
// shadcn popover / dropdown-menu content base.
const SURFACE =
  "z-50 rounded-md border border-[#D7D9DF] bg-[#FFFFFF] text-[#1D1F25] shadow-md outline-none dark:border-[#434856] dark:bg-[#292B33] dark:text-[#F3F4F6] focus-visible:ring-[3px] focus-visible:ring-[#304AD5] dark:focus-visible:ring-[#9DACEF] data-[state=open]:animate-[lrt-in_160ms_ease-out] motion-reduce:animate-none"
const MENU_ITEM =
  "relative flex min-h-9 cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-none select-none data-[highlighted]:bg-[#EFF6FB] dark:data-[highlighted]:bg-[#1D1F25] focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#304AD5] dark:focus-visible:ring-[#9DACEF]"

function useControllable<T>(value: T | undefined, initial: T, onChange?: (v: T) => void) {
  const [inner, setInner] = React.useState(initial)
  const current = value !== undefined ? value : inner
  const set = React.useCallback((v: T) => { if (value === undefined) setInner(v); onChange?.(v) }, [value, onChange])
  return [current, set] as const
}

const splitValue = (v: string) => { const [i, f = ""] = v.split("."); return { int: i, frac: f ? `.${f}` : "" } }

function Sparkline({ r, id }: { r: LabResult; id: string }) {
  const h = r.history ?? []
  const W = 320, H = 96, P = 10
  const limits = [r.low, r.high, r.criticalLow, r.criticalHigh].filter((x): x is number => x !== undefined)
  const lo = Math.min(...h, ...limits), hi = Math.max(...h, ...limits)
  const pad = (hi - lo || 1) * 0.12
  const y = (v: number) => H - P - ((v - (lo - pad)) / (hi + pad - (lo - pad))) * (H - 2 * P)
  const x = (i: number) => P + (i * (W - 2 * P)) / Math.max(h.length - 1, 1)
  const d = h.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ")
  const bandTop = y(r.high ?? hi + pad), bandBottom = y(r.low ?? lo - pad)
  const crit = r.criticalHigh ?? r.criticalLow
  const s = SEVERITY[r.severity]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby={`${id}-title`} className="h-24 w-full max-w-[320px] shrink-0 overflow-visible">
      <title id={`${id}-title`}>{`${r.test} trend: ${h.join(", ")} ${r.unit}. Reference ${r.range}.`}</title>
      <rect x={P} y={bandTop} width={W - 2 * P} height={Math.max(bandBottom - bandTop, 1)} className="fill-[#E8E9ED] dark:fill-[#434856]" />
      {crit !== undefined && <line x1={P} x2={W - P} y1={y(crit)} y2={y(crit)} strokeDasharray="4 4" strokeWidth="1.5" className={SEVERITY.critical.line} />}
      <path d={d} pathLength={1} fill="none" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" className="lrt-draw stroke-[#304AD5] dark:stroke-[#9DACEF]" />
      {h.map((v, i) => (
        <circle key={i} cx={x(i)} cy={y(v)} r={i === h.length - 1 ? 4.5 : 2.5} strokeWidth="2" className={cn("lrt-in fill-[#FFFFFF] dark:fill-[#292B33]", i === h.length - 1 ? s.line : "stroke-[#304AD5] dark:stroke-[#9DACEF]")} />
      ))}
    </svg>
  )
}

export type LabResultsTableProps = Omit<React.ComponentProps<"div">, "children" | "results"> & {
  results: LabResult[]
  /** Controlled "Abnormal only" filter (critical, error and warning stay visible). */
  abnormalOnly?: boolean
  defaultAbnormalOnly?: boolean
  onAbnormalOnlyChange?: (v: boolean) => void
  /** Controlled expanded row id (one row open at a time). */
  expandedId?: string | null
  defaultExpandedId?: string | null
  onExpandedIdChange?: (id: string | null) => void
  /** Align values on the decimal point. The snap animates when this changes. */
  alignDecimals?: boolean
  defaultAlignDecimals?: boolean
  onAlignDecimalsChange?: (v: boolean) => void
  caption?: React.ReactNode
}

export function LabResultsTable({
  results,
  abnormalOnly: abnormalOnlyProp,
  defaultAbnormalOnly = false,
  onAbnormalOnlyChange,
  expandedId: expandedProp,
  defaultExpandedId = null,
  onExpandedIdChange,
  alignDecimals: alignProp,
  defaultAlignDecimals = true,
  onAlignDecimalsChange,
  caption = "Lab results",
  className,
  ...props
}: LabResultsTableProps) {
  const [abnormalOnly, setAbnormalOnly] = useControllable(abnormalOnlyProp, defaultAbnormalOnly, onAbnormalOnlyChange)
  const [expanded, setExpanded] = useControllable(expandedProp, defaultExpandedId, onExpandedIdChange)
  const [align, setAlign] = useControllable(alignProp, defaultAlignDecimals, onAlignDecimalsChange)
  const [panel, setPanel] = React.useState("All panels")
  const [root, setRoot] = React.useState<HTMLDivElement | null>(null)
  const uid = React.useId()

  const panels = ["All panels", ...Array.from(new Set(results.map((r) => r.panel)))]
  const inPanel = (r: LabResult) => panel === "All panels" || r.panel === panel
  const visible = (r: LabResult) => inPanel(r) && (!abnormalOnly || isAbnormal(r))
  const shown = results.filter(visible).length
  const scope = results.filter(inPanel)
  const maxInt = Math.max(...results.map((r) => splitValue(r.value).int.length))
  const maxFrac = Math.max(...results.map((r) => splitValue(r.value).frac.length))
  const transition = "transition-[grid-template-rows,opacity] duration-[420ms] ease-[cubic-bezier(.65,0,.35,1)] motion-reduce:transition-none"

  return (
    <div ref={setRoot} data-slot="lab-results-table" className={cn("w-full rounded-xl border border-[#D7D9DF] bg-[#FFFFFF] text-[#1D1F25] dark:border-[#434856] dark:bg-[#292B33] dark:text-[#F3F4F6]", className)} {...props}>
      <style>{STYLES}</style>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D7D9DF] px-4 py-3 dark:border-[#434856]">
        <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm font-medium select-none">
          <Checkbox.Root
            checked={abnormalOnly}
            onCheckedChange={(v) => setAbnormalOnly(v === true)}
            className={cn(
              "flex size-5 shrink-0 items-center justify-center rounded-[4px] border border-[#5E6477] bg-[#FFFFFF] transition-colors motion-reduce:transition-none data-[state=checked]:border-[#304AD5] data-[state=checked]:bg-[#304AD5] data-[state=checked]:text-[#FFFFFF] dark:border-[#A3A8B7] dark:bg-[#292B33] dark:data-[state=checked]:border-[#9DACEF] dark:data-[state=checked]:bg-[#9DACEF] dark:data-[state=checked]:text-[#1D1F25]",
              FOCUS,
            )}
          >
            <Checkbox.Indicator><CheckIcon className="size-3.5" strokeWidth={3} /></Checkbox.Indicator>
          </Checkbox.Root>
          Abnormal only
        </label>
        <div className="flex items-center gap-3">
          <p aria-live="polite" className="text-sm text-[#5E6477] tabular-nums dark:text-[#C0C3CD]">
            {abnormalOnly ? `Showing ${shown} abnormal of ${scope.length}` : `Showing ${shown} of ${scope.length}`}
          </p>
          <DropdownMenu.Root>
            <DropdownMenu.Trigger className={BUTTON}>
              <ListFilterIcon aria-hidden="true" />
              {panel}
              <ChevronDownIcon aria-hidden="true" />
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal container={root}>
              <DropdownMenu.Content align="end" sideOffset={6} className={cn(SURFACE, "min-w-52 p-1")}>
                <DropdownMenu.Label className="px-2 py-1.5 text-[13px] font-medium text-[#5E6477] dark:text-[#C0C3CD]">Panel</DropdownMenu.Label>
                <DropdownMenu.RadioGroup value={panel} onValueChange={setPanel}>
                  {panels.map((p) => (
                    <DropdownMenu.RadioItem key={p} value={p} className={MENU_ITEM}>
                      <DropdownMenu.ItemIndicator className="absolute left-2 flex size-4 items-center justify-center"><CheckIcon className="size-4" /></DropdownMenu.ItemIndicator>
                      {p}
                    </DropdownMenu.RadioItem>
                  ))}
                </DropdownMenu.RadioGroup>
                <DropdownMenu.Separator className="-mx-1 my-1 h-px bg-[#D7D9DF] dark:bg-[#434856]" />
                <DropdownMenu.CheckboxItem checked={align} onCheckedChange={setAlign} className={MENU_ITEM}>
                  <DropdownMenu.ItemIndicator className="absolute left-2 flex size-4 items-center justify-center"><CheckIcon className="size-4" /></DropdownMenu.ItemIndicator>
                  Align on decimal point
                </DropdownMenu.CheckboxItem>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse text-left text-sm">
          <caption className="sr-only">{caption}. Select a test to show its trend.</caption>
          <thead>
            <tr className="bg-[#F3F4F6] text-[13px] text-[#434856] dark:bg-[#1D1F25] dark:text-[#C0C3CD]">
              <th scope="col" className="px-4 py-2.5 font-medium">Test</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Result</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Unit</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Reference</th>
              <th scope="col" className="px-3 py-2.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r) => {
              const on = visible(r)
              const open = on && expanded === r.id
              const { int, frac } = splitValue(r.value)
              const panelId = `${uid}-${r.id}-trend`
              const toggle = () => setExpanded(open ? null : r.id)
              const cell = (content: React.ReactNode, pad = "px-3") => (
                <td className="p-0 align-middle">
                  <div className={cn("grid", transition)} style={{ gridTemplateRows: on ? "1fr" : "0fr", opacity: on ? 1 : 0 }}>
                    <div className="min-h-0 overflow-hidden">
                      <div className={cn("flex min-h-14 items-center border-b border-[#D7D9DF] py-1.5 dark:border-[#434856]", pad)}>{content}</div>
                    </div>
                  </div>
                </td>
              )
              const delta = r.history && r.history.length > 1 ? r.history[r.history.length - 1] - r.history[r.history.length - 2] : 0
              const dp = frac.length ? frac.length - 1 : 0
              return (
                <React.Fragment key={r.id}>
                  <tr
                    data-state={on ? "visible" : "collapsed"}
                    data-severity={r.severity}
                    aria-hidden={!on || undefined}
                    inert={!on}
                    onClick={(e) => { const t = e.target as Element; if (e.currentTarget.contains(t) && !t.closest("button")) toggle() }}
                    className={cn("cursor-pointer transition-colors hover:bg-[#EFF6FB] motion-reduce:transition-none dark:hover:bg-[#1D1F25]", open && "bg-[#F3F4F6] dark:bg-[#1D1F25]")}
                  >
                    {cell(
                      <button type="button" aria-expanded={open} aria-controls={panelId} onClick={toggle} className={cn("-mx-2 flex min-h-11 items-center gap-2 rounded-md px-2 text-left", FOCUS)}>
                        <ChevronDownIcon aria-hidden="true" className={cn("size-4 shrink-0 text-[#5E6477] transition-transform duration-300 motion-reduce:transition-none dark:text-[#C0C3CD]", !open && "-rotate-90")} />
                        <span className="flex flex-col">
                          <span className="font-semibold">{r.test}</span>
                          <span className="text-[13px] text-[#5E6477] dark:text-[#C0C3CD]">{r.panel}</span>
                        </span>
                      </button>,
                      "px-4",
                    )}
                    {cell(
                      <span
                        data-slot="value"
                        className="inline-flex items-baseline font-mono text-[15px] tabular-nums transition-transform duration-500 ease-[cubic-bezier(.65,0,.35,1)] motion-reduce:transition-none"
                        style={{ transform: align ? `translateX(${maxInt - int.length}ch)` : "none" }}
                      >
                        <span className={cn(isAbnormal(r) && "font-semibold")}>{int}</span>
                        <span className={cn("inline-block", isAbnormal(r) && "font-semibold")} style={{ width: `${maxFrac}ch` }}>{frac}</span>
                        {r.flag && (
                          <span className="ml-1.5 inline-flex items-center font-sans text-[13px] font-semibold" aria-label={r.flag === "H" ? "high" : "low"}>
                            {r.flag === "H" ? <ArrowUpIcon aria-hidden="true" className="size-3.5" /> : <ArrowDownIcon aria-hidden="true" className="size-3.5" />}
                            <span aria-hidden="true">{r.flag}</span>
                          </span>
                        )}
                      </span>,
                    )}
                    {cell(<span className="text-[#434856] dark:text-[#C0C3CD]">{r.unit}</span>)}
                    {cell(
                      <span className="flex items-center gap-1">
                        <span className="font-mono tabular-nums">{r.range}</span>
                        <Popover.Root>
                          <Popover.Trigger aria-label={`Reference details for ${r.test}`} className={cn("inline-flex size-8 items-center justify-center rounded-md text-[#5E6477] hover:bg-[#E8E9ED] hover:text-[#1D1F25] dark:text-[#C0C3CD] dark:hover:bg-[#434856] dark:hover:text-[#F3F4F6]", FOCUS)}>
                            <InfoIcon aria-hidden="true" className="size-4" />
                          </Popover.Trigger>
                          <Popover.Portal container={root}>
                            <Popover.Content side="top" align="start" sideOffset={6} className={cn(SURFACE, "w-72 p-4 text-sm")}>
                              <p className="font-semibold">{r.test} reference</p>
                              <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                                <dt className="text-[#5E6477] dark:text-[#C0C3CD]">Range</dt>
                                <dd className="font-mono tabular-nums">{r.range} {r.unit}</dd>
                                {(r.criticalLow !== undefined || r.criticalHigh !== undefined) && (
                                  <>
                                    <dt className="text-[#5E6477] dark:text-[#C0C3CD]">Critical</dt>
                                    <dd className="font-mono tabular-nums">
                                      {[r.criticalLow !== undefined && `< ${r.criticalLow.toFixed(dp)}`, r.criticalHigh !== undefined && `> ${r.criticalHigh.toFixed(dp)}`].filter(Boolean).join(" or ")} {r.unit}
                                    </dd>
                                  </>
                                )}
                              </dl>
                              {r.note && <p className="mt-2 text-pretty">{r.note}</p>}
                              <p className="mt-2 text-[13px] text-[#5E6477] dark:text-[#C0C3CD]">Proposed, pending clinical sign-off. Demo UI, dummy data.</p>
                              <Popover.Arrow className="fill-[#FFFFFF] dark:fill-[#292B33]" />
                            </Popover.Content>
                          </Popover.Portal>
                        </Popover.Root>
                      </span>,
                    )}
                    {cell(<LabSeverityBadge severity={r.severity} />)}
                  </tr>
                  <tr id={panelId} aria-hidden={!open || undefined} inert={!open} className="bg-[#F3F4F6] dark:bg-[#1D1F25]">
                    <td colSpan={5} className="p-0">
                      <div className={cn("grid", transition)} style={{ gridTemplateRows: open ? "1fr" : "0fr", opacity: open ? 1 : 0 }}>
                        <div className="min-h-0 overflow-hidden">
                          {r.history && (
                            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-b border-[#D7D9DF] px-4 py-4 pl-10 dark:border-[#434856]">
                              <Sparkline key={String(open)} r={r} id={panelId} />
                              <div className="flex min-w-60 flex-1 flex-col gap-1.5">
                                <p className="text-[13px] text-[#434856] dark:text-[#C0C3CD]">{r.historyLabel ?? `Last ${r.history.length} readings`}</p>
                                <p className="flex items-center gap-1.5 font-semibold">
                                  {delta > 0 ? <ArrowUpIcon aria-hidden="true" className="size-4" /> : delta < 0 ? <ArrowDownIcon aria-hidden="true" className="size-4" /> : null}
                                  <span className="font-mono tabular-nums">{`${delta > 0 ? "+" : delta < 0 ? "−" : "±"}${Math.abs(delta).toFixed(dp)} ${r.unit}`}</span>
                                  <span className="font-normal text-[#434856] dark:text-[#C0C3CD]">since previous ({r.history[r.history.length - 2].toFixed(dp)})</span>
                                </p>
                                {r.note && <p className="text-pretty">{r.note}</p>}
                                <p className="text-[13px] text-[#434856] dark:text-[#C0C3CD]">
                                  Grey band = reference {r.range}{r.criticalHigh ?? r.criticalLow ? ", dashed line = critical limit" : ""}. Proposed, pending clinical sign-off.
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                </React.Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
