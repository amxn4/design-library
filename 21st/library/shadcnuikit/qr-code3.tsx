"use client";

import * as React from "react";

import { QRCode, QRCodeSvg, type QRCodeLevel } from "@/components/ui/qr-code";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const levels: { value: QRCodeLevel; recovery: string }[] = [
  { value: "L", recovery: "7%" },
  { value: "M", recovery: "15%" },
  { value: "Q", recovery: "25%" },
  { value: "H", recovery: "30%" },
];

export default function QRCodeErrorCorrection() {
  const [level, setLevel] = React.useState<QRCodeLevel>("M");
  const current = levels.find((item) => item.value === level);

  return (
    <div className="flex flex-col items-center gap-4">
      <QRCode value="https://shadcnuikit.com/pricing" level={level} size={168}>
        <QRCodeSvg />
      </QRCode>
      <ToggleGroup
        type="single"
        variant="outline"
        value={level}
        onValueChange={(next) => next && setLevel(next as QRCodeLevel)}
        aria-label="Error correction level"
      >
        {levels.map((item) => (
          <ToggleGroupItem
            key={item.value}
            value={item.value}
            aria-label={`Level ${item.value}`}
            className="w-10"
          >
            {item.value}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <p className="text-muted-foreground text-sm">
        Recovers up to {current?.recovery} of damaged data
      </p>
    </div>
  );
}
