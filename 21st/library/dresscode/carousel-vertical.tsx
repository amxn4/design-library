// Tomorrow's agenda as a vertical carousel: orientation="vertical" scrolls on the y axis, so the swipe goes
// up and down and the Up and Down arrow keys move it. A vertical carousel needs a fixed height on
// CarouselContent; basis-1/3 on each item shows three meetings at a time. The buttons keep their rotate-90
// (their chevrons point up and down) and move into the header with "static translate-x-0".
import { MapPin, Video } from "lucide-react"

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"

const MEETINGS = [
  { time: "9:00", end: "9:15", title: "Studio stand-up", where: "Video call", online: true },
  { time: "10:00", end: "11:00", title: "Harbor & Pine, logo review", where: "Room 2", online: false },
  { time: "11:30", end: "12:00", title: "Invoice run for November", where: "Your desk", online: false },
  { time: "13:00", end: "14:00", title: "Lunch with Fennel Bakery", where: "Market Street", online: false },
  { time: "15:00", end: "15:30", title: "Atlas Gym, signage sizes", where: "Video call", online: true },
  { time: "16:30", end: "17:00", title: "Plan next week", where: "Room 1", online: false },
]

export default function CarouselVerticalExample() {
  return (
    <Carousel orientation="vertical" opts={{ align: "start" }} aria-label="Tomorrow's meetings" className="w-full max-w-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-medium">Tomorrow</h2>
          <p className="text-sm text-muted-foreground">6 meetings, Thursday, December 10</p>
        </div>
        <div className="flex gap-2">
          <CarouselPrevious className="static translate-x-0" aria-label="Earlier meetings" />
          <CarouselNext className="static translate-x-0" aria-label="Later meetings" />
        </div>
      </div>
      <CarouselContent className="-mt-2 h-[228px]">
        {MEETINGS.map((m, i) => (
          <CarouselItem key={m.time} className="basis-1/3 pt-2" aria-label={`${i + 1} of ${MEETINGS.length}`}>
            <div className="flex h-full items-center gap-3 rounded-lg border px-3">
              <div className="w-12 shrink-0 text-sm tabular-nums">
                <p className="font-medium">{m.time}</p>
                <p className="text-xs text-muted-foreground">{m.end}</p>
              </div>
              <div className="grid min-w-0 flex-1 gap-0.5">
                <p className="truncate text-sm font-medium">{m.title}</p>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  {m.online ? <Video className="size-3" aria-hidden /> : <MapPin className="size-3" aria-hidden />}
                  {m.where}
                </p>
              </div>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
    </Carousel>
  )
}
