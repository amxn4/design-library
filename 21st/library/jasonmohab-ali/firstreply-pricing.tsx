"use client";

import React, { useState, useEffect, useId, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { Slot } from '@radix-ui/react-slot';
import { CheckCircle2 } from 'lucide-react';

// Source: app/[locale]/(dashboard)/page.tsx, HomePage section 2.
// Isolated public UI; no customer data or application backend.
const messages: Record<string, any> = {
  "LandingPage": {
    "header": {
      "nav_features": "Features",
      "nav_how": "How it works",
      "nav_pricing": "Pricing",
      "nav_faq": "FAQ",
      "login": "Sign in",
      "cta": "Try for free",
      "mega_menus": [
        {
          "id": "whatsapp",
          "label": "WhatsApp agents",
          "href": "/whatsapp-agents",
          "eyebrow": "WhatsApp agents",
          "title": "Keep every WhatsApp inquiry warm.",
          "description": "firstreply.nl replies instantly, asks the right questions, and keeps every conversation moving until your team steps in.",
          "cta": "View WhatsApp agents",
          "items": [
            {
              "href": "/whatsapp-agents/direct-antwoord",
              "title": "Instant replies to every inquiry",
              "description": "New messages get a clear, human-sounding response right away.",
              "benefit": "Fewer drop-offs"
            },
            {
              "href": "/whatsapp-agents/kwalificatie",
              "title": "Qualification inside the chat",
              "description": "The agent asks about budget, intent, timing, and need.",
              "benefit": "Better sales context"
            },
            {
              "href": "/whatsapp-agents/omzetinbox",
              "title": "One revenue inbox",
              "description": "Messages, tags, notes, and status live together.",
              "benefit": "Calmer team work"
            },
            {
              "href": "/whatsapp-agents/automatische-opvolging",
              "title": "Automatic follow-up",
              "description": "Reminders, confirmations, and next steps keep running.",
              "benefit": "No conversation stalls"
            },
            {
              "href": "/whatsapp-agents/campagnereacties",
              "title": "Capture campaign replies",
              "description": "Campaign responses land directly in the same workflow.",
              "benefit": "More value from campaigns"
            },
            {
              "href": "/whatsapp-agents/menselijke-overdracht",
              "title": "Human handoff",
              "description": "Your team receives the summary, score, and best next step.",
              "benefit": "Faster professional takeover"
            }
          ]
        },
        {
          "id": "voice",
          "label": "Voice agents",
          "href": "/voice-agents",
          "eyebrow": "Voice agents",
          "title": "Let firstreply.nl answer, call back, and book meetings.",
          "description": "Voice agents follow up when customers prefer calling over typing, with recordings and summaries afterward.",
          "cta": "View voice agents",
          "items": [
            {
              "href": "/voice-agents/inkomende-gesprekken",
              "title": "Answer inbound calls",
              "description": "The agent greets customers and understands why they are calling.",
              "benefit": "Fewer missed calls"
            },
            {
              "href": "/voice-agents/automatisch-terugbellen",
              "title": "Automatic callbacks",
              "description": "Warm inquiries get follow-up without manual calling.",
              "benefit": "More contact moments"
            },
            {
              "href": "/voice-agents/natuurlijke-kwalificatie",
              "title": "Natural qualification",
              "description": "The agent asks calmly and captures what sales needs.",
              "benefit": "Better conversations"
            },
            {
              "href": "/voice-agents/afspraken-voorstellen",
              "title": "Suggest meeting times",
              "description": "firstreply.nl can propose times, confirm details, and route the booking.",
              "benefit": "More demos booked"
            },
            {
              "href": "/voice-agents/opnames-samenvattingen",
              "title": "Recordings and summaries",
              "description": "Calls stay available for handoff and coaching.",
              "benefit": "No lost context"
            },
            {
              "href": "/voice-agents/escaleren-team",
              "title": "Escalate to your team",
              "description": "When needed, the conversation moves to a human with context.",
              "benefit": "You stay in control"
            }
          ]
        },
        {
          "id": "api",
          "label": "API",
          "href": "/api-koppelingen",
          "eyebrow": "API and integrations",
          "title": "Connect firstreply.nl to your own systems.",
          "description": "Use APIs and webhooks to connect WhatsApp, voice, campaigns, CRM, and reporting.",
          "cta": "View API layer",
          "items": [
            {
              "href": "/api-koppelingen/webhooks",
              "title": "Event webhooks",
              "description": "Receive updates for messages, calls, bookings, and handoffs.",
              "benefit": "Realtime to your CRM"
            },
            {
              "href": "/api-koppelingen/crm-verkoopdata",
              "title": "Connect CRM and sales data",
              "description": "Send contacts, statuses, tags, and scores to your stack.",
              "benefit": "No data silos"
            },
            {
              "href": "/api-koppelingen/berichten-campagnes",
              "title": "Send messages and campaigns",
              "description": "Let external systems start WhatsApp actions or campaigns.",
              "benefit": "Automation without detours"
            },
            {
              "href": "/api-koppelingen/opnames-media",
              "title": "Manage recordings and media",
              "description": "Connect call recordings and media to your own storage.",
              "benefit": "Data stays with you"
            },
            {
              "href": "/api-koppelingen/teamroutering",
              "title": "Automate team routing",
              "description": "Route conversations by owner, language, stage, or urgency.",
              "benefit": "Faster handoff"
            },
            {
              "href": "/api-koppelingen/ontwikkelaarsdocumentatie",
              "title": "Developer documentation",
              "description": "Use clear endpoints, keys, and examples to connect quickly.",
              "benefit": "Go live faster"
            }
          ]
        }
      ],
      "mega": {
        "eyebrow": "All benefits",
        "title": "From missed inquiry to warm sales conversation.",
        "description": "firstreply.nl brings WhatsApp, call follow-up, AI qualification, campaigns, and team handoff into one calm workspace.",
        "cta": "View overview",
        "mobile_title": "Features and benefits",
        "items": [
          {
            "href": "#sales-line",
            "title": "Always answer first",
            "description": "Reply to new WhatsApp inquiries instantly, even outside office hours.",
            "benefit": "Fewer missed opportunities"
          },
          {
            "href": "#voice-agents",
            "title": "Voice agents for follow-up",
            "description": "Let firstreply.nl answer, call back, qualify, and suggest meeting times.",
            "benefit": "More meetings booked"
          },
          {
            "href": "#sales-line",
            "title": "AI qualifies with context",
            "description": "Capture budget, intent, urgency, and the best next step automatically.",
            "benefit": "Sales knows where to start"
          },
          {
            "href": "#shared-inbox",
            "title": "One revenue inbox for your team",
            "description": "Messages, tags, notes, recordings, and summaries stay together.",
            "benefit": "Less noise and duplicate work"
          },
          {
            "href": "#sales-flow-builder",
            "title": "Flows that keep following up",
            "description": "Build routes for reminders, handoff, campaigns, and call moments.",
            "benefit": "No inquiry goes cold"
          },
          {
            "href": "#product-suite",
            "title": "Campaigns and data connected",
            "description": "Connect campaign replies, CRM events, and customer moments to your existing systems.",
            "benefit": "Everything stays measurable"
          },
          {
            "href": "#recording",
            "title": "Recordings under your control",
            "description": "Store conversations and summaries in a place you trust.",
            "benefit": "More control and trust"
          }
        ]
      }
    },
    "hero": {
      "badge": "✨ Built for growing teams",
      "title_part1": "Sell more on WhatsApp,",
      "title_part2": "without hiring more people",
      "subtitle": "Let AI handle replies, qualify leads, and book meetings — 24/7. Turn your WhatsApp into a sales channel that never sleeps.",
      "cta_primary": "Start 14-day free trial",
      "cta_secondary": "See how it works",
      "trust_rating": "4.9 / 5 — 200+ teams",
      "trust_no_card": "No credit card required",
      "trust_setup": "Set up in 5 minutes"
    },
    "preview": {
      "url_bar": "firstreply.nl/dashboard",
      "inbox_title": "Inbox",
      "search_placeholder": "Search...",
      "status_online": "Online",
      "ai_badge": "AI AGENT",
      "ai_typing": "AI Agent is typing...",
      "chat_1_msg": "I'd like to schedule a demo",
      "chat_2_msg": "Thanks for the quick support!",
      "chat_3_msg": "Is the API available?",
      "chat_4_msg": "Sent an image",
      "demo_msg_1": "Hello! I saw your platform and I'm interested in automating our WhatsApp support.",
      "demo_msg_2": "Can it handle customer inquiries automatically?",
      "demo_ai_response": "Absolutely! Our AI Agent handles common questions, qualifies leads, and books appointments 24/7. Would you like a personalized demo?",
      "demo_msg_3": "Yes, that would be great!",
      "crm_funnel": "Funnel Stage",
      "crm_stage_negotiation": "Negotiation",
      "crm_tags": "Tags",
      "crm_tag_hot": "Hot Lead",
      "crm_tag_api": "WhatsApp API",
      "crm_actions": "Actions",
      "crm_action_assign": "Assign Agent",
      "crm_action_pause": "Pause AI"
    },
    "social_proof": {
      "trusted_by": "Built for teams that mean business",
      "for_agencies": "Agencies",
      "for_saas": "SaaS Teams",
      "for_services": "Service Businesses"
    },
    "features": {
      "title": "Everything you need to scale",
      "subtitle": "Powerful tools designed to help you automate conversations, close more deals, and delight your customers.",
      "card_flow_title": "Visual Flow Builder",
      "card_flow_desc": "Create complex automation flows with a drag-and-drop interface. Send messages, delays, and collect data automatically.",
      "card_ai_title": "AI Agents",
      "card_ai_desc": "Train AI agents to handle support queries, schedule appointments, and even send files using structured tools.",
      "card_inbox_title": "Centralized Inbox",
      "card_inbox_desc": "Manage all your WhatsApp conversations in one place with a Kanban view, tags, and team assignment.",
      "card_multi_title": "Multi-Device Support",
      "card_multi_desc": "Connect via WhatsApp Web (Baileys) or the official WhatsApp Business API (WABA) for stability.",
      "card_team_title": "Team Collaboration",
      "card_team_desc": "Invite your team, assign roles, and distribute chats automatically to ensure fast response times.",
      "card_campaigns_title": "Mass Campaigns",
      "card_campaigns_desc": "Broadcast messages to your contact list with one click. Ideal for promotions and updates."
    },
    "pricing": {
      "title": "Simple, transparent pricing",
      "subtitle": "Start free and scale as you grow. All plans include 14-day free trial.",
      "most_popular": "MOST POPULAR",
      "interval_month": "month",
      "interval_year": "year",
      "get_started": "Start Your Free Trial",
      "features": {
        "users": "{count} Users",
        "connections": "{count} WhatsApp Connections",
        "contacts": "{count} Contacts",
        "ai": "AI Agent Included",
        "flow": "Visual Flow Builder"
      }
    },
    "cta_final": {
      "title": "Ready to automate your WhatsApp?",
      "subtitle": "Join hundreds of businesses using firstreply.nl to deliver instant support and grow their sales.",
      "button": "Start Your Free Trial",
      "disclaimer": "14 days free. No credit card required."
    },
    "faq": {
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
    },
    "howItWorks": {
      "title": "Get Started in Minutes",
      "subtitle": "Up and running in 4 simple steps. No coding required.",
      "steps": [
        {
          "title": "Connect WhatsApp",
          "description": "Link your WhatsApp number using QR code or phone pairing."
        },
        {
          "title": "Import Contacts",
          "description": "Add contacts manually or import from CSV/Excel files."
        },
        {
          "title": "Create Automation",
          "description": "Build AI-powered flows or chatbot rules to handle messages."
        },
        {
          "title": "Start Sending",
          "description": "Send campaigns, automate responses, and manage conversations."
        }
      ]
    },
    "useCases": {
      "title": "Built for Your Industry",
      "subtitle": "See how businesses like yours use firstreply.nl to automate WhatsApp.",
      "items": [
        {
          "title": "E-commerce",
          "description": "Automate order updates, returns, and product recommendations.",
          "features": [
            "Order confirmations",
            "Delivery tracking",
            "Cart recovery",
            "Product catalog"
          ]
        },
        {
          "title": "Agencies",
          "description": "Manage multiple clients from one dashboard with team collaboration.",
          "features": [
            "Multi-client management",
            "Team assignment",
            "White-label ready",
            "Campaign automation"
          ]
        },
        {
          "title": "SaaS",
          "description": "Automate onboarding, support, and user engagement at scale.",
          "features": [
            "Onboarding flows",
            "Ticket automation",
            "Feature announcements",
            "User segmentation"
          ]
        },
        {
          "title": "Healthcare",
          "description": "Book appointments, send reminders, and handle patient queries.",
          "features": [
            "Appointment booking",
            "Patient reminders",
            "Prescription alerts",
            "Secure messaging"
          ]
        }
      ],
      "compliance_note": "Healthcare use case includes HIPAA-compliant features. All data is encrypted and stored securely."
    },
    "integrations": {
      "title": "Connects with Your Stack",
      "subtitle": "Integrate with the tools you already use. No complex setup required.",
      "items": [
        {
          "name": "WhatsApp",
          "description": "Web & Business API"
        },
        {
          "name": "Evolution API",
          "description": "Multi-device connection"
        },
        {
          "name": "Stripe",
          "description": "Payments & billing"
        },
        {
          "name": "OpenAI",
          "description": "AI-powered responses"
        },
        {
          "name": "Twilio",
          "description": "Voice calls & SMS"
        },
        {
          "name": "Google AI",
          "description": "Advanced AI models"
        }
      ]
    },
    "whyFirstReply": {
      "title": "Why Businesses Choose firstreply.nl",
      "subtitle": "See the difference before and after automating your WhatsApp.",
      "before": {
        "title": "Without firstreply.nl",
        "items": [
          "Manually replying to every message",
          "Missing leads outside business hours",
          "No visibility into team performance",
          "High cost per conversation",
          "Disconnected tools and data silos"
        ]
      },
      "after": {
        "title": "With firstreply.nl",
        "items": [
          "AI handles common questions 24/7",
          "Every lead captured and qualified instantly",
          "Real-time analytics and team dashboards",
          "Scalable automation at a fixed cost",
          "All-in-one platform for messaging, CRM & campaigns"
        ]
      }
    },
    "testimonials": {
      "title": "Everything Your Team Needs",
      "subtitle": "Built for agencies, service businesses and sales teams that want to turn WhatsApp into a managed sales channel.",
      "cap_1_title": "AI That Sounds Human",
      "cap_1_desc": "Train your AI agent on your products, policies and tone. It answers questions, qualifies leads and books meetings — automatically.",
      "cap_2_title": "One Inbox, Full Context",
      "cap_2_desc": "See every chat, contact detail, funnel stage and tag in one place. No switching between WhatsApp and spreadsheets.",
      "cap_3_title": "Automate the Repetitive",
      "cap_3_desc": "Build flows in minutes with drag-and-drop. Collect data, send updates and route conversations without writing a line of code.",
      "cap_4_title": "Your Data, Your Rules",
      "cap_4_desc": "Export all conversations anytime. GDPR-ready. You own your data and decide how long we keep it."
    },
    "trust": {
      "gdpr": "GDPR Ready",
      "gdpr_desc": "Data stored in EU, DPA available",
      "payments": "Secure Payments",
      "payments_desc": "Powered by Stripe, PCI compliant",
      "encryption": "Transport Encrypted",
      "encryption_desc": "Data in transit via TLS 1.2+",
      "your_data": "Your Data, Your Rules",
      "your_data_desc": "Export anytime. No selling of data."
    },
    "risk": {
      "title": "Try Risk-Free",
      "subtitle": "We believe you'll love firstreply.nl. If not, here's how we protect you.",
      "trial": {
        "title": "14-Day Free Trial",
        "desc": "No credit card required to start"
      },
      "cancel": {
        "title": "Cancel Anytime",
        "desc": "No lock-in, export your data first"
      },
      "export": {
        "title": "Full Data Export",
        "desc": "Download all conversations anytime"
      },
      "gdpr": {
        "title": "GDPR Ready",
        "desc": "DPA available on request"
      }
    },
    "footer": {
      "terms": "Terms",
      "privacy": "Privacy",
      "docs": "Docs",
      "contact": "Contact",
      "rights": "All rights reserved."
    }
  }
};
function translations(namespace: string) { const get = (key: string) => key.split('.').reduce((v: any,k) => v?.[k],messages[namespace]); const t = (key: string, values: Record<string,string|number> = {}) => String(get(key) ?? key).replace(/\{(\w+)\}/g,(_,name) => String(values[name] ?? '')); t.raw = get; return t; }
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
const t = translations("LandingPage"); const siteName = 'firstreply.nl';const plans = [{"name":"Free","slug":"gratis","description":"Try firstreply.nl with a WhatsApp workspace and the core inbox.","amount":0,"amountAnnual":0,"currency":"eur","trialDays":0,"maxUsers":1,"maxContacts":100,"maxInstances":1,"isAiEnabled":false,"isFlowBuilderEnabled":false,"isCampaignsEnabled":false,"isTemplatesEnabled":false,"isVoiceCallsEnabled":false,"id":1,"interval":"month","stripePriceId":"demo-plan-1"},{"name":"Starter","slug":"starter","description":"For small teams getting started with WhatsApp automation.","amount":2900,"amountAnnual":23300,"currency":"eur","trialDays":14,"maxUsers":3,"maxContacts":1000,"maxInstances":1,"isAiEnabled":false,"isFlowBuilderEnabled":true,"isCampaignsEnabled":false,"isTemplatesEnabled":true,"isVoiceCallsEnabled":false,"id":2,"interval":"month","stripePriceId":"demo-plan-2"},{"name":"Pro","slug":"pro","description":"For growing teams using AI, campaigns and advanced flows.","amount":7900,"amountAnnual":63500,"currency":"eur","trialDays":14,"maxUsers":10,"maxContacts":10000,"maxInstances":3,"isAiEnabled":true,"isFlowBuilderEnabled":true,"isCampaignsEnabled":true,"isTemplatesEnabled":true,"isVoiceCallsEnabled":true,"id":3,"interval":"month","stripePriceId":"demo-plan-3"},{"name":"Business","slug":"zakelijk","description":"For larger teams with voice agents and higher limits.","amount":19900,"amountAnnual":160000,"currency":"eur","trialDays":14,"maxUsers":100,"maxContacts":100000,"maxInstances":10,"isAiEnabled":true,"isFlowBuilderEnabled":true,"isCampaignsEnabled":true,"isTemplatesEnabled":true,"isVoiceCallsEnabled":true,"id":4,"interval":"month","stripePriceId":"demo-plan-4"}]; const priceFormatter = new Intl.NumberFormat("en-GB",{style:'currency',currency:'EUR',maximumFractionDigits:0});
return (<section id="pricing" className="py-24 bg-muted/30 border-t border-border scroll-mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">{t('pricing.title')}</h2>
            <p className="text-muted-foreground text-lg">
              {t('pricing.subtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {plans.map((plan, index) => {
              const isPopular = index === 1;
              return (
                <div
                  key={plan.id}
                  className={`relative flex flex-col p-8 rounded-2xl border bg-card transition-[color,background-color,border-color,box-shadow,transform] duration-300 hover:shadow-xl ${isPopular ? 'border-primary shadow-lg shadow-primary/10 md:scale-105 z-10' : 'border-border'}`}
                >
                  {isPopular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full shadow-sm">
                      {t('pricing.most_popular')}
                    </div>
                  )}
                  <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
                  <div className="flex items-baseline gap-1 mb-6">
                    <span className="text-4xl font-bold">{priceFormatter.format(plan.amount / 100)}</span>
                    <span className="text-muted-foreground">/{plan.interval === 'month' ? t('pricing.interval_month') : t('pricing.interval_year')}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-6 min-h-[40px]">{plan.description || "Perfect for getting started."}</p>

                  <ul className="space-y-3 mb-8 flex-1">
                    <li className="flex items-center text-sm gap-3">
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> {t('pricing.features.users', {count: plan.maxUsers})}
                    </li>
                    <li className="flex items-center text-sm gap-3">
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> {t('pricing.features.connections', {count: plan.maxInstances})}
                    </li>
                    <li className="flex items-center text-sm gap-3">
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> {t('pricing.features.contacts', {count: plan.maxContacts.toLocaleString()})}
                    </li>
                    {plan.isAiEnabled && (
                        <li className="flex items-center text-sm gap-3">
                            <CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> {t('pricing.features.ai')}
                        </li>
                    )}
                    {plan.isFlowBuilderEnabled && (
                        <li className="flex items-center text-sm gap-3">
                            <CheckCircle2 className="h-4 w-4 text-primary shrink-0" /> {t('pricing.features.flow')}
                        </li>
                    )}
                  </ul>

                  <Link href="https://firstreply.nl/pricing">
                    <Button
                        className={`w-full rounded-full h-11 text-sm font-semibold ${isPopular ? 'bg-primary hover:bg-primary/90' : 'bg-secondary hover:bg-secondary/80 text-foreground'}`}
                    >
                      {t('pricing.get_started')}
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>);
}

const sectionCss = ".firstreply-section{font-family:Manrope,ui-sans-serif,system-ui,sans-serif;overflow-wrap:anywhere;line-height:1.5;min-width:0}.firstreply-section :is(a,button,input,textarea,summary,select):focus-visible{outline:3px solid var(--color-ring);outline-offset:3px}.firstreply-section :is(a,button,summary){min-height:44px}.firstreply-section a{align-content:center}.firstreply-section img{max-width:100%}.firstreply-section svg{flex-shrink:0}.firstreply-section .firstreply-gradient-text{color:var(--color-primary)}.firstreply-section .firstreply-wave-bar{background:var(--color-primary)}.firstreply-section :is(.firstreply-message-in,.firstreply-message-out){opacity:1}@media(prefers-reduced-motion:reduce){.firstreply-section *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";

export default function FirstReplyPricing({ className = '', }: {className?: string} = {}) {
 return <div lang={"en"} data-firstreply-section="pricing" className={cn('firstreply-section bg-background text-foreground ',className)}><style>{sectionCss}</style><SectionContent /></div>;
}
