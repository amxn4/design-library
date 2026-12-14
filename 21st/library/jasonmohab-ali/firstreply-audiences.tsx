"use client";

import React, { useState, useEffect, useId, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

function cn(...values: (string | false | null | undefined)[]) { return twMerge(values.filter(Boolean).join(' ')); }

// Source: app/[locale]/(dashboard)/page.tsx, LogoCarousel.
// Isolated public UI; no customer data or application backend.
const messages: Record<string, any> = {
  "LandingPage.social_proof": {
    "trusted_by": "Built for teams that mean business",
    "for_agencies": "Agencies",
    "for_saas": "SaaS Teams",
    "for_services": "Service Businesses"
  }
};
function translations(namespace: string) { const get = (key: string) => key.split('.').reduce((v: any,k) => v?.[k],messages[namespace]); const t = (key: string, values: Record<string,string|number> = {}) => String(get(key) ?? key).replace(/\{(\w+)\}/g,(_,name) => String(values[name] ?? '')); t.raw = get; return t; }
function LogoCarouselClient() {
  const t = translations("LandingPage.social_proof");

  return (
      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-12 text-muted-foreground text-sm px-6">
        <span className="font-medium tracking-wide">{t('for_agencies')}</span>
        <span className="hidden sm:block w-px h-4 bg-border" />
        <span className="font-medium tracking-wide">{t('for_saas')}</span>
        <span className="hidden sm:block w-px h-4 bg-border" />
        <span className="font-medium tracking-wide">{t('for_services')}</span>
      </div>
  );
}

function SectionContent() {
  const t = translations("LandingPage.social_proof");
  return (
    <div className="w-full border-y border-border/40 bg-muted/20 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <p className="text-center text-sm font-medium text-muted-foreground uppercase tracking-widest">
          {t('trusted_by')}
        </p>
        <div className="mt-7">
          <LogoCarouselClient />
        </div>
      </div>
    </div>
  );
}

const sectionCss = ".firstreply-section{font-family:Manrope,ui-sans-serif,system-ui,sans-serif;overflow-wrap:anywhere;line-height:1.5;min-width:0}.firstreply-section :is(a,button,input,textarea,summary,select):focus-visible{outline:3px solid var(--color-ring);outline-offset:3px}.firstreply-section :is(a,button,summary){min-height:44px}.firstreply-section a{align-content:center}.firstreply-section img{max-width:100%}.firstreply-section svg{flex-shrink:0}.firstreply-section .firstreply-gradient-text{color:var(--color-primary)}.firstreply-section .firstreply-wave-bar{background:var(--color-primary)}.firstreply-section :is(.firstreply-message-in,.firstreply-message-out){opacity:1}@media(prefers-reduced-motion:reduce){.firstreply-section *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";

export default function FirstReplyAudiences({ className = '', }: {className?: string} = {}) {
 return <div lang={"en"} data-firstreply-section="audiences" className={cn('firstreply-section bg-background text-foreground ',className)}><style>{sectionCss}</style><SectionContent /></div>;
}
