import {
  Comparison,
  ComparisonHandle,
  ComparisonItem,
  ComparisonLabel,
} from "@/components/ui/comparison";

const src =
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&q=80";

export default function ComparisonVertical() {
  return (
    <Comparison
      orientation="vertical"
      aria-label="Raw and graded photo"
      className="aspect-square max-w-md"
    >
      <ComparisonItem position="after">
        <img
          src={src}
          alt="Lake and mountains with a warm color grade"
          className="size-full object-cover contrast-110 saturate-150"
        />
        <ComparisonLabel>Graded</ComparisonLabel>
      </ComparisonItem>
      <ComparisonItem position="before">
        <img
          src={src}
          alt="Lake and mountains straight from the camera"
          className="size-full object-cover brightness-95 contrast-90 saturate-[.6]"
        />
        <ComparisonLabel>Raw</ComparisonLabel>
      </ComparisonItem>
      <ComparisonHandle />
    </Comparison>
  );
}
