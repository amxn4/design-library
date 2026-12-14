import { CrownIcon } from "lucide-react";

import { ShineBorder } from "@/components/ui/shine-border";

export default function ShineBorderMembership() {
  return (
    <div className="bg-card text-card-foreground relative flex aspect-[1.6] w-full max-w-sm flex-col justify-between rounded-2xl p-6 shadow-sm">
      <ShineBorder
        variant="aurora"
        borderWidth={1.5}
        duration={10}
        color={[
          "var(--color-amber-300)",
          "var(--color-rose-400)",
          "var(--color-violet-500)",
          "var(--color-sky-400)",
        ]}
      />
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">Premium member</span>
        <CrownIcon className="size-5 text-amber-500" />
      </div>
      <p className="font-mono text-lg tracking-widest">4821 0937 5512 7740</p>
      <div className="flex items-end justify-between text-sm">
        <div>
          <p className="text-muted-foreground text-xs">Member</p>
          <p className="font-medium">Olivia Martin</p>
        </div>
        <div className="text-end">
          <p className="text-muted-foreground text-xs">Since</p>
          <p className="font-medium">2023</p>
        </div>
      </div>
    </div>
  );
}
