import { ArrowLeftIcon, CircleDashedIcon } from "lucide-react";
import { Kbd, KbdGroup } from "@/components/ui/kbd";

export default function KbdWithIcon() {
  return (
    <div className="flex items-center justify-center">
      <KbdGroup>
        <Kbd>
          <ArrowLeftIcon />
          Left
        </Kbd>
        <Kbd>
          <CircleDashedIcon />
          Voice Enabled
        </Kbd>
      </KbdGroup>
    </div>
  );
}
