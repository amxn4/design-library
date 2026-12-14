import { Badge } from "@/components/ui/badge";
import { ScrollShadow } from "@/components/ui/scroll-shadow";

const topics = [
  "Design systems",
  "Accessibility",
  "Typography",
  "Motion",
  "Color theory",
  "Prototyping",
  "User research",
  "Illustration",
  "Iconography",
];

export default function ScrollShadowRtl() {
  return (
    <div dir="rtl" className="flex w-full max-w-sm flex-col gap-2">
      <span className="text-sm font-medium">Right to left</span>
      <p className="text-xs text-muted-foreground">
        The list starts on the right, so only the left edge fades at first
      </p>
      <ScrollShadow orientation="horizontal" aria-label="Topics">
        <div className="flex gap-2 pb-3">
          {topics.map((topic) => (
            <Badge key={topic} variant="secondary" className="h-7 px-3">
              {topic}
            </Badge>
          ))}
        </div>
      </ScrollShadow>
    </div>
  );
}
