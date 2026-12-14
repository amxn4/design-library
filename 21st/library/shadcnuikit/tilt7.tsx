import { CameraIcon, MessageCircleIcon, MusicIcon } from "lucide-react";

import { Tilt } from "@/components/ui/tilt";
import { cn } from "@/lib/utils";

const apps = [
  {
    icon: MessageCircleIcon,
    name: "Messages",
    className: "from-emerald-400 to-emerald-600",
  },
  { icon: MusicIcon, name: "Music", className: "from-rose-400 to-pink-600" },
  { icon: CameraIcon, name: "Camera", className: "from-zinc-500 to-zinc-800" },
];

export default function TiltAppIcons() {
  return (
    <div className="flex gap-6">
      {apps.map(({ icon: Icon, name, className }) => (
        <div key={name} className="flex flex-col items-center gap-2 text-xs">
          <Tilt
            glare
            glareOpacity={0.45}
            maxTilt={20}
            scale={1.08}
            className={cn(
              "flex size-16 items-center justify-center rounded-2xl bg-linear-to-br text-white shadow-lg",
              className,
            )}
          >
            <Icon className="size-7" />
          </Tilt>
          {name}
        </div>
      ))}
    </div>
  );
}
