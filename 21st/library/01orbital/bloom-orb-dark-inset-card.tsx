import { Eyebrow } from "@/components/eyebrow/eyebrow"
import { BloomOrb } from "@/components/orbs/bloom-orb"
import { Text } from "@/components/text/text"
import { Grain } from "@/components/texture/grain"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

// The copy: change text here, not in the markup.
const COPY = {
  eyebrow: "A little breathing room",
  title: "The day can wait five minutes.",
  description: "A short guided pause for the space between work and home.",
  details: "5 min · Breathing practice",
} as const

/** An ice-blue sphere on a pale inset card surrounded by a deep night surface. */
export default function BloomOrbDarkInsetCard() {
  return (
    <div className="dark group relative isolate grid min-h-112 place-items-center overflow-hidden bg-background p-8 text-foreground">
      <Grain variant="single" opacity={0.3} />
      <Card className="relative w-full max-w-72 bg-muted text-base text-foreground shadow-none ring-0">
        <CardContent className="flex justify-center">
          <BloomOrb
            size={130}
            body={{ l: 0.89, c: 0.045, h: 225 }}
            shade={{ l: 0.35, c: 0.055, h: 250 }}
            accent={{ l: 0.58, c: 0.14, h: 240 }}
          />
        </CardContent>
        <CardHeader className="gap-3.5">
          <Eyebrow className="text-current">{COPY.eyebrow}</Eyebrow>
          <CardTitle>{COPY.title}</CardTitle>
          <Text size="sm">{COPY.description}</Text>
        </CardHeader>
        <CardFooter className="flex-col items-stretch gap-4">
          <Separator className="bg-current/20" />
          <p className="text-xs">{COPY.details}</p>
        </CardFooter>
      </Card>
    </div>
  )
}
