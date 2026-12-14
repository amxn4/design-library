import { Bot, Code2, Database, ShieldCheck, Sparkles, Workflow } from "lucide-react";

export interface PathToResilienceWorkflowGridProps {
  eyebrow?: string;
  title?: string;
  description?: string;
}

const capabilities = [
  { icon: Workflow, label: "Workflow design", detail: "Clear steps from discovery to delivery." },
  { icon: Bot, label: "AI assistance", detail: "Useful automation with human review." },
  { icon: Database, label: "Data foundations", detail: "Reliable systems that can grow." },
  { icon: ShieldCheck, label: "Responsible delivery", detail: "Security and ownership considered early." },
  { icon: Code2, label: "Product engineering", detail: "Maintainable interfaces and integrations." },
  { icon: Sparkles, label: "Practical momentum", detail: "Visible progress without unnecessary complexity." },
];

export default function PathToResilienceWorkflowGrid({
  eyebrow = "How we work",
  title = "Turn complex work into a clear next step.",
  description = "A reusable capability grid for service, product, and AI implementation pages.",
}: PathToResilienceWorkflowGridProps) {
  return (
    <section aria-labelledby="workflow-grid-title" className="bg-slate-950 px-6 py-16 text-slate-50 sm:px-10 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-cyan-300">{eyebrow}</p>
        <div className="mt-4 max-w-3xl">
          <h2 id="workflow-grid-title" className="text-3xl font-bold tracking-tight sm:text-4xl">
            {title}
          </h2>
          <p className="mt-4 text-base leading-7 text-slate-300 sm:text-lg">{description}</p>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Capabilities">
          {capabilities.map(({ icon: Icon, label, detail }) => (
            <li key={label} className="rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-sm">
              <Icon aria-hidden="true" className="h-7 w-7 text-cyan-300" strokeWidth={1.8} />
              <h3 className="mt-5 text-lg font-semibold text-white">{label}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-300">{detail}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
