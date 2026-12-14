import { ClockIcon } from "lucide-react";

import {
  Map,
  MapMarker,
  MarkerContent,
  MarkerPopup,
  MarkerTooltip,
} from "@/components/ui/map";

const places = [
  {
    id: "canal-roasters",
    name: "Canal Roasters",
    address: "Prinsengracht 180",
    hours: "Open until 18:00",
    longitude: 4.8838,
    latitude: 52.3752,
  },
  {
    id: "north-bakery",
    name: "North Bakery",
    address: "Haarlemmerstraat 62",
    hours: "Open until 17:00",
    longitude: 4.8907,
    latitude: 52.3807,
  },
  {
    id: "museum-garden",
    name: "Museum Garden",
    address: "Museumstraat 1",
    hours: "Open until 20:00",
    longitude: 4.8852,
    latitude: 52.36,
  },
  {
    id: "dock-kitchen",
    name: "Dock Kitchen",
    address: "Oosterdokskade 5",
    hours: "Open until 22:00",
    longitude: 4.9063,
    latitude: 52.3765,
  },
];

export default function MapMarkers() {
  return (
    <div className="h-80 w-full max-w-xl overflow-hidden rounded-xl border">
      <Map
        bounds={[
          [4.8838, 52.36],
          [4.9063, 52.3807],
        ]}
        fitBoundsOptions={{ padding: 48 }}
      >
        {places.map((place) => (
          <MapMarker
            key={place.id}
            longitude={place.longitude}
            latitude={place.latitude}
          >
            <MarkerContent>
              <div className="bg-primary border-background size-4 rounded-full border-2 shadow-md transition-transform hover:scale-125" />
            </MarkerContent>
            <MarkerTooltip>{place.name}</MarkerTooltip>
            <MarkerPopup className="w-52" closeButton>
              <div className="space-y-1">
                <p className="text-sm font-medium">{place.name}</p>
                <p className="text-muted-foreground text-xs">{place.address}</p>
                <p className="text-muted-foreground flex items-center gap-1.5 pt-1 text-xs">
                  <ClockIcon className="size-3.5" />
                  {place.hours}
                </p>
              </div>
            </MarkerPopup>
          </MapMarker>
        ))}
      </Map>
    </div>
  );
}
