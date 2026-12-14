"use client";

import * as React from "react";

type WallId = "wood" | "steel" | "masonry" | "stucco" | "plaster";

type WiringStatus = "yes" | "maybe" | "no";

interface WallSpec {
  id: WallId;
  label: string;
  short: string;
  find: string;
  anchor: string;
  anchorNote: string;
  bit: string;
  bitNote: string;
  wiring: WiringStatus;
  wiringLabel: string;
  wiringNote: string;
  watchOut: string;
}

const WALLS: WallSpec[] = [
  {
    id: "wood",
    label: "Drywall on wood studs",
    short: "Drywall",
    find: "Studs usually sit 16 in. on center. Confirm both edges with a stud finder, then a small probe nail.",
    anchor: "5/16 in. lag bolts into the studs",
    anchorNote: "At least two studs for anything larger than a small fixed mount. Drywall anchors alone are not for TVs.",
    bit: "7/32 in. wood bit (pilot)",
    bitNote: "Drill about 2.5 in. deep, centered on the stud.",
    wiring: "yes",
    wiringLabel: "In-wall kit",
    wiringNote: "Use a recessed in-wall power kit. A TV's power cord is not rated to run inside the wall.",
    watchOut: "Fire blocks between studs can stop a cable pull.",
  },
  {
    id: "steel",
    label: "Steel studs",
    short: "Steel studs",
    find: "A magnet finds the screw lines. Steel studs are thin, so lag bolts have nothing to bite.",
    anchor: "Steel-stud toggle anchors (snap or strap toggles)",
    anchorNote: "Several toggles through the stud face, or a backer board spanning studs. Check the mount's weight table.",
    bit: "1/2 in. bit (typical snap-toggle hole)",
    bitNote: "Use the hole size printed on the toggle package. It varies by brand.",
    wiring: "maybe",
    wiringLabel: "Often possible",
    wiringNote: "Route cables through the stud knockouts with an in-wall kit. Commercial walls may need conduit.",
    watchOut: "Full-motion arms load the anchors hard when extended. Keep to the anchor rating.",
  },
  {
    id: "masonry",
    label: "Brick or stone",
    short: "Brick / stone",
    find: "Drill into solid brick or stone, not the mortar joint. Avoid hollow cores and veneer edges.",
    anchor: "3/8 in. sleeve anchors or concrete screws",
    anchorNote: "Rated masonry anchors only. Plastic plugs are not for TVs.",
    bit: "3/8 in. carbide masonry bit + hammer drill",
    bitNote: "Match the bit to the anchor diameter and blow the dust out before setting.",
    wiring: "no",
    wiringLabel: "Raceway",
    wiringNote: "Solid masonry has no cavity. Use a paintable surface raceway or plan the conduit before the stone goes up.",
    watchOut: "Over a fireplace, check the mantel heat at TV height first.",
  },
  {
    id: "stucco",
    label: "Exterior stucco",
    short: "Stucco",
    find: "Stucco is a skin over framing or block. Find the studs (or block) behind it; the stucco itself holds nothing.",
    anchor: "Lag bolts into the framing behind (masonry anchors on block)",
    anchorNote: "Use exterior-grade hardware and an outdoor-rated mount.",
    bit: "Masonry bit through the stucco, then 7/32 in. pilot",
    bitNote: "Drill the stucco without hammer mode first to limit cracking.",
    wiring: "no",
    wiringLabel: "Outdoor raceway",
    wiringNote: "Use outdoor-rated raceway or conduit and a GFCI-protected weatherproof outlet.",
    watchOut: "Seal every hole with exterior sealant so water stays out of the wall.",
  },
  {
    id: "plaster",
    label: "Plaster and lath",
    short: "Plaster",
    find: "Older homes. Stud finders struggle here; probe through the lath or measure from an outlet box.",
    anchor: "Lag bolts into the studs (never the plaster alone)",
    anchorNote: "Plaster is brittle. Spread the load across two studs.",
    bit: "Masonry bit through plaster, then 7/32 in. pilot",
    bitNote: "Painter's tape over the spot reduces chipping.",
    wiring: "maybe",
    wiringLabel: "Hard, often raceway",
    wiringNote: "Lath and blocking make cable pulls slow. A raceway is often the cleaner choice.",
    watchOut: "Pre-1978 paint may contain lead. Contain the dust.",
  },
];

const WIRING_STYLE: Record<WiringStatus, string> = {
  yes: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  maybe: "bg-amber-50 text-amber-700 ring-amber-200",
  no: "bg-slate-100 text-slate-700 ring-slate-200",
};

function WallSwatch({ id }: { id: WallId }) {
  const common = "h-6 w-6 shrink-0 rounded-md ring-1 ring-black/10";
  switch (id) {
    case "wood":
      return (
        <span
          className={common}
          style={{
            background:
              "repeating-linear-gradient(90deg,#f5f5f4 0 9px,#d6b98c 9px 12px)",
          }}
        />
      );
    case "steel":
      return (
        <span
          className={common}
          style={{
            background:
              "repeating-linear-gradient(90deg,#f1f5f9 0 9px,#94a3b8 9px 11px)",
          }}
        />
      );
    case "masonry":
      return (
        <span
          className={common}
          style={{
            background:
              "linear-gradient(#e7e5e4 1px,transparent 1px) 0 0/100% 6px, #b45309",
          }}
        />
      );
    case "stucco":
      return (
        <span
          className={common}
          style={{
            background:
              "radial-gradient(#d6d3d1 1px,transparent 1.5px) 0 0/4px 4px, #f5f0e6",
          }}
        />
      );
    default:
      return (
        <span
          className={common}
          style={{
            background:
              "repeating-linear-gradient(0deg,#fafaf9 0 4px,#e7e5e4 4px 5px)",
          }}
        />
      );
  }
}

function Row({
  title,
  value,
  note,
  badge,
}: {
  title: string;
  value: string;
  note: string;
  badge?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1 border-t border-slate-100 py-3 first:border-t-0">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
          {title}
        </span>
        {badge}
      </div>
      <span className="text-sm font-semibold text-slate-900">{value}</span>
      <span className="text-xs leading-relaxed text-slate-500">{note}</span>
    </div>
  );
}

export interface WallTypePickerProps {
  defaultWall?: WallId;
  className?: string;
}

export function Component({
  defaultWall = "wood",
  className = "",
}: WallTypePickerProps) {
  const [wallId, setWallId] = React.useState<WallId>(defaultWall);
  const wall = WALLS.find((w) => w.id === wallId) ?? WALLS[0];

  return (
    <div
      className={
        "w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-sm " +
        className
      }
    >
      <div className="mb-4">
        <h3 className="text-base font-semibold text-slate-900">
          Wall type picker
        </h3>
        <p className="text-xs text-slate-500">
          Pick the wall behind the TV to see the usual anchor, drill bit and
          cable route.
        </p>
      </div>

      <div
        role="radiogroup"
        aria-label="Wall type"
        className="grid grid-cols-2 gap-2 sm:grid-cols-3"
      >
        {WALLS.map((w) => {
          const active = w.id === wallId;
          return (
            <button
              key={w.id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setWallId(w.id)}
              className={
                "flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 " +
                (active
                  ? "border-blue-600 bg-blue-50 text-blue-900"
                  : "border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50")
              }
            >
              <WallSwatch id={w.id} />
              {w.short}
            </button>
          );
        })}
      </div>

      <div className="mt-4 rounded-xl bg-slate-50 px-4 py-1" aria-live="polite">
        <div className="border-b border-slate-100 py-3">
          <span className="text-sm font-semibold text-slate-900">
            {wall.label}
          </span>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            {wall.find}
          </p>
        </div>
        <Row title="Anchor" value={wall.anchor} note={wall.anchorNote} />
        <Row title="Typical drill bit" value={wall.bit} note={wall.bitNote} />
        <Row
          title="Cables"
          value={wall.wiringLabel}
          note={wall.wiringNote}
          badge={
            <span
              className={
                "rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 " +
                WIRING_STYLE[wall.wiring]
              }
            >
              {wall.wiring === "yes"
                ? "In-wall OK"
                : wall.wiring === "maybe"
                  ? "Depends"
                  : "Surface route"}
            </span>
          }
        />
      </div>

      <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
        <span className="font-semibold">Watch out: </span>
        {wall.watchOut}
      </p>

      <p className="mt-3 text-[10px] leading-relaxed text-slate-400">
        Typical values. The mount and anchor instructions win: use the hardware
        and hole sizes they specify.
      </p>
    </div>
  );
}

export default Component;
