"use client";

import { useEffect, useState } from "react";
import { FootprintsIcon } from "lucide-react";

import {
  Map,
  MapMarker,
  MapRoute,
  MarkerContent,
  MarkerLabel,
} from "@/components/ui/map";

const route: [number, number][] = [
  [-122.3937, 37.7955],
  [-122.3965, 37.7976],
  [-122.3992, 37.7995],
  [-122.4021, 37.8008],
  [-122.4049, 37.8013],
  [-122.4058, 37.8024],
];

const bounds: [[number, number], [number, number]] = [
  [-122.4058, 37.7955],
  [-122.3937, 37.8024],
];

// MapLibre cannot parse oklch, so resolve the theme token to rgb() via a 1x1 canvas
function useThemeColor(variable: string) {
  const [color, setColor] = useState("rgb(115, 115, 115)");

  useEffect(() => {
    const resolve = () => {
      const value = getComputedStyle(document.documentElement)
        .getPropertyValue(variable)
        .trim();
      const ctx = document
        .createElement("canvas")
        .getContext("2d", { willReadFrequently: true });
      if (!value || !ctx) return;
      ctx.fillStyle = value;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
      setColor(`rgb(${r}, ${g}, ${b})`);
    };
    resolve();
    const observer = new MutationObserver(resolve);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, [variable]);

  return color;
}

export default function MapRouteExample() {
  const routeColor = useThemeColor("--primary");
  const start = route[0];
  const end = route[route.length - 1];

  return (
    <div className="relative h-80 w-full max-w-3xl overflow-hidden rounded-xl border">
      <Map
        bounds={bounds}
        fitBoundsOptions={{ padding: { top: 96, right: 56, bottom: 56, left: 56 } }}
      >
        <MapRoute
          coordinates={route}
          color={routeColor}
          width={4}
          opacity={1}
        />
        <MapMarker longitude={start[0]} latitude={start[1]}>
          <MarkerContent>
            <div className="bg-background border-primary size-3.5 rounded-full border-[3px] shadow-sm" />
            <MarkerLabel position="bottom">Ferry Building</MarkerLabel>
          </MarkerContent>
        </MapMarker>
        <MapMarker longitude={end[0]} latitude={end[1]}>
          <MarkerContent>
            <div className="bg-primary border-background size-4 rounded-full border-2 shadow-sm" />
            <MarkerLabel>Coit Tower</MarkerLabel>
          </MarkerContent>
        </MapMarker>
      </Map>
      <div className="bg-background/90 absolute top-3 left-3 z-10 flex items-center gap-3 rounded-lg border px-3 py-2 shadow-sm backdrop-blur-sm">
        <div className="bg-muted flex size-8 items-center justify-center rounded-md">
          <FootprintsIcon className="size-4" />
        </div>
        <div>
          <p className="text-sm font-medium">18 min walk</p>
          <p className="text-muted-foreground text-xs">1.4 km via Embarcadero</p>
        </div>
      </div>
    </div>
  );
}
