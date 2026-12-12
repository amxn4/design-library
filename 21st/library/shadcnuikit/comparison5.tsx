import {
  Comparison,
  ComparisonHandle,
  ComparisonItem,
  ComparisonLabel,
} from "@/components/ui/comparison";

const src =
  "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1200&q=80";

export default function ComparisonHover() {
  return (
    <div className="flex w-full max-w-3xl flex-col items-center gap-3">
      <Comparison mode="hover" aria-label="Noise reduction">
        <ComparisonItem position="after">
          <img src={src} alt="Night sky over mountains after noise reduction" className="size-full object-cover" />
          <ComparisonLabel>Denoised</ComparisonLabel>
        </ComparisonItem>
        <ComparisonItem position="before">
          <img
            src={src}
            alt="Night sky over mountains with visible noise"
            className="size-full object-cover blur-[1px] contrast-75 brightness-125"
          />
          <ComparisonLabel>Original</ComparisonLabel>
        </ComparisonItem>
        <ComparisonHandle variant="line" />
      </Comparison>
      <p className="text-muted-foreground text-sm">
        Move your pointer over the photo to compare. No click needed.
      </p>
    </div>
  );
}
