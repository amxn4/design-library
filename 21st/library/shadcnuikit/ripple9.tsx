import { Ripple } from "@/components/ui/ripple";

const photos = [
  "photo-1506905925346-21bda4d32df4",
  "photo-1470071459604-3b5ec3a7fe05",
  "photo-1441974231531-c6227db76b6e",
  "photo-1501785888041-af3ef285b470",
];

export default function RippleImageGrid() {
  return (
    <div className="grid w-full max-w-sm grid-cols-2 gap-2">
      {photos.map((photo, index) => (
        <button
          key={photo}
          type="button"
          aria-label={`Open photo ${index + 1}`}
          className="relative aspect-square overflow-hidden rounded-lg"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://images.unsplash.com/${photo}?w=400&q=80`}
            alt=""
            className="size-full object-cover"
          />
          <Ripple color="white" opacity={0.45} duration={700} />
        </button>
      ))}
    </div>
  );
}
