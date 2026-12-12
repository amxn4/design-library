import { GaugeIcon, LockIcon, PaletteIcon } from "lucide-react";

import { Tilt } from "@/components/ui/tilt";

const features = [
  {
    icon: GaugeIcon,
    title: "Fast by default",
    text: "Server rendered pages load in under a second.",
  },
  {
    icon: LockIcon,
    title: "Secure",
    text: "SSO, audit logs and encryption at rest.",
  },
  {
    icon: PaletteIcon,
    title: "Themeable",
    text: "Match your brand with CSS variables.",
  },
];

export default function TiltFeatureCards() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-3">
      {features.map(({ icon: Icon, title, text }) => (
        // Ters eğim: kart imleçten uzaklaşır, daha hafif bir etki verir.
        <Tilt
          key={title}
          reverse
          maxTilt={5}
          scale={1}
          className="bg-card text-card-foreground space-y-2 rounded-xl border p-5 shadow-sm"
        >
          <Icon className="text-muted-foreground size-5" />
          <p className="font-medium">{title}</p>
          <p className="text-muted-foreground text-sm">{text}</p>
        </Tilt>
      ))}
    </div>
  );
}
