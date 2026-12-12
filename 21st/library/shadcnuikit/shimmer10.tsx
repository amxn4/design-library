"use client";

import { useState } from "react";
import { RotateCcwIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function ShimmerPlayOnce() {
  const [key, setKey] = useState(0);

  return (
    <div className="flex items-center gap-3">
      {/* key değişince eleman yeniden oluşur ve animasyon bir kez daha oynar. */}
      <p
        key={key}
        className="shimmer shimmer-duration-1100 shimmer-once text-sm"
      >
        Response generated.
      </p>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Replay"
        onClick={() => setKey((value) => value + 1)}
      >
        <RotateCcwIcon />
      </Button>
    </div>
  );
}
