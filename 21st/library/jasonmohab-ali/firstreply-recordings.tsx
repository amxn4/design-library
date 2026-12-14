"use client";

import React, { useState, useEffect, useId, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { Code2, HardDrive, HeartHandshake } from 'lucide-react';

function cn(...values: (string | false | null | undefined)[]) { return twMerge(values.filter(Boolean).join(' ')); }

// Source: components/landing/WhatomateSections.tsx, WhatomateSections section 6.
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

const trustControls = [
  {
    title: "Recordings in storage you trust",
    description:
      "Keep call recordings in your own S3-compatible storage for coaching, compliance and clarity when questions arise.",
    icon: HardDrive,
  },
  {
    title: "Thoughtful human handoffs",
    description:
      "When a conversation needs attention, firstreply.nl hands it over with context so the customer feels supported.",
    icon: HeartHandshake,
  },
  {
    title: "API-ready from day one",
    description:
      "Connect contacts, events, recordings and messaging flows to the systems your team already uses.",
    icon: Code2,
  },
];

const cardMotion =
  'transition-[color,background-color,border-color,box-shadow,transform] duration-300 will-change-transform hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10';

function CleanBrowserFrame({
  children,
  label = 'firstreply.nl/dashboard',
  className = '',
}: {
  children: ReactNode;
  label?: string;
  className?: string;
}) {
  return (
    <div className={`group relative overflow-hidden rounded-xl border border-border bg-background shadow-2xl shadow-black/5 ${reveal} ${className}`}>
      <div className="firstreply-frame-shine absolute inset-x-0 top-0 h-px" />
      <div className="relative flex items-center justify-between border-b border-border/60 bg-muted/20 px-4 py-3 backdrop-blur">
        <div className="flex gap-2">
          <span className="h-3 w-3 rounded-full bg-red-500/80" />
          <span className="h-3 w-3 rounded-full bg-yellow-500/80" />
          <span className="h-3 w-3 rounded-full bg-green-500/80" />
        </div>
        <div className="hidden h-7 min-w-[280px] items-center justify-center rounded-lg border border-border/60 bg-background px-8 text-xs font-medium text-muted-foreground sm:flex">
          {label}
        </div>
        <div className="w-14" />
      </div>
      {children}
    </div>
  );
}

function RecordingPanel() {
  const rows = [
    ['AF', 'Alice Freeman', "Demo booked during a call", '04:56'],
    ['TI', 'TechBuild Inc', "Needs API access and team routing", '02:08'],
    ['DM', 'Diana Morales', "Missed call recovered", '00:42'],
    ['AK', 'Arjun Kapoor', "Campaign reply qualified", '07:13'],
  ];

  return (
    <CleanBrowserFrame label={"firstreply.nl/conversation-history"}>
      <div className="p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{"Conversation history"}</p>
            <p className="font-semibold">{"Recordings + summaries"}</p>
          </div>
          <HardDrive className="h-5 w-5 text-primary" />
        </div>
        <div className="space-y-3">
          {rows.map(([initials, name, detail, duration]) => (
            <div key={name} className="grid grid-cols-[40px_1fr_auto] items-center gap-3 rounded-xl bg-muted/40 p-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-background text-xs font-bold text-primary">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{name}</p>
                <p className="truncate text-xs text-muted-foreground">{detail}</p>
              </div>
              <div className="text-right text-sm font-semibold">
                {duration}
                <span className="ml-2 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">S3</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </CleanBrowserFrame>
  );
}

function SectionContent() {

return (<section id="recording" className="border-y border-border bg-muted/20 py-24">
        <div className={`mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:items-center ${reveal}`}>
          <div>
            <SectionHeading
              eyebrow={"Memory and trust"}
              title={"The conversation does not disappear when the call ends."}
              description={"Some calls become coaching moments. Some protect trust. Some save a deal. firstreply.nl keeps recordings, summaries and next steps available where your team can use them."}
            />
            <div className="mt-8 grid gap-4">
              {trustControls.map((control) => {
                const Icon = control.icon;
                return (
                  <div key={control.title} className={`flex gap-4 rounded-2xl border border-border bg-card p-5 ${cardMotion}`}>
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{control.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">{control.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <RecordingPanel />
        </div>
      </section>);
}

const sectionCss = ".firstreply-section{font-family:Manrope,ui-sans-serif,system-ui,sans-serif;overflow-wrap:anywhere;line-height:1.5;min-width:0}.firstreply-section :is(a,button,input,textarea,summary,select):focus-visible{outline:3px solid var(--color-ring);outline-offset:3px}.firstreply-section :is(a,button,summary){min-height:44px}.firstreply-section a{align-content:center}.firstreply-section img{max-width:100%}.firstreply-section svg{flex-shrink:0}.firstreply-section .firstreply-gradient-text{color:var(--color-primary)}.firstreply-section .firstreply-wave-bar{background:var(--color-primary)}.firstreply-section :is(.firstreply-message-in,.firstreply-message-out){opacity:1}@media(prefers-reduced-motion:reduce){.firstreply-section *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";

export default function FirstReplyRecordings({ className = '', }: {className?: string} = {}) {
 return <div lang={"en"} data-firstreply-section="recordings" className={cn('firstreply-section bg-background text-foreground ',className)}><style>{sectionCss}</style><SectionContent /></div>;
}
