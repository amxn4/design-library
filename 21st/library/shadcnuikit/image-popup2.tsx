import {
  ImagePopup,
  ImagePopupContent,
  ImagePopupTrigger,
} from "@/components/ui/image-popup";

const images = [
  {
    src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&h=1067&fit=crop&q=80",
    alt: "Mountain ridge above a sea of clouds",
    width: 1600,
    height: 1067,
  },
  {
    src: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=1600&h=1067&fit=crop&q=80",
    alt: "Sunbeams over a green valley",
    width: 1600,
    height: 1067,
  },
  {
    src: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1067&h=1600&fit=crop&q=80",
    alt: "Light through a dense forest",
    width: 1067,
    height: 1600,
  },
  {
    src: "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1600&h=1067&fit=crop&q=80",
    alt: "Misty hills at dawn",
    width: 1600,
    height: 1067,
  },
  {
    src: "https://images.unsplash.com/photo-1475924156734-496f6cac6ec1?w=1600&h=1067&fit=crop&q=80",
    alt: "Coastline at golden hour",
    width: 1600,
    height: 1067,
  },
  {
    src: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1067&h=1600&fit=crop&q=80",
    alt: "Lake between mountain peaks",
    width: 1067,
    height: 1600,
  },
];

export default function ImagePopupGallery() {
  return (
    <ImagePopup images={images}>
      <div className="grid w-full max-w-xl grid-cols-2 gap-2 sm:grid-cols-3">
        {images.map((image, index) => (
          <ImagePopupTrigger
            key={image.src}
            index={index}
            className="aspect-square"
          />
        ))}
      </div>
      <ImagePopupContent />
    </ImagePopup>
  );
}
