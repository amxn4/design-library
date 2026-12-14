"use client";

import React, { useEffect, useState } from "react";

export interface Location {
  city: string;
  address: string;
  timezone: string;
}

export interface StudioLocationsFooterProps {
  locations?: Location[];
  brandName?: string;
  copyrightYear?: number;
  className?: string;
}

const defaultLocations: Location[] = [
  { city: "London", address: "142 Shoreditch High St", timezone: "Europe/London" },
  { city: "New York", address: "Brooklyn Navy Yard", timezone: "America/New_York" },
  { city: "Tokyo", address: "Nakameguro, Meguro City", timezone: "Asia/Tokyo" },
];

export default function StudioLocationsFooter({
  locations = defaultLocations,
  brandName = "Studio Six",
  copyrightYear = new Date().getFullYear(),
  className = "",
}: StudioLocationsFooterProps) {
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const getTime = (timezone: string) => {
    try {
      return new Intl.DateTimeFormat("en-US", {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(now);
    } catch {
      return "12:00 PM";
    }
  };

  return (
    <footer
      className={`w-full bg-background border-t border-border pt-16 pb-8 font-sans transition-colors ${className}`}
    >
      <div className="max-w-6xl mx-auto px-6">
        {/* Locations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-16">
          {locations.map((loc) => (
            <div key={loc.city} className="flex flex-col group">
              <div className="flex items-center gap-3 mb-3">
                <div className="relative w-2 h-2 rounded-full bg-primary/20">
                  <div className="absolute inset-0 rounded-full bg-primary animate-ping opacity-75" />
                  <div className="absolute inset-0 rounded-full bg-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground tracking-tight">
                  {loc.city}
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-muted-foreground mb-4 leading-relaxed">
                {loc.address}
              </p>
              <div className="mt-auto inline-flex px-3 py-1 rounded-md bg-secondary text-secondary-foreground text-xs font-mono font-medium tracking-wide w-fit transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                {getTime(loc.timezone)}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Directory */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-t border-border pt-8">
          <div className="flex items-center gap-2">
            <span className="text-base sm:text-lg font-bold tracking-tight text-foreground">
              {brandName}
            </span>
            <span className="text-xs text-muted-foreground ml-2">
              © {copyrightYear}
            </span>
          </div>

          <nav
            aria-label="Footer Navigation"
            className="flex flex-wrap gap-x-8 gap-y-3"
          >
            {["Work", "Services", "Culture", "Careers", "Contact"].map(
              (item) => (
                <a
                  key={item}
                  href="#"
                  className="text-xs sm:text-sm font-medium text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
                >
                  {item}
                </a>
              ),
            )}
          </nav>
        </div>
      </div>
    </footer>
  );
}
