import { BlueHourPhotographicScene } from "@/components/scene/blue-hour-photographic-scene"
import { SectionContent } from "@/components/section/section"
import { Text } from "@/components/text/text"

// The copy: change text here, not in the markup.
const COPY = {
  note: "A teal sky with the grain turned off.",
} as const

/** A Blue Hour Photographic Scene repainted in teal and pale green with grain off, on a light plate with a mono caption row and a short note. */
export default function BlueHourPhotographicSceneSeaGlass() {
  return (
    <SectionContent
      size="sm"
      className="relative isolate w-full max-w-xl overflow-hidden rounded-(--box-radius) bg-background p-(--box-padding) text-foreground"
    >
      <div className="relative h-64 w-full overflow-hidden rounded-(--tile-radius)">
        <BlueHourPhotographicScene grain={false} className="-hue-rotate-45" />
      </div>
      <Text size="sm" className="text-muted-foreground">
        {COPY.note}
      </Text>
    </SectionContent>
  )
}
