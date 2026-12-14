import * as React from "react";

export type TemplateCard = {
  title: string;
  summary: string;
  image: string;
  href: string;
  available: boolean;
};

export default function DigitalStoreShowcase({ templates }: { templates: TemplateCard[] }) {
  const headingId = React.useId();
  return (
    <section className="ds-showcase" aria-labelledby={headingId}>
      <style>{`
        .ds-showcase { color: #17231d; background: #fafbf7; padding: clamp(20px, 4vw, 56px); font-family: Arial, sans-serif; line-height: 1.6; color-scheme: light; }
        .ds-showcase *, .ds-showcase *::before, .ds-showcase *::after { box-sizing: border-box; }
        .ds-showcase .ds-inner { max-width: 1200px; margin: auto; }
        .ds-showcase .ds-label { margin: 0 0 12px; color: #28552b; font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
        .ds-showcase h2 { margin: 0; color: #17231d; font-size: clamp(30px, 5vw, 56px); line-height: 1.08; letter-spacing: -.05em; }
        .ds-showcase .ds-intro { margin: 20px 0 32px; color: #58635c; max-width: 660px; font-size: 16px; }
        .ds-showcase .ds-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 290px), 1fr)); gap: 24px; }
        .ds-showcase article { min-width: 0; overflow: hidden; background: #fff; border: 1px solid #dce2d7; border-radius: 14px; display: flex; flex-direction: column; }
        .ds-showcase img { display: block; width: 100%; height: auto; aspect-ratio: 3/2; object-fit: contain; background: #f0f3eb; }
        .ds-showcase .ds-copy { padding: 24px; display: flex; flex-direction: column; flex: 1; }
        .ds-showcase .ds-status { align-self: start; padding: 5px 9px; background: #f0f3eb; color: #28552b; border-radius: 6px; font-size: 12px; }
        .ds-showcase h3 { margin: 18px 0 12px; font-size: 24px; line-height: 1.2; letter-spacing: -.03em; }
        .ds-showcase .ds-summary { margin: 0 0 24px; color: #58635c; font-size: 15px; }
        .ds-showcase a { color: #17231d; display: inline-flex; align-items: center; justify-content: space-between; min-height: 48px; gap: 12px; padding: 11px 15px; background: #b5f377; border: 1px solid #467139; border-radius: 7px; text-decoration: none; font-size: 14px; font-weight: 700; margin-top: auto; }
        .ds-showcase a:hover { text-decoration: underline; text-underline-offset: 4px; }
        .ds-showcase a:focus-visible { outline: 3px solid #28552b; outline-offset: 4px; }
        .ds-showcase .ds-note { border-top: 1px solid #dce2d7; margin: 32px 0 0; padding-top: 20px; font-size: 13px; color: #58635c; }
        .ds-showcase .ds-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0; }
        @media (forced-colors: active) { .ds-showcase a { border: 2px solid LinkText; } }
      `}</style>
      <div className="ds-inner">
        <p className="ds-label">The digital store · Template collection</p>
        <h2 id={headingId}>Good files.<br />Great starting points.</h2>
        <p className="ds-intro">Explore editable website templates and source-code starting points. See what’s included, what you’ll need and the current availability in the store.</p>
        <div className="ds-grid">
          {templates.map(template => (
            <article key={template.href}>
              <img src={template.image} alt="" width={1536} height={1024} loading="lazy" />
              <div className="ds-copy">
                <span className="ds-status">{template.available ? "Available in the store" : "Preview · not on sale yet"}</span>
                <h3>{template.title}</h3>
                <p className="ds-summary">{template.summary}</p>
                <a href={template.href} target="_blank" rel="noopener noreferrer">{template.available ? "View template in store" : "Explore product preview"}<span className="ds-sr-only">: {template.title} (opens in a new tab)</span><span aria-hidden="true">↗</span></a>
              </div>
            </article>
          ))}
        </div>
        <p className="ds-note">This is a free showcase component, not the paid template source. Product artwork is illustrative; devices and printed workbooks are not included. Purchases, licenses and protected downloads are handled in the store. Preview products have no checkout yet.</p>
      </div>
    </section>
  );
}
