"use client";

import React, { useState, useEffect, useId, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { AlertTriangle, CircleDollarSign, Timer } from 'lucide-react';

function cn(...values: (string | false | null | undefined)[]) { return twMerge(values.filter(Boolean).join(' ')); }

// Source: components/landing/WhatomateSections.tsx, PainStrip.
// Isolated public UI; no customer data or application backend.
const painPoints = [
  {
    label: "A prospect is waiting",
    value: '18 min',
    detail: "Long enough to compare options, hesitate or message someone else.",
    icon: Timer,
  },
  {
    label: "A team member repeats the context",
    value: '3x',
    detail: "Every handoff feels colder when the customer has to start over.",
    icon: AlertTriangle,
  },
  {
    label: "Follow-up forgotten",
    value: "1 deal lost",
    detail: "The cost is in the opportunity you miss.",
    icon: CircleDollarSign,
  },
];

const cardMotion =
  'transition-[color,background-color,border-color,box-shadow,transform] duration-300 will-change-transform hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10';

const proofItems = [
  { label: "Every inquiry gets a reply", value: "AI responds before interest fades" },
  { label: "Less pressure on your team", value: "Routine work continues automatically" },
  { label: "Conversations become actionable", value: "Summaries, recordings and next steps" },
  { label: "Sales keeps moving", value: "Follow-up, scheduling and handoff" },
  { label: "Data stays close", value: "Your storage, your control" },
];

function SectionContent() {
  return (
    <section className="relative overflow-hidden border-y border-border bg-muted/20 py-12">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(128,128,128,.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(128,128,128,.08)_1px,transparent_1px)] bg-[size:26px_26px] opacity-50" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="mb-8 text-center text-sm font-semibold uppercase tracking-[0.22em] text-muted-foreground">{"Built for teams that cannot afford missed inquiries, overwhelmed staff or customer interest going cold"}</p>
        <div className="grid gap-4 md:grid-cols-3">
          {painPoints.map((point) => {
            const Icon = point.icon;
            return (
              <div key={point.label} className={`rounded-2xl border border-border bg-background p-6 ${cardMotion}`}>
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="text-3xl font-bold tracking-tight text-foreground">{point.value}</span>
                </div>
                <h3 className="font-semibold">{point.label}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{point.detail}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {proofItems.map((item) => (
            <div key={item.label} className={`rounded-xl border border-border bg-background p-4 text-center ${cardMotion}`}>
              <p className="text-sm font-semibold">{item.label}</p>
              <p className="mt-1 text-xs text-muted-foreground">{item.value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const sectionCss = ".firstreply-section{font-family:Manrope,ui-sans-serif,system-ui,sans-serif;overflow-wrap:anywhere;line-height:1.5;min-width:0}.firstreply-section :is(a,button,input,textarea,summary,select):focus-visible{outline:3px solid var(--color-ring);outline-offset:3px}.firstreply-section :is(a,button,summary){min-height:44px}.firstreply-section a{align-content:center}.firstreply-section img{max-width:100%}.firstreply-section svg{flex-shrink:0}.firstreply-section .firstreply-gradient-text{color:var(--color-primary)}.firstreply-section .firstreply-wave-bar{background:var(--color-primary)}.firstreply-section :is(.firstreply-message-in,.firstreply-message-out){opacity:1}@media(prefers-reduced-motion:reduce){.firstreply-section *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";

export default function FirstReplyPainPoints({ className = '', }: {className?: string} = {}) {
 return <div lang={"en"} data-firstreply-section="pain-points" className={cn('firstreply-section bg-background text-foreground ',className)}><style>{sectionCss}</style><SectionContent /></div>;
}
