import {
  Comparison,
  ComparisonHandle,
  ComparisonItem,
  ComparisonLabel,
} from "@/components/ui/comparison";

const src =
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1200&q=80";

export default function ComparisonWithLabels() {
  return (
    <Comparison
      aria-label="Portrait retouch"
      defaultValue={40}
      className="aspect-4/3 max-w-xl"
    >
      <ComparisonItem position="after">
        <img src={src} alt="Retouched portrait" className="size-full object-cover" />
        <ComparisonLabel>After</ComparisonLabel>
      </ComparisonItem>
      <ComparisonItem position="before">
        <img
          src={src}
          alt="Original portrait before retouching"
          className="size-full object-cover brightness-90 contrast-75 saturate-50 sepia-[.25]"
        />
        <ComparisonLabel>Before</ComparisonLabel>
      </ComparisonItem>
      <ComparisonHandle />
    </Comparison>
  );
}
