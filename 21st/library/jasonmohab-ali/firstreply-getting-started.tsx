"use client";

import React, { useState, useEffect, useId, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { Slot } from '@radix-ui/react-slot';
import { ArrowRight, Server } from 'lucide-react';

// Source: components/landing/WhatomateSections.tsx, WhatomateSections section 8.
// Isolated public UI; no customer data or application backend.
const reveal = 'animate-in fade-in slide-in-from-bottom-4 duration-200';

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

return (<section id="get-started" className="py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className={`grid gap-8 rounded-2xl border border-border bg-card p-6 shadow-xl md:grid-cols-[0.95fr_1.05fr] md:p-10 md:items-center ${reveal}`}>
            <div>
              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.24em] text-primary">{"Get started"}</p>
              <h2 className="text-3xl font-bold tracking-tight md:text-5xl">{"Start with the next inquiry that would otherwise slip away."}</h2>
              <p className="mt-5 text-lg leading-8 text-muted-foreground">{"Connect WhatsApp, invite your team and let firstreply.nl ease the pressure on your inbox before the next lead goes cold."}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="rounded-full">
                  <Link href="https://firstreply.nl/sign-up">{"Get started with firstreply.nl "}<ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="rounded-full">
                  <Link href="https://firstreply.nl/docs">{"Read the documentation"}</Link>
                </Button>
              </div>
            </div>
            <div className="rounded-2xl border border-border bg-background p-5">
              <div className="mb-4 flex items-center gap-2 text-sm font-semibold">
                <Server className="h-5 w-5 text-primary" />{"firstreply-setup"}</div>
              <div className="space-y-3 font-mono text-sm">
                {[
                  ["# Connect WhatsApp", "1 business number"],
                  ["# Activate your AI sales agent", "Replies, qualification, scheduling"],
                  ["# Add call follow-up", "Calls, routing, recordings"],
                  ["# See your inbox become calmer", "Inquiries handled in one place"],
                ].map(([label, command]) => (
                  <div key={label} className="rounded-xl bg-muted/50 p-3">
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="mt-1 text-foreground">{command}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>);
}

const sectionCss = ".firstreply-section{font-family:Manrope,ui-sans-serif,system-ui,sans-serif;overflow-wrap:anywhere;line-height:1.5;min-width:0}.firstreply-section :is(a,button,input,textarea,summary,select):focus-visible{outline:3px solid var(--color-ring);outline-offset:3px}.firstreply-section :is(a,button,summary){min-height:44px}.firstreply-section a{align-content:center}.firstreply-section img{max-width:100%}.firstreply-section svg{flex-shrink:0}.firstreply-section .firstreply-gradient-text{color:var(--color-primary)}.firstreply-section .firstreply-wave-bar{background:var(--color-primary)}.firstreply-section :is(.firstreply-message-in,.firstreply-message-out){opacity:1}@media(prefers-reduced-motion:reduce){.firstreply-section *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";

export default function FirstReplyGettingStarted({ className = '', }: {className?: string} = {}) {
 return <div lang={"en"} data-firstreply-section="getting-started" className={cn('firstreply-section bg-background text-foreground ',className)}><style>{sectionCss}</style><SectionContent /></div>;
}
