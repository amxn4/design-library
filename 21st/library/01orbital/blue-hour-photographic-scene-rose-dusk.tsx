import { BlueHourPhotographicScene } from "@/components/scene/blue-hour-photographic-scene"
import { SectionContent } from "@/components/section/section"
import { Text } from "@/components/text/text"

// The copy: change text here, not in the markup.
const COPY = {
  note: "The same glow passes over a rose and apricot sky.",
} as const

/** A Blue Hour Photographic Scene repainted as a rose and apricot dusk sky, on a light plate with a mono caption row and a short note. */
export default function BlueHourPhotographicSceneRoseDusk() {
  return (
    <SectionContent
      size="sm"
      className="relative isolate w-full max-w-xl overflow-hidden rounded-(--box-radius) bg-background p-(--box-padding) text-foreground"
    >
      <div className="relative h-64 w-full overflow-hidden rounded-(--tile-radius)">
        <BlueHourPhotographicScene className="hue-rotate-60" />
      </div>
      <Text size="sm" className="text-muted-foreground">
        {COPY.note}
      </Text>
    </SectionContent>
  )
}
