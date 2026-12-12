"use client";

import { useEffect, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import {
  Cloud,
  CloudLightning,
  CloudRain,
  Droplet,
  MapPin,
  Snowflake,
  Sun,
  Umbrella,
  Wind,
  type LucideIcon,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { cn } from "@/lib/utils";

type Weather = "sun" | "cloud" | "rain" | "storm" | "snow";

export interface DayForecast {
  day: string;
  weather: Weather;
  temp: number;
  high: number;
  low: number;
  humidity: number;
  wind: number;
  rain: number;
}

export interface WeatherCardProps {
  city?: string;
  days?: DayForecast[];
  unit?: "C" | "F";
}

const defaultDays: DayForecast[] = [
  {
    day: "Mon",
    weather: "sun",
    temp: 27,
    high: 29,
    low: 18,
    humidity: 38,
    wind: 9,
    rain: 0,
  },
  {
    day: "Tue",
    weather: "cloud",
    temp: 22,
    high: 24,
    low: 16,
    humidity: 55,
    wind: 14,
    rain: 10,
  },
  {
    day: "Wed",
    weather: "rain",
    temp: 17,
    high: 19,
    low: 13,
    humidity: 82,
    wind: 18,
    rain: 80,
  },
  {
    day: "Thu",
    weather: "storm",
    temp: 15,
    high: 18,
    low: 12,
    humidity: 90,
    wind: 32,
    rain: 95,
  },
  {
    day: "Fri",
    weather: "snow",
    temp: -2,
    high: 1,
    low: -5,
    humidity: 70,
    wind: 11,
    rain: 60,
  },
];

const WEATHER: Record<
  Weather,
  { name: string; icon: LucideIcon; sky: string; light: boolean }
> = {
  sun: {
    name: "Sunny",
    icon: Sun,
    sky: "from-sky-400 via-sky-400/50 to-background dark:from-gray-950 dark:via-blue-500/20 dark:to-orange-400/40",
    light: true,
  },
  cloud: {
    name: "Cloudy",
    icon: Cloud,
    sky: "from-sky-400/60 to-background dark:from-gray-950 dark:to-sky-400/30",
    light: true,
  },
  rain: {
    name: "Rain",
    icon: CloudRain,
    sky: "from-gray-950/70 to-blue-500/40 dark:from-gray-950 dark:to-blue-500/30",
    light: false,
  },
  storm: {
    name: "Thunderstorm",
    icon: CloudLightning,
    sky: "from-gray-950 to-gray-950/70 dark:to-blue-500/20",
    light: false,
  },
  snow: {
    name: "Snow",
    icon: Snowflake,
    sky: "from-sky-400/30 to-background dark:from-gray-950 dark:to-sky-400/20",
    light: true,
  },
};

const CLOUD_PATH =
  "M50 36H14C6.3 36 0 30.6 0 23.4c0-6.4 5-11.7 11.5-12.5C13.6 4.6 19.6 0 26.6 0c7.6 0 14 5.2 15.6 12.3.9-.2 1.8-.3 2.8-.3 6.6 0 12 4.9 12.6 11.2C61 24.2 64 27.6 64 31.6 64 33.8 62.2 36 60 36Z";
const spread = (i: number, mod: number) => ((i * 37 + 11) % mod) / mod;

export default function WeatherCard({
  city = "Lisbon",
  days = defaultDays,
  unit = "C",
}: WeatherCardProps) {
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion() ?? false;
  const today = days[index];
  const look = WEATHER[today.weather];
  const weekLow = Math.min(...days.map((d) => d.low));
  const weekSpan = Math.max(...days.map((d) => d.high)) - weekLow || 1;

  return (
    <Card className="relative isolate w-full max-w-sm gap-0 overflow-hidden rounded-3xl border border-border p-0 ring-0">
      <Sky weather={today.weather} reduce={reduce} />

      <div className="relative z-10 flex flex-col gap-4 p-5">
        <div
          className={cn(
            "flex min-h-48 flex-col gap-1.5 transition-colors duration-500",
            look.light
              ? "text-gray-950 dark:text-foreground"
              : "text-background dark:text-foreground",
          )}
        >
          <span className="flex items-center gap-1.5 text-xs font-semibold tracking-widest uppercase">
            <MapPin className="size-3.5" />
            {city}
          </span>
          <p className="mt-2 flex items-start text-8xl leading-none font-extralight tracking-tighter tabular-nums">
            <Temperature value={today.temp} reduce={reduce} />
            <span className="mt-2 text-3xl font-light tracking-normal">
              °{unit}
            </span>
          </p>
          <Swap
            id={index}
            reduce={reduce}
            className="flex items-center gap-1.5 text-base font-medium"
          >
            <look.icon className="size-4.5" />
            {look.name}
          </Swap>
          <Swap id={index} reduce={reduce} className="text-sm opacity-90">
            H {today.high}° · L {today.low}°
          </Swap>
        </div>

        <div className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-background/60 p-3.5 backdrop-blur-xl">
          <div className="grid grid-cols-3 divide-x divide-border">
            <Stat
              icon={Droplet}
              label="Humidity"
              value={`${today.humidity}%`}
              id={index}
              reduce={reduce}
            />
            <Stat
              icon={Wind}
              label="Wind"
              value={`${today.wind} km/h`}
              id={index}
              reduce={reduce}
            />
            <Stat
              icon={Umbrella}
              label="Rain"
              value={`${today.rain}%`}
              id={index}
              reduce={reduce}
            />
          </div>

          <ToggleGroup
            value={[String(index)]}
            onValueChange={(value) => value[0] && setIndex(Number(value[0]))}
            spacing={1}
            aria-label="Forecast"
            className="grid w-full grid-cols-5 rounded-xl bg-muted/70 p-1"
          >
            {days.map((d, i) => {
              const Icon = WEATHER[d.weather].icon;
              const selected = i === index;
              return (
                <ToggleGroupItem
                  key={d.day}
                  value={String(i)}
                  aria-label={`${d.day}, ${WEATHER[d.weather].name}, high ${d.high}, low ${d.low}`}
                  className="group/day relative h-auto flex-col gap-1 rounded-lg px-0 py-2 text-xs font-normal text-muted-foreground hover:cursor-pointer hover:bg-transparent aria-pressed:bg-transparent aria-pressed:font-semibold aria-pressed:text-foreground"
                >
                  {selected && (
                    <motion.span
                      layoutId="weather-day"
                      transition={
                        reduce
                          ? { duration: 0 }
                          : { type: "spring", stiffness: 420, damping: 30 }
                      }
                      className="absolute inset-0 rounded-lg border border-border bg-background"
                    />
                  )}
                  <span className="relative flex flex-col items-center gap-1">
                    {d.day}
                    <Icon className="size-5 transition-transform duration-300 group-hover/day:-translate-y-0.5" />
                    <span className="text-sm font-semibold text-foreground tabular-nums">
                      {d.high}°
                    </span>
                    <span className="relative h-1 w-8 overflow-hidden rounded-full bg-foreground/10">
                      <span
                        className="absolute inset-y-0 rounded-full bg-linear-to-r from-sky-400 via-amber-300 to-orange-400"
                        style={{
                          left: `${((d.low - weekLow) / weekSpan) * 100}%`,
                          width: `${((d.high - d.low) / weekSpan) * 100}%`,
                        }}
                      />
                    </span>
                    <span className="tabular-nums">{d.low}°</span>
                  </span>
                </ToggleGroupItem>
              );
            })}
          </ToggleGroup>
        </div>
      </div>
    </Card>
  );
}

function Temperature({ value, reduce }: { value: number; reduce: boolean }) {
  const shown = useMotionValue(value);
  const rounded = useTransform(shown, (v) => Math.round(v));

  useEffect(() => {
    const controls = animate(shown, value, {
      duration: reduce ? 0 : 0.7,
      ease: [0.33, 1, 0.68, 1],
    });
    return () => controls.stop();
  }, [value, reduce, shown]);

  return <motion.span aria-live="polite">{rounded}</motion.span>;
}

function Swap({
  id,
  reduce,
  className,
  children,
}: {
  id: number;
  reduce: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.span
      key={id}
      initial={reduce ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      className={className}
    >
      {children}
    </motion.span>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  id,
  reduce,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  id: number;
  reduce: boolean;
}) {
  return (
    <div className="flex flex-col items-center gap-0.5 px-1">
      <span className="flex items-center gap-1 text-xs text-muted-foreground">
        <Icon className="size-3.5" />
        {label}
      </span>
      <Swap
        id={id}
        reduce={reduce}
        className="text-sm font-semibold tabular-nums"
      >
        {value}
      </Swap>
    </div>
  );
}

function Sky({ weather, reduce }: { weather: Weather; reduce: boolean }) {
  return (
    <div className="absolute inset-0 -z-0 overflow-hidden" aria-hidden="true">
      <AnimatePresence>
        <motion.div
          key={weather}
          initial={{ opacity: 0, filter: "blur(6px)" }}
          animate={{ opacity: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, filter: "blur(6px)" }}
          transition={{ duration: reduce ? 0 : 0.7 }}
          className={cn(
            "absolute inset-0 bg-linear-to-b",
            WEATHER[weather].sky,
          )}
        >
          {weather === "sun" && <SunScene reduce={reduce} />}
          {weather === "cloud" && (
            <CloudRow
              reduce={reduce}
              tone="text-background dark:text-foreground/25"
            />
          )}
          {weather === "rain" && <Rain reduce={reduce} count={34} />}
          {weather === "storm" && <Storm reduce={reduce} />}
          {weather === "snow" && <Snow reduce={reduce} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function CloudShape({
  x,
  y,
  width,
  far,
  tone,
  delay,
  from,
  reduce,
}: {
  x: string;
  y: number;
  width: number;
  far?: boolean;
  tone: string;
  delay: number;
  from: number;
  reduce: boolean;
}) {
  return (
    <motion.div
      initial={reduce ? false : { x: from, opacity: 0 }}
      animate={{ x: 0, opacity: far ? 0.55 : 1 }}
      transition={{ duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] }}
      className={cn("absolute", tone, far && "blur-xs")}
      style={{ left: x, top: y, width }}
    >
      <motion.svg
        viewBox="0 0 64 36"
        className="w-full"
        animate={reduce ? undefined : { x: [-14, 14] }}
        transition={{
          duration: far ? 16 : 10 + delay * 10,
          repeat: Infinity,
          repeatType: "mirror",
          ease: "easeInOut",
        }}
      >
        <path d={CLOUD_PATH} fill="currentColor" />
      </motion.svg>
    </motion.div>
  );
}

function CloudRow({ reduce, tone }: { reduce: boolean; tone: string }) {
  return (
    <>
      <CloudShape
        x="42%"
        y={24}
        width={110}
        far
        tone={tone}
        delay={0}
        from={120}
        reduce={reduce}
      />
      <CloudShape
        x="-8%"
        y={230}
        width={120}
        far
        tone={tone}
        delay={0.05}
        from={-120}
        reduce={reduce}
      />
      <CloudShape
        x="48%"
        y={64}
        width={160}
        tone={tone}
        delay={0.12}
        from={160}
        reduce={reduce}
      />
      <CloudShape
        x="55%"
        y={170}
        width={130}
        tone={tone}
        delay={0.24}
        from={160}
        reduce={reduce}
      />
    </>
  );
}

function SunScene({ reduce }: { reduce: boolean }) {
  return (
    <>
      <div className="absolute inset-x-0 top-0 hidden h-1/2 dark:block">
        {Array.from({ length: 20 }, (_, i) => (
          <motion.span
            key={i}
            className="absolute size-0.5 rounded-full bg-foreground"
            style={{
              left: `${spread(i, 97) * 100}%`,
              top: `${spread(i + 5, 89) * 100}%`,
            }}
            animate={reduce ? undefined : { opacity: [1, 0.2, 1] }}
            transition={{
              duration: 2 + spread(i, 7) * 3,
              repeat: Infinity,
              delay: spread(i, 11) * 3,
            }}
          />
        ))}
      </div>
      <motion.div
        initial={reduce ? false : { y: 70, scale: 0.7 }}
        animate={{ y: 0, scale: 1 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        className="absolute top-8 right-6 flex size-32 items-center justify-center"
      >
        <motion.span
          className="absolute size-40 rounded-full bg-amber-300/30 blur-2xl"
          animate={
            reduce
              ? undefined
              : { scale: [1, 1.15, 1], opacity: [0.9, 0.6, 0.9] }
          }
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        />
        {!reduce &&
          [0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="absolute size-20 rounded-full border border-amber-300/60"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: [0.8, 1.9], opacity: [0.7, 0] }}
              transition={{
                duration: 4.5,
                repeat: Infinity,
                delay: i * 1.5,
                ease: "easeOut",
              }}
            />
          ))}
        <span className="absolute size-20 rounded-full bg-radial from-amber-300 to-orange-400" />
      </motion.div>
      <CloudShape
        x="58%"
        y={118}
        width={96}
        tone="text-background/90 dark:text-foreground/20"
        delay={0.3}
        from={120}
        reduce={reduce}
      />
      <CloudShape
        x="-6%"
        y={190}
        width={110}
        far
        tone="text-background dark:text-foreground/15"
        delay={0}
        from={-80}
        reduce={reduce}
      />
    </>
  );
}

function Rain({
  reduce,
  count,
  heavy,
}: {
  reduce: boolean;
  count: number;
  heavy?: boolean;
}) {
  return (
    <>
      <CloudRow
        reduce={reduce}
        tone={
          heavy
            ? "text-background/25 dark:text-foreground/15"
            : "text-background/55 dark:text-foreground/20"
        }
      />
      {!reduce &&
        Array.from({ length: count }, (_, i) => {
          const duration = (heavy ? 0.45 : 0.6) + spread(i, 13) * 0.4;
          return (
            <motion.span
              key={i}
              className="absolute -top-5 w-px rounded-full bg-linear-to-b from-transparent to-sky-400"
              style={{
                left: `${spread(i, 101) * 110}%`,
                height: 10 + spread(i, 17) * 12,
                rotate: 14,
              }}
              animate={{ x: [0, -110], y: [40, 520] }}
              transition={{
                duration,
                repeat: Infinity,
                ease: "linear",
                delay: -spread(i, 23) * duration,
              }}
            />
          );
        })}
    </>
  );
}

function Storm({ reduce }: { reduce: boolean }) {
  const [strike, setStrike] = useState(0);
  useEffect(() => {
    if (reduce) return;
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      timer = setTimeout(
        () => {
          setStrike((n) => n + 1);
          next();
        },
        1800 + Math.random() * 2400,
      );
    };
    next();
    return () => clearTimeout(timer);
  }, [reduce]);

  return (
    <>
      <Rain reduce={reduce} count={46} heavy />
      {strike > 0 && (
        <motion.div key={strike} className="absolute inset-0">
          <motion.div
            className="absolute inset-0 bg-amber-300/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.55, 0, 0.35, 0] }}
            transition={{ duration: 0.9, times: [0, 0.08, 0.18, 0.3, 0.6] }}
          />
          <svg
            viewBox="0 0 44 110"
            className="absolute top-16 left-3/5 h-28 w-11 overflow-visible"
          >
            <motion.path
              d="M26 0 10 44h14L8 110l30-62H24L36 0Z"
              className="fill-none stroke-amber-300"
              strokeWidth={3}
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 1 }}
              animate={{ pathLength: 1, opacity: [1, 1, 0.3, 1, 0] }}
              transition={{ duration: 0.9, times: [0, 0.25, 0.4, 0.5, 1] }}
            />
          </svg>
        </motion.div>
      )}
    </>
  );
}

function Snow({ reduce }: { reduce: boolean }) {
  return (
    <>
      <CloudRow
        reduce={reduce}
        tone="text-background dark:text-foreground/25"
      />
      {!reduce &&
        Array.from({ length: 38 }, (_, i) => {
          const depth = i % 3;
          const duration = [9, 7, 5][depth] * (0.85 + spread(i, 19) * 0.3);
          return (
            <motion.span
              key={i}
              className={cn(
                "absolute -top-2 rounded-full border border-sky-400/40 bg-background dark:bg-foreground",
                [
                  "size-1 opacity-50 blur-xs",
                  "size-1.5 opacity-75",
                  "size-2 opacity-95",
                ][depth],
              )}
              style={{ left: `${spread(i, 103) * 100}%` }}
              animate={{ x: [0, 8, -6, 7, -4], y: [0, 125, 250, 375, 500] }}
              transition={{
                duration,
                repeat: Infinity,
                ease: "linear",
                delay: -spread(i, 29) * duration,
              }}
            />
          );
        })}
    </>
  );
}
