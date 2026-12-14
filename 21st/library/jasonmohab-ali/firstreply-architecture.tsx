"use client";

import React, { useState, useEffect, useId, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { ArrowRight, Network } from 'lucide-react';

function cn(...values: (string | false | null | undefined)[]) { return twMerge(values.filter(Boolean).join(' ')); }

// Source: components/landing/WhatomateSections.tsx, WhatomateSections section 7.
// Isolated public UI; no customer data or application backend.
const reveal = 'animate-in fade-in slide-in-from-bottom-4 duration-200';

function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
}: {
  eyebrow: string;
  title: string;
  description: string;
  align?: 'left' | 'center';
}) {
  return (
    <div className={align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      <p className="mb-4 text-sm font-semibold uppercase tracking-[0.24em] text-primary">{eyebrow}</p>
      <h2 className="text-3xl font-bold tracking-tight text-foreground md:text-5xl">{title}</h2>
      <p className="mt-5 text-lg leading-8 text-muted-foreground">{description}</p>
    </div>
  );
}

function ArchitectureDiagram() {
  return (
    <div className={`rounded-2xl border border-border bg-card p-6 shadow-xl ${reveal}`}>
      <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-center">
        <div className="rounded-xl bg-muted/50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{"Your business"}</p>
          <p className="mt-2 font-semibold">{"CRM, website, advertising, customer service"}</p>
          <p className="text-sm text-muted-foreground">REST + webhooks</p>
        </div>
        <ArrowRight className="hidden h-5 w-5 text-primary md:block" />
        <div className="rounded-xl border border-primary/20 bg-primary/10 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">firstreply.nl</p>
          <p className="mt-2 font-semibold">{"Voice agents + WhatsApp AI"}</p>
          <p className="text-sm text-foreground/80">{"Inbox, routing, campaigns, summaries"}</p>
        </div>
        <ArrowRight className="hidden h-5 w-5 text-primary md:block" />
        <div className="space-y-3">
          <div className="rounded-xl bg-muted/50 p-4">
            <p className="font-semibold">Meta Cloud API</p>
            <p className="text-sm text-muted-foreground">{"WhatsApp messages"}</p>
          </div>
          <div className="rounded-xl bg-muted/50 p-4">
            <p className="font-semibold">{"Your S3 storage"}</p>
            <p className="text-sm text-muted-foreground">{"Recordings and media"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

const apiCards = [
  {
    title: "Sales events",
    description: "Send qualified inquiries, booked demos, missed calls and campaign replies to your CRM.",
  },
  {
    title: "Call events",
    description: "Respond to started and completed calls, available recordings, handoffs and summaries.",
  },
  {
    title: "Team events",
    description: "Route conversations by owner, department, language, stage or workload.",
  },
];

const cardMotion =
  'transition-[color,background-color,border-color,box-shadow,transform] duration-300 will-change-transform hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10';

function SectionContent() {

return (<section id="architecture" className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className={`grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-center ${reveal}`}>
            <SectionHeading
              eyebrow={"Control"}
              title={"Built for trust, then for scale."}
              description={"firstreply.nl gives you WhatsApp automation, voice agents and campaigns while keeping you in control of customer relationships. Keep your data, recordings and customer interactions close."}
            />
            <ArchitectureDiagram />
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {apiCards.map((card) => (
              <div key={card.title} className={`rounded-2xl border border-border bg-background p-6 ${cardMotion}`}>
                <Network className="mb-4 h-5 w-5 text-primary" />
                <h3 className="font-semibold">{card.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{card.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>);
}

const sectionCss = ".firstreply-section{font-family:Manrope,ui-sans-serif,system-ui,sans-serif;overflow-wrap:anywhere;line-height:1.5;min-width:0}.firstreply-section :is(a,button,input,textarea,summary,select):focus-visible{outline:3px solid var(--color-ring);outline-offset:3px}.firstreply-section :is(a,button,summary){min-height:44px}.firstreply-section a{align-content:center}.firstreply-section img{max-width:100%}.firstreply-section svg{flex-shrink:0}.firstreply-section .firstreply-gradient-text{color:var(--color-primary)}.firstreply-section .firstreply-wave-bar{background:var(--color-primary)}.firstreply-section :is(.firstreply-message-in,.firstreply-message-out){opacity:1}@media(prefers-reduced-motion:reduce){.firstreply-section *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";

export default function FirstReplyArchitecture({ className = '', }: {className?: string} = {}) {
 return <div lang={"en"} data-firstreply-section="architecture" className={cn('firstreply-section bg-background text-foreground ',className)}><style>{sectionCss}</style><SectionContent /></div>;
}
