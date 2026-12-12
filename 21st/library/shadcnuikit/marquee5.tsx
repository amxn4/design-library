import { Badge } from "@/components/ui/badge";
import { Marquee, MarqueeContent, MarqueeEdge, MarqueeItem } from "@/components/ui/marquee";

const frameworks = ["Next.js", "React", "Tailwind CSS", "TypeScript", "Vite", "Astro", "Remix"];
const tools = ["Figma", "Storybook", "Vitest", "Playwright", "ESLint", "Prettier", "Turbo"];

export default function MarqueeReverse() {
  return (
    <div className="flex w-full flex-col gap-3">
      <Marquee aria-label="Supported frameworks" autoFill pauseOnHover gap="0.75rem">
        <MarqueeContent>
          {frameworks.map((name) => (
            <MarqueeItem key={name}>
              <Badge variant="secondary" className="h-8 px-3 text-sm">
                {name}
              </Badge>
            </MarqueeItem>
          ))}
        </MarqueeContent>
        <MarqueeEdge side="left" size="sm" />
        <MarqueeEdge side="right" size="sm" />
      </Marquee>
      <Marquee aria-label="Supported tools" autoFill pauseOnHover reverse gap="0.75rem">
        <MarqueeContent>
          {tools.map((name) => (
            <MarqueeItem key={name}>
              <Badge variant="outline" className="h-8 px-3 text-sm">
                {name}
              </Badge>
            </MarqueeItem>
          ))}
        </MarqueeContent>
        <MarqueeEdge side="left" size="sm" />
        <MarqueeEdge side="right" size="sm" />
      </Marquee>
    </div>
  );
}
