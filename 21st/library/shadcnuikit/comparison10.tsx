import {
  Comparison,
  ComparisonHandle,
  ComparisonItem,
  ComparisonLabel,
} from "@/components/ui/comparison";

const src =
  "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1200&q=80";

export default function ComparisonRtl() {
  return (
    <div dir="rtl" className="w-full max-w-3xl">
      <Comparison aria-label="City skyline color grade" defaultValue={35}>
        <ComparisonItem position="after">
          <img src={src} alt="City skyline with a cool color grade" className="size-full object-cover hue-rotate-15 saturate-125" />
          <ComparisonLabel>After</ComparisonLabel>
        </ComparisonItem>
        <ComparisonItem position="before">
          <img src={src} alt="City skyline as shot" className="size-full object-cover sepia-[.35]" />
          <ComparisonLabel>Before</ComparisonLabel>
        </ComparisonItem>
        <ComparisonHandle />
      </Comparison>
    </div>
  );
}
