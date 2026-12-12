import { DemoLabel } from "@/components/text/demo-label"
import { Card, CardContent } from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

// The copy: change text here, not in the markup.
const COPY = {
  label: "01orbital artwork",
  captions: {
    horizontal: "Orientation horizontal",
    vertical: "Orientation vertical",
  },
} as const

const ARTWORK = [
  {
    src: "https://01orbital.dev/art/kit/thomas-v2-86369.png",
    alt: "Concentric rings of colorful painted dashes on a pale background",
    width: 771,
    height: 771,
  },
  {
    src: "https://01orbital.dev/art/kit/celestograph-369187-meridian-1b.png",
    alt: "Coral-red organic shapes over a textured teal field",
    width: 900,
    height: 520,
  },
  {
    src: "https://01orbital.dev/art/kit/layered-currents-553717.png",
    alt: "A layered painting of blue and coral dots",
    width: 1050,
    height: 525,
  },
  {
    src: "https://01orbital.dev/art/kit/newman-blue.png",
    alt: "A navy field with pale vertical stripes and a wide cream edge",
    width: 1148,
    height: 1474,
  },
  {
    src: "https://01orbital.dev/art/kit/fern.png",
    alt: "Branching sage lines spreading across a black ground",
    width: 404,
    height: 741,
  },
] as const

const ORIENTATIONS = ["horizontal", "vertical"] as const

/** Carousel in both orientations, each captioned, paging through the same
 * artwork. */
export default function CarouselDemo() {
  return (
    <div className="grid justify-items-center gap-12 p-6">
      {ORIENTATIONS.map((orientation) => (
        <div key={orientation} className="grid justify-items-center gap-4">
          <Carousel
            aria-label={COPY.label}
            orientation={orientation}
            className={
              orientation === "vertical" ? "my-12 w-48" : "w-48 sm:w-64"
            }
          >
            <CarouselContent
              className={orientation === "vertical" ? "h-56" : undefined}
            >
              {ARTWORK.map((artwork) => (
                <CarouselItem key={artwork.src}>
                  <div className="p-1">
                    <Card className="py-0">
                      <CardContent className="relative aspect-square p-0">
                        <img
                          src={artwork.src}
                          alt={artwork.alt}
                          width={artwork.width}
                          height={artwork.height}
                          className="absolute inset-0 size-full object-contain"
                        />
                      </CardContent>
                    </Card>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
          <DemoLabel>{COPY.captions[orientation]}</DemoLabel>
        </div>
      ))}
    </div>
  )
}
