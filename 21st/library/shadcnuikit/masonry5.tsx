"use client";

import * as React from "react";

import { Masonry } from "@/components/ui/masonry";
import { Spinner } from "@/components/ui/spinner";

const photos = [
  {
    id: "1500530855697-b586d89ba3ee",
    alt: "Desert road between red cliffs",
    height: 750,
  },
  {
    id: "1447752875215-b2761acb3c5d",
    alt: "Wooden bridge in a rainforest",
    height: 900,
  },
  {
    id: "1426604966848-d7adac402bff",
    alt: "Granite cliff above a meadow",
    height: 450,
  },
  {
    id: "1490750967868-88aa4486c946",
    alt: "Orange poppies against a blue sky",
    height: 900,
  },
  {
    id: "1493246507139-91e8fad9978e",
    alt: "Mountains reflected in a lake",
    height: 400,
  },
  {
    id: "1505765050516-f72dcac9c60e",
    alt: "Snowy summit in the fog",
    height: 750,
  },
  {
    id: "1511300636408-a63a89df3482",
    alt: "Mountain reflected at twilight",
    height: 825,
  },
  {
    id: "1418065460487-3e41a6c84dc5",
    alt: "Pine forest in the mist",
    height: 800,
  },
];

const PAGE_SIZE = 8;
const MAX_ITEMS = 40;

function createPage(start: number) {
  return Array.from({ length: PAGE_SIZE }, (_, offset) => {
    const index = start + offset;
    return { key: `photo-${index}`, ...photos[index % photos.length] };
  });
}

export default function MasonryInfiniteScroll() {
  const [items, setItems] = React.useState(() => createPage(0));
  const [loading, setLoading] = React.useState(false);
  const done = items.length >= MAX_ITEMS;

  const loadMore = React.useCallback(() => {
    if (loading || done) return;
    setLoading(true);
    window.setTimeout(() => {
      setItems((current) => [...current, ...createPage(current.length)]);
      setLoading(false);
    }, 800);
  }, [loading, done]);

  return (
    <div className="h-[28rem] w-full max-w-2xl overflow-y-auto rounded-xl border p-3">
      <Masonry
        aria-label="Photo stream"
        columns={{ 0: 2, 560: 3 }}
        gap={8}
        onEndReached={loadMore}
      >
        {items.map((photo) => (
          <img
            key={photo.key}
            src={`https://images.unsplash.com/photo-${photo.id}?w=600&h=${photo.height}&fit=crop&q=80`}
            alt={photo.alt}
            width={600}
            height={photo.height}
            loading="lazy"
            className="bg-muted h-auto w-full rounded-md"
          />
        ))}
      </Masonry>
      <div
        className="text-muted-foreground flex h-12 items-center justify-center gap-2 text-sm"
        aria-live="polite"
      >
        {done
          ? "You have seen every photo"
          : loading && (
              <>
                <Spinner />
                Loading more photos
              </>
            )}
      </div>
    </div>
  );
}
