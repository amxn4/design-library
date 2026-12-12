"use client"

import { Meter } from "@/components/mizzle/primitives/meter"

const GIGABYTES = { style: "unit", unit: "gigabyte" } as const

export default function MeterTicksDemo() {
  return (
    <div className="flex w-[360px] max-w-full flex-col gap-6">
      <Meter
        variant="ticks"
        label="Storage"
        value={64}
        format={GIGABYTES}
        renderValue={(_, __, figure) => <>{figure} of 100 GB</>}
      />
      <Meter
        variant="ticks"
        label="Seats"
        value={18}
        max={25}
        format={{ maximumFractionDigits: 0 }}
        renderValue={(_, __, figure) => <>{figure} of 25</>}
      />
      <Meter
        variant="ticks"
        label="API calls this month"
        value={912400}
        max={1000000}
        format={{ notation: "compact", maximumFractionDigits: 1 }}
        renderValue={(_, __, figure) => <>{figure} of 1M</>}
      />
    </div>
  )
}
