// Bento checklist tile: a title, one line and five checked items. Fills whatever grid cell it is placed in; in a wide
// cell (2×1, 2×2) the title sits left and the list right, in a narrow one they stack.
import { CircleCheck } from "lucide-react"

export type BentoChecklistProps = {
  title: string
  body: string
  items: string[]
}

export const bentoChecklistDefaults: BentoChecklistProps = {
  title: "In every plan",
  body: "No add-ons to unlock the parts a care team needs on day one.",
  items: [
    "Rota planning with travel time",
    "Visit notes that sync offline",
    "Texts to clients and family",
    "Medication rounds with second checks",
    "Hours exported to payroll",
  ],
}

export function BentoChecklist(props: Partial<BentoChecklistProps>) {
  const c = { ...bentoChecklistDefaults, ...props }
  return (
    <article className="@container h-full rounded-2xl border border-border bg-card p-6 text-card-foreground @md:p-8">
      <div className="grid h-full gap-6 @md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] @md:gap-10">
        <div>
          <h3 className="text-lg font-semibold leading-[1.25] @md:text-xl @md:leading-[1.15] @md:tracking-[-0.01em]">{c.title}</h3>
          <p className="mt-2 max-w-[36ch] text-sm leading-[1.5] text-muted-foreground">{c.body}</p>
        </div>
        <ul className="grid content-start gap-2.5">
          {c.items.map((item) => (
            <li key={item} className="flex gap-2.5 text-sm leading-[1.4]">
              <CircleCheck aria-hidden="true" className="mt-px size-[18px] shrink-0 text-primary" strokeWidth={2} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </article>
  )
}
