import {
  ImagePopup,
  ImagePopupContent,
  ImagePopupTrigger,
} from "@/components/ui/image-popup";
import { cn } from "@/lib/utils";

const images = [
  {
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&h=1067&fit=crop&q=80",
    alt: "Mountain ridge above a sea of clouds",
    width: 1600,
    height: 1067,
    caption: "Day one. We reached the ridge just as the clouds settled below us.",
    title: "Above the clouds",
    place: "Dolomites, Italy",
  },
  {
    src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1067&h=1600&fit=crop&q=80",
    alt: "Light through a dense forest",
    width: 1067,
    height: 1600,
    caption: "The trail dropped into an old beech forest, quiet and cool.",
    title: "Forest trail",
    place: "Black Forest, Germany",
  },
  {
    src: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&h=1067&fit=crop&q=80",
    alt: "Misty hills at dawn",
    width: 1600,
    height: 1067,
    caption: "An early start rewarded us with soft fog rolling over the hills.",
    title: "Morning fog",
    place: "Tuscany, Italy",
  },
  {
    src: "https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?w=1600&h=1067&fit=crop&q=80",
    alt: "Coastline at golden hour",
    width: 1600,
    height: 1067,
    caption: "We ended the trip on the coast, watching the last light fade.",
    title: "Golden hour",
    place: "Algarve, Portugal",
  },
];

export default function ImagePopupBento() {
  return (
    <ImagePopup images={images}>
      <div className="grid w-full max-w-2xl grid-cols-2 gap-3 sm:grid-cols-3 sm:grid-rows-2">
        {images.map((image, index) => (
          <figure
            key={image.src}
            className={cn(
              "relative",
              index === 0 && "col-span-2 sm:row-span-2",
              index === 3 && "col-span-2 sm:col-span-1",
            )}
          >
            <ImagePopupTrigger
              index={index}
              className={cn(
                "size-full rounded-xl",
                index === 0 ? "aspect-4/3 sm:aspect-auto" : "aspect-square",
                index === 3 && "aspect-2/1 sm:aspect-square",
              )}
            />
            <figcaption className="pointer-events-none absolute inset-x-2 bottom-2 rounded-lg bg-background/80 px-3 py-2 backdrop-blur-md">
              <p className="truncate text-sm font-medium">{image.title}</p>
              <p className="truncate text-xs text-muted-foreground">
                {image.place}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>
      <ImagePopupContent />
    </ImagePopup>
  );
}
