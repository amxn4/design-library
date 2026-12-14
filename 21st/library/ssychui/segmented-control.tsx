import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/** Segmented Control — the range switcher as a primitive: a hairline pill whose
 *  thumb glides between options (shared-layout spring), quiet labels, no chrome.
 *  Light and dark via shadcn tokens. */

const SANS = 'inherit'
/** soft lift under the raised thumb face */
const THUMB_SHADOW =
  '0 1px 2px color-mix(in srgb, var(--card-shadow, #000000) 40%, transparent), inset 0 1px 0 0 color-mix(in srgb, var(--foreground) 6%, transparent)'

export type SegmentedControlProps = {
  options: string[]
  value?: string
  onChange?: (v: string) => void
}

export default function SegmentedControl({ options, value, onChange }: SegmentedControlProps) {
  const reduced = useReducedMotion()
  const [inner, setInner] = useState(value ?? options[0])
  const current = value ?? inner

  return (
    <div className="inline-flex items-center gap-0.5 rounded-full border border-foreground/[0.08] bg-foreground/[0.07] p-0.5 dark:border-foreground/[0.04] dark:bg-transparent">
      {options.map((o) => {
        const on = o === current
        return (
          <button
            key={o}
            type="button"
            aria-pressed={on}
            onClick={() => {
              setInner(o)
              onChange?.(o)
            }}
            className={`relative rounded-full px-3 py-1.5 text-[11px] tracking-[0.05em] transition-colors duration-200 ${
              on ? 'text-foreground' : 'text-foreground/40 hover:text-foreground/70'
            }`}
            style={{ fontFamily: SANS }}
          >
            {on && (
              <motion.span
                layoutId="seg-thumb"
                className="absolute inset-0 rounded-full bg-[var(--card-raised,var(--card))] dark:bg-foreground/[0.08]"
                style={{ boxShadow: THUMB_SHADOW }}
                transition={reduced ? { duration: 0 } : { type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative">{o}</span>
          </button>
        )
      })}
    </div>
  )
}

export function Demo() {
  return (
    <div className="flex min-h-[260px] w-full items-center justify-center p-6">
      <SegmentedControl options={['24H', '7D', '30D', 'ALL']} />
    </div>
  )
}
