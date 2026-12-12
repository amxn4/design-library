import { ScrollShadow } from "@/components/ui/scroll-shadow";
import { cn } from "@/lib/utils";

const photos = [
  { id: "p1", title: "Harbor at dawn", tone: "bg-chart-1" },
  { id: "p2", title: "Desert road", tone: "bg-chart-2" },
  { id: "p3", title: "Forest trail", tone: "bg-chart-3" },
  { id: "p4", title: "City lights", tone: "bg-chart-4" },
  { id: "p5", title: "Snow ridge", tone: "bg-chart-5" },
  { id: "p6", title: "Lake house", tone: "bg-chart-1" },
  { id: "p7", title: "Old bridge", tone: "bg-chart-2" },
];

export default function ScrollShadowHiddenScrollbar() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <span className="text-sm font-medium">Recent uploads</span>
      <ScrollShadow
        orientation="horizontal"
        hideScrollbar
        size={48}
        aria-label="Recent uploads"
      >
        <div className="flex gap-3">
          {photos.map((photo) => (
            <figure key={photo.id} className="flex w-28 shrink-0 flex-col gap-1.5">
              <div className={cn("aspect-square rounded-lg opacity-80", photo.tone)} />
              <figcaption className="truncate text-xs text-muted-foreground">
                {photo.title}
              </figcaption>
            </figure>
          ))}
        </div>
      </ScrollShadow>
    </div>
  );
}
