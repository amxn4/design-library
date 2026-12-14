// WunderUI Motion (MIT) — https://wunderui.com/motion/card/marquee-logo-loop
// Two identical halves; moving by exactly -50% loops with no seam. Both ends
// fade through a mask. Pauses on hover. Needs the .wm-marquee-logo-loop rules (index.css).
import type { CSSProperties } from "react";
import {
  Box,
  Hexagon,
  Layers,
  Rocket,
  Sparkles,
  Triangle,
  type LucideIcon,
} from "lucide-react";

function cx(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export type MarqueeLogo = { name: string; icon: LucideIcon };

const DEFAULT_LOGOS: MarqueeLogo[] = [
  { name: "Acme", icon: Triangle },
  { name: "Globex", icon: Hexagon },
  { name: "Initech", icon: Box },
  { name: "Umbrella", icon: Sparkles },
  { name: "Hooli", icon: Layers },
  { name: "Stark", icon: Rocket },
];

type LogoMarqueeProps = {
  logos?: MarqueeLogo[];
  /** Seconds for one full loop. */
  duration?: number;
  className?: string;
};

export function LogoMarquee({
  logos = DEFAULT_LOGOS,
  duration = 5,
  className,
}: LogoMarqueeProps) {
  return (
    <div
      className={cx("wm wm-marquee-logo-loop w-90 max-w-full", className)}
      style={{ "--wm-duration": `${duration}s` } as CSSProperties}
    >
      <div>
        {[...logos, ...logos].map(({ name, icon: Icon }, index) => (
          <span
            key={index}
            aria-hidden={index >= logos.length}
            className="mr-6 flex shrink-0 items-center gap-1.5 text-sm font-semibold text-text-secondary"
          >
            <Icon className="size-4" />
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}
