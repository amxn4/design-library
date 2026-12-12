"use client";

import Link from "next/link";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
  CarouselViewport,
} from "@ui-sdk/react/carousel";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Banner, BannerClose } from "@/components/ui/banner";

const announcements = [
  {
    id: "shipping",
    text: "Free shipping on every order over $50.",
    link: "See details",
  },
  {
    id: "returns",
    text: "Returns are now free for 60 days.",
    link: "How it works",
  },
  {
    id: "store",
    text: "Our new Lisbon store opens this Saturday.",
    link: "Get directions",
  },
  {
    id: "gift",
    text: "Gift cards arrive instantly by email.",
    link: "Shop gift cards",
  },
];

export default function BannerRotating() {
  return (
    <div className="w-full max-w-2xl">
      <Banner variant="muted" className="gap-1 rounded-lg px-2 py-1.5">
        <Carousel
          aria-label="Announcements"
          loop
          defaultPlaying
          interval={4000}
          className="flex min-w-0 flex-1 items-center gap-1"
        >
          <CarouselPrevious
            aria-label="Previous announcement"
            render={<Button variant="ghost" size="icon-sm" />}
            className="shrink-0"
          >
            <ChevronLeftIcon className="rtl:rotate-180" />
          </CarouselPrevious>
          <CarouselViewport className="min-w-0 flex-1 [scrollbar-width:none] outline-none">
            <CarouselContent className="flex">
              {announcements.map((announcement) => (
                <CarouselItem
                  key={announcement.id}
                  className="flex basis-full items-center justify-center px-2 text-center"
                >
                  <p>
                    {announcement.text}{" "}
                    <Link
                      href="#"
                      className="font-medium whitespace-nowrap underline underline-offset-4"
                    >
                      {announcement.link}
                    </Link>
                  </p>
                </CarouselItem>
              ))}
            </CarouselContent>
          </CarouselViewport>
          <CarouselNext
            aria-label="Next announcement"
            render={<Button variant="ghost" size="icon-sm" />}
            className="shrink-0"
          >
            <ChevronRightIcon className="rtl:rotate-180" />
          </CarouselNext>
          <CarouselPlayToggle
            render={(props, state) => (
              <Button
                {...props}
                variant="ghost"
                size="icon-sm"
                aria-label={
                  state.playing ? "Pause announcements" : "Play announcements"
                }
                className="shrink-0"
              >
                {state.playing ? <PauseIcon /> : <PlayIcon />}
              </Button>
            )}
          />
        </Carousel>
        <BannerClose />
      </Banner>
    </div>
  );
}
