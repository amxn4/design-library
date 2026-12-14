"use client";

import React, { useState, useEffect, useId, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { Slot } from '@radix-ui/react-slot';
import { ArrowRight, Inbox, Users } from 'lucide-react';

// Source: components/landing/WhatomateSections.tsx, WhatomateSections section 4.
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

const inboxRelief = [
  "AI handles first replies, common questions, qualification, reminders and customer routing",
  "Team members see the full story: messages, calls, tags, notes and summaries",
  "Quick replies keep the conversation moving and sound human",
  "Campaign replies arrive in the same place as everyday customer conversations",
  "Call recordings and summaries make coaching and handoffs easier",
  "Webhooks keep your CRM, billing and operational tools in sync",
];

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

function InboxMockup() {
  return (
    <CleanBrowserFrame label={"firstreply.nl/revenue-inbox"}>
      <div className="grid min-h-[500px] md:grid-cols-[42%_58%]">
        <div className="border-r border-border/60 bg-muted/10 p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{"Revenue inbox"}</p>
              <p className="font-semibold">{"Interested prospects"}</p>
            </div>
            <Inbox className="h-5 w-5 text-primary" />
          </div>
          <div className="space-y-3">
            {[
              ['Alice Freeman', "Wants to switch this week", 'Warm'],
              ['TechBuild Inc', "Asked about API pricing", 'Demo'],
              ['Diana Morales', "Missed call recovered", "Call"],
            ].map(([name, detail, tag]) => (
              <div key={name} className="rounded-2xl border border-border bg-background p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">{name}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
                  </div>
                  <span className="rounded-full bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
                    {tag}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5">
          <div className="space-y-4">
            <div className="max-w-[82%] rounded-2xl rounded-tl-sm bg-muted p-3 text-sm">{"Can someone call me today? We are ready to switch."}<span className="mt-1 block text-right text-sm text-foreground">10:32</span>
            </div>
            <div className="ml-auto max-w-[86%] rounded-2xl rounded-tr-sm border border-primary/20 bg-primary/10 p-3 text-sm">{"Of course. I can help now and book a time with our team right away."}<span className="mt-1 block text-right text-sm text-foreground">10:32</span>
            </div>
            <div className="rounded-xl border border-border bg-background p-3">
              <p className="mb-2 text-xs font-semibold text-primary">{"AI summary"}</p>
              <p className="text-sm text-muted-foreground">{"Interested lead. Needs WhatsApp automation, call follow-up and a team inbox. Requested a demo this week."}</p>
            </div>
            <div className="rounded-xl bg-muted/50 p-3">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold">{"follow-up campaign"}</span>
                <span className="text-muted-foreground">{"2,847 / 3,500 sent"}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-background">
                <div className="h-full w-[81%] rounded-full bg-primary" />
              </div>
              <div className="mt-2 flex gap-4 text-xs text-muted-foreground">
                <span>{"94% delivered"}</span>
                <span>{"67% read"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </CleanBrowserFrame>
  );
}

function SectionContent() {

return (<section id="shared-inbox" className="border-y border-border bg-muted/20 py-24">
        <div className={`mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8 lg:items-center ${reveal}`}>
          <div>
              <SectionHeading
                eyebrow={"Clarity for your team"}
                title={"Give your team the clarity of one revenue inbox."}
                description={"Stop switching tools, guessing who owns an inquiry or losing context after a call. firstreply.nl gives your team a calmer queue and customers faster, more personal replies."}
              />
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {inboxRelief.map((feature) => (
                <li key={feature} className="flex gap-3 text-sm leading-6 text-muted-foreground">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  {feature}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Button asChild variant="outline" className="rounded-full">
                <Link href="https://firstreply.nl/sign-up">{"Bring clarity to my inbox "}<ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
          <InboxMockup />
        </div>
      </section>);
}

const sectionCss = ".firstreply-section{font-family:Manrope,ui-sans-serif,system-ui,sans-serif;overflow-wrap:anywhere;line-height:1.5;min-width:0}.firstreply-section :is(a,button,input,textarea,summary,select):focus-visible{outline:3px solid var(--color-ring);outline-offset:3px}.firstreply-section :is(a,button,summary){min-height:44px}.firstreply-section a{align-content:center}.firstreply-section img{max-width:100%}.firstreply-section svg{flex-shrink:0}.firstreply-section .firstreply-gradient-text{color:var(--color-primary)}.firstreply-section .firstreply-wave-bar{background:var(--color-primary)}.firstreply-section :is(.firstreply-message-in,.firstreply-message-out){opacity:1}@media(prefers-reduced-motion:reduce){.firstreply-section *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";

export default function FirstReplySharedInbox({ className = '', }: {className?: string} = {}) {
 return <div lang={"en"} data-firstreply-section="shared-inbox" className={cn('firstreply-section bg-background text-foreground ',className)}><style>{sectionCss}</style><SectionContent /></div>;
}
