import {
  ImagePopup,
  ImagePopupContent,
  ImagePopupTrigger,
} from "@/components/ui/image-popup";
import { Masonry } from "@/components/ui/masonry";

const photos = [
  {
    id: "1464822759023-fed622ff2c3b",
    alt: "Snowy peaks above a pine valley",
    caption: "Glacier National Park, Montana",
    width: 1200,
    height: 1500,
  },
  {
    id: "1507525428034-b723cf961d3e",
    alt: "Waves rolling onto a quiet beach",
    caption: "Tulum, Mexico",
    width: 1500,
    height: 1000,
  },
  {
    id: "1441974231531-c6227db76b6e",
    alt: "Path through a tall forest",
    caption: "Black Forest, Germany",
    width: 1000,
    height: 1500,
  },
  {
    id: "1501785888041-af3ef285b470",
    alt: "Turquoise lake between cliffs",
    caption: "Lago di Braies, Italy",
    width: 1500,
    height: 1000,
  },
  {
    id: "1490750967868-88aa4486c946",
    alt: "Orange poppies against a blue sky",
    caption: "Antelope Valley, California",
    width: 1200,
    height: 1200,
  },
  {
    id: "1519681393784-d120267933ba",
    alt: "Milky Way over snowy mountains",
    caption: "Dolomites, Italy",
    width: 1200,
    height: 1650,
  },
  {
    id: "1493246507139-91e8fad9978e",
    alt: "Mountains reflected in a still lake",
    caption: "Moraine Lake, Canada",
    width: 1500,
    height: 1000,
  },
  {
    id: "1433086966358-54859d0ed716",
    alt: "Waterfall under a stone bridge",
    caption: "Multnomah Falls, Oregon",
    width: 1000,
    height: 1500,
  },
  {
    id: "1500530855697-b586d89ba3ee",
    alt: "Desert road between red cliffs",
    caption: "Valley of Fire, Nevada",
    width: 1200,
    height: 900,
  },
].map((photo) => ({
  src: `https://images.unsplash.com/photo-${photo.id}?w=${photo.width}&h=${photo.height}&fit=crop&q=80`,
  alt: photo.alt,
  caption: photo.caption,
  width: photo.width,
  height: photo.height,
}));

export default function MasonryLightbox() {
  return (
    <ImagePopup images={photos}>
      <Masonry
        aria-label="Travel photos"
        columns={{ 0: 2, 640: 3 }}
        gap={12}
        className="max-w-3xl"
      >
        {photos.map((photo, index) => (
          <ImagePopupTrigger
            key={photo.src}
            index={index}
            className="w-full"
            imageClassName="h-auto"
          />
        ))}
      </Masonry>
      <ImagePopupContent />
    </ImagePopup>
  );
}
