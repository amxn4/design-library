"use client";

import React, { useState, useEffect, useId, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { Slot } from '@radix-ui/react-slot';
import { ArrowRight, Zap, Users, Bot, Search, MoreVertical, Paperclip, Send, LayoutDashboard, Settings, Phone, PhoneCall, Inbox, Plus, Star, ShieldCheck, Sparkles, Workflow, CalendarCheck, TrendingUp, Gauge, Clock3 } from 'lucide-react';

// Source: app/[locale]/(dashboard)/page.tsx, HomePage section 1.
// Isolated public UI; no customer data or application backend.
const messages: Record<string, any> = {
  "LandingPage.preview": {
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

function Badge({className, variant, ...props}: React.ComponentProps<'span'> & {variant?: string}) { return <span {...props} className={cn('inline-flex items-center rounded-full border px-3 py-1 text-xs', className)} />; }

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

function Image({alt = '', ...props}: React.ComponentProps<'img'>) { return <img alt={alt} {...props} />; }

function DashboardPreview() {
  const t = translations("LandingPage.preview");
  const conversations = [
    { name: "Alice Freeman", msg: t('chat_1_msg'), time: "10:23", active: true, unread: 0, tone: 'bg-primary text-primary-foreground' },
    { name: "Tech Solutions", msg: t('chat_2_msg'), time: "09:45", active: false, unread: 2, tone: 'bg-sky-500 text-white' },
    { name: "John Doe", msg: t('chat_3_msg'), time: "Yesterday", active: false, unread: 0, tone: 'bg-amber-500 text-white' },
    { name: "Sarah Smith", msg: t('chat_4_msg'), time: "Yesterday", active: false, unread: 0, tone: 'bg-violet-500 text-white' },
  ];

  const quickStats = [
    { label: "Lead score", value: '92%', icon: Gauge },
    { label: "Booked demos", value: '18', icon: CalendarCheck },
    { label: "Response time", value: '4s', icon: Clock3 },
  ];

  return (
    <div className="relative mx-auto w-full max-w-7xl animate-in fade-in slide-in-from-bottom-8 duration-200 delay-200">
      <div className="firstreply-float-slow absolute -left-2 top-20 z-20 hidden w-56 rounded-xl border border-border/70 bg-background/90 p-4 text-left shadow-2xl backdrop-blur-xl xl:block">
        <div className="mb-3 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <PhoneCall className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-semibold">{"Call follow-up"}</p>
            <p className="text-xs text-muted-foreground">{"Call scheduled in the flow"}</p>
          </div>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div className="firstreply-progress h-full w-[76%] rounded-full bg-primary" />
        </div>
      </div>

      <div className="firstreply-float absolute -right-3 bottom-16 z-20 hidden w-64 rounded-xl border border-primary/20 bg-background/90 p-4 text-left shadow-2xl backdrop-blur-xl xl:block">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold">{"AI qualification"}</p>
            <p className="text-xs text-muted-foreground">{"Budget, intent, urgency"}</p>
          </div>
          <TrendingUp className="h-5 w-5 text-primary" />
        </div>
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          {['Warm', 'Demo', "Sales"].map((item) => (
            <span key={item} className="rounded-lg border border-border bg-muted/40 px-2 py-1.5 font-semibold">
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="relative overflow-hidden rounded-[1.75rem] border border-border/70 bg-background/90 shadow-2xl ring-1 ring-white/10 backdrop-blur-xl">
        <div className="absolute inset-0 bg-[linear-gradient(120deg,transparent_0%,rgba(34,197,94,.08)_38%,rgba(14,165,233,.08)_58%,transparent_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(128,128,128,.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(128,128,128,.08)_1px,transparent_1px)] bg-[size:28px_28px] opacity-40" />

        <div className="relative flex items-center justify-between border-b border-border/40 bg-background/70 px-4 py-3 backdrop-blur-md">
          <div className="flex gap-2">
            <div className="h-3 w-3 rounded-full bg-red-500/80" />
            <div className="h-3 w-3 rounded-full bg-yellow-500/80" />
            <div className="h-3 w-3 rounded-full bg-green-500/80" />
          </div>
          <div className="hidden h-7 w-1/3 min-w-64 items-center justify-center rounded-md border border-border/40 bg-background/70 text-xs font-mono text-muted-foreground sm:flex">
            {t('url_bar')}
          </div>
          <div className="w-10" />
        </div>

        <div className="relative grid min-h-[620px] bg-background/80 lg:grid-cols-[76px_320px_minmax(0,1fr)] xl:grid-cols-[76px_320px_minmax(0,1fr)_286px]">

          <div className="hidden border-r border-border/40 bg-card/60 py-6 sm:flex sm:flex-col sm:items-center sm:gap-6">
            <div className="h-10 w-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary">
              <Image src="https://cdn.21st.dev/assets/mirror/78/7898028bf33581e5cf657f642b947c492aa7ae2036f8773ab7ef7ec8dead5bab.png" alt="firstreply.nl" width={28} height={28} className="h-7 w-7 rounded-md" />
            </div>
            <div className="flex flex-col gap-4 mt-4 w-full px-3">
              <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center"><Inbox className="h-5 w-5" /></div>
              <div className="h-10 w-10 rounded-lg hover:bg-muted text-muted-foreground flex items-center justify-center transition-colors"><LayoutDashboard className="h-5 w-5" /></div>
              <div className="h-10 w-10 rounded-lg hover:bg-muted text-muted-foreground flex items-center justify-center transition-colors"><Users className="h-5 w-5" /></div>
              <div className="h-10 w-10 rounded-lg hover:bg-muted text-muted-foreground flex items-center justify-center transition-colors"><Zap className="h-5 w-5" /></div>
              <div className="h-10 w-10 rounded-lg hover:bg-muted text-muted-foreground flex items-center justify-center transition-colors"><Workflow className="h-5 w-5" /></div>
            </div>
            <div className="mt-auto h-10 w-10 rounded-full bg-muted border border-border" />
          </div>

          <div className="hidden border-r border-border/40 bg-background/60 backdrop-blur-sm md:flex md:flex-col">
            <div className="p-4 border-b border-border/40">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold">{t('inbox_title')}</h2>
                <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">Live</span>
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <div className="h-10 w-full rounded-lg border border-border bg-muted/30 pl-9 flex items-center text-sm text-muted-foreground">{t('search_placeholder')}</div>
              </div>
            </div>
            <div className="flex-1 overflow-hidden p-2 space-y-2">
              {conversations.map((chat, i) => (
                <div key={i} className={`p-3 rounded-xl flex gap-3 cursor-default transition-[color,background-color,border-color,box-shadow,transform] duration-300 ${chat.active ? 'bg-primary/5 border border-primary/10 shadow-sm' : 'hover:bg-muted/50 border border-transparent'}`}>
                  <div className="relative">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center text-xs font-bold ${chat.active ? chat.tone : 'bg-muted text-muted-foreground'}`}>
                      {chat.name.substring(0, 2).toUpperCase()}
                    </div>
                    {chat.active && <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-background"></div>}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-sm truncate">{chat.name}</span>
                      <span className="text-xs text-muted-foreground">{chat.time}</span>
                    </div>
                    <div className="flex justify-between items-center mt-0.5">
                      <span className="text-xs text-muted-foreground truncate max-w-[120px]">{chat.msg}</span>
                      {chat.unread > 0 && <span className="h-4 min-w-[16px] px-1 rounded-full bg-primary text-xs text-primary-foreground flex items-center justify-center font-bold">{chat.unread}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative flex min-w-0 flex-col bg-background">
            <div className="h-16 border-b border-border/40 flex items-center justify-between px-6 bg-background/80 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold">AF</div>
                <div>
                  <h3 className="font-semibold text-sm">Alice Freeman</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-xs text-muted-foreground">{t('status_online')}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <div className="h-8 w-8 rounded-full hover:bg-muted flex items-center justify-center"><Phone className="h-4 w-4 text-muted-foreground" /></div>
                <div className="h-8 w-8 rounded-full hover:bg-muted flex items-center justify-center"><MoreVertical className="h-4 w-4 text-muted-foreground" /></div>
              </div>
            </div>

            <div className="relative flex-1 overflow-hidden p-4 sm:p-6">
              <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-[0.03] dark:opacity-[0.05]"></div>
              <svg aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-28 hidden h-48 text-primary/25 lg:block" viewBox="0 0 620 200" fill="none">
                <path className="firstreply-dash-line" d="M8 150 C 160 42, 290 38, 410 106 S 560 172, 612 28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <path className="firstreply-dash-line-alt" d="M14 54 C 150 116, 288 148, 430 72 S 558 28, 612 128" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
              </svg>

              <div className="relative space-y-5">
                <div className="flex justify-start">
                  <div className="firstreply-message-in max-w-[82%] rounded-xl rounded-tl-sm bg-muted px-4 py-3 text-sm text-foreground shadow-sm">
                    {t('demo_msg_1')}
                    <span className="block text-xs text-muted-foreground mt-1 text-right">10:20</span>
                  </div>
                </div>

                <div className="flex justify-start">
                  <div className="firstreply-message-in max-w-[82%] rounded-xl rounded-tl-sm bg-muted px-4 py-3 text-sm text-foreground shadow-sm [animation-delay:160ms]">
                    {t('demo_msg_2')}
                    <span className="block text-xs text-muted-foreground mt-1 text-right">10:21</span>
                  </div>
                </div>

                <div className="flex justify-end">
                  <div className="firstreply-message-out relative max-w-[86%] rounded-xl rounded-tr-sm border border-primary/20 bg-primary/10 px-4 py-3 text-sm shadow-sm [animation-delay:320ms]">
                    <div className="flex items-center gap-1.5 mb-2 text-primary font-medium text-xs uppercase tracking-wide">
                      <Bot className="h-3 w-3" /> {t('ai_badge')}
                    </div>
                    {t('demo_ai_response')}
                    <span className="block text-xs text-primary mt-1 text-right">10:21</span>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {quickStats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                      <div
                        key={stat.label}
                        className="firstreply-float-subtle rounded-xl border border-border bg-background/90 p-3 text-left shadow-sm"
                        style={{ animationDelay: `${index * 160}ms` }}
                      >
                        <Icon className="mb-2 h-4 w-4 text-primary" />
                        <p className="text-xs text-muted-foreground">{stat.label}</p>
                        <p className="mt-1 text-lg font-bold">{stat.value}</p>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-start">
                  <div className="firstreply-message-in max-w-[82%] rounded-xl rounded-tl-sm bg-muted px-4 py-3 text-sm text-foreground shadow-sm [animation-delay:520ms]">
                    {t('demo_msg_3')}
                    <span className="block text-xs text-muted-foreground mt-1 text-right">10:23</span>
                  </div>
                </div>

                <div className="flex justify-center py-2">
                   <Badge variant="outline" className="bg-background/80 backdrop-blur text-xs text-muted-foreground font-normal shadow-sm">
                      <span className="mr-2 inline-flex h-2 w-2 rounded-full bg-primary animate-pulse" />
                      {t('ai_typing')}
                   </Badge>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-border/40 bg-background">
              <div className="flex items-center gap-3 bg-muted/30 p-2 rounded-xl border border-border/50">
                <Button aria-label={"Add (example)"} disabled variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary"><Plus className="h-5 w-5" /></Button>
                <div className="h-6 w-[1px] bg-border" />
                <input className="flex-1 bg-transparent border-none  text-sm placeholder:text-muted-foreground" placeholder={"Type a message or / for commands..."} />
                <Button aria-label={"Add attachment (example)"} disabled variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary"><Paperclip className="h-4 w-4" /></Button>
                <Button aria-label={"Send (example)"} disabled size="icon" className="h-8 w-8 rounded-lg"><Send className="h-4 w-4" /></Button>
              </div>
            </div>
          </div>

          <div className="hidden border-l border-border/40 bg-muted/5 p-5 xl:block">
             <div className="flex flex-col items-center mb-6">
                <div className="h-20 w-20 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 mb-3 flex items-center justify-center text-2xl font-bold text-primary">AF</div>
                <h3 className="font-bold text-lg">Alice Freeman</h3>
                <p className="text-sm text-muted-foreground">+1 (555) 012-3456</p>
             </div>

             <div className="space-y-6">
                <div>
                    <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">{t('crm_funnel')}</h4>
                    <div className="bg-background border border-border rounded-lg p-3 shadow-sm flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-yellow-500" />
                        <span className="text-sm font-medium">{t('crm_stage_negotiation')}</span>
                    </div>
                </div>

                <div>
                    <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">{t('crm_tags')}</h4>
                    <div className="flex flex-wrap gap-2">
                        <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">{t('crm_tag_hot')}</Badge>
                        <Badge variant="secondary" className="bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">{t('crm_tag_api')}</Badge>
                    </div>
                </div>

                <div>
                    <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">{t('crm_actions')}</h4>
                    <div className="space-y-2">
                        <Button variant="outline" className="w-full justify-start h-9 text-sm"><Settings className="h-4 w-4 mr-2" /> {t('crm_action_assign')}</Button>
                        <Button variant="outline" className="w-full justify-start h-9 text-sm"><Bot className="h-4 w-4 mr-2" /> {t('crm_action_pause')}</Button>
                    </div>
                </div>

                <div className="rounded-xl border border-border bg-background p-3">
                    <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{"Automation"}</span>
                        <Workflow className="h-4 w-4 text-primary" />
                    </div>
                    <div className="space-y-2 text-xs text-muted-foreground">
                      {["Qualify inquiry", "Book a demo", "Notify sales"].map((item) => (
                        <div key={item} className="flex items-center gap-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                          {item}
                        </div>
                      ))}
                    </div>
                </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function SectionContent() {
const t = translations("LandingPage"); const siteName = 'firstreply.nl';
return (<section className="relative overflow-hidden pt-12 pb-28 sm:pt-16 lg:pb-32">
        <div className="absolute inset-0 -z-20 bg-gradient-to-b from-background via-muted/45 to-background" />
        <div className="absolute inset-0 -z-10 h-full w-full bg-[linear-gradient(to_right,rgba(128,128,128,.09)_1px,transparent_1px),linear-gradient(to_bottom,rgba(128,128,128,.09)_1px,transparent_1px)] bg-[size:28px_28px] [mask-image:linear-gradient(to_bottom,black,transparent_82%)]"></div>
        <div className="firstreply-hero-beam absolute inset-x-0 top-0 -z-10 h-80" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="mx-auto flex max-w-4xl flex-col items-center">
            <Badge variant="secondary" className="mb-6 px-4 py-1.5 rounded-full text-sm border-primary/20 bg-background/75 text-primary font-medium shadow-sm backdrop-blur animate-in fade-in zoom-in duration-500">
              <span className="mr-2 inline-flex h-2 w-2 rounded-full bg-primary animate-pulse" />
              {t('hero.badge')}
            </Badge>

            <h1 className="text-4xl font-bold tracking-tight text-foreground mb-6 sm:text-6xl md:text-7xl max-w-4xl mx-auto leading-[1.04]">
              {t('hero.title_part1')} <br className="hidden md:block" />
              <span className="firstreply-gradient-text">
                {t('hero.title_part2')}
              </span>
            </h1>

            <p className="text-lg text-zinc-600 dark:text-zinc-300 mb-9 max-w-2xl mx-auto leading-8 md:text-xl">
              {t('hero.subtitle')}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-6 animate-in fade-in slide-in-from-bottom-4 duration-200 delay-200">
              <Link href="https://firstreply.nl/sign-up">
                <Button size="lg" className="rounded-full px-8 h-12 text-base shadow-primary/25 shadow-lg hover:shadow-primary/40 transition-[color,background-color,border-color,box-shadow,transform] hover:-translate-y-0.5">
                  {t('hero.cta_primary')} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="https://firstreply.nl/#sales-line">
                <Button variant="outline" size="lg" className="rounded-full px-8 h-12 text-base backdrop-blur-sm bg-background/70 hover:-translate-y-0.5 transition-[color,background-color,border-color,box-shadow,transform]">
                  {t('hero.cta_secondary')}
                </Button>
              </Link>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 mb-14 text-sm text-muted-foreground animate-in fade-in duration-200 delay-300">
              <div className="flex items-center gap-1.5">
                <div className="flex">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-yellow-500 text-yellow-500" />
                  ))}
                </div>
                <span className="font-medium">{t('hero.trust_rating')}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-primary" />
                <span>{t('hero.trust_no_card')}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-primary" />
                <span>{t('hero.trust_setup')}</span>
              </div>
            </div>
          </div>

          <DashboardPreview />
        </div>
      </section>);
}

const sectionCss = ".firstreply-section{font-family:Manrope,ui-sans-serif,system-ui,sans-serif;overflow-wrap:anywhere;line-height:1.5;min-width:0}.firstreply-section :is(a,button,input,textarea,summary,select):focus-visible{outline:3px solid var(--color-ring);outline-offset:3px}.firstreply-section :is(a,button,summary){min-height:44px}.firstreply-section a{align-content:center}.firstreply-section img{max-width:100%}.firstreply-section svg{flex-shrink:0}.firstreply-section .firstreply-gradient-text{color:var(--color-primary)}.firstreply-section .firstreply-wave-bar{background:var(--color-primary)}.firstreply-section :is(.firstreply-message-in,.firstreply-message-out){opacity:1}@media(prefers-reduced-motion:reduce){.firstreply-section *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";

export default function FirstReplyHero({ className = '', }: {className?: string} = {}) {
 return <div lang={"en"} data-firstreply-section="hero" className={cn('firstreply-section bg-background text-foreground ',className)}><style>{sectionCss}</style><SectionContent /></div>;
}
