import { QRCode, QRCodeSvg } from "@/components/ui/qr-code";

const swatches = [
  { name: "Primary", foreground: "var(--primary)", background: "var(--background)" },
  { name: "Inverted", foreground: "var(--background)", background: "var(--foreground)" },
  { name: "Chart", foreground: "var(--chart-2)", background: "var(--muted)" },
  { name: "Destructive", foreground: "var(--destructive)", background: "var(--card)" },
];

export default function QRCodeColors() {
  return (
    <div className="grid grid-cols-2 gap-4">
      {swatches.map((swatch) => (
        <QRCode
          key={swatch.name}
          value={`https://shadcnuikit.com/themes/${swatch.name.toLowerCase()}`}
          size={112}
          foreground={swatch.foreground}
          background={swatch.background}
          className="gap-2"
        >
          <QRCodeSvg frameClassName="border" />
          <span className="text-muted-foreground text-sm">{swatch.name}</span>
        </QRCode>
      ))}
    </div>
  );
}
