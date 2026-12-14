import { Masonry } from "@/components/ui/masonry";

const photos = [
  {
    id: "1506905925346-21bda4d32df4",
    alt: "Mountain ridge above a sea of clouds",
    width: 600,
    height: 750,
  },
  {
    id: "1470071459604-3b5ec3a7fe05",
    alt: "Misty hills at sunrise",
    width: 600,
    height: 450,
  },
  {
    id: "1441974231531-c6227db76b6e",
    alt: "Path through a tall forest",
    width: 600,
    height: 900,
  },
  {
    id: "1501785888041-af3ef285b470",
    alt: "Turquoise lake between cliffs",
    width: 600,
    height: 400,
  },
  {
    id: "1433086966358-54859d0ed716",
    alt: "Waterfall under a stone bridge",
    width: 600,
    height: 825,
  },
  {
    id: "1475924156734-496f6cac6ec1",
    alt: "Coastline at dusk",
    width: 600,
    height: 600,
  },
  {
    id: "1464822759023-fed622ff2c3b",
    alt: "Snowy peaks above a valley",
    width: 600,
    height: 750,
  },
  {
    id: "1472214103451-9374bd1c798e",
    alt: "Green hills at sunset",
    width: 600,
    height: 400,
  },
  {
    id: "1519681393784-d120267933ba",
    alt: "Milky Way over the mountains",
    width: 600,
    height: 900,
  },
];

export default function MasonryBasic() {
  return (
    <Masonry
      aria-label="Landscape photos"
      columns={{ 0: 2, 380: 3 }}
      gap={12}
      className="max-w-3xl"
    >
      {photos.map((photo) => (
        <img
          key={photo.id}
          src={`https://images.unsplash.com/photo-${photo.id}?w=${photo.width}&h=${photo.height}&fit=crop&q=80`}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          loading="lazy"
          className="bg-muted h-auto w-full rounded-lg"
        />
      ))}
    </Masonry>
  );
}
