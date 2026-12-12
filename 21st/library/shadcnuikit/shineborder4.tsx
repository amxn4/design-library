import { ArrowRightIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { ShineBorder } from "@/components/ui/shine-border";

export default function ShineBorderAnnouncement() {
  return (
    <a
      href="#"
      className="bg-background hover:bg-muted/50 relative inline-flex items-center gap-2 rounded-full border py-1 ps-1 pe-3 text-sm transition-colors"
    >
      <ShineBorder variant="beam" duration={5} className="-inset-px" />
      <Badge className="rounded-full">New</Badge>
      Introducing Agents 2.0
      <ArrowRightIcon className="text-muted-foreground size-4" />
    </a>
  );
}
