"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { AnimatePresence, motion, useSpring, useTransform } from "framer-motion";
import {
  Cloud,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Droplets,
  MapPin,
  Moon,
  Sun,
  Wind,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type WeatherCondition = "sunny" | "partly" | "cloudy" | "rain" | "storm" | "snow" | "clear-night";

export interface HourlyForecast {
  time: string;
  /** Temperature in °C */
  temp: number;
  condition: WeatherCondition;
}

export interface DailyForecast {
  day: string;
  condition: WeatherCondition;
  /** °C */
  low: number;
  /** °C */
  high: number;
}

export interface CityWeather {
  id: string;
  city: string;
  country: string;
  /** Current temperature in °C */
  temp: number;
  condition: WeatherCondition;
  high: number;
  low: number;
  /** km/h */
  wind: number;
  humidity: number;
  uv: number;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
}

export interface WeatherWidgetProps {
  cities?: CityWeather[];
  defaultCityId?: string;
  defaultUnit?: "C" | "F";
  className?: string;
}

const CONDITIONS: Record<
  WeatherCondition,
  { label: string; icon: LucideIcon; sky: string; tint: string }
> = {
  sunny: {
    label: "Sunny",
    icon: Sun,
    sky: "from-sky-400 via-sky-300 to-amber-200 dark:from-sky-700 dark:via-sky-600 dark:to-amber-500/70",
    tint: "text-amber-500 dark:text-amber-400",
  },
  partly: {
    label: "Partly cloudy",
    icon: CloudSun,
    sky: "from-sky-500 via-sky-400 to-indigo-200 dark:from-sky-800 dark:via-sky-700 dark:to-indigo-500/70",
    tint: "text-sky-500 dark:text-sky-400",
  },
  cloudy: {
    label: "Overcast",
    icon: Cloud,
    sky: "from-slate-500 via-slate-400 to-zinc-300 dark:from-slate-800 dark:via-slate-700 dark:to-zinc-600",
    tint: "text-slate-500 dark:text-slate-400",
  },
  rain: {
    label: "Light rain",
    icon: CloudRain,
    sky: "from-slate-600 via-sky-600 to-cyan-400 dark:from-slate-900 dark:via-sky-900 dark:to-cyan-700",
    tint: "text-sky-600 dark:text-sky-400",
  },
  storm: {
    label: "Thunderstorm",
    icon: CloudLightning,
    sky: "from-slate-800 via-indigo-700 to-violet-500 dark:from-slate-950 dark:via-indigo-900 dark:to-violet-800",
    tint: "text-violet-500 dark:text-violet-400",
  },
  snow: {
    label: "Snow showers",
    icon: CloudSnow,
    sky: "from-sky-300 via-indigo-200 to-zinc-100 dark:from-sky-900 dark:via-indigo-800 dark:to-zinc-700",
    tint: "text-indigo-400 dark:text-indigo-300",
  },
  "clear-night": {
    label: "Clear night",
    icon: Moon,
    sky: "from-indigo-950 via-indigo-800 to-violet-600 dark:from-black dark:via-indigo-950 dark:to-violet-900",
    tint: "text-indigo-500 dark:text-indigo-300",
  },
};

const DEFAULT_CITIES: CityWeather[] = [
  {
    id: "lisbon",
    city: "Lisbon",
    country: "PT",
    temp: 24,
    condition: "sunny",
    high: 27,
    low: 17,
    wind: 14,
    humidity: 48,
    uv: 7,
    hourly: [
      { time: "Now", temp: 24, condition: "sunny" },
      { time: "15:00", temp: 26, condition: "sunny" },
      { time: "16:00", temp: 27, condition: "sunny" },
      { time: "17:00", temp: 25, condition: "partly" },
      { time: "18:00", temp: 23, condition: "partly" },
      { time: "19:00", temp: 21, condition: "sunny" },
      { time: "20:00", temp: 19, condition: "clear-night" },
      { time: "21:00", temp: 18, condition: "clear-night" },
    ],
    daily: [
      { day: "Today", condition: "sunny", low: 17, high: 27 },
      { day: "Fri", condition: "partly", low: 16, high: 25 },
      { day: "Sat", condition: "sunny", low: 18, high: 29 },
      { day: "Sun", condition: "cloudy", low: 15, high: 22 },
      { day: "Mon", condition: "rain", low: 14, high: 19 },
    ],
  },
  {
    id: "london",
    city: "London",
    country: "UK",
    temp: 12,
    condition: "rain",
    high: 14,
    low: 8,
    wind: 22,
    humidity: 82,
    uv: 2,
    hourly: [
      { time: "Now", temp: 12, condition: "rain" },
      { time: "15:00", temp: 13, condition: "rain" },
      { time: "16:00", temp: 14, condition: "storm" },
      { time: "17:00", temp: 12, condition: "cloudy" },
      { time: "18:00", temp: 11, condition: "cloudy" },
      { time: "19:00", temp: 10, condition: "rain" },
      { time: "20:00", temp: 9, condition: "cloudy" },
      { time: "21:00", temp: 8, condition: "clear-night" },
    ],
    daily: [
      { day: "Today", condition: "rain", low: 8, high: 14 },
      { day: "Fri", condition: "storm", low: 7, high: 12 },
      { day: "Sat", condition: "cloudy", low: 6, high: 13 },
      { day: "Sun", condition: "partly", low: 8, high: 16 },
      { day: "Mon", condition: "sunny", low: 9, high: 17 },
    ],
  },
  {
    id: "reykjavik",
    city: "Reykjavík",
    country: "IS",
    temp: -3,
    condition: "snow",
    high: 0,
    low: -7,
    wind: 31,
    humidity: 74,
    uv: 1,
    hourly: [
      { time: "Now", temp: -3, condition: "snow" },
      { time: "15:00", temp: -2, condition: "snow" },
      { time: "16:00", temp: -2, condition: "cloudy" },
      { time: "17:00", temp: -4, condition: "cloudy" },
      { time: "18:00", temp: -5, condition: "clear-night" },
      { time: "19:00", temp: -6, condition: "clear-night" },
      { time: "20:00", temp: -6, condition: "snow" },
      { time: "21:00", temp: -7, condition: "snow" },
    ],
    daily: [
      { day: "Today", condition: "snow", low: -7, high: 0 },
      { day: "Fri", condition: "cloudy", low: -6, high: 1 },
      { day: "Sat", condition: "snow", low: -9, high: -2 },
      { day: "Sun", condition: "partly", low: -5, high: 2 },
      { day: "Mon", condition: "sunny", low: -4, high: 3 },
    ],
  },
];

const toUnit = (c: number, unit: "C" | "F") => (unit === "C" ? c : c * 1.8 + 32);

function AnimatedNumber({ value, className }: { value: number; className?: string }) {
  const spring = useSpring(value, { stiffness: 90, damping: 18, mass: 0.8 });
  const display = useTransform(spring, (v) => Math.round(v).toString());
  useEffect(() => {
    spring.set(value);
  }, [spring, value]);
  return <motion.span className={className}>{display}</motion.span>;
}

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 focus-visible:ring-offset-1 focus-visible:ring-offset-white dark:focus-visible:ring-zinc-500 dark:focus-visible:ring-offset-zinc-900";

export function WeatherWidget({
  cities = DEFAULT_CITIES,
  defaultCityId,
  defaultUnit = "C",
  className,
}: WeatherWidgetProps) {
  const [cityId, setCityId] = useState(defaultCityId ?? cities[0]?.id);
  const uid = useId();
  const [unit, setUnit] = useState<"C" | "F">(defaultUnit);
  const [hour, setHour] = useState(0);

  const data = useMemo(() => cities.find((c) => c.id === cityId) ?? cities[0], [cities, cityId]);

  const range = useMemo(() => {
    if (!data) return { min: 0, max: 1 };
    const lows = data.daily.map((d) => d.low);
    const highs = data.daily.map((d) => d.high);
    return { min: Math.min(...lows), max: Math.max(...highs) };
  }, [data]);

  if (!data) return null;

  const selected = data.hourly[hour] ?? { time: "Now", temp: data.temp, condition: data.condition };
  const cond = CONDITIONS[selected.condition];
  const CondIcon = cond.icon;
  const isNow = hour === 0;
  const span = Math.max(range.max - range.min, 1);
  const windLabel = unit === "C" ? `${data.wind} km/h` : `${Math.round(data.wind * 0.621)} mph`;

  return (
    <div
      className={cn(
        "w-full max-w-sm rounded-3xl border border-zinc-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-12px_rgba(0,0,0,0.12)]",
        "dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-black/40",
        className,
      )}
    >
      {/* Top bar: city switcher + unit toggle */}
      <div className="flex items-center justify-between gap-2 px-1">
        <div role="tablist" aria-label="City" className="flex rounded-full bg-zinc-100 p-0.5 dark:bg-zinc-800">
          {cities.map((c) => {
            const active = c.id === data.id;
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setCityId(c.id);
                  setHour(0);
                }}
                className={cn(
                  "relative rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
                  focusRing,
                  active
                    ? "text-zinc-900 dark:text-zinc-50"
                    : "text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200",
                )}
              >
                {active && (
                  <motion.span
                    layoutId={`${uid}-city`}
                    className="absolute inset-0 rounded-full bg-white shadow-sm dark:bg-zinc-700"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative">{c.city}</span>
              </button>
            );
          })}
        </div>
        <div className="flex rounded-full border border-zinc-200 p-0.5 dark:border-zinc-700" aria-label="Temperature unit">
          {(["C", "F"] as const).map((u) => (
            <button
              key={u}
              type="button"
              aria-pressed={unit === u}
              onClick={() => setUnit(u)}
              className={cn(
                "relative h-6 w-7 rounded-full text-[11px] font-semibold transition-colors",
                focusRing,
                unit === u ? "text-white dark:text-zinc-900" : "text-zinc-500 dark:text-zinc-400",
              )}
            >
              {unit === u && (
                <motion.span
                  layoutId={`${uid}-unit`}
                  className="absolute inset-0 rounded-full bg-zinc-900 dark:bg-zinc-100"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative">°{u}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Sky panel */}
      <div className="relative mt-3 overflow-hidden rounded-2xl text-white">
        <AnimatePresence initial={false}>
          <motion.div
            key={selected.condition}
            className={cn("absolute inset-0 bg-gradient-to-br", cond.sky)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          />
        </AnimatePresence>
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/20 blur-2xl" />

        <div className="relative flex items-start justify-between p-4 pb-3">
          <div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={data.id}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-1 text-xs font-medium text-white/80"
              >
                <MapPin className="h-3 w-3" />
                {data.city}, {data.country}
                <span className="text-white/60">· {isNow ? "Now" : selected.time}</span>
              </motion.p>
            </AnimatePresence>
            <div className="mt-1 flex items-start">
              <AnimatedNumber
                value={toUnit(selected.temp, unit)}
                className="text-5xl font-semibold leading-none tracking-tighter tabular-nums"
              />
              <span className="mt-1.5 text-xl font-medium text-white/80">°{unit}</span>
            </div>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={selected.condition + data.id}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="mt-1.5 text-sm font-medium"
              >
                {cond.label}
                <span className="ml-2 text-xs font-normal text-white/75">
                  H {Math.round(toUnit(data.high, unit))}° · L {Math.round(toUnit(data.low, unit))}°
                </span>
              </motion.p>
            </AnimatePresence>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={selected.condition}
              initial={{ opacity: 0, scale: 0.6, rotate: -20 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, scale: 0.6, rotate: 20 }}
              transition={{ type: "spring", stiffness: 220, damping: 18 }}
            >
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
              >
                <CondIcon className="h-16 w-16 drop-shadow-[0_8px_16px_rgba(0,0,0,0.18)]" strokeWidth={1.5} />
              </motion.div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="relative flex gap-1.5 px-3 pb-3">
          {[
            { icon: Wind, label: "Wind", value: windLabel },
            { icon: Droplets, label: "Humidity", value: `${data.humidity}%` },
            { icon: Sun, label: "UV", value: `${data.uv} ${data.uv >= 6 ? "High" : data.uv >= 3 ? "Mod" : "Low"}` },
          ].map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="flex flex-1 items-center gap-1.5 rounded-xl bg-white/15 px-2 py-1.5 ring-1 ring-inset ring-white/20 backdrop-blur-sm"
            >
              <Icon className="h-3.5 w-3.5 shrink-0 text-white/80" />
              <div className="min-w-0 leading-tight">
                <p className="text-[10px] text-white/70">{label}</p>
                <p className="truncate text-xs font-semibold tabular-nums">{value}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Hourly strip */}
      <div className="mt-3 px-1">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={data.id}
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -12 }}
            transition={{ duration: 0.22 }}
            role="listbox"
            aria-label="Hourly forecast"
            className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {data.hourly.map((h, i) => {
              const Icon = CONDITIONS[h.condition].icon;
              const active = i === hour;
              return (
                <button
                  key={h.time}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => setHour(i)}
                  className={cn(
                    "relative flex w-12 shrink-0 flex-col items-center gap-1 rounded-xl py-1 transition-colors",
                    focusRing,
                    active ? "" : "hover:bg-zinc-50 dark:hover:bg-zinc-800/60",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId={`${uid}-hour`}
                      className="absolute inset-0 rounded-xl border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800"
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    />
                  )}
                  <span
                    className={cn(
                      "relative text-[10px] font-medium",
                      active ? "text-zinc-900 dark:text-zinc-100" : "text-zinc-400 dark:text-zinc-500",
                    )}
                  >
                    {h.time}
                  </span>
                  <Icon className={cn("relative h-4 w-4", CONDITIONS[h.condition].tint)} />
                  <span className="relative text-xs font-semibold tabular-nums text-zinc-800 dark:text-zinc-100">
                    {Math.round(toUnit(h.temp, unit))}°
                  </span>
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 5-day */}
      <div className="mt-2 rounded-2xl border border-zinc-200/80 bg-zinc-50/60 px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-950/40">
        <AnimatePresence mode="wait" initial={false}>
          <motion.ul
            key={data.id}
            initial="hidden"
            animate="show"
            exit="hidden"
            variants={{ hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.04 } } }}
          >
            {data.daily.map((d) => {
              const Icon = CONDITIONS[d.condition].icon;
              const left = ((d.low - range.min) / span) * 100;
              const width = ((d.high - d.low) / span) * 100;
              return (
                <motion.li
                  key={d.day}
                  variants={{ hidden: { opacity: 0, y: 4 }, show: { opacity: 1, y: 0 } }}
                  className="flex items-center gap-2 py-[3px] text-xs"
                >
                  <span className="w-10 font-medium text-zinc-700 dark:text-zinc-200">{d.day}</span>
                  <Icon className={cn("h-3.5 w-3.5 shrink-0", CONDITIONS[d.condition].tint)} />
                  <span className="w-8 text-right tabular-nums text-zinc-400 dark:text-zinc-500">
                    {Math.round(toUnit(d.low, unit))}°
                  </span>
                  <span className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-200/80 dark:bg-zinc-800">
                    <motion.span
                      className="absolute inset-y-0 rounded-full bg-gradient-to-r from-sky-400 via-emerald-300 to-amber-400 dark:from-sky-500 dark:via-emerald-400 dark:to-amber-500"
                      initial={{ left: `${left}%`, width: 0 }}
                      animate={{ left: `${left}%`, width: `${width}%` }}
                      transition={{ type: "spring", stiffness: 120, damping: 20 }}
                    />
                  </span>
                  <span className="w-8 tabular-nums font-medium text-zinc-800 dark:text-zinc-100">
                    {Math.round(toUnit(d.high, unit))}°
                  </span>
                </motion.li>
              );
            })}
          </motion.ul>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default WeatherWidget;
