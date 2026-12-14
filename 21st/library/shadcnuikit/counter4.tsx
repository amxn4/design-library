import { Counter } from "@/components/ui/counter";

const formats = [
  {
    label: "Revenue",
    value: 84320.5,
    format: { style: "currency", currency: "USD" },
  },
  {
    label: "Conversion",
    value: 0.0468,
    format: { style: "percent", minimumFractionDigits: 2 },
  },
  {
    label: "Downloads",
    value: 2480000,
    format: { notation: "compact", maximumFractionDigits: 1 },
  },
  {
    label: "Payouts in EUR",
    value: 18950,
    locale: "de-DE",
    format: { style: "currency", currency: "EUR" },
  },
] satisfies {
  label: string;
  value: number;
  locale?: string;
  format: Intl.NumberFormatOptions;
}[];

export default function CounterFormats() {
  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-3">
      {formats.map((item) => (
        <div key={item.label} className="bg-card flex flex-col gap-1 rounded-lg border p-4">
          <span className="text-muted-foreground text-xs">{item.label}</span>
          <Counter
            from={0}
            value={item.value}
            locale={item.locale}
            format={item.format}
            className="text-xl font-semibold sm:text-2xl"
          />
        </div>
      ))}
    </div>
  );
}
