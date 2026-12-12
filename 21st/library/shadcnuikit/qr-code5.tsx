import { QRCode, QRCodeSvg, type QRCodeShape } from "@/components/ui/qr-code";

const shapes: { value: QRCodeShape; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Rounded" },
  { value: "dots", label: "Dots" },
];

export default function QRCodeShapes() {
  return (
    <div className="flex flex-wrap items-start justify-center gap-6">
      {shapes.map((shape) => (
        <QRCode
          key={shape.value}
          value="https://shadcnuikit.com/blocks"
          shape={shape.value}
          size={136}
          className="gap-2"
        >
          <QRCodeSvg />
          <span className="text-muted-foreground text-sm">{shape.label}</span>
        </QRCode>
      ))}
    </div>
  );
}
