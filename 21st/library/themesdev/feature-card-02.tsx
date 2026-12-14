import { Check } from "lucide-react"

export type FeatureCardChecklistProps = {
  title: string
  /** One short line under the title. Empty to leave it out. */
  body: string
  /** The checked points; four reads best. */
  items: string[]
}

export const featureCardChecklistDefaults: FeatureCardChecklistProps = {
  title: "Everything for payroll",
  body: "Run it in minutes, every month.",
  items: ["Payslips sent by email", "Tax filings done for you", "Holiday pay tracked", "Pension contributions included"],
}

export function FeatureCardChecklist(props: Partial<FeatureCardChecklistProps>) {
  const c = { ...featureCardChecklistDefaults, ...props }
  return (
    <div className="flex w-full flex-col rounded-xl bg-card p-5 font-sans text-sm text-card-foreground ring-1 ring-foreground/10">
      <h3 className="text-base leading-snug font-medium">{c.title}</h3>
      {c.body ? <p className="mt-1 leading-relaxed text-muted-foreground">{c.body}</p> : null}
      <ul className="mt-4 flex flex-col gap-2.5 border-t border-border pt-4">
        {c.items.map((item) => (
          <li key={item} className="flex items-start gap-2.5 leading-5">
            <span className="mt-px flex size-[18px] shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Check aria-hidden="true" className="size-3" strokeWidth={3} />
            </span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
