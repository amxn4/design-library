"use client"

// A place's details in a sheet with two stops, like a maps app: snapPoints={["176px", 1]} opens it as a peek
// with the name and the main actions, and a drag up (or "More details") takes it to full height, where the
// rest scrolls. The snap point is controlled, so a button can move it and each new place starts at the peek.
import * as React from "react"
import { Bookmark, Clock, MapPin, Navigation, Phone, X } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"

const PEEK = "176px"
const SNAPS = [PEEK, 1]

const PLACES = [
  {
    id: "fernhill",
    name: "Fernhill Café",
    kind: "Coffee and pastries",
    distance: "250 m",
    open: "Open until 6:00 pm",
    address: "14 Quay Street",
    about: "A small café by the harbour with a long table for laptops and a short menu that changes every week.",
    hours: [["Mon to Fri", "7:00 am to 6:00 pm"], ["Saturday", "8:00 am to 5:00 pm"], ["Sunday", "9:00 am to 3:00 pm"]],
    features: ["Wi-Fi", "Outdoor seats", "Dogs welcome"],
  },
  {
    id: "loft",
    name: "The Loft Roastery",
    kind: "Roastery and coffee bar",
    distance: "900 m",
    open: "Opens at 8:00 am",
    address: "3 Mill Lane, upstairs",
    about: "They roast on site on Tuesdays and Fridays, and sell beans by weight. Seats are few, the coffee to go is quick.",
    hours: [["Tue to Sat", "8:00 am to 4:00 pm"], ["Sun and Mon", "Closed"]],
    features: ["Beans to take home", "Card only"],
  },
]

export default function DrawerSnapPointsExample() {
  const [placeId, setPlaceId] = React.useState<string | null>(null)
  const [snap, setSnap] = React.useState<number | string | null>(PEEK)
  const place = PLACES.find((p) => p.id === placeId) ?? PLACES[0]

  return (
    <div className="grid w-full max-w-md gap-3">
      <h2 className="font-heading text-lg font-medium">Coffee near you</h2>
      <ul className="grid gap-2">
        {PLACES.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => {
                setSnap(PEEK)
                setPlaceId(p.id)
              }}
              className="flex w-full items-center gap-3 rounded-lg border p-3 text-left outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <MapPin className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">{p.name}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {p.kind}, {p.distance}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <Drawer
        open={placeId !== null}
        onOpenChange={(o) => !o && setPlaceId(null)}
        snapPoints={SNAPS}
        snapPoint={snap}
        onSnapPointChange={setSnap}
        showSwipeHandle
      >
        <DrawerContent className="sm:mx-auto sm:max-w-lg">
          <DrawerClose render={<Button variant="ghost" size="icon-sm" className="absolute top-3 right-3" aria-label="Close place details" />}>
            <X />
          </DrawerClose>
          <DrawerHeader className="pr-12 group-data-[swipe-axis=y]/drawer-popup:text-left">
            <DrawerTitle>{place.name}</DrawerTitle>
            <DrawerDescription>
              {place.kind}, {place.distance} away
            </DrawerDescription>
          </DrawerHeader>
          <div className="flex gap-2 overflow-x-auto px-4 pt-3 pb-4">
            <Button size="sm">
              <Navigation data-icon="inline-start" />
              Directions
            </Button>
            <Button size="sm" variant="outline">
              <Phone data-icon="inline-start" />
              Call
            </Button>
            <Button size="sm" variant="outline">
              <Bookmark data-icon="inline-start" />
              Save
            </Button>
            {snap !== 1 ? (
              <Button size="sm" variant="ghost" onClick={() => setSnap(1)}>
                More details
              </Button>
            ) : null}
          </div>
          <div className="grid min-h-0 flex-1 content-start gap-5 overflow-y-auto border-t p-4">
            <p className="flex items-center gap-2 text-sm">
              <Clock className="size-4 text-muted-foreground" aria-hidden />
              {place.open}
            </p>
            <p className="flex items-center gap-2 text-sm">
              <MapPin className="size-4 text-muted-foreground" aria-hidden />
              {place.address}
            </p>
            <p className="text-sm text-muted-foreground">{place.about}</p>
            <section className="grid gap-2">
              <h3 className="text-sm font-medium">Hours</h3>
              <dl className="grid gap-1 text-sm">
                {place.hours.map(([day, time]) => (
                  <div key={day} className="flex justify-between gap-4">
                    <dt className="text-muted-foreground">{day}</dt>
                    <dd>{time}</dd>
                  </div>
                ))}
              </dl>
            </section>
            <div className="flex flex-wrap gap-1.5">
              {place.features.map((f) => (
                <Badge key={f} variant="secondary">
                  {f}
                </Badge>
              ))}
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  )
}
