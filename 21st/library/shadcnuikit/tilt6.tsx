import { Tilt } from "@/components/ui/tilt";

const photos = [
  { id: "photo-1506905925346-21bda4d32df4", alt: "Mountains above the clouds" },
  { id: "photo-1470071459604-3b5ec3a7fe05", alt: "Foggy green hills" },
  { id: "photo-1441974231531-c6227db76b6e", alt: "Sunlight in a forest" },
];

export default function TiltGallery() {
  return (
    <div className="flex flex-wrap justify-center gap-4">
      {photos.map((photo) => (
        <Tilt
          key={photo.id}
          glare
          maxTilt={14}
          className="size-40 overflow-hidden rounded-xl shadow-md"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://images.unsplash.com/${photo.id}?w=400&q=80`}
            alt={photo.alt}
            className="size-full object-cover"
          />
        </Tilt>
      ))}
    </div>
  );
}
