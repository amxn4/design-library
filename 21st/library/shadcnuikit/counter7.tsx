import { Counter } from "@/components/ui/counter";

const stats = [
  { label: "Active teams", value: 12400, suffix: "+" },
  { label: "Uptime last 12 months", value: 0.9998, format: { style: "percent", maximumFractionDigits: 2 } },
  { label: "Tasks automated", value: 38600000, format: { notation: "compact", maximumFractionDigits: 1 } },
  { label: "Average rating", value: 4.9, format: { minimumFractionDigits: 1 }, suffix: "/5" },
] satisfies {
  label: string;
  value: number;
  suffix?: string;
  format?: Intl.NumberFormatOptions;
}[];

export default function CounterStatsRow() {
  return (
    <section className="flex w-full max-w-4xl flex-col items-center gap-8 px-4 py-6">
      <div className="flex max-w-md flex-col gap-2 text-center">
        <h2 className="text-2xl font-semibold tracking-tight">Trusted by fast moving teams</h2>
        <p className="text-muted-foreground text-sm">
          Numbers from the last year of running workflows for companies of every size.
        </p>
      </div>
      <div className="grid w-full grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border md:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-background flex flex-col gap-1 p-5">
            <Counter
              from={0}
              value={stat.value}
              format={stat.format}
              suffix={stat.suffix}
              duration={2000}
              className="text-3xl font-semibold tracking-tight **:data-[slot=counter-suffix]:text-muted-foreground"
            />
            <span className="text-muted-foreground text-sm">{stat.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
