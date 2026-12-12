"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const person = (index: number) =>
  `https://assets.shadcncraft.com/images/registry/person-${index}.webp`;

export type Testimonials1Item = {
  quote: string;
  name: string;
  role: string;
  /** A portrait; it is cropped to a tall tile. */
  photo: string;
  company: string;
  /** Company mark shown beside the name. */
  logo?: string;
};

export type Testimonials1Props = {
  /** Section id for in-page links. */
  anchor?: string;
  /** "" hides the heading. */
  heading?: string;
  /** Up to six read well. */
  items?: Testimonials1Item[];
};

export function Testimonials1({
  anchor,
  heading = "The people who run on it",
  items = defaultItems,
}: Testimonials1Props) {
  const id = React.useId();
  const [open, setOpen] = React.useState(0);
  // A short line for screen readers. The quote itself is not re-announced.
  const [announcement, setAnnouncement] = React.useState("");
  const current = items[open] ?? items[0];

  if (!current) return null;

  const announce = (item: Testimonials1Item) =>
    setAnnouncement(`${item.name}, ${item.role} at ${item.company}`);

  return (
    <section id={anchor} className="py-10 lg:py-20">
      <p role="status" aria-live="polite" className="sr-only">
        {announcement}
      </p>
      <div className="mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-[5fr_7fr] lg:gap-16 lg:px-8">
        <div className="flex flex-col gap-8 lg:justify-between max-lg:contents">
          {heading && (
            <h2 className="cn-font-heading max-w-sm text-3xl font-medium tracking-tight text-balance lg:text-4xl max-lg:order-1">
              {heading}
            </h2>
          )}

          {/* The open portrait's words. The height holds for the longest quote. */}
          <figure
            id={`${id}-quote`}
            className="flex min-h-56 flex-col gap-6 lg:min-h-80 lg:justify-end max-lg:order-3"
          >
            <div
              key={open}
              className="flex animate-in flex-col gap-6 duration-500 fade-in slide-in-from-bottom-2 motion-reduce:animate-none"
            >
              <blockquote className="cn-font-heading text-2xl leading-snug font-medium tracking-tight text-pretty lg:text-3xl">
                “{current.quote}”
              </blockquote>
              <figcaption className="flex items-center gap-3">
                {current.logo && (
                  <img src={current.logo} alt="" className="size-9 shrink-0" />
                )}
                <span className="flex flex-col">
                  <span className="font-medium">{current.name}</span>
                  <span className="text-sm text-muted-foreground">
                    {current.role}, {current.company}
                  </span>
                </span>
              </figcaption>
            </div>
          </figure>
        </div>

        {/* The portraits: the open one is wide and in colour, the rest wait as slim strips. */}
        <ToggleGroup
          type="single"
          value={String(open)}
          onValueChange={(value) => {
            if (!value) return;
            const index = Number(value);
            setOpen(index);
            if (items[index]) announce(items[index]);
          }}
          aria-label="Customers"
          className="flex h-72 w-full items-stretch gap-2 sm:h-96 lg:h-[34rem] lg:gap-3 max-lg:order-2"
        >
          {items.map((item, index) => {
            const active = index === open;
            return (
              <ToggleGroupItem
                key={`${item.name}-${index}`}
                value={String(index)}
                aria-controls={`${id}-quote`}
                aria-label={`${item.name}, ${item.company}`}
                onMouseEnter={() => setOpen(index)}
                onFocus={() => {
                  setOpen(index);
                  announce(item);
                }}
                style={{ flexBasis: 0 }}
                className={cn(
                  "group relative h-full min-w-0 overflow-hidden rounded-xl p-0 transition-[flex-grow] duration-500 ease-out outline-none hover:bg-transparent focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=on]:bg-transparent motion-reduce:transition-none",
                  active ? "grow-[6]" : "grow"
                )}
              >
                <img
                  src={item.photo}
                  alt=""
                  className={cn(
                    "absolute inset-0 size-full object-cover transition-[filter,scale] duration-500 motion-reduce:transition-none",
                    active
                      ? "scale-100"
                      : "scale-110 brightness-90 grayscale group-hover:brightness-100"
                  )}
                />
              </ToggleGroupItem>
            );
          })}
        </ToggleGroup>
      </div>
    </section>
  );
}

const defaultItems: Testimonials1Item[] = [
  {
    quote:
      "We replaced four dashboards and a weekly status meeting. I open one page on Monday and know where every launch stands.",
    name: "Ingrid Solberg",
    role: "VP of Product",
    company: "Halcyon",
    photo: person(1),
  },
  {
    quote:
      "Setup took an afternoon. By the end of the first sprint the whole team had stopped asking who was working on what.",
    name: "Kenji Watanabe",
    role: "Engineering Lead",
    company: "Northwind",
    photo: person(2),
  },
  {
    quote:
      "Support used to find out about releases from customers. Now we see every change the day before it ships.",
    name: "Camille Roux",
    role: "Head of Support",
    company: "Brightwave",
    photo: person(3),
  },
  {
    quote:
      "It is the first planning tool my designers opened without being asked. That alone paid for it.",
    name: "Sofia Lindqvist",
    role: "Design Director",
    company: "Fieldnote",
    photo: person(6),
  },
  {
    quote:
      "Forty people across three time zones, and nobody waits a day for an answer any more.",
    name: "Alma Reyes",
    role: "Chief of Staff",
    company: "Lumen",
    photo: person(8),
  },
];
