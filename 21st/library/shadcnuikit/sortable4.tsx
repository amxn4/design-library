"use client";

import { Sortable, SortableContent, SortableItem } from "@/components/ui/sortable";

const photos = [
  { id: "peaks", title: "Snowy peaks", src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop" },
  { id: "valley", title: "Green valley", src: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&h=400&fit=crop" },
  { id: "lake", title: "Mountain lake", src: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=400&h=400&fit=crop" },
  { id: "forest", title: "Misty forest", src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&h=400&fit=crop" },
  { id: "coast", title: "Rocky coast", src: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=400&h=400&fit=crop" },
  { id: "dunes", title: "Desert dunes", src: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400&h=400&fit=crop" },
];

const byId = new Map(photos.map((photo) => [photo.id, photo]));

export default function SortablePhotoGallery() {
  return (
    <Sortable
      orientation="grid"
      defaultValue={photos.map((photo) => photo.id)}
      getItemLabel={(id) => byId.get(id)?.title}
      className="max-w-md"
    >
      <SortableContent aria-label="Album photos" className="grid-cols-3 gap-3">
        {({ order }) =>
          order.map((id) => {
            const photo = byId.get(id)!;
            return (
              <SortableItem key={id} value={id} className="group overflow-hidden rounded-xl border">
                {({ index }) => (
                  <>
                    <img
                      src={photo.src}
                      alt={photo.title}
                      draggable={false}
                      className="aspect-square w-full object-cover"
                    />
                    <span className="bg-background/90 absolute top-2 left-2 flex size-5 items-center justify-center rounded-full text-[0.625rem] font-semibold tabular-nums shadow-xs">
                      {index + 1}
                    </span>
                    {index === 0 && (
                      <span className="bg-primary text-primary-foreground absolute right-2 bottom-2 rounded-full px-2 py-0.5 text-[0.625rem] font-medium">
                        Cover
                      </span>
                    )}
                  </>
                )}
              </SortableItem>
            );
          })
        }
      </SortableContent>
    </Sortable>
  );
}
