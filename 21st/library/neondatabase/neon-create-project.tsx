"use client"

import { ArrowDown01Icon, ArrowUp01Icon, Cancel01Icon, CpuIcon, DicesIcon, Tick02Icon, ZapIcon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon, HugeiconsIcon as HugeiconsIconRegionCard, HugeiconsIcon as HugeiconsIconSelect } from "@hugeicons/react"
import * as React from "react"
import { useEffect, useId, useMemo, useRef, useRef as useRefRegionGlobe, useRef as useRefRegionSelect, useState, useState as useStateRegionSelect, type ComponentProps, type ComponentProps as ComponentPropsRegionCard, type ComponentProps as ComponentPropsRegionGlobe, type ComponentProps as ComponentPropsRegionSelect, type FormEvent, type ReactNode, type ReactNode as ReactNodeRegionCard, type ReactNode as ReactNodeRegionSelect } from "react"
import { cn, cn as cnButton, cn as cnInput, cn as cnLabel, cn as cnRegionCard, cn as cnRegionGlobe, cn as cnRegionSelect, cn as cnSelect, cn as cnSwitch } from "@/lib/utils"
import { type GlobeInstance } from "globe.gl"
import { Select as SelectPrimitive } from "@base-ui/react/select"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { Switch as SwitchPrimitive } from "@base-ui/react/switch"

// ---- inlined from src/components/region-card/region-card.tsx ----
/* Ping color coding: green under 80 ms, amber under 180, red past that. */
const PING_FAST_MS = 80;
const PING_OK_MS = 180;

export const pingTone = (ping: number) => {
  if (ping < PING_FAST_MS) {
    return "text-primary";
  }

  return ping < PING_OK_MS ? "text-amber-500" : "text-destructive";
};

export type RegionCardProps = Omit<ComponentPropsRegionCard<"div">, "children"> & {
  /** Display name, e.g. "AWS Europe Central 1 (Frankfurt)". */
  title: string;
  /** Mono region id, e.g. "aws-eu-central-1". */
  regionId: string;
  /** Measured round-trip in ms; renders color-coded when present. */
  ping?: number | null;
  /** Uppercase kicker above the title. */
  label?: string;
  /** Leading icon; defaults to the CPU mark. */
  icon?: ReactNodeRegionCard;
  /** Trailing content, e.g. a status badge. */
  children?: ReactNodeRegionCard;
};

/**
 * The floating server-info chip: kicker, region name, and a mono
 * id line with a color-coded ping. Position it via className —
 * it ships unpositioned so maps, globes, and lists can anchor it
 * however they need.
 */
export const RegionCard = ({
  children,
  className,
  icon,
  label = "Region",
  ping,
  regionId,
  title,
  ...props
}: RegionCardProps) => (
  <div
    className={cnRegionCard(
      "flex animate-in items-center gap-2.5 rounded-lg border border-primary/40 bg-popover/90 py-2 pr-3 pl-2.5 fade-in-0 backdrop-blur-sm duration-200 motion-reduce:animate-none",
      className
    )}
    data-slot="region-card"
    {...props}
  >
    {icon ?? (
      <HugeiconsIconRegionCard
        aria-hidden="true"
        icon={CpuIcon}
        strokeWidth={2}
        className="size-4 shrink-0 text-muted-foreground"
      />
    )}
    <div className="min-w-0">
      <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
        {label}
      </p>
      <p className="truncate font-medium text-foreground text-sm">{title}</p>
      <p className="truncate font-mono text-[10px] text-muted-foreground/70">
        {regionId}
        {typeof ping === "number" ? (
          <>
            {" · "}
            <span className={pingTone(ping)}>ping: {ping} ms</span>
          </>
        ) : null}
      </p>
    </div>
    {children}
  </div>
);

// ---- inlined from src/components/region-select/map-dots.ts ----
/**
 * Dot-matrix world land bitmap for the RegionSelect map.
 *
 * Generated from Natural Earth 110m land polygons sampled on an
 * equirectangular grid: 192 columns spanning 180°W-180°E, 69 rows
 * spanning 74.0°N-56.0°S (Antarctica clipped). Each row is a
 * hex-encoded bitmask; bit 1 = land dot.
 */
export const MAP_COLS = 192;
export const MAP_ROWS = 69;
export const MAP_LAT_MAX = 74;
export const MAP_LAT_MIN = -56;

export const MAP_BITS: readonly string[] = [
  "00000007a336de003ffff0000000000c001fffff38000000",
  "800800023f067fc00fffd0000000000c0ffffffffbff8001",
  "007ffcff3f9b31f017ffe000003fc000cfffffffffffffde",
  "c0ffffffffffb97c1ffc000000fffd3ffeffffffffffffff",
  "7bffffffffffe0740fe01f0003f7e7ffffffffffffffffff",
  "083fffffffff28380fc0060007effffffffffffffffffffe",
  "00fffffffffc0780038000001f9ffffffffffffffffffff8",
  "01fd8ffffffc01e4000000001fc9ffffffffffffffffc300",
  "000c007ffffc01fe000000040387ffffffffffffffe00c00",
  "0030007fffff81fe000000040d1fffffffffffffff801e00",
  "0000003ffffff3ffc000001b04ffffffffffffffff801c00",
  "0000000ffffff3ffc0000013bfffffffffffffffffe01000",
  "00000007ffffffff400000047fffffffffffffffffe80000",
  "00000005ffffffec60000003ffffffffffffffffffe00000",
  "00000003fffffff810000001ffffffefffffffffffc80000",
  "00000003fffffff600000001feff2f9fffffffffff800000",
  "00000003ffffffc00000001fc27e038ffffffffffd180000",
  "00000003ffffff800000001f81be73c7fffffffff8000000",
  "00000003ffffff000000001f0893ffcfffffffff10100000",
  "00000001ffffff000000001e0113ffe7fffffffe98200000",
  "00000001ffffff0000000001fc001fffffffffff19e00000",
  "000000007ffffc000000000ffc001fffffffffff01800000",
  "000000003ffff8000000001fff183fffffffffff84000000",
  "000000002fff38000000001fffffffdfffffffff80000000",
  "0000000017f008000000007fffffffdfffffffff80000000",
  "000000000bf00800000000ffffffdfe1ffffffff00000000",
  "0000000001f00200000000ffffffefe40ffffffe80000000",
  "0000000000f01c00000001ffffffe7ff07ff7ff880000000",
  "0000000000f0c100000001fffffff7fe01fc7f8000000000",
  "0000000000798070000001fffffff3fc01f83f2000000000",
  "00000000001f8000000001fffffff9f801f03f8080000000",
  "000000000001f000000001fffffffde000e00fc080000000",
  "0000000000006000000001ffffffff0000e003c080000000",
  "00000000000020e0000000fffffffe2000e001c060000000",
  "00000000000015ff0000007fffffffe00040088040000000",
  "00000000000003ff8000007fffffffe00010040020000000",
  "00000000000001fff000001f1fffffc00000060200000000",
  "00000000000001fff800000007ffff8000000a0600000000",
  "00000000000003fff800000007ffff000000053e00000000",
  "00000000000007fff800000007fffe000000063e00000000",
  "00000000000007ffff00000007fffc000000031c83400000",
  "00000000000007fffff0000003fff8000000018400f84000",
  "00000000000007fffff8000003fff80000000000003da000",
  "00000000000003fffff8000001fff80000000070003e0800",
  "00000000000003fffff8000001fff8000000000020030400",
  "00000000000001fffff0000001fffc000000000002000000",
  "00000000000001ffffe0000001fffc200000000007880000",
  "00000000000000ffffe0000003fffc60000000001f0c0000",
  "000000000000007fffe0000003fff8e0000000007fdc0000",
  "000000000000001fffe0000001ffe0c0000000007ffc0000",
  "000000000000001fffc0000001ffe1c000000003fffe0000",
  "000000000000001fffc0000000ffe1c000000007ffff0000",
  "000000000000003ffe00000000ffe1800000000fffff8000",
  "000000000000003ffc00000000ffc0000000000fffffc000",
  "000000000000003ffc000000007f800000000007ffffc000",
  "000000000000003ff8000000007f000000000007ffffc000",
  "000000000000003ff0000000003f000000000003f1ff8000",
  "000000000000003ff0000000003c000000000007c0ff8000",
  "000000000000007f800000000000000000000000003f0000",
  "000000000000007f800000000000000000000000001f0004",
  "000000000000007e00000000000000000000000000000004",
  "00000000000000780000000000000000000000000006000c",
  "00000000000000f800000000000000000000000000020010",
  "00000000000000f800000000000000000000000000000060",
  "00000000000000f000000000000000000000000000000000",
  "00000000000000f000000000000000000000000000000000",
  "00000000000000e000000000000000000000000000000000",
  "00000000000000e000000000000000000000000000000000",
  "000000000000007800000000000000000000000000000000",
];

/** Decodes one hex row into per-column land flags. */
export const decodeRow = (hex: string): boolean[] => {
  const flags: boolean[] = [];

  for (const char of hex) {
    const nibble = Number.parseInt(char, 16).toString(2).padStart(4, "0");

    for (const bit of nibble) {
      flags.push(bit === "1");
    }
  }

  return flags;
};

// ---- inlined from src/components/ui/select.tsx ----
const Select = SelectPrimitive.Root

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cnSelect("scroll-my-1 p-1", className)}
      {...props}
    />
  )
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cnSelect("flex flex-1 text-left", className)}
      {...props}
    />
  )
}

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: SelectPrimitive.Trigger.Props & {
  size?: "sm" | "default"
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cnSelect(
        "flex w-fit items-center justify-between gap-1.5 rounded-lg border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground data-[size=default]:h-8 data-[size=sm]:h-7 data-[size=sm]:rounded-[min(var(--radius-md),10px)] *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon
        render={
          <HugeiconsIconSelect icon={ArrowDown01Icon} strokeWidth={2} className="pointer-events-none size-4 text-muted-foreground" />
        }
      />
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger = true,
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
  >) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        className="isolate z-50"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          data-align-trigger={alignItemWithTrigger}
          className={cnSelect("relative isolate z-50 max-h-(--available-height) w-(--anchor-width) min-w-36 origin-(--transform-origin) overflow-x-hidden overflow-y-auto rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 duration-100 data-[align-trigger=true]:animate-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95", className )}
          {...props}
        >
          <SelectScrollUpButton />
          <SelectPrimitive.List>{children}</SelectPrimitive.List>
          <SelectScrollDownButton />
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cnSelect("px-1.5 py-1 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  ...props
}: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cnSelect(
        "relative flex w-full cursor-default items-center gap-1.5 rounded-md py-1 pr-8 pl-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="flex flex-1 shrink-0 gap-2 whitespace-nowrap">
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center" />
        }
      >
        <HugeiconsIconSelect icon={Tick02Icon} strokeWidth={2} className="pointer-events-none" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cnSelect("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cnSelect(
        "top-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <HugeiconsIconSelect icon={ArrowUp01Icon} strokeWidth={2} />
    </SelectPrimitive.ScrollUpArrow>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cnSelect(
        "bottom-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <HugeiconsIconSelect icon={ArrowDown01Icon} strokeWidth={2} />
    </SelectPrimitive.ScrollDownArrow>
  )
}

export { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSeparator, SelectTrigger, SelectValue };

// ---- inlined from src/components/region-select/region-select.tsx ----
export interface ServerRegion {
  /** Region id, e.g. "aws-us-east-1". */
  id: string;
  /** Human-readable name, e.g. "US East 1 (N. Virginia)". */
  name: string;
  /** Cloud provider label used as the name prefix, e.g. "AWS". */
  provider?: string;
  /** Latitude of the datacenter location. */
  lat: number;
  /** Longitude of the datacenter location. */
  lng: number;
  /** Mark a region as unavailable; the marker and option render dimmed. */
  disabled?: boolean;
}

export type RegionSelectProps = Omit<
  ComponentPropsRegionSelect<"div">,
  "defaultValue" | "onChange"
> & {
  /** Regions to plot and list; order drives the select. */
  regions: ServerRegion[];
  /** Controlled selected region id. */
  value?: string;
  /** Uncontrolled initial region id. */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Placeholder shown in the select before a region is chosen. */
  placeholder?: string;
  /** Hide the select under the map; markers become the only input. */
  hideSelect?: boolean;
  /** Hide the floating region card on the map. */
  hideCard?: boolean;
  /** Extra content rendered inside the region card, e.g. a latency badge. */
  cardSuffix?: ReactNodeRegionSelect;
  /** Measured round-trips by region id, e.g. from useRegionPing. */
  latencies?: Record<string, number | null | undefined>;
};

/** Full display label: provider prefix plus region name. */
const regionLabel = (region: ServerRegion) =>
  region.provider ? `${region.provider} ${region.name}` : region.name;

/** Equirectangular position of a lat/lng pair as percentages of the map. */
const project = (lat: number, lng: number) => ({
  left: ((lng + 180) / 360) * 100,
  top: ((MAP_LAT_MAX - lat) / (MAP_LAT_MAX - MAP_LAT_MIN)) * 100,
});

/* ─────────────────────────────────────────────────────────
 * REGION CARD PLACEMENT
 *
 * The card anchors beside the selected marker and flips
 * quadrant so it always grows toward the map's center —
 * never covering the marker, never clipping at an edge.
 * ───────────────────────────────────────────────────────── */
const cardAnchor = (region: ServerRegion) => {
  const { left, top } = project(region.lat, region.lng);
  const LEFT_HALF = 50;

  return {
    ...(left <= LEFT_HALF ? { left: `${left}%` } : { right: `${100 - left}%` }),
    top: `${top}%`,
  };
};

const cardPlacement = (region: ServerRegion) => {
  const { left, top } = project(region.lat, region.lng);
  const HALF = 50;
  const vertical = top <= HALF ? "mt-3" : "-translate-y-full -mt-3";
  const horizontal = left <= HALF ? "ml-2" : "mr-2";

  return cnRegionSelect(vertical, horizontal);
};

/* ─────────────────────────────────────────────────────────
 * DOT MAP
 *
 * The land bitmap renders once to a canvas sized to the
 * container (device-pixel aware), in the current value of
 * `color` — so the map re-inks itself on theme flips via a
 * class observer, and never ships thousands of DOM nodes.
 * ───────────────────────────────────────────────────────── */
const DOT_RADIUS_RATIO = 0.32;

const drawMap = (canvas: HTMLCanvasElement) => {
  const context = canvas.getContext("2d");
  const width = canvas.clientWidth;

  if (!(context && width)) {
    return;
  }

  const dpr = window.devicePixelRatio || 1;
  const cell = width / MAP_COLS;
  const height = cell * MAP_ROWS;

  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  context.scale(dpr, dpr);
  context.clearRect(0, 0, width, height);
  context.fillStyle = getComputedStyle(canvas).color;

  const radius = cell * DOT_RADIUS_RATIO;
  const TAU = Math.PI * 2;

  for (let row = 0; row < MAP_ROWS; row += 1) {
    const bits = decodeRow(MAP_BITS[row] ?? "");
    const cy = (row + 0.5) * cell;

    for (let col = 0; col < MAP_COLS; col += 1) {
      if (bits[col]) {
        context.beginPath();
        context.arc((col + 0.5) * cell, cy, radius, 0, TAU);
        context.fill();
      }
    }
  }
};

const DotMap = () => {
  const ref = useRefRegionSelect<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;

    if (!canvas) {
      return;
    }

    const redraw = () => drawMap(canvas);

    redraw();

    const resizeObserver = new ResizeObserver(redraw);
    resizeObserver.observe(canvas);

    // Re-ink on theme flips: class-based dark mode toggles on <html>.
    const themeObserver = new MutationObserver(redraw);
    themeObserver.observe(document.documentElement, {
      attributeFilter: ["class", "data-theme", "style"],
      attributes: true,
    });

    return () => {
      resizeObserver.disconnect();
      themeObserver.disconnect();
    };
  }, []);

  return (
    <canvas
      aria-hidden="true"
      className="block w-full text-muted-foreground/50"
      data-slot="region-select-map"
      ref={ref}
      style={{ aspectRatio: `${MAP_COLS} / ${MAP_ROWS}` }}
    />
  );
};

/* ─────────────────────────────────────────────────────────
 * MARKERS
 *
 * Each region is a real button on the map: hover or focus
 * lifts a label pill above it, click selects. The selected
 * marker glows primary with a slow ping halo (static under
 * reduced motion). The select below stays the keyboard and
 * screen-reader path, so markers skip roving-focus theater.
 * ───────────────────────────────────────────────────────── */
/** Flips the hover pill away from nearby map edges so it never clips. */
const pillPlacement = (left: number, top: number) => {
  const EDGE = 20;
  const NEAR_TOP = 18;
  const horizontal = (() => {
    if (left <= EDGE) {
      return "-left-1";
    }

    if (left >= 100 - EDGE) {
      return "-right-1";
    }

    return "-translate-x-1/2 left-1/2";
  })();
  const vertical = top <= NEAR_TOP ? "top-full mt-1.5" : "bottom-full mb-1.5";

  return cnRegionSelect(horizontal, vertical);
};

const RegionMarker = ({
  onSelect,
  region,
  selected,
}: {
  onSelect: () => void;
  region: ServerRegion;
  selected: boolean;
}) => {
  const { left, top } = project(region.lat, region.lng);

  return (
    <button
      aria-label={regionLabel(region)}
      aria-pressed={selected}
      className="group -translate-x-1/2 -translate-y-1/2 absolute grid size-6 place-items-center rounded-full outline-none disabled:pointer-events-none disabled:opacity-40"
      data-selected={selected || undefined}
      data-slot="region-select-marker"
      disabled={region.disabled}
      onClick={onSelect}
      style={{ left: `${left}%`, top: `${top}%` }}
      type="button"
    >
      {selected ? (
        <span
          aria-hidden="true"
          className="absolute size-3 rounded-full bg-primary/60 motion-safe:animate-ping"
        />
      ) : null}
      <span
        className={cnRegionSelect(
          "relative size-2 rounded-full transition-[background-color,box-shadow,transform] duration-150",
          selected
            ? "bg-primary shadow-[0_0_10px_2px_var(--color-primary)]"
            : "bg-muted-foreground/70 group-hover:scale-125 group-hover:bg-foreground group-focus-visible:scale-125 group-focus-visible:bg-foreground"
        )}
      />
      <span
        className={cnRegionSelect(
          "pointer-events-none absolute z-10 hidden whitespace-nowrap rounded-md bg-popover px-2 py-1 text-popover-foreground text-xs ring-1 ring-border/60 group-focus-visible:block group-hover:block",
          pillPlacement(left, top)
        )}
        role="presentation"
      >
        {region.name}
        <span className="ml-1.5 font-mono text-[10px] text-muted-foreground">
          {region.id}
        </span>
      </span>
      <span className="absolute inset-0 rounded-full ring-primary/50 group-focus-visible:ring-2" />
    </button>
  );
};

export const RegionSelect = ({
  cardSuffix,
  className,
  defaultValue,
  hideCard,
  hideSelect,
  latencies,
  onValueChange,
  placeholder = "Select region",
  regions,
  value,
  ...props
}: RegionSelectProps) => {
  const [internal, setInternal] = useStateRegionSelect(defaultValue);
  const selectedId = value ?? internal;
  const selected = regions.find((region) => region.id === selectedId);
  const selectedPing = selectedId ? latencies?.[selectedId] : undefined;

  const select = (next: string) => {
    setInternal(next);
    onValueChange?.(next);
  };

  const items = useMemo(
    () =>
      regions.map((region) => ({
        label: regionLabel(region),
        value: region.id,
      })),
    [regions]
  );

  return (
    <div
      className={cnRegionSelect("flex w-full flex-col gap-3", className)}
      data-slot="region-select"
      {...props}
    >
      <div className="relative overflow-hidden rounded-lg border border-border/60 bg-card/40 p-3">
        <DotMap />
        <div className="absolute inset-3">
          {regions.map((region) => (
            <RegionMarker
              key={region.id}
              onSelect={() => select(region.id)}
              region={region}
              selected={region.id === selectedId}
            />
          ))}
        </div>

        {hideCard || !selected ? null : (
          <RegionCard
            className={cnRegionSelect(
              "pointer-events-none absolute max-w-[75%]",
              cardPlacement(selected)
            )}
            key={selected.id}
            ping={selectedPing}
            regionId={selected.id}
            style={cardAnchor(selected)}
            title={regionLabel(selected)}
          >
            {cardSuffix}
          </RegionCard>
        )}
      </div>

      {hideSelect ? null : (
        <Select
          items={items}
          onValueChange={(next) => {
            if (typeof next === "string") {
              select(next);
            }
          }}
          value={selectedId ?? null}
        >
          <SelectTrigger
            aria-label="Region"
            className="w-full"
            data-slot="region-select-trigger"
          >
            <SelectValue>
              {selected ? (
                regionLabel(selected)
              ) : (
                <span className="text-muted-foreground">{placeholder}</span>
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent align="start" alignItemWithTrigger={false}>
            {regions.map((region) => (
              <SelectItem
                disabled={region.disabled}
                key={region.id}
                value={region.id}
              >
                {regionLabel(region)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </div>
  );
};

// ---- inlined from src/components/region-globe/region-globe.tsx ----
export type RegionGlobeVariant = "relief" | "dots" | "outlines";

export type RegionGlobeProps = Omit<ComponentPropsRegionGlobe<"div">, "children"> & {
  /** Regions rendered as clickable marker dots on the globe. */
  regions: ServerRegion[];
  /** Region id the camera flies to; its marker renders larger. */
  value?: string;
  /** Called with a region id when its marker dot is clicked. */
  onValueChange?: (value: string) => void;
  /** Measured round-trips by region id; shown in the marker popover. */
  latencies?: Record<string, number | null | undefined>;
  /** Keep the globe slowly turning, e.g. until the user picks. */
  spin?: boolean;
  /** Camera latitude lead in degrees; a slight downward tilt. */
  tilt?: number;
  /** Grayscale surface texture; defaults to the Natural Earth topology map. */
  textureUrl?: string;
  /** Height map for the relief; defaults to the same topology map. */
  bumpUrl?: string;
  /**
   * Land treatment: "relief" (monochrome height map), "dots"
   * (the house dot-matrix bitmap), or "outlines" (country borders).
   */
  variant?: RegionGlobeVariant;
  /** Set false to remove the atmosphere glow entirely. */
  glow?: boolean;
  /** Glow color; defaults to the theme's primary token. */
  glowColor?: string;
  /** Glow reach as a fraction of the globe radius. */
  glowAltitude?: number;
  /** Country borders GeoJSON for the outlines variant. */
  countriesUrl?: string;
};

const CAMERA_ALTITUDE = 2.1;
const FLY_MS = 900;
const IDLE_SPIN_SPEED = 0.9;
const DARK_LUMA_SUM = 382;

/* Travel arcs (after globe.gl's emit-arcs-on-click example): an arc
 * dashes from the previous region to the new one while rings ripple
 * out of both endpoints. */
const ARC_REL_LEN = 0.4;
const TRAVEL_RINGS_MAX_R = 4;
const TRAVEL_RING_SPEED = 4;
const TRAVEL_RING_REPEAT_MS = (FLY_MS * ARC_REL_LEN) / 3;

/** Grayscale Natural Earth topology, doubling as texture + bump. */
const TOPOLOGY_URL =
  "https://cdn.21st.dev/assets/mirror/83/839b12da2e4dd346b256cebae72e10c479a102c8980a22084c41275e4b9a0e12.png";

/** Natural Earth 110m country borders (globe.gl's example dataset). */
const COUNTRIES_URL =
  "https://globe.gl/example/datasets/ne_110m_admin_0_countries.geojson";

const LAND_DOT_RADIUS = 0.38;
const OUTLINE_ALTITUDE = 0.004;
const DEFAULT_GLOW_ALTITUDE = 0.12;

interface LandDot {
  lat: number;
  lng: number;
}

let landDotsCache: LandDot[] | null = null;

/** The RegionSelect land bitmap, lifted onto the sphere as dots. */
const landDots = (): LandDot[] => {
  if (landDotsCache) {
    return landDotsCache;
  }

  const step = 360 / MAP_COLS;
  const dots: LandDot[] = [];

  for (let row = 0; row < MAP_ROWS; row += 1) {
    const flags = decodeRow(MAP_BITS[row] ?? "");
    const lat = MAP_LAT_MAX - (row + 0.5) * step;

    for (let col = 0; col < MAP_COLS; col += 1) {
      if (flags[col]) {
        dots.push({ lat, lng: -180 + (col + 0.5) * step });
      }
    }
  }

  landDotsCache = dots;
  return dots;
};

const countriesCache = new Map<string, Promise<object[]>>();

/** Fetches (and caches) the country features for the outlines variant. */
const loadCountries = (url: string): Promise<object[]> => {
  const cached = countriesCache.get(url);

  if (cached) {
    return cached;
  }

  const load = async (): Promise<object[]> => {
    try {
      const response = await fetch(url);
      const geojson = (await response.json()) as { features?: object[] };

      return geojson.features ?? [];
    } catch {
      return [];
    }
  };

  const promise = load();

  countriesCache.set(url, promise);
  return promise;
};

/** Parses any CSS color to 0-255 RGB via a canvas round-trip. */
const parseRgb = (raw: string): [number, number, number] => {
  const probe = document.createElement("canvas");
  probe.width = 1;
  probe.height = 1;
  const context = probe.getContext("2d", { willReadFrequently: true });

  if (!context) {
    return [128, 128, 128];
  }

  context.fillStyle = raw;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;

  return [r ?? 0, g ?? 0, b ?? 0];
};

const lumaSum = (raw: string) => {
  const [r, g, b] = parseRgb(raw);
  return r + g + b;
};

/** Resolved theme colors, probed from hidden token spans. */
const probeTheme = (root: HTMLElement) => {
  const colorOf = (selector: string) => {
    const element = root.querySelector(selector);
    return element ? getComputedStyle(element).color : "";
  };
  const glow = colorOf(".probe-glow");

  return {
    dark: lumaSum(glow) < DARK_LUMA_SUM,
    dot: colorOf(".probe-base"),
    marker: colorOf(".probe-marker"),
    sphere: glow,
  };
};

/* ─────────────────────────────────────────────────────────
 * GLOBE STORYBOARD
 *
 * A Three.js globe (globe.gl) with a monochrome relief — the
 * topology map as texture + bump, tinted by muted-foreground.
 * Region markers are real DOM buttons pinned to the surface
 * (same altitude as arc/ring endpoints, so travel effects
 * land exactly on the dots). Picking a region flies the
 * camera on a tilt while a dashed arc + rings travel from
 * the previous region. Colors re-probe on theme flips, and
 * reduced motion disables spin, flight, and travel.
 * ───────────────────────────────────────────────────────── */
export const RegionGlobe = ({
  bumpUrl = TOPOLOGY_URL,
  className,
  countriesUrl = COUNTRIES_URL,
  glow = true,
  glowAltitude = DEFAULT_GLOW_ALTITUDE,
  glowColor,
  latencies,
  onValueChange,
  regions,
  spin = false,
  textureUrl = TOPOLOGY_URL,
  tilt = 12,
  value,
  variant = "relief",
  ...props
}: RegionGlobeProps) => {
  const containerRef = useRefRegionGlobe<HTMLDivElement>(null);
  const stageRef = useRefRegionGlobe<HTMLDivElement>(null);
  const probeRef = useRefRegionGlobe<HTMLDivElement>(null);
  const globeRef = useRefRegionGlobe<GlobeInstance | null>(null);
  const markerRefs = useRefRegionGlobe(new Map<string, HTMLButtonElement>());
  const sceneRef = useRefRegionGlobe({
    bumpUrl,
    countriesUrl,
    glow,
    glowAltitude,
    glowColor,
    latencies,
    onValueChange,
    regions,
    spin,
    textureUrl,
    tilt,
    value,
    variant,
  });
  const syncRef = useRefRegionGlobe<((transitionMs: number) => void) | null>(null);
  const pingSyncRef = useRefRegionGlobe<(() => void) | null>(null);
  const themeSyncRef = useRefRegionGlobe<(() => void) | null>(null);

  useEffect(() => {
    sceneRef.current = {
      bumpUrl,
      countriesUrl,
      glow,
      glowAltitude,
      glowColor,
      latencies,
      onValueChange,
      regions,
      spin,
      textureUrl,
      tilt,
      value,
      variant,
    };
  });

  // Build once (dynamic import keeps SSR clean), then keep the
  // instance and mutate it from the sync effects below.
  useEffect(() => {
    const stage = stageRef.current;
    const probe = probeRef.current;

    if (!(stage && probe)) {
      return;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    let disposed = false;
    let resizeObserver: ResizeObserver | null = null;
    let themeObserver: MutationObserver | null = null;
    let markerRgb: [number, number, number] = [128, 128, 128];
    let lastTravelId = sceneRef.current.value;
    const timeouts = new Set<number>();

    const schedule = (run: () => void, delay: number) => {
      const timeout = window.setTimeout(() => {
        timeouts.delete(timeout);
        run();
      }, delay);
      timeouts.add(timeout);
    };

    /** Nearest ancestor that would clip the pill. */
    const clipAncestorOf = (element: HTMLElement) => {
      let node = element.parentElement;

      while (node && node !== document.body) {
        const { overflow, overflowX, overflowY } = getComputedStyle(node);

        if (/hidden|clip|auto|scroll/u.test(overflow + overflowX + overflowY)) {
          return node;
        }

        node = node.parentElement;
      }

      return null;
    };

    /** Flips the pill below the dot and shifts it inward when the
     * default above-centered spot would clip at a panel edge. */
    const placePill = (button: HTMLButtonElement) => {
      const pill = button.querySelector("[data-pill]");
      const clip = clipAncestorOf(button);

      if (!(pill instanceof HTMLElement && clip)) {
        return;
      }

      requestAnimationFrame(() => {
        const pillRect = pill.getBoundingClientRect();
        const clipRect = clip.getBoundingClientRect();
        const PAD = 6;

        if (pillRect.top < clipRect.top + PAD) {
          pill.style.bottom = "auto";
          pill.style.top = "100%";
          pill.style.marginBottom = "0";
          pill.style.marginTop = "0.375rem";
        }

        let shift = 0;

        if (pillRect.left < clipRect.left + PAD) {
          shift = clipRect.left + PAD - pillRect.left;
        } else if (pillRect.right > clipRect.right - PAD) {
          shift = clipRect.right - PAD - pillRect.right;
        }

        if (shift !== 0) {
          pill.style.transform = `translateX(calc(-50% + ${shift}px))`;
        }
      });
    };

    const makeMarker = (region: ServerRegion) => {
      const button = document.createElement("button");

      button.type = "button";
      button.tabIndex = -1;
      button.setAttribute("aria-hidden", "true");
      button.dataset.slot = "region-globe-marker";
      // No self-centering transform: globe.gl's CSS2D layer already
      // anchors the element's center on the coordinate — adding our
      // own -50% translate double-shifts dots off arcs and rings.
      button.className =
        "group pointer-events-auto grid size-5 cursor-pointer place-items-center rounded-full disabled:pointer-events-none disabled:opacity-40";
      button.disabled = Boolean(region.disabled);
      const label = region.provider
        ? `${region.provider} ${region.name}`
        : region.name;
      button.innerHTML =
        '<span data-halo class="absolute hidden size-3 rounded-full bg-primary/60 [animation-iteration-count:3] motion-safe:animate-ping"></span>' +
        '<span data-dot class="relative size-2 rounded-full bg-primary transition-transform duration-150 group-hover:scale-125"></span>' +
        '<span data-pill class="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-popover px-2 py-1 text-left text-popover-foreground text-xs ring-1 ring-border/60 group-hover:block">' +
        `${label}` +
        `<span class="block font-mono text-[10px] text-muted-foreground">${region.id}` +
        '<span data-ping class="ml-1 font-mono text-[10px]"></span>' +
        "</span></span>";
      button.addEventListener("click", () => {
        sceneRef.current.onValueChange?.(region.id);
      });
      button.addEventListener("mouseenter", () => {
        placePill(button);

        // Freeze the idle spin while aiming — targets must not slide
        // out from under the pointer.
        const controls = globeRef.current?.controls();

        if (controls) {
          controls.autoRotate = false;
        }
      });
      button.addEventListener("mouseleave", () => {
        const pill = button.querySelector("[data-pill]");

        if (pill instanceof HTMLElement) {
          pill.removeAttribute("style");
        }

        const controls = globeRef.current?.controls();

        if (controls) {
          controls.autoRotate = sceneRef.current.spin && !reduceMotion;
        }
      });
      markerRefs.current.set(region.id, button);

      return button;
    };

    const applyTheme = () => {
      const globe = globeRef.current;

      if (!globe) {
        return;
      }

      const scene = sceneRef.current;
      const theme = probeTheme(probe);
      const material = globe.globeMaterial() as {
        color?: { set: (color: string) => void };
        opacity?: number;
        transparent?: boolean;
      };

      material.transparent = true;

      if (scene.variant === "relief") {
        // The grayscale relief is tinted by muted-foreground: light
        // relief on dark themes, dark relief on light — always B&W.
        material.opacity = theme.dark ? 0.9 : 0.96;
        material.color?.set(theme.dot);
      } else {
        // Dots and outlines sit on a plain sphere in the surface tone.
        material.opacity = theme.dark ? 0.72 : 0.94;
        material.color?.set(theme.sphere);
      }

      markerRgb = parseRgb(theme.marker);
      globe
        .showAtmosphere(scene.glow)
        .atmosphereColor(scene.glowColor ?? theme.marker)
        .atmosphereAltitude(scene.glowAltitude)
        .pointColor(() => theme.dot)
        .polygonStrokeColor(() => theme.dot);
    };

    const applySize = () => {
      const globe = globeRef.current;
      const width = stage.clientWidth;

      if (globe && width) {
        globe.width(width).height(width);
      }
    };

    /** One dashed arc + ripple rings from the previous region. */
    const emitTravel = (from: ServerRegion, to: ServerRegion) => {
      const globe = globeRef.current;

      if (!globe || reduceMotion) {
        return;
      }

      const arc = {
        endLat: to.lat,
        endLng: to.lng,
        startLat: from.lat,
        startLng: from.lng,
      };

      globe.arcsData([...globe.arcsData(), arc]);
      // Die right as the pulse lands — a lingering arc restarts its
      // dash cycle and reads as a second, phantom trip.
      schedule(
        () => {
          globe.arcsData(globe.arcsData().filter((d) => d !== arc));
        },
        FLY_MS * (1 + ARC_REL_LEN)
      );

      const emitRings = (lat: number, lng: number) => {
        const ring = { lat, lng };

        globe.ringsData([...globe.ringsData(), ring]);
        schedule(() => {
          globe.ringsData(globe.ringsData().filter((d) => d !== ring));
        }, FLY_MS * ARC_REL_LEN);
      };

      emitRings(from.lat, from.lng);
      schedule(() => emitRings(to.lat, to.lng), FLY_MS);
    };

    const syncSelection = (transitionMs: number) => {
      const globe = globeRef.current;
      const scene = sceneRef.current;
      const selected = scene.regions.find(
        (region) => region.id === scene.value
      );

      if (selected && scene.value !== lastTravelId) {
        const from = scene.regions.find((region) => region.id === lastTravelId);

        lastTravelId = scene.value;

        if (from && transitionMs > 0) {
          emitTravel(from, selected);
        }
      }

      for (const [id, element] of markerRefs.current) {
        const isSelected = id === scene.value;
        const halo = element.querySelector("[data-halo]");
        const dot = element.querySelector("[data-dot]");

        halo?.classList.toggle("hidden", !isSelected);
        dot?.classList.toggle("scale-125", isSelected);
        dot?.classList.toggle("bg-primary", isSelected);
        dot?.classList.toggle("bg-muted-foreground", !isSelected);
      }

      if (globe && selected && !scene.spin) {
        globe.pointOfView(
          {
            altitude: CAMERA_ALTITUDE,
            lat: selected.lat - scene.tilt,
            lng: selected.lng,
          },
          reduceMotion ? 0 : transitionMs
        );
      }
    };

    const build = async () => {
      const { default: Globe } = await import("globe.gl");

      if (disposed) {
        return;
      }

      const globe = new Globe(stage, {
        animateIn: false,
        rendererConfig: { alpha: true, antialias: true },
      });

      globeRef.current = globe;
      globe
        .backgroundColor("rgba(0,0,0,0)")
        .showGlobe(true)
        .showGraticules(false)
        .arcColor(() => `rgb(${markerRgb.join(",")})`)
        .arcDashLength(ARC_REL_LEN)
        .arcDashGap(2)
        .arcDashInitialGap(1)
        .arcDashAnimateTime(FLY_MS)
        .arcsTransitionDuration(0)
        .arcStroke(0.35)
        .ringColor(() => (t: number) => `rgba(${markerRgb.join(",")},${1 - t})`)
        .ringMaxRadius(TRAVEL_RINGS_MAX_R)
        .ringPropagationSpeed(TRAVEL_RING_SPEED)
        .ringRepeatPeriod(TRAVEL_RING_REPEAT_MS)
        .htmlElementsData(sceneRef.current.regions)
        .htmlLat((d) => (d as ServerRegion).lat)
        .htmlLng((d) => (d as ServerRegion).lng)
        .htmlAltitude(0.002)
        .htmlTransitionDuration(0)
        // Occlusion: markers on the far hemisphere fade out instead of
        // floating ghost-like over the dark side of the sphere.
        .htmlElementVisibilityModifier((element, isVisible) => {
          element.style.opacity = isVisible ? "1" : "0";
          element.style.pointerEvents = isVisible ? "" : "none";
          element.style.transition = "opacity 150ms ease";
        })
        .htmlElement((d) => makeMarker(d as ServerRegion));

      // Land treatment per variant.
      const { variant: landVariant } = sceneRef.current;

      if (landVariant === "dots") {
        globe
          .pointsData(landDots())
          .pointsMerge(true)
          .pointAltitude(0.002)
          .pointRadius(LAND_DOT_RADIUS);
      } else if (landVariant === "outlines") {
        globe
          .polygonCapColor(() => "rgba(0,0,0,0)")
          .polygonSideColor(() => "rgba(0,0,0,0)")
          .polygonAltitude(OUTLINE_ALTITUDE)
          .polygonsTransitionDuration(0);
        void (async () => {
          const features = await loadCountries(sceneRef.current.countriesUrl);

          if (!disposed && globeRef.current === globe) {
            globe.polygonsData(features);
          }
        })();
      } else {
        globe
          .globeImageUrl(sceneRef.current.textureUrl)
          .bumpImageUrl(sceneRef.current.bumpUrl);
      }

      const controls = globe.controls();

      controls.enableZoom = false;
      controls.enablePan = false;
      controls.autoRotate = sceneRef.current.spin && !reduceMotion;
      controls.autoRotateSpeed = IDLE_SPIN_SPEED;

      applySize();
      applyTheme();
      syncSelection(0);
      pingSyncRef.current?.();

      resizeObserver = new ResizeObserver(applySize);
      resizeObserver.observe(stage);
      themeObserver = new MutationObserver(applyTheme);
      themeObserver.observe(document.documentElement, {
        attributeFilter: ["class", "data-theme", "style"],
        attributes: true,
      });
    };

    const syncPings = () => {
      for (const [id, element] of markerRefs.current) {
        const ping = sceneRef.current.latencies?.[id];
        const target = element.querySelector("[data-ping]");

        if (target instanceof HTMLElement) {
          if (typeof ping === "number") {
            target.textContent = `· ping: ${ping} ms`;
            target.className = `ml-1 font-mono text-[10px] ${pingTone(ping)}`;
          } else {
            target.textContent = "";
          }
        }
      }
    };

    syncRef.current = syncSelection;
    pingSyncRef.current = syncPings;
    themeSyncRef.current = applyTheme;

    void build();

    const markers = markerRefs.current;

    return () => {
      disposed = true;

      for (const timeout of timeouts) {
        window.clearTimeout(timeout);
      }

      timeouts.clear();
      resizeObserver?.disconnect();
      themeObserver?.disconnect();
      markers.clear();
      globeRef.current?._destructor();
      globeRef.current = null;
    };
  }, []);

  // Selection changed: restyle markers and fly the camera.
  useEffect(() => {
    syncRef.current?.(FLY_MS);
  }, [value, regions]);

  // Glow knobs changed: re-apply theme-driven config in place.
  useEffect(() => {
    themeSyncRef.current?.();
  }, [glow, glowColor, glowAltitude]);

  // Fresh latencies: rewrite the popover ping lines in place.
  useEffect(() => {
    pingSyncRef.current?.();
  }, [latencies]);

  // Spin toggled: hand control between idle rotation and the camera.
  useEffect(() => {
    const controls = globeRef.current?.controls();
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (controls) {
      controls.autoRotate = spin && !reduceMotion;
    }

    if (!spin) {
      syncRef.current?.(FLY_MS);
    }
  }, [spin]);

  return (
    <div
      className={cnRegionGlobe("relative w-full", className)}
      data-slot="region-globe"
      ref={containerRef}
      {...props}
    >
      <div aria-hidden="true" className="hidden" ref={probeRef}>
        <span className="probe-base text-muted-foreground" />
        <span className="probe-glow text-background" />
        <span className="probe-marker text-primary" />
      </div>
      <div
        aria-hidden="true"
        className="aspect-square w-full [&_canvas]:!h-full [&_canvas]:!w-full [&_div]:!overflow-visible"
        ref={stageRef}
      />
    </div>
  );
};

// ---- inlined from src/components/ui/button.tsx ----
const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        outline:
          "border-border bg-background hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:border-input dark:bg-input/30 dark:hover:bg-input/50",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground",
        ghost:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        xs: "h-6 gap-1 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-7 gap-1 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-9 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2",
        icon: "size-8",
        "icon-xs":
          "size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg",
        "icon-lg": "size-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cnButton(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants };

// ---- inlined from src/components/ui/input.tsx ----
function Input({ className, ...props }: InputPrimitive.Props) {
  return (
    <InputPrimitive
      data-slot="input"
      className={cnInput(
        "flex h-8 w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40",
        className
      )}
      {...props}
    />
  )
}

export { Input };

// ---- inlined from src/components/ui/label.tsx ----
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    // oxlint-disable-next-line jsx-a11y/label-has-associated-control -- primitive; consumers pass htmlFor or nest a control
    <label
      data-slot="label"
      className={cnLabel(
        "flex select-none items-center gap-2 font-medium text-foreground text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50 group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Label };

// ---- inlined from src/components/ui/switch.tsx ----
function Switch({ className, ...props }: SwitchPrimitive.Root.Props) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cnSwitch(
        "peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-checked:bg-primary data-unchecked:bg-input",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-4 rounded-full bg-background shadow-sm transition-transform data-checked:translate-x-[18px] data-unchecked:translate-x-0.5"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch };

export interface CreateProjectValues {
  name: string;
  postgresVersion: string;
  regionId: string;
  enableAuth: boolean;
}

export type CreateProjectProps = Omit<
  ComponentProps<"form">,
  "onSubmit" | "title"
> & {
  /** Regions offered in the picker and plotted on the map. */
  regions: ServerRegion[];
  /** Postgres versions offered, newest first. */
  postgresVersions?: string[];
  /** Initial Postgres version; defaults to the first offered. */
  defaultPostgresVersion?: string;
  /** Initial region id; defaults to the first region. */
  defaultRegionId?: string;
  /** Called with the form values when Create is pressed. */
  onSubmit?: (values: CreateProjectValues) => void;
  /** Renders the Cancel action. */
  onCancel?: () => void;
  /** Renders the close button in the header. */
  onClose?: () => void;
  /** Locks the actions and swaps the Create label. */
  isBusy?: boolean;
  /** Panel heading. */
  title?: ReactNode;
  /** Description under the Neon Auth toggle. */
  authDescription?: ReactNode;
  /** Measured round-trips by region id, e.g. from useRegionPing. */
  latencies?: Record<string, number | null | undefined>;
  /** Hide the tilted globe under the map. */
  hideGlobe?: boolean;
  /** Inline field errors, e.g. from a rejected create request. */
  errors?: Partial<Record<"name" | "region", string>>;
};

const DEFAULT_POSTGRES_VERSIONS = ["18", "17", "16"];

/* Name generator: quiet adjective-noun pairs, Neon-style. */
const NAME_ADJECTIVES = [
  "misty",
  "quiet",
  "amber",
  "bold",
  "crimson",
  "dawn",
  "emerald",
  "frosty",
  "gentle",
  "hidden",
  "lunar",
  "polished",
  "rapid",
  "silent",
  "velvet",
  "wandering",
];
const NAME_NOUNS = [
  "river",
  "meadow",
  "summit",
  "harbor",
  "canyon",
  "aurora",
  "thicket",
  "lagoon",
  "prairie",
  "glacier",
  "ember",
  "willow",
  "drift",
  "cove",
  "ridge",
  "basin",
];
const NAME_NUMBER_MAX = 100;

/** Lowest measured round-trip among selectable regions. */
const fastestOf = (
  regions: ServerRegion[],
  latencies?: Record<string, number | null | undefined>
) => {
  if (!latencies) {
    return null;
  }

  let best: { id: string; ping: number } | null = null;

  for (const region of regions) {
    const ping = latencies[region.id];

    const usable = !region.disabled && typeof ping === "number";

    if (usable && (!best || ping < best.ping)) {
      best = { id: region.id, ping };
    }
  }

  return best;
};

const pick = (list: string[]) =>
  list[Math.floor(Math.random() * list.length)] ?? "";

const randomProjectName = () =>
  `${pick(NAME_ADJECTIVES)}-${pick(NAME_NOUNS)}-${Math.floor(
    Math.random() * NAME_NUMBER_MAX
  )}`;

const DEFAULT_AUTH_DESCRIPTION = (
  <>
    Neon Auth adds ready-to-use authentication to your app — users and sessions
    are stored directly in your database. You can also enable it later in
    project settings.
  </>
);

/** Provider-prefixed display label for a region. */
const regionLabelOf = (region: ServerRegion) =>
  region.provider ? `${region.provider} ${region.name}` : region.name;

const FieldError = ({ children, id }: { children: ReactNode; id: string }) =>
  children ? (
    <p className="text-destructive text-xs" id={id} role="alert">
      {children}
    </p>
  ) : null;

const NameField = ({
  error,
  id,
  inputRef,
  name,
  onNameChange,
}: {
  error?: string;
  id: string;
  inputRef: React.RefObject<HTMLInputElement | null>;
  name: string;
  onNameChange: (name: string) => void;
}) => (
  <div className="flex flex-col gap-1.5">
    <Label htmlFor={`${id}-name`}>Project name</Label>
    <div className="relative">
      <Input
        aria-describedby={error ? `${id}-name-error` : undefined}
        aria-invalid={error ? true : undefined}
        autoCapitalize="off"
        autoComplete="off"
        className="pr-9"
        enterKeyHint="done"
        id={`${id}-name`}
        onChange={(event) => onNameChange(event.target.value)}
        placeholder="e.g., app name or customer name"
        ref={inputRef}
        spellCheck={false}
        value={name}
      />
      <Button
        aria-label="Randomize project name"
        className="-translate-y-1/2 absolute top-1/2 right-1 text-muted-foreground hover:text-foreground"
        onClick={() => {
          onNameChange(randomProjectName());
          // Focus and select so the result is instantly replaceable —
          // a mis-click never costs typed work.
          requestAnimationFrame(() => {
            inputRef.current?.focus();
            inputRef.current?.select();
          });
        }}
        size="icon-sm"
        type="button"
        variant="ghost"
      >
        <HugeiconsIcon icon={DicesIcon} strokeWidth={2} />
      </Button>
    </div>
    <FieldError id={`${id}-name-error`}>{error}</FieldError>
  </div>
);

const RegionField = ({
  error,
  fastest,
  id,
  onChoose,
  regionId,
  regions,
  selectedRegion,
}: {
  error?: string;
  fastest: { id: string; ping: number } | null;
  id: string;
  onChoose: (id: string) => void;
  regionId: string;
  regions: ServerRegion[];
  selectedRegion?: ServerRegion;
}) => (
  <div className="flex flex-col gap-1.5">
    {/* min-h reserves the action's height, so the button can appear
        without shifting the form when pings resolve. */}
    <div className="flex min-h-6 items-center justify-between gap-2">
      <Label htmlFor={`${id}-region`}>Region</Label>
      {fastest ? (
        <Button
          className="h-6 animate-in gap-1 px-1.5 font-mono text-[11px] text-muted-foreground fade-in-0 duration-150 hover:text-foreground motion-reduce:animate-none"
          onClick={() => onChoose(fastest.id)}
          size="xs"
          type="button"
          variant="ghost"
        >
          <HugeiconsIcon
            aria-hidden="true"
            className="size-3"
            icon={ZapIcon}
            strokeWidth={2}
          />
          fastest · {fastest.ping} ms
        </Button>
      ) : null}
    </div>
    <Select
      items={regions.map((region) => ({
        label: regionLabelOf(region),
        value: region.id,
      }))}
      onValueChange={(next) => {
        if (typeof next === "string") {
          onChoose(next);
        }
      }}
      value={regionId}
    >
      <SelectTrigger
        aria-describedby={error ? `${id}-region-error` : undefined}
        aria-invalid={error ? true : undefined}
        className="w-full"
        id={`${id}-region`}
      >
        <SelectValue>
          {selectedRegion ? (
            regionLabelOf(selectedRegion)
          ) : (
            <span className="text-muted-foreground">Select region</span>
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent align="start" alignItemWithTrigger={false}>
        {regions.map((region) => (
          <SelectItem
            disabled={region.disabled}
            key={region.id}
            value={region.id}
          >
            {regionLabelOf(region)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
    <FieldError id={`${id}-region-error`}>{error}</FieldError>
    <p className="text-muted-foreground text-xs">
      Select the region closest to your application.
    </p>
  </div>
);

export const CreateProject = ({
  authDescription = DEFAULT_AUTH_DESCRIPTION,
  className,
  errors,
  hideGlobe,
  latencies,
  defaultPostgresVersion,
  defaultRegionId,
  isBusy,
  onCancel,
  onClose,
  onSubmit,
  postgresVersions = DEFAULT_POSTGRES_VERSIONS,
  regions,
  title = "Create project",
  ...props
}: CreateProjectProps) => {
  const id = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState("");
  const [postgresVersion, setPostgresVersion] = useState(
    defaultPostgresVersion ?? postgresVersions[0] ?? ""
  );
  const [regionId, setRegionId] = useState(
    defaultRegionId ?? regions[0]?.id ?? ""
  );
  const [enableAuth, setEnableAuth] = useState(false);
  // The globe idles on a slow spin until the user commits a region
  // (dropdown or dot click); defaults don't count as choosing.
  const [regionTouched, setRegionTouched] = useState(false);
  const selectedRegion = regions.find((region) => region.id === regionId);

  const chooseRegion = (next: string) => {
    setRegionId(next);
    setRegionTouched(true);
  };

  const fastestRegion = fastestOf(regions, latencies);
  const selectedPing = latencies?.[regionId];

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit?.({ enableAuth, name, postgresVersion, regionId });
  };

  return (
    <form
      aria-labelledby={`${id}-title`}
      className={cn(
        "@container relative flex w-full flex-col overflow-hidden rounded-xl border border-border/60 bg-card",
        className
      )}
      data-slot="create-project"
      onSubmit={handleSubmit}
      {...props}
    >
      {/* pointer-events-none lets globe markers under the header band
          stay clickable; the close button re-enables its own. */}
      <div className="pointer-events-none relative z-10 flex items-start justify-between gap-4 p-4 pb-0 @xl:p-6 @xl:pb-0">
        <h2
          className="font-semibold text-foreground text-xl"
          id={`${id}-title`}
        >
          {title}
        </h2>
        {onClose ? (
          <Button
            aria-label="Close"
            className="pointer-events-auto"
            onClick={onClose}
            size="icon"
            type="button"
            variant="outline"
          >
            <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
          </Button>
        ) : null}
      </div>

      {/* The globe floats in the panel's top right, oversized and
          cropped by the dialog edges, console-style. Marker dots stay
          clickable; the sphere itself is a backdrop. */}
      {hideGlobe ? null : (
        <div
          className="-top-[30%] -right-[20%] pointer-events-none absolute z-0 hidden w-[70%] min-w-80 @3xl:block @5xl:-top-[16%] @5xl:-right-[10%] @5xl:w-[52%]"
          data-slot="create-project-globe"
        >
          <RegionGlobe
            latencies={latencies}
            onValueChange={chooseRegion}
            regions={regions}
            spin={!regionTouched}
            value={regionId}
          />
        </div>
      )}

      <div className="grid gap-6 p-4 @3xl:min-h-[24rem] @3xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] @xl:gap-8 @xl:p-6">
        <div className="flex flex-col gap-5">
          <div className="grid gap-4 @md:grid-cols-[minmax(0,1fr)_auto]">
            <NameField
              error={errors?.name}
              id={id}
              inputRef={nameRef}
              name={name}
              onNameChange={setName}
            />
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${id}-pg`}>Postgres version</Label>
              <Select
                items={postgresVersions.map((version) => ({
                  label: version,
                  value: version,
                }))}
                onValueChange={(next) => {
                  if (typeof next === "string") {
                    setPostgresVersion(next);
                  }
                }}
                value={postgresVersion}
              >
                <SelectTrigger className="w-20" id={`${id}-pg`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {postgresVersions.map((version) => (
                    <SelectItem key={version} value={version}>
                      {version}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <RegionField
            error={errors?.region}
            fastest={fastestRegion}
            id={id}
            onChoose={chooseRegion}
            regionId={regionId}
            regions={regions}
            selectedRegion={selectedRegion}
          />

          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-auth`}>Enable Neon Auth</Label>
            <div className="flex items-start gap-3">
              <Switch
                aria-describedby={`${id}-auth-description`}
                checked={enableAuth}
                id={`${id}-auth`}
                onCheckedChange={setEnableAuth}
              />
              <p
                className="text-muted-foreground text-sm"
                id={`${id}-auth-description`}
              >
                {authDescription}
              </p>
            </div>
          </div>
        </div>

        {/* Region card: floats over the globe's lower-left, but lives
            in the grid so the footer can never crop it. */}
        {hideGlobe || !selectedRegion ? null : (
          <div
            aria-live="polite"
            className="pointer-events-none relative z-10 hidden @3xl:block"
          >
            <RegionCard
              className="absolute right-[10%] bottom-2 max-w-[85%]"
              key={selectedRegion.id}
              ping={selectedPing}
              regionId={selectedRegion.id}
              title={regionLabelOf(selectedRegion)}
            />
          </div>
        )}
      </div>

      <div className="relative z-10 flex flex-col-reverse justify-end gap-2 border-border/60 border-t bg-card p-4 @md:flex-row">
        {/* Cancel hides while busy (no false abort affordance); Create
            reserves width so the label swap doesn't shift the footer. */}
        {onCancel && !isBusy ? (
          <Button
            className="w-full @md:w-auto"
            onClick={onCancel}
            type="button"
            variant="outline"
          >
            Cancel
          </Button>
        ) : null}
        <Button
          className="w-full min-w-24 @md:w-auto"
          disabled={isBusy}
          type="submit"
        >
          {isBusy ? "Creating…" : "Create"}
        </Button>
      </div>
    </form>
  );
};

export default CreateProject
