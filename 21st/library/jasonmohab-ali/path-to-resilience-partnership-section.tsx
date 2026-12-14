import { ArrowUpRight, Check, Compass, Layers3, ShieldCheck, Sparkles } from "lucide-react";

const principles = [
  [Compass, "Direction before output", "Start with the decision the work must support."],
  [Layers3, "Useful by design", "Bring strategy, systems, and experience into one practical flow."],
  [ShieldCheck, "Built to hold up", "Make ownership, reliability, and safe operations part of the work."],
  [Sparkles, "Momentum you can see", "Ship meaningful progress and learn from real use."],
] as const;

export default function PathToResiliencePartnershipSection() {
  return <section aria-labelledby="partnership-title" className="bg-slate-950 px-6 py-16 text-white sm:px-10 lg:py-24"><div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-end"><div className="max-w-xl"><p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-300">A stronger way forward</p><h2 id="partnership-title" className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">Build capability, not dependency.</h2><p className="mt-5 text-base leading-7 text-slate-300 sm:text-lg">A focused partnership section for service teams who want AI and digital work to make a lasting difference.</p><a href="#contact" className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-full bg-cyan-300 px-5 py-3 text-sm font-semibold text-cyan-950 shadow-sm transition hover:bg-cyan-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Start with a conversation <ArrowUpRight aria-hidden="true" className="h-4 w-4" /></a></div><ul className="grid gap-4 sm:grid-cols-2" aria-label="Partnership principles">{principles.map(([Icon, title, detail]) => <li key={title} className="rounded-2xl border border-slate-700/80 bg-slate-900/70 p-6"><Icon aria-hidden="true" className="h-6 w-6 text-fuchsia-300" /><h3 className="mt-5 text-lg font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-300">{detail}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-cyan-200"><Check aria-hidden="true" className="h-4 w-4" />Designed for durable change</span></li>)}</ul></div></section>;
}
