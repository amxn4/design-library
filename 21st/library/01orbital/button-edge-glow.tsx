import { SideGlow } from "@/components/glow/side-glow"
import { LinkButton } from "@/components/link-button/link-button"

// The copy: change text here, not in the markup.
const COPY = {
  action: "Open the archive",
} as const

/** A dark button with a sky glow pinned under its bottom edge that rises on hover. A marketing accent, not a default button. */
export default function ButtonEdgeGlow() {
  return (
    <div className="flex items-center justify-center rounded-xl bg-graphite-950 px-10 py-12">
      <LinkButton
        href="#"
        size="lg"
        className="group relative isolate overflow-hidden rounded-xl bg-slate-950 px-6 text-base text-white ring-1 ring-white/10 transition-all duration-150 ease-out hover:bg-slate-900 active:duration-0 motion-safe:active:scale-95"
      >
        <SideGlow
          edge="bottom"
          className="translate-y-1/2 transition-transform duration-200 motion-safe:group-hover:translate-y-1/4"
        />
        <span className="relative">{COPY.action}</span>
      </LinkButton>
    </div>
  )
}
