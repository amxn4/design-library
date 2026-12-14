"use client";

import React, { useState, useEffect, useId, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { Slot } from '@radix-ui/react-slot';
import { ArrowRight } from 'lucide-react';

// Source: components/landing/WhatomateSections.tsx, WhatomateSections section 9.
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

return (<section id="voice-agent-cta" className="border-t border-border bg-muted/20 py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className={`relative overflow-hidden rounded-2xl border border-border bg-card p-6 text-center shadow-xl md:p-12 ${reveal}`}>
            <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.24em] text-primary">{"Premium voice agents"}</p>
              <h2 className="mx-auto max-w-4xl text-3xl font-bold tracking-tight md:text-5xl">{"Give every serious inquiry a voice agent that sounds prepared, calm and ready to help."}</h2>
            <p className="mx-auto mt-4 max-w-3xl text-lg leading-8 text-muted-foreground">{"firstreply.nl can answer, qualify, call back, book appointments, summarize calls and hand your team a lead who already feels understood."}</p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="rounded-full">
                <Link href="https://firstreply.nl/sign-up">{"Launch my voice agent "}<ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <Link href="https://firstreply.nl/contact">{"Let us talk first"}</Link>
              </Button>
            </div>
            <div className="mx-auto mt-8 grid max-w-4xl gap-3 text-sm text-muted-foreground sm:grid-cols-2 lg:grid-cols-4">
              {["Inbound voice agent", "AI qualification", "Calendar appointments", "Human handoff"].map((item) => (
                <div key={item} className="rounded-full border border-border bg-background px-4 py-2">
                  {item}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>);
}

const sectionCss = ".firstreply-section{font-family:Manrope,ui-sans-serif,system-ui,sans-serif;overflow-wrap:anywhere;line-height:1.5;min-width:0}.firstreply-section :is(a,button,input,textarea,summary,select):focus-visible{outline:3px solid var(--color-ring);outline-offset:3px}.firstreply-section :is(a,button,summary){min-height:44px}.firstreply-section a{align-content:center}.firstreply-section img{max-width:100%}.firstreply-section svg{flex-shrink:0}.firstreply-section .firstreply-gradient-text{color:var(--color-primary)}.firstreply-section .firstreply-wave-bar{background:var(--color-primary)}.firstreply-section :is(.firstreply-message-in,.firstreply-message-out){opacity:1}@media(prefers-reduced-motion:reduce){.firstreply-section *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";

export default function FirstReplyVoiceCta({ className = '', }: {className?: string} = {}) {
 return <div lang={"en"} data-firstreply-section="voice-cta" className={cn('firstreply-section bg-background text-foreground ',className)}><style>{sectionCss}</style><SectionContent /></div>;
}
