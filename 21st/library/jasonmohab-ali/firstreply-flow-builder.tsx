"use client";

import React, { useState, useEffect, useId, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { Slot } from '@radix-ui/react-slot';
import { ArrowRight, CheckCircle2, Workflow } from 'lucide-react';

// Source: components/landing/WhatomateSections.tsx, WhatomateSections section 3.
// Isolated public UI; no customer data or application backend.
const reveal = 'animate-in fade-in slide-in-from-bottom-4 duration-200';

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

function FlowCanvas() {
  const nodes = [
    ["Greeting", "A warm welcome", 'left-6 top-8'],
    ["Qualification", "Budget + urgency", 'left-[38%] top-24'],
    ["Book a demo", "Calendar flow", 'right-6 top-10'],
    ["Handoff", "Sales with context", 'left-16 bottom-8'],
    ["Follow-up", "No lead goes cold", 'right-12 bottom-12'],
  ];

  return (
    <CleanBrowserFrame label={"firstreply.nl/flow-builder"}>
      <div className="relative min-h-[430px] p-5">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{"Sales + call flow"}</p>
            <p className="font-semibold">{"From first message to booked appointment"}</p>
          </div>
          <Workflow className="h-5 w-5 text-primary" />
        </div>
        <svg aria-hidden="true" className="pointer-events-none absolute inset-x-5 bottom-5 top-20 text-primary/35" viewBox="0 0 660 330" fill="none" preserveAspectRatio="none">
          <path className="firstreply-dash-line" d="M60 70 C 150 55, 220 100, 290 125 S 420 128, 560 76" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path className="firstreply-dash-line-alt" d="M125 260 C 230 210, 290 190, 345 155 S 458 112, 540 260" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path className="firstreply-dash-line" d="M330 140 L330 252" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        {nodes.map(([title, detail, position], index) => (
          <div
            key={title}
            className={`firstreply-float-subtle absolute ${position} w-40 rounded-xl border border-border bg-background p-3 shadow-md`}
            style={{ animationDelay: `${index * 140}ms` }}
          >
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-primary" />
              <p className="text-sm font-semibold">{title}</p>
            </div>
            <p className="text-xs text-muted-foreground">{detail}</p>
          </div>
        ))}
      </div>
    </CleanBrowserFrame>
  );
}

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

function cn(...values: (string | false | null | undefined)[]) { return twMerge(values.filter(Boolean).join(' ')); }

function Button({asChild, className = '', variant = 'default', size = 'default', ...props}: React.ComponentProps<'button'> & {asChild?: boolean; variant?: string; size?: string}) {
  const Comp = asChild ? Slot : 'button';
  const variants: Record<string,string> = {default:'bg-primary text-primary-foreground hover:opacity-90', outline:'border border-border bg-background text-foreground hover:bg-muted', ghost:'text-foreground hover:bg-muted', secondary:'bg-muted text-foreground hover:opacity-90'};
  return <Comp {...props} className={cn('inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-sm font-medium whitespace-normal text-center disabled:opacity-60', variants[variant], size === 'lg' && 'px-6', className)} />;
}

function Link({children, ...props}: React.ComponentProps<'a'>) {
  if (props.href?.startsWith('/')) props.href = 'https://firstreply.nl' + props.href;
  if (React.isValidElement<React.ComponentProps<typeof Button>>(children) && children.type === Button) {
    return <Button {...children.props} asChild><a {...props}>{children.props.children}</a></Button>;
  }
  return <a {...props}>{children}</a>;
}

function SectionContent() {

return (<section id="sales-flow-builder" className="py-24 scroll-mt-20">
        <div className={`mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8 lg:items-center ${reveal}`}>
          <FlowCanvas />
          <div>
              <SectionHeading
                eyebrow={"Automation that sells"}
                title={"Build the path from first question to booked appointment."}
                description={"Create flows that feel human: welcome prospects, ask what matters, route by urgency, trigger call follow-up and give sales the full story."}
              />
              <div className="mt-8 grid gap-3">
                {[
                  "Capture inquiries that arrive outside business hours",
                  "Trigger call follow-up when intent is high",
                  "Route VIP customers without making them repeat themselves",
                  "Send reminders, confirmations and follow-ups after calls",
                "Pause AI when a person needs to take over",
              ].map((feature) => (
                <div key={feature} className="flex gap-3 text-sm leading-6 text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {feature}
                </div>
              ))}
            </div>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild className="rounded-full">
                  <Link href="https://firstreply.nl/sign-up">{"Build my sales flow "}<ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              <Button asChild variant="outline" className="rounded-full">
                <Link href="https://firstreply.nl/#shared-inbox">{"Explore the inbox"}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>);
}

const sectionCss = ".firstreply-section{font-family:Manrope,ui-sans-serif,system-ui,sans-serif;overflow-wrap:anywhere;line-height:1.5;min-width:0}.firstreply-section :is(a,button,input,textarea,summary,select):focus-visible{outline:3px solid var(--color-ring);outline-offset:3px}.firstreply-section :is(a,button,summary){min-height:44px}.firstreply-section a{align-content:center}.firstreply-section img{max-width:100%}.firstreply-section svg{flex-shrink:0}.firstreply-section .firstreply-gradient-text{color:var(--color-primary)}.firstreply-section .firstreply-wave-bar{background:var(--color-primary)}.firstreply-section :is(.firstreply-message-in,.firstreply-message-out){opacity:1}@media(prefers-reduced-motion:reduce){.firstreply-section *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";

export default function FirstReplyFlowBuilder({ className = '', }: {className?: string} = {}) {
 return <div lang={"en"} data-firstreply-section="flow-builder" className={cn('firstreply-section bg-background text-foreground ',className)}><style>{sectionCss}</style><SectionContent /></div>;
}
