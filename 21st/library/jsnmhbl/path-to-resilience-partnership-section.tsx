import { ArrowUpRight, Compass, Layers3, Scale, ShieldCheck } from "lucide-react";

export interface PathToResiliencePartnershipSectionProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
}

const principles = [
  { icon: Compass, title: "Direction", detail: "Decisions tied to a shared outcome." },
  { icon: Layers3, title: "Ownership", detail: "A foundation your team can understand and keep." },
  { icon: Scale, title: "Balance", detail: "Ambition matched to time, budget, and capability." },
  { icon: ShieldCheck, title: "Resilience", detail: "Quality and risk considered before launch." },
];

export default function PathToResiliencePartnershipSection({
  title = "A digital partner who builds for the long term.",
  description = "Use this section to explain how strategy, design, and implementation become a durable foundation instead of a one-off project.",
  actionLabel = "Start a conversation",
  actionHref = "#contact",
}: PathToResiliencePartnershipSectionProps) {
  return (
    <section aria-labelledby="partnership-title" className="bg-slate-950 px-6 py-16 text-white sm:px-10 lg:py-24">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2 lg:items-end">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-300">Strategic partnership</p>
          <h2 id="partnership-title" className="mt-4 max-w-xl text-3xl font-bold tracking-tight sm:text-4xl">
            {title}
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-white">{description}</p>
          <a
            href={actionHref}
            className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-lg bg-cyan-300 px-5 py-3 text-sm font-semibold text-cyan-950 outline-offset-4 transition hover:bg-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cyan-100"
          >
            {actionLabel}
            <ArrowUpRight aria-hidden="true" className="h-4 w-4" />
          </a>
        </div>

        <ul className="grid gap-4 sm:grid-cols-2" aria-label="Partnership principles">
          {principles.map(({ icon: Icon, title: principle, detail }) => (
            <li key={principle} className="rounded-2xl border border-slate-700 bg-slate-900 p-5">
              <Icon aria-hidden="true" className="h-6 w-6 text-fuchsia-300" strokeWidth={1.8} />
              <h3 className="mt-4 text-base font-semibold">{principle}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-300">{detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
