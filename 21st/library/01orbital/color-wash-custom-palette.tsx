import { ColorWash } from "@/components/scene/color-wash"

// A palette of your own: the ground, then the two fields painted over it.
const SLATE_DAWN = {
  ground: "oklch(0.30 0.035 230)",
  upper:
    "radial-gradient(ellipse 135% 105% at 50% 35%, oklch(0.88 0.05 70) 0%, oklch(0.86 0.05 70 / 0.7) 52%, transparent 100%)",
  lower:
    "radial-gradient(ellipse 130% 95% at 50% 80%, oklch(0.38 0.06 240) 0%, oklch(0.38 0.06 240 / 0.85) 56%, transparent 100%)",
} as const

/** A ColorWash painted with a palette of its own instead of a named one. */
export default function ColorWashCustomPalette() {
  return (
    <div className="grid w-full place-items-center p-6">
      <ColorWash
        palette={SLATE_DAWN}
        className="aspect-4/3 w-full max-w-md rounded-2xl"
      />
    </div>
  )
}
