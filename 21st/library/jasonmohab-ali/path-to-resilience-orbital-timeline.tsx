import { ArrowRight, CheckCircle2 } from "lucide-react";

const stages = [
  { step: "01", title: "Map the terrain", detail: "Clarify the challenge, people, and outcome before choosing technology." },
  { step: "02", title: "Shape the system", detail: "Turn the plan into practical journeys, data flows, and useful interfaces." },
  { step: "03", title: "Build with feedback", detail: "Release in focused cycles with the people who will use the result." },
  { step: "04", title: "Strengthen the practice", detail: "Measure what matters and make ownership sustainable after launch." },
];

export default function PathToResilienceOrbitalTimeline() {
  return (
    <section aria-labelledby="orbital-timeline-title" className="bg-white px-6 py-16 text-slate-950 sm:px-10 lg:py-24">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <div className="max-w-xl lg:sticky lg:top-10">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-fuchsia-700">A deliberate path</p>
          <h2 id="orbital-timeline-title" className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">From uncertainty to a system people can use.</h2>
          <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">Use this timeline to explain a service, transformation, or product-delivery process.</p>
          <a href="#contact" className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950">Plan a conversation <ArrowRight aria-hidden="true" className="h-4 w-4" /></a>
        </div>
        <ol className="relative space-y-5 before:absolute before:bottom-8 before:left-5 before:top-8 before:w-px before:bg-cyan-200">
          {stages.map(({ step, title, detail }) => (
            <li key={step} className="relative grid gap-4 pl-14 sm:grid-cols-[auto_1fr] sm:pl-16">
              <div className="absolute left-0 top-0 grid h-10 w-10 place-items-center rounded-full bg-cyan-100 text-sm font-bold text-cyan-950 ring-8 ring-white">{step}</div>
              <article className="rounded-2xl border border-slate-200 bg-slate-50 p-6"><div className="flex items-start gap-3"><CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0 text-fuchsia-700" /><div><h3 className="text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{detail}</p></div></div></article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
