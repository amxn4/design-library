import { Marquee, MarqueeContent, MarqueeEdge, MarqueeItem } from "@/components/ui/marquee";

const photos = [
  { id: "photo-1506744038136-46273834b3fb", alt: "Lake surrounded by mountains" },
  { id: "photo-1500530855697-b586d89ba3ee", alt: "Road through a green valley" },
  { id: "photo-1469474968028-56623f02e42e", alt: "Sunlight over a forest" },
  { id: "photo-1501785888041-af3ef285b470", alt: "Mountain lake at sunrise" },
  { id: "photo-1470071459604-3b5ec3a7fe05", alt: "Misty hills at dawn" },
];

export default function MarqueeGallery() {
  return (
    <Marquee aria-label="Travel photos" pauseOnHover speed={35}>
      <MarqueeContent>
        {photos.map((photo) => (
          <MarqueeItem key={photo.id} className="overflow-hidden rounded-xl border">
            <img
              src={`https://images.unsplash.com/${photo.id}?auto=format&fit=crop&w=480&h=320&q=80`}
              alt={photo.alt}
              width={240}
              height={160}
              loading="lazy"
              className="h-40 w-60 object-cover"
            />
          </MarqueeItem>
        ))}
      </MarqueeContent>
      <MarqueeEdge side="left" size="sm" />
      <MarqueeEdge side="right" size="sm" />
    </Marquee>
  );
}
