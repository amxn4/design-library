"use client";

import React, { useState, useEffect, useId, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { Bot, BrainCircuit, CalendarCheck, Mic, PhoneCall, PhoneForwarded, TrendingUp, UserCheck, Zap } from 'lucide-react';

function cn(...values: (string | false | null | undefined)[]) { return twMerge(values.filter(Boolean).join(' ')); }

// Source: components/landing/WhatomateSections.tsx, WhatomateSections section 2.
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

const voiceAgentCards = [
  {
    title: "Answers when your team cannot",
    description:
      "firstreply.nl can answer, greet the customer, understand why they are calling and move the conversation forward before it becomes a missed opportunity.",
    icon: PhoneCall,
  },
  {
    title: "Qualifies without sounding cold",
    description:
      "The voice agent asks natural questions, captures what sales needs and keeps customers from feeling like they are filling out a form.",
    icon: Mic,
  },
  {
    title: "Schedules, routes or escalates",
    description:
      "When a prospect is ready, firstreply.nl can book an appointment, route the call to the right person or prepare a thoughtful follow-up.",
    icon: PhoneForwarded,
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

function VoiceAgentCockpit() {
  return (
    <CleanBrowserFrame label={"firstreply.nl/voice-agent"}>
      <div className="grid min-h-[460px] bg-background md:grid-cols-[72px_1fr]">
        <div className="hidden border-r border-border/60 bg-muted/10 p-4 md:block">
          <div className="mb-8 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Bot className="h-5 w-5" />
          </div>
          <div className="space-y-4 text-muted-foreground">
            {[PhoneCall, BrainCircuit, CalendarCheck, UserCheck].map((Icon, index) => (
              <div
                key={index}
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  index === 1 ? 'bg-primary/10 text-primary' : 'text-muted-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 md:p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{"Voice agent"}</p>
              <p className="font-semibold">{"Live qualification call"}</p>
            </div>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{"Speaking"}</span>
          </div>

          <div className="space-y-4">
            <div className="rounded-2xl border border-border bg-muted/20 p-4">
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  AF
                </div>
                <div>
                  <p className="text-sm font-semibold">Alice Freeman</p>
                  <p className="text-xs text-muted-foreground">{"Incoming call via WhatsApp"}</p>
                </div>
              </div>
              <p className="text-sm leading-6 text-muted-foreground">{"\"We need something that answers inquiries after hours and books appointments for our sales team.\""}</p>
              <div className="mt-4 flex h-9 items-center gap-1.5">
                {[28, 18, 34, 22, 40, 16, 30, 24, 36, 20, 32, 18].map((height, index) => (
                  <span
                    key={`${height}-${index}`}
                    className="firstreply-wave-bar w-1.5 rounded-full bg-primary/70"
                    style={{ height, animationDelay: `${index * 80}ms` }}
                  />
                ))}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                ["Lead score", '92%', TrendingUp],
                ["Intent", "Book a demo", CalendarCheck],
                ["Urgency", "This week", Zap],
              ].map(([label, value, Icon]) => {
                const TileIcon = Icon as typeof TrendingUp;
                return (
                  <div key={label as string} className="rounded-xl border border-border bg-background p-3">
                    <TileIcon className="mb-2 h-4 w-4 text-primary" />
                    <p className="text-xs text-muted-foreground">{label as string}</p>
                    <p className="mt-1 text-sm font-semibold">{value as string}</p>
                  </div>
                );
              })}
            </div>

            <div className="rounded-2xl border border-primary/20 bg-primary/10 p-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-primary">{"Best next step"}</p>
              <p className="text-sm font-semibold">{"Book a demo, tag as an interested lead and notify sales."}</p>
              <p className="mt-2 text-xs leading-5 text-foreground/80">{"firstreply.nl keeps the customer engaged and gives your team the full context before they join."}</p>
            </div>
          </div>
        </div>
      </div>
    </CleanBrowserFrame>
  );
}

function SectionContent() {

return (<section id="voice-agents" className="border-y border-border bg-muted/20 py-24 scroll-mt-20">
        <div className={`mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8 lg:items-center ${reveal}`}>
          <div>
            <SectionHeading
              eyebrow={"Voice agents"}
              title={"Let firstreply.nl answer, qualify and schedule while your team is busy."}
              description={"Some customers prefer a voice, a quick answer and a clear next step. firstreply.nl gives them that without keeping your team by the phone all day."}
            />
            <div className="mt-8 grid gap-4">
              {voiceAgentCards.map((card) => {
                const Icon = card.icon;
                return (
                  <div key={card.title} className={`flex gap-4 rounded-2xl border border-border bg-background p-5 ${cardMotion}`}>
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="font-semibold">{card.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-muted-foreground">{card.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <VoiceAgentCockpit />
        </div>
      </section>);
}

const sectionCss = ".firstreply-section{font-family:Manrope,ui-sans-serif,system-ui,sans-serif;overflow-wrap:anywhere;line-height:1.5;min-width:0}.firstreply-section :is(a,button,input,textarea,summary,select):focus-visible{outline:3px solid var(--color-ring);outline-offset:3px}.firstreply-section :is(a,button,summary){min-height:44px}.firstreply-section a{align-content:center}.firstreply-section img{max-width:100%}.firstreply-section svg{flex-shrink:0}.firstreply-section .firstreply-gradient-text{color:var(--color-primary)}.firstreply-section .firstreply-wave-bar{background:var(--color-primary)}.firstreply-section :is(.firstreply-message-in,.firstreply-message-out){opacity:1}@media(prefers-reduced-motion:reduce){.firstreply-section *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";

export default function FirstReplyVoiceAgents({ className = '', }: {className?: string} = {}) {
 return <div lang={"en"} data-firstreply-section="voice-agents" className={cn('firstreply-section bg-background text-foreground ',className)}><style>{sectionCss}</style><SectionContent /></div>;
}
