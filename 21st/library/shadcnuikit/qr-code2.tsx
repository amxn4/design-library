import {
  QRCode,
  QRCodeCanvas,
  QRCodeImage,
  QRCodeSkeleton,
  QRCodeSvg,
} from "@/components/ui/qr-code";

const value = "https://shadcnuikit.com/components/qr-code";

export default function QRCodeFormats() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-6">
      <QRCode value={value} size={128} className="gap-2">
        <QRCodeCanvas>
          <QRCodeSkeleton />
        </QRCodeCanvas>
        <span className="text-muted-foreground text-sm">Canvas</span>
      </QRCode>
      <QRCode value={value} size={128} className="gap-2">
        <QRCodeSvg />
        <span className="text-muted-foreground text-sm">SVG</span>
      </QRCode>
      <QRCode value={value} size={128} className="gap-2">
        <QRCodeImage>
          <QRCodeSkeleton />
        </QRCodeImage>
        <span className="text-muted-foreground text-sm">Image</span>
      </QRCode>
    </div>
  );
}
