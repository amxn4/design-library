import { CreditCardIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

export default function ShimmerCheckout() {
  return (
    <div className="w-full max-w-xs space-y-3 rounded-xl border p-4">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground flex items-center gap-2">
          <CreditCardIcon className="size-4" />
          Visa ending 4242
        </span>
        <span className="font-medium tabular-nums">$49.00</span>
      </div>
      <Button className="w-full disabled:opacity-100" disabled>
        <Spinner />
        <span className="shimmer">Processing payment…</span>
      </Button>
    </div>
  );
}
