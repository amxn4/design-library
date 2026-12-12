import { Eyebrow } from "@/components/eyebrow/eyebrow"
import { CloudShape } from "@/components/graphics/cloud-shapes"
import { Grain } from "@/components/texture/grain"
import { Title } from "@/components/title/title"

// The copy: change text here, not in the markup.
const COPY = {
  eyebrow: "Forma / material studies",
  title: "Objects for a softer web.",
  study: "Study 08",
} as const

/** Warm paper objects with coral, teal, and ochre crescent shadows. */
export default function CloudShapesPaperObjects() {
  return (
    <div className="relative isolate flex min-h-80 flex-col justify-between overflow-hidden bg-amber-1 p-7 text-foreground">
      <Grain variant="paper" intensity="rich" />
      <Eyebrow className="relative font-mono text-current">
        {COPY.eyebrow}
      </Eyebrow>
      <div className="relative flex min-h-40 flex-wrap items-end justify-center gap-7 py-6">
        <CloudShape
          shape="arch"
          scale={1.35}
          palette={{
            main: "oklch(0.65 0.16 35)",
            accent: "oklch(0.55 0.09 185)",
          }}
        />
        <CloudShape
          shape="pebble"
          scale={1.1}
          palette={{
            main: "oklch(0.58 0.1 185)",
            accent: "oklch(0.72 0.1 80)",
          }}
        />
        <CloudShape
          shape="pill"
          scale={0.8}
          palette={{ main: "oklch(0.7 0.12 75)", accent: "oklch(0.6 0.12 35)" }}
        />
      </div>
      <div className="relative flex items-baseline justify-between gap-4 border-t border-current/20 pt-4">
        <Title>{COPY.title}</Title>
        <span className="font-mono text-xs">{COPY.study}</span>
      </div>
    </div>
  )
}
