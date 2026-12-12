import { ColorWash } from "@/components/scene/color-wash"

const ROSE_TEAL = {
  ground: "oklch(0.315 0.03724 189.9)",
  upper:
    "radial-gradient(ellipse 135% 105% at 50% 35%, oklch(0.875 0.05644 20.0) 0%, oklch(0.850 0.05877 20.3 / 0.7) 52%, transparent 100%)",
  lower:
    "radial-gradient(ellipse 130% 95% at 50% 80%, oklch(0.365 0.04248 188.9) 0%, oklch(0.365 0.04248 188.9 / 0.8) 56%, transparent 100%)",
} as const

export default function ColorWashRoseTeal() {
  return (
    <div className="grid w-full place-items-center p-6">
      <ColorWash
        palette={ROSE_TEAL}
        className="aspect-video w-full max-w-2xl rounded-2xl"
      />
    </div>
  )
}
