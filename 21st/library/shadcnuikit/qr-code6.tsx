import { BoxIcon } from "lucide-react";

import { QRCode, QRCodeOverlay, QRCodeSvg } from "@/components/ui/qr-code";

export default function QRCodeWithLogo() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-8">
      <QRCode value="https://shadcnuikit.com" level="H" size={168} className="gap-2">
        <QRCodeSvg>
          <QRCodeOverlay className="bg-primary text-primary-foreground rounded-lg">
            <BoxIcon />
          </QRCodeOverlay>
        </QRCodeSvg>
        <span className="text-muted-foreground text-sm">Overlay</span>
      </QRCode>
      <QRCode
        value="https://shadcnuikit.com"
        level="H"
        size={168}
        shape="rounded"
        overlaySize={0.26}
        excavate
        className="gap-2"
      >
        <QRCodeSvg>
          <QRCodeOverlay className="bg-transparent">
            <BoxIcon className="text-primary size-full" />
          </QRCodeOverlay>
        </QRCodeSvg>
        <span className="text-muted-foreground text-sm">Excavated</span>
      </QRCode>
    </div>
  );
}
