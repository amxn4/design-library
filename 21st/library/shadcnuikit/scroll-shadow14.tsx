"use client";

import * as React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollShadow } from "@/components/ui/scroll-shadow";
import { cn } from "@/lib/utils";

const products = [
  { id: "lamp", name: "Arc desk lamp", price: "$89", tone: "bg-chart-1", tag: "New" },
  { id: "chair", name: "Oak lounge chair", price: "$420", tone: "bg-chart-2" },
  { id: "vase", name: "Stoneware vase", price: "$46", tone: "bg-chart-3" },
  { id: "rug", name: "Wool area rug", price: "$310", tone: "bg-chart-4", tag: "Sale" },
  { id: "clock", name: "Wall clock", price: "$64", tone: "bg-chart-5" },
  { id: "shelf", name: "Floating shelf", price: "$72", tone: "bg-chart-1" },
  { id: "mirror", name: "Round mirror", price: "$150", tone: "bg-chart-2" },
  { id: "throw", name: "Linen throw", price: "$58", tone: "bg-chart-3" },
];

export default function ScrollShadowProductRow() {
  const viewportRef = React.useRef<HTMLDivElement>(null);
  const [edges, setEdges] = React.useState({ start: true, end: false });

  const updateEdges = React.useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    const scrolled = Math.abs(el.scrollLeft);
    setEdges({
      start: scrolled <= 1,
      end: scrolled + el.clientWidth >= el.scrollWidth - 1,
    });
  }, []);

  React.useEffect(() => {
    updateEdges();
    const el = viewportRef.current;
    if (!el) return;
    const observer = new ResizeObserver(updateEdges);
    observer.observe(el);
    return () => observer.disconnect();
  }, [updateEdges]);

  function page(direction: 1 | -1) {
    const el = viewportRef.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({
      left: direction * el.clientWidth * 0.8,
      behavior: reduce ? "auto" : "smooth",
    });
  }

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-sm font-medium">Trending this week</span>
          <span className="text-xs text-muted-foreground">Picked for your living room</span>
        </div>
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Previous products"
            disabled={edges.start}
            onClick={() => page(-1)}
          >
            <ChevronLeftIcon />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Next products"
            disabled={edges.end}
            onClick={() => page(1)}
          >
            <ChevronRightIcon />
          </Button>
        </div>
      </div>
      <ScrollShadow
        orientation="horizontal"
        hideScrollbar
        size={56}
        aria-label="Trending products"
        viewportProps={{ ref: viewportRef, onScroll: updateEdges }}
        viewportClassName="snap-x snap-mandatory"
      >
        <ul className="flex gap-3">
          {products.map((product) => (
            <li key={product.id} className="w-40 shrink-0 snap-start">
              <a
                href="#"
                className="group/product flex flex-col gap-2 rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <div className={cn("relative aspect-4/5 rounded-xl opacity-80", product.tone)}>
                  {product.tag && (
                    <Badge className="absolute top-2 left-2">{product.tag}</Badge>
                  )}
                </div>
                <div className="flex items-baseline justify-between gap-2 px-0.5">
                  <span className="truncate text-sm font-medium group-hover/product:underline">
                    {product.name}
                  </span>
                  <span className="text-sm text-muted-foreground">{product.price}</span>
                </div>
              </a>
            </li>
          ))}
        </ul>
      </ScrollShadow>
    </div>
  );
}
