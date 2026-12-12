import {
  Comparison,
  ComparisonHandle,
  ComparisonItem,
} from "@/components/ui/comparison";

const src =
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80";

export default function ComparisonDemo() {
  return (
    <Comparison aria-label="Color and black and white photo" className="max-w-3xl">
      <ComparisonItem position="after">
        <img src={src} alt="Mountain range at sunrise in color" className="size-full object-cover" />
      </ComparisonItem>
      <ComparisonItem position="before">
        <img
          src={src}
          alt="Mountain range at sunrise in black and white"
          className="size-full object-cover grayscale"
        />
      </ComparisonItem>
      <ComparisonHandle />
    </Comparison>
  );
}
