import { ArrowLeftRightIcon } from "lucide-react";
import { Divider } from "@/components/ui/divider";

export default function DividerVerticalIcon() {
  return (
    <div className="flex w-full max-w-sm items-stretch gap-4 rounded-xl border p-4">
      <div className="flex flex-1 flex-col gap-1">
        <span className="text-muted-foreground text-xs">You send</span>
        <span className="text-xl font-semibold tabular-nums">1,000.00</span>
        <span className="text-muted-foreground text-xs">USD</span>
      </div>
      <Divider orientation="vertical" aria-hidden="true">
        <span className="bg-muted flex size-7 items-center justify-center rounded-full">
          <ArrowLeftRightIcon className="size-3.5" />
        </span>
      </Divider>
      <div className="flex flex-1 flex-col items-end gap-1">
        <span className="text-muted-foreground text-xs">They receive</span>
        <span className="text-xl font-semibold tabular-nums">921.40</span>
        <span className="text-muted-foreground text-xs">EUR</span>
      </div>
    </div>
  );
}
