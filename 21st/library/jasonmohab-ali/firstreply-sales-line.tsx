"use client";

import React, { useState, useEffect, useId, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { Slot } from '@radix-ui/react-slot';
import { AlertTriangle, ArrowRight, BrainCircuit, CalendarCheck, CheckCircle2, MessageCircle, UserCheck } from 'lucide-react';

// Source: components/landing/WhatomateSections.tsx, WhatomateSections section 1.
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

function BeforeAfter() {
  const before = [
    "A prospect asks a question at 9:47 PM",
    "The team replies the next morning",
    "A team member asks for details again",
    "Follow-up relies on memory",
  ];
  const after = [
    "firstreply.nl replies within seconds",
    "AI qualifies and scores the inquiry",
    "The voice agent schedules or routes the call",
    "Sales receives a summary and next step",
  ];

  return (
    <CleanBrowserFrame label={"firstreply.nl/lead-recovery"}>
      <div className="grid gap-4 p-5 md:grid-cols-2">
        <div className="rounded-2xl bg-muted/30 p-5">
          <p className="mb-4 text-sm font-semibold text-muted-foreground">{"Without firstreply.nl"}</p>
          <div className="space-y-3">
            {before.map((item) => (
              <div key={item} className="flex gap-3 text-sm text-muted-foreground">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                {item}
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-primary/20 bg-primary/10 p-5">
          <p className="mb-4 text-sm font-semibold text-primary">{"With firstreply.nl"}</p>
          <div className="space-y-3">
            {after.map((item) => (
              <div key={item} className="flex gap-3 text-sm">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>
    </CleanBrowserFrame>
  );
}

const salesFlow = [
  {
    title: "Capture",
    detail: "A prospect sends a message, calls, clicks an ad or responds to a campaign.",
    icon: MessageCircle,
  },
  {
    title: "Qualify",
    detail: "firstreply.nl asks the right questions and understands urgency, budget and intent.",
    icon: BrainCircuit,
  },
  {
    title: "Schedule",
    detail: "The voice agent suggests times, confirms details and keeps the customer engaged.",
    icon: CalendarCheck,
  },
  {
    title: "Hand over",
    detail: "Your team receives the summary, tags, score and best next step.",
    icon: UserCheck,
  },
];

const cardMotion =
  'transition-[color,background-color,border-color,box-shadow,transform] duration-300 will-change-transform hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/10';

function SalesFlow() {
  return (
    <div className="relative mt-12 grid gap-5 md:grid-cols-4">
      <div className="absolute left-[12%] right-[12%] top-11 hidden h-px overflow-hidden bg-primary/20 md:block">
        <span className="firstreply-flow-sweep block h-full w-1/3 bg-gradient-to-r from-transparent via-primary to-transparent" />
      </div>
      {salesFlow.map((step, index) => {
        const Icon = step.icon;
        return (
          <div
            key={step.title}
            className={`relative rounded-2xl border border-border bg-card p-6 ${cardMotion}`}
            style={{ animationDelay: `${index * 110}ms` }}
          >
            <div className="mb-5 flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-primary">{String(index + 1).padStart(2, '0')}</span>
            </div>
            <h3 className="font-semibold">{step.title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.detail}</p>
          </div>
        );
      })}
    </div>
  );
}

function SectionContent() {

return (<section id="sales-line" className="py-24 scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className={`grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-center ${reveal}`}>
            <div>
              <SectionHeading
                eyebrow={"Sales line"}
                title={"Your fastest salesperson is the one who replies first."}
                description={"firstreply.nl turns WhatsApp into a 24/7 sales line: it replies, qualifies, calls back, books appointments and hands over interested leads before momentum fades."}
              />
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="rounded-full">
                  <Link href="https://firstreply.nl/sign-up">{"Start capturing inquiries "}<ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="rounded-full">
                  <Link href="https://firstreply.nl/#voice-agents">{"Explore voice agents"}</Link>
                </Button>
              </div>
            </div>
            <BeforeAfter />
          </div>
          <SalesFlow />
        </div>
      </section>);
}

const sectionCss = ".firstreply-section{font-family:Manrope,ui-sans-serif,system-ui,sans-serif;overflow-wrap:anywhere;line-height:1.5;min-width:0}.firstreply-section :is(a,button,input,textarea,summary,select):focus-visible{outline:3px solid var(--color-ring);outline-offset:3px}.firstreply-section :is(a,button,summary){min-height:44px}.firstreply-section a{align-content:center}.firstreply-section img{max-width:100%}.firstreply-section svg{flex-shrink:0}.firstreply-section .firstreply-gradient-text{color:var(--color-primary)}.firstreply-section .firstreply-wave-bar{background:var(--color-primary)}.firstreply-section :is(.firstreply-message-in,.firstreply-message-out){opacity:1}@media(prefers-reduced-motion:reduce){.firstreply-section *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";

export default function FirstReplySalesLine({ className = '', }: {className?: string} = {}) {
 return <div lang={"en"} data-firstreply-section="sales-line" className={cn('firstreply-section bg-background text-foreground ',className)}><style>{sectionCss}</style><SectionContent /></div>;
}
