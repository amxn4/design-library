"use client";

import React, { useState, useEffect, useId, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { ChevronDown } from 'lucide-react';

// Source: components/landing/FAQ.tsx, FAQ.
// Isolated public UI; no customer data or application backend.
const messages: Record<string, any> = {
  "LandingPage.faq": {
    "title": "Frequently Asked Questions",
    "subtitle": "Everything you need to know about firstreply.nl.",
    "items": [
      {
        "question": "How does the 14-day free trial work?",
        "answer": "You get full access to all Pro features for 14 days. No credit card required. After the trial, choose a plan that fits your needs or continue with the free tier."
      },
      {
        "question": "Do I need WhatsApp Business API?",
        "answer": "No, firstreply.nl works with both WhatsApp Web (free) and WhatsApp Business API. Start with WhatsApp Web to test, upgrade to API for production scale."
      },
      {
        "question": "Can I import my existing contacts?",
        "answer": "Yes! You can import contacts via CSV or directly through our API. Your data is protected with GDPR compliance and encrypted storage."
      },
      {
        "question": "Is my data secure?",
        "answer": "Absolutely. We use end-to-end encryption, GDPR-compliant data storage in Europe, and regular security audits. Your data is never shared with third parties."
      },
      {
        "question": "Can I cancel anytime?",
        "answer": "Yes, there are no long-term contracts. Cancel your subscription anytime from your dashboard. Your data can be exported before cancellation."
      },
      {
        "question": "What payment methods do you accept?",
        "answer": "We accept all major credit cards (Visa, Mastercard, American Express) through Stripe. Enterprise customers can pay via invoice."
      }
    ]
  }
};
function translations(namespace: string) { const get = (key: string) => key.split('.').reduce((v: any,k) => v?.[k],messages[namespace]); const t = (key: string, values: Record<string,string|number> = {}) => String(get(key) ?? key).replace(/\{(\w+)\}/g,(_,name) => String(values[name] ?? '')); t.raw = get; return t; }
function cn(...values: (string | false | null | undefined)[]) { return twMerge(values.filter(Boolean).join(' ')); }

function SectionContent() {
  const t = translations("LandingPage.faq");
  const prefix = useId();
  const items = t.raw('items') as Array<{ question: string; answer: string }>;
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq" className="py-24 bg-muted/30 border-t border-border scroll-mt-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">{t('title')}</h2>
          <p className="text-lg text-muted-foreground">{t('subtitle')}</p>
        </div>

        <div className="space-y-4">
          {items.map((item, index) => (
            <div
              key={index}
              className="bg-background rounded-xl border border-border overflow-hidden"
            >
              <button type="button" aria-expanded={openIndex === index} aria-controls={`${prefix}-${index}`}
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-muted/50 transition-colors"
              >
                <span className="font-medium pr-4">{item.question}</span>
                <ChevronDown
                  className={cn(
                    'h-5 w-5 text-muted-foreground shrink-0 transition-transform duration-200',
                    openIndex === index && 'rotate-180'
                  )}
                />
              </button>
              <div id={`${prefix}-${index}`}
                className={cn(
                  'px-6 pb-4 text-muted-foreground',
                  openIndex === index ? 'block' : 'hidden'
                )}
              >
                {item.answer}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const sectionCss = ".firstreply-section{font-family:Manrope,ui-sans-serif,system-ui,sans-serif;overflow-wrap:anywhere;line-height:1.5;min-width:0}.firstreply-section :is(a,button,input,textarea,summary,select):focus-visible{outline:3px solid var(--color-ring);outline-offset:3px}.firstreply-section :is(a,button,summary){min-height:44px}.firstreply-section a{align-content:center}.firstreply-section img{max-width:100%}.firstreply-section svg{flex-shrink:0}.firstreply-section .firstreply-gradient-text{color:var(--color-primary)}.firstreply-section .firstreply-wave-bar{background:var(--color-primary)}.firstreply-section :is(.firstreply-message-in,.firstreply-message-out){opacity:1}@media(prefers-reduced-motion:reduce){.firstreply-section *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";

export default function FirstReplyFaq({ className = '', }: {className?: string} = {}) {
 return <div lang={"en"} data-firstreply-section="faq" className={cn('firstreply-section bg-background text-foreground ',className)}><style>{sectionCss}</style><SectionContent /></div>;
}
