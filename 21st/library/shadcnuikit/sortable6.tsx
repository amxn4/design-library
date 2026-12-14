"use client";

import { Sortable, SortableContent, SortableItem } from "@/components/ui/sortable";

const cover = (id: string) => `https://images.unsplash.com/${id}?w=96&h=96&fit=crop`;

const tracks = [
  { id: "1", title: "Northern Lights", artist: "Polar Echo", duration: "3:42", image: cover("photo-1506905925346-21bda4d32df4") },
  { id: "2", title: "Glass Rooms", artist: "Mira Vale", duration: "4:05", image: cover("photo-1469474968028-56623f02e42e") },
  { id: "3", title: "Low Tide", artist: "Harbor Kids", duration: "2:58", image: cover("photo-1501785888041-af3ef285b470") },
  { id: "4", title: "Paper Planes", artist: "Juniper", duration: "3:21", image: cover("photo-1441974231531-c6227db76b6e") },
  { id: "5", title: "Afterglow", artist: "Neon Fields", duration: "3:56", image: cover("photo-1500530855697-b586d89ba3ee") },
  { id: "6", title: "Slow Motion", artist: "The Quiet Hours", duration: "4:30", image: cover("photo-1470071459604-3b5ec3a7fe05") },
  { id: "7", title: "Static Bloom", artist: "Polar Echo", duration: "3:12", image: cover("photo-1506905925346-21bda4d32df4") },
  { id: "8", title: "Weekend City", artist: "Mira Vale", duration: "2:47", image: cover("photo-1469474968028-56623f02e42e") },
  { id: "9", title: "Copper Sky", artist: "Harbor Kids", duration: "3:38", image: cover("photo-1501785888041-af3ef285b470") },
  { id: "10", title: "Open Road", artist: "Juniper", duration: "4:12", image: cover("photo-1441974231531-c6227db76b6e") },
];

const byId = new Map(tracks.map((track) => [track.id, track]));

export default function SortablePlaylist() {
  return (
    <Sortable
      preview
      defaultValue={tracks.map((track) => track.id)}
      getItemLabel={(id) => byId.get(id)?.title}
      className="bg-card max-w-sm overflow-hidden rounded-xl border"
    >
      <div className="flex items-baseline justify-between border-b px-4 py-3">
        <p className="text-sm font-semibold">Up next</p>
        <p className="text-muted-foreground text-xs">{tracks.length} tracks</p>
      </div>
      <div className="max-h-72 overflow-y-auto p-2">
        <SortableContent aria-label="Up next" className="gap-0.5">
          {({ order }) =>
            order.map((id) => {
              const track = byId.get(id)!;
              return (
                <SortableItem
                  key={id}
                  value={id}
                  className="bg-card hover:bg-accent/60 flex items-center gap-3 px-2 py-1.5"
                >
                  {({ index }) => (
                    <>
                      <span className="text-muted-foreground w-4 text-end text-xs tabular-nums">{index + 1}</span>
                      <img
                        src={track.image}
                        alt=""
                        draggable={false}
                        className="size-9 rounded-md object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{track.title}</p>
                        <p className="text-muted-foreground truncate text-xs">{track.artist}</p>
                      </div>
                      <span className="text-muted-foreground text-xs tabular-nums">{track.duration}</span>
                    </>
                  )}
                </SortableItem>
              );
            })
          }
        </SortableContent>
      </div>
    </Sortable>
  );
}
