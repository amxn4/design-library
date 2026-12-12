"use client";

import * as React from "react";
import { BookmarkIcon } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Masonry } from "@/components/ui/masonry";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

const pins = [
  {
    id: "1524758631624-e2822e304c36",
    title: "Soft light reading corner",
    author: "Nora Kim",
    avatar: 44,
    height: 825,
  },
  {
    id: "1493663284031-b7e3aefcae8e",
    title: "Cozy living room with teal accents",
    author: "Liam Patel",
    avatar: 11,
    height: 600,
  },
  {
    id: "1513694203232-719a280e022f",
    title: "Minimal entry with a dried flower vase",
    author: "Mia Chen",
    avatar: 9,
    height: 900,
  },
  {
    id: "1484154218962-a197022b5858",
    title: "Bright kitchen with an island",
    author: "Owen Reed",
    avatar: 59,
    height: 600,
  },
  {
    id: "1502672260266-1c1ef2d93688",
    title: "Plants everywhere",
    author: "Zoe Walker",
    avatar: 23,
    height: 750,
  },
  {
    id: "1497366216548-37526070297c",
    title: "Open plan studio office",
    author: "Lucas Gray",
    avatar: 53,
    height: 450,
  },
  {
    id: "1517248135467-4c7edcad34c4",
    title: "Warm restaurant interior",
    author: "Ava Thompson",
    avatar: 5,
    height: 750,
  },
  {
    id: "1507525428034-b723cf961d3e",
    title: "Morning by the sea",
    author: "Ethan Brooks",
    avatar: 13,
    height: 400,
  },
  {
    id: "1490750967868-88aa4486c946",
    title: "Poppy season",
    author: "Nora Kim",
    avatar: 44,
    height: 900,
  },
  {
    id: "1506905925346-21bda4d32df4",
    title: "Above the clouds",
    author: "Mia Chen",
    avatar: 9,
    height: 750,
  },
  {
    id: "1433086966358-54859d0ed716",
    title: "Hidden waterfall trail",
    author: "Owen Reed",
    avatar: 59,
    height: 825,
  },
  {
    id: "1519681393784-d120267933ba",
    title: "Night sky over the ridge",
    author: "Lucas Gray",
    avatar: 53,
    height: 600,
  },
];

const PAGE_SIZE = 6;

export default function MasonryInspirationFeed() {
  const [count, setCount] = React.useState(PAGE_SIZE);
  const [loading, setLoading] = React.useState(false);
  const [saved, setSaved] = React.useState<string[]>([]);
  const items = pins.slice(0, count);
  const done = count >= pins.length;

  const loadMore = () => {
    setLoading(true);
    window.setTimeout(() => {
      setCount((current) => current + PAGE_SIZE);
      setLoading(false);
    }, 800);
  };

  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-6">
      <Masonry aria-label="Inspiration" columns={{ 0: 2, 640: 3 }} gap={16}>
        {items.map((pin) => {
          const isSaved = saved.includes(pin.id);
          return (
            <article key={pin.id} className="group flex flex-col gap-2">
              <div className="relative overflow-hidden rounded-xl">
                <img
                  src={`https://images.unsplash.com/photo-${pin.id}?w=600&h=${pin.height}&fit=crop&q=80`}
                  alt={pin.title}
                  width={600}
                  height={pin.height}
                  loading="lazy"
                  className="bg-muted h-auto w-full transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                />
                <Button
                  size="sm"
                  variant={isSaved ? "default" : "secondary"}
                  aria-pressed={isSaved}
                  onClick={() =>
                    setSaved((current) =>
                      isSaved
                        ? current.filter((id) => id !== pin.id)
                        : [...current, pin.id],
                    )
                  }
                  className={cn(
                    "absolute top-2 right-2 shadow-sm transition-opacity",
                    !isSaved &&
                      "sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100",
                  )}
                >
                  <BookmarkIcon className={cn(isSaved && "fill-current")} />
                  {isSaved ? "Saved" : "Save"}
                </Button>
              </div>
              <h3 className="line-clamp-2 px-0.5 text-sm font-medium">
                {pin.title}
              </h3>
              <div className="flex items-center gap-2 px-0.5">
                <Avatar className="size-5">
                  <AvatarImage
                    src={`https://i.pravatar.cc/48?img=${pin.avatar}`}
                    alt=""
                  />
                  <AvatarFallback className="text-[10px]">
                    {pin.author.slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                <span className="text-muted-foreground truncate text-xs">
                  {pin.author}
                </span>
              </div>
            </article>
          );
        })}
      </Masonry>
      {done ? (
        <p className="text-muted-foreground text-sm">You are all caught up</p>
      ) : (
        <Button variant="outline" onClick={loadMore} disabled={loading}>
          {loading && <Spinner />}
          {loading ? "Loading" : "Load more"}
        </Button>
      )}
    </div>
  );
}
