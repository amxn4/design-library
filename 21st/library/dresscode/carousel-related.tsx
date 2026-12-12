// A "you may also like" row with several products in view: basis-1/2 on CarouselItem shows two on a phone,
// md:basis-1/4 four on a wide screen. opts={{ align: "start", slidesToScroll: "auto" }} lines the row up
// on the left and makes the arrows move a whole page of products. The arrows sit in the row's header,
// still inside <Carousel>, with className="static" so they leave their default spots outside the edges.
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

// Sample photographs from dresscodeui.com; point src at your own.
const PHOTO = "https://dresscodeui.com/ecommerce"
const PRODUCTS = [
  { name: "Enamel kettle, black", price: "$64", src: `${PHOTO}/kettle-black.webp` },
  { name: "Clay skillet", price: "$58", src: `${PHOTO}/skillet-clay.webp` },
  { name: "Stoneware plates, sage", price: "$42", src: `${PHOTO}/plates-sage.webp` },
  { name: "Oat bowls, set of 4", price: "$36", src: `${PHOTO}/bowls-oat.webp` },
  { name: "Linen napkins, sage", price: "$24", src: `${PHOTO}/napkins-sage.webp` },
  { name: "Oak serving board", price: "$48", src: `${PHOTO}/board-oak.webp` },
  { name: "Beeswax candle", price: "$18", src: `${PHOTO}/candle.webp` },
  { name: "Olive oil soap", price: "$9", src: `${PHOTO}/soap.webp` },
]

export default function CarouselRelatedExample() {
  return (
    <Carousel opts={{ align: "start", slidesToScroll: "auto" }} aria-label="You may also like" className="w-full max-w-3xl">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="font-heading text-lg font-medium">You may also like</h2>
        <div className="flex gap-2">
          <CarouselPrevious className="static" />
          <CarouselNext className="static" />
        </div>
      </div>
      <CarouselContent>
        {PRODUCTS.map((p, i) => (
          <CarouselItem key={p.name} className="basis-1/2 sm:basis-1/3 md:basis-1/4" aria-label={`${i + 1} of ${PRODUCTS.length}`}>
            <a href="#product" className="group grid gap-2 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
              <div className="aspect-[4/5] overflow-hidden rounded-xl bg-muted">
                {/* eslint-disable-next-line @next/next/no-img-element -- any image tag works here */}
                <img src={p.src} alt={p.name} className="size-full object-cover transition-opacity group-hover:opacity-85" loading="lazy" draggable={false} />
              </div>
              <div className="grid gap-0.5 px-0.5 pb-1">
                <p className="truncate text-sm font-medium">{p.name}</p>
                <p className="text-sm text-muted-foreground tabular-nums">{p.price}</p>
              </div>
            </a>
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  )
}
