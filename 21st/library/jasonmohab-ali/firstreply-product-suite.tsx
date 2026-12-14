"use client";

import React, { useState, useEffect, useId, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { Slot } from '@radix-ui/react-slot';
import { ArrowRight, BrainCircuit, Code2, HardDrive, MessageCircle, PhoneCall, Users, Workflow } from 'lucide-react';

// Source: components/landing/WhatomateSections.tsx, WhatomateSections section 5.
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

const platformCapabilities = [
  {
    title: "Calls are recorded",
    description: "Every important call can be stored, summarized and added to the customer timeline.",
    icon: HardDrive,
  },
  {
    title: "Your own AI models",
    description: "Connect the model setup your team trusts and shape voice agents around your tone, offering and sales process.",
    icon: BrainCircuit,
  },
  {
    title: "APIs and webhooks",
    description: "Send inquiries, messages, recordings, campaign replies and handoffs to the systems you already use.",
    icon: Code2,
  },
  {
    title: "Campaign follow-up",
    description: "Send bulk messages, capture replies, qualify responses and send interested leads straight to follow-up.",
    icon: MessageCircle,
  },
  {
    title: "Sales kanban board",
    description: "View each conversation by stage so your team knows exactly what needs attention next.",
    icon: Users,
  },
  {
    title: "Interactive workflows",
    description: "Build flows with conditions, delays, call follow-up, human handoffs and next steps.",
    icon: Workflow,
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

function ProductSuiteMockup() {
  const columns = [
    ["New", "Ad reply: asks for pricing", "Callback request created"],
    ["Qualified", "Demo booked by AI", "Budget confirmed"],
    ["Won", "Contract sent", "Onboarding call scheduled"],
  ];

  return (
    <CleanBrowserFrame label={"firstreply.nl/workspace"}>
      <div className="grid min-h-[560px] md:grid-cols-[220px_1fr]">
        <div className="border-r border-border/60 bg-muted/10 p-5">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{"Workspace"}</p>
          <div className="space-y-2">
            {[
              ["Voice agents", PhoneCall],
              ["AI models", BrainCircuit],
              ["Campaigns", MessageCircle],
              ["Kanban board", Users],
              ["API events", Code2],
              ["Recordings", HardDrive],
            ].map(([label, Icon], index) => {
              const RowIcon = Icon as typeof PhoneCall;
              return (
                <div
                  key={label as string}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm ${
                    index === 0 ? 'bg-primary/10 text-primary' : 'text-muted-foreground'
                  }`}
                >
                  <RowIcon className="h-4 w-4" />
                  <span>{label as string}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-5">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{"Sales hub"}</p>
              <p className="font-semibold">{"Calls, campaigns, kanban and workflows in one place"}</p>
            </div>
            <span className="w-fit rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{"Automatically recorded"}</span>
          </div>

          <div className="mb-5 grid gap-3 sm:grid-cols-3">
            {[
              ["AI model", "Sales qualification v2"],
              ["Campaign", "Follow-up sequence live"],
              ['API', "12 events synced"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-border bg-background p-3">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="mt-1 text-sm font-semibold">{value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {columns.map(([title, first, second], columnIndex) => (
              <div key={title} className="rounded-2xl border border-border bg-muted/20 p-3">
                <p className="mb-3 text-sm font-semibold">{title}</p>
                {[first, second].map((item, itemIndex) => (
                  <div
                    key={item}
                    className="firstreply-float-subtle mb-3 rounded-xl border border-border bg-background p-3 text-sm shadow-sm"
                    style={{ animationDelay: `${(columnIndex + itemIndex) * 120}ms` }}
                  >
                    <p className="font-medium">{item}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{"AI summary + next step ready"}</p>
                    <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className="firstreply-progress h-full rounded-full bg-primary" style={{ width: `${72 + columnIndex * 8}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </CleanBrowserFrame>
  );
}

function SectionContent() {

return (<section id="product-suite" className="py-24 scroll-mt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className={`mb-12 grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-end ${reveal}`}>
            <SectionHeading
              eyebrow={"Complete workspace"}
              title={"Everything your WhatsApp sales team needs in one clear system."}
              description={"firstreply.nl brings recorded calls, your own AI models, APIs, campaigns, kanban stages and interactive workflows together in one refined sales workspace."}
            />
            <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
              <Button asChild className="rounded-full">
                <Link href="https://firstreply.nl/sign-up">{"Build my workspace "}<ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" className="rounded-full">
                <Link href="https://firstreply.nl/#recording">{"Explore conversation history"}</Link>
              </Button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {platformCapabilities.map((capability) => {
              const Icon = capability.icon;
              return (
                <div key={capability.title} className={`rounded-2xl border border-border bg-card p-5 ${cardMotion}`}>
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold">{capability.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{capability.description}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-10">
            <ProductSuiteMockup />
          </div>
        </div>
      </section>);
}

const sectionCss = ".firstreply-section{font-family:Manrope,ui-sans-serif,system-ui,sans-serif;overflow-wrap:anywhere;line-height:1.5;min-width:0}.firstreply-section :is(a,button,input,textarea,summary,select):focus-visible{outline:3px solid var(--color-ring);outline-offset:3px}.firstreply-section :is(a,button,summary){min-height:44px}.firstreply-section a{align-content:center}.firstreply-section img{max-width:100%}.firstreply-section svg{flex-shrink:0}.firstreply-section .firstreply-gradient-text{color:var(--color-primary)}.firstreply-section .firstreply-wave-bar{background:var(--color-primary)}.firstreply-section :is(.firstreply-message-in,.firstreply-message-out){opacity:1}@media(prefers-reduced-motion:reduce){.firstreply-section *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";

export default function FirstReplyProductSuite({ className = '', }: {className?: string} = {}) {
 return <div lang={"en"} data-firstreply-section="product-suite" className={cn('firstreply-section bg-background text-foreground ',className)}><style>{sectionCss}</style><SectionContent /></div>;
}
