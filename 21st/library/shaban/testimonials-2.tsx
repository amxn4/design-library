"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const person = (index: number) =>
  `https://assets.shadcncraft.com/images/registry/person-${index}.webp`;

export type Testimonials2Item = {
  /** Wrap the phrase to mark in double asterisks: "It **paid for itself** in a month." */
  quote: string;
  name: string;
  title: string;
  avatar: string;
  /** One of `roles`. */
  role: string;
};

export type Testimonials2Props = {
  /** Section id for in-page links. */
  anchor?: string;
  /** "" hides the heading. */
  heading?: string;
  /** The filter, in order. `allLabel` is added first and shows everyone. */
  roles?: string[];
  /** Label of the "show everyone" filter; "" leaves only the role filters. */
  allLabel?: string;
  items?: Testimonials2Item[];
};

// Splits "a **b** c" into plain and marked runs.
function marked(quote: string) {
  return quote.split("**").map((run, index) =>
    index % 2 === 1 ? (
      <mark
        key={index}
        className="rounded-xs bg-chart-2/20 box-decoration-clone px-0.5 text-foreground"
      >
        {run}
      </mark>
    ) : (
      run
    )
  );
}

export function Testimonials2({
  anchor,
  heading = "Hear it from someone with your job",
  roles = ["Engineering", "Design", "Product", "Founders"],
  allLabel = "Everyone",
  items = defaultItems,
}: Testimonials2Props) {
  const [role, setRole] = React.useState(allLabel || roles[0] || "");
  const shown =
    allLabel && role === allLabel ? items : items.filter((item) => item.role === role);

  return (
    <section id={anchor} className="py-10 lg:py-20">
      <p role="status" className="sr-only">
        {`Showing ${shown.length} ${shown.length === 1 ? "quote" : "quotes"}${
          role === allLabel ? "" : ` from ${role}`
        }`}
      </p>
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 lg:gap-12 lg:px-8">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          {heading && (
            <h2 className="cn-font-heading max-w-xl text-3xl font-medium tracking-tight text-balance lg:text-5xl">
              {heading}
            </h2>
          )}
          {/* Scrolls sideways on a phone rather than wrapping to a second row. */}
          <div className="-mx-5 [scrollbar-width:none] overflow-x-auto px-5 lg:mx-0 lg:px-0">
            <ToggleGroup
              type="single"
              variant="outline"
              spacing={2}
              value={role}
              // Pressing the open filter again keeps it, so the wall is never left empty.
              onValueChange={(value) => value && setRole(value)}
              aria-label="Show quotes from"
            >
              {(allLabel ? [allLabel, ...roles] : roles).map((item) => (
                <ToggleGroupItem key={item} value={item} className="rounded-full px-4">
                  {item}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          </div>
        </header>

        {/* Columns, so quotes of different lengths pack without gaps. */}
        <ul className="gap-5 space-y-5 sm:columns-2 lg:columns-3">
          {shown.map((item, index) => (
            <li
              key={`${role}-${item.name}-${index}`}
              className="flex animate-in break-inside-avoid flex-col gap-6 rounded-xl bg-muted/60 p-6 duration-500 fill-mode-both fade-in slide-in-from-bottom-2 motion-reduce:animate-none"
              style={{ animationDelay: `${index * 40}ms` }}
            >
              <blockquote
                className={cn(
                  "text-pretty",
                  // The first quote leads at a larger size.
                  index === 0
                    ? "cn-font-heading text-2xl leading-snug font-medium tracking-tight"
                    : "text-lg"
                )}
              >
                {marked(item.quote)}
              </blockquote>
              <div className="flex items-center gap-3">
                <img
                  src={item.avatar}
                  alt=""
                  className="size-10 shrink-0 rounded-full object-cover"
                />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">{item.name}</span>
                  <span className="truncate text-sm text-muted-foreground">
                    {item.title}
                  </span>
                </span>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const defaultItems: Testimonials2Item[] = [
  {
    quote:
      "Our deploys went from a Thursday ritual to something nobody notices. **Fourteen releases last week**, zero rollbacks.",
    name: "Kenji Watanabe",
    title: "Staff Engineer, Northwind",
    avatar: person(2),
    role: "Engineering",
  },
  {
    quote:
      "I stopped exporting specs. Engineers **open the same file I do** and build from it.",
    name: "Sofia Lindqvist",
    title: "Design Director, Fieldnote",
    avatar: person(6),
    role: "Design",
  },
  {
    quote:
      "The roadmap finally matches what is being built. I spend Mondays deciding, **not chasing updates**.",
    name: "Ingrid Solberg",
    title: "VP of Product, Halcyon",
    avatar: person(1),
    role: "Product",
  },
  {
    quote:
      "We are nine people. It gave us the process of a company ten times our size **without hiring for it**.",
    name: "Alma Reyes",
    title: "Co-founder, Vireo",
    avatar: person(8),
    role: "Founders",
  },
  {
    quote:
      "Review queues **dropped from two days to three hours**. Nothing else we tried moved that number.",
    name: "Mateo Ferrer",
    title: "Engineering Manager, Orbital",
    avatar: person(4),
    role: "Engineering",
  },
  {
    quote: "Handoff used to be a meeting. Now it is **a link**.",
    name: "Camille Roux",
    title: "Product Designer, Lumen",
    avatar: person(3),
    role: "Design",
  },
  {
    quote:
      "I can answer “when does this ship” **in one click**, with the evidence attached.",
    name: "Hana Kobayashi",
    title: "Group PM, Kestrel",
    avatar: person(7),
    role: "Product",
  },
  {
    quote:
      "Investors asked how we ship so fast with so few people. **I sent them our board.**",
    name: "Noor Haddad",
    title: "Founder, Marlow",
    avatar: person(9),
    role: "Founders",
  },
  {
    quote:
      "On-call got quiet. **I slept through a launch** for the first time in four years.",
    name: "Jonas Weber",
    title: "Site Reliability Engineer, Brightwave",
    avatar: person(5),
    role: "Engineering",
  },
];
