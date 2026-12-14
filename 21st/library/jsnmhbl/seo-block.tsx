// Inlined RichContent for 21st.dev sandbox (cannot resolve "@/components/shop/RichContent" alias at build time)
function RichContent({ html, className = "" }: { html?: string; className?: string }) {
  if (!html) return null;

  return (
    <div
      className={`prose prose-invert max-w-none prose-headings:font-headline prose-a:text-primary prose-strong:text-on-surface ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function SeoBlock({ title, html }: { title?: string; html?: string }) {
  if (!html) return null;

  return (
    <section className="border-t border-surface-container-high bg-surface-container-low px-6 py-14">
      <div className="mx-auto max-w-4xl">
        {title ? <h2 className="mb-6 font-headline text-2xl font-bold">{title}</h2> : null}
        <RichContent html={html} />
      </div>
    </section>
  );
}
