"use client";

import React, { useState, useEffect, useId, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';
import { Slot } from '@radix-ui/react-slot';
import { ArrowLeft, ArrowRight, BrainCircuit, CheckCircle2, Code2, Database, Inbox, MessageCircle, PhoneCall, ShieldCheck, Workflow } from 'lucide-react';

// Source: components/landing/ProductMarketingPage.tsx, ProductIndexPage section 1.
// Isolated public UI; no customer data or application backend.
type ProductStat = {
  value: string;
  label: string;
  description: string;
};

type ProductScenario = {
  title: string;
  description: string;
};

type ProductIntegration = {
  name: string;
  description: string;
};

type ProductFaq = {
  question: string;
  answer: string;
};

type ProductWorkspaceRow = {
  label: string;
  title: string;
  detail: string;
  status: string;
};

type ProductMenuItem = {
  slug: string;
  title: string;
  description: string;
  benefit: string;
  bullets: string[];
};

type ProductPage = {
  id: string;
  path: string;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  audience: string;
  primaryCta: string;
  secondaryCta: string;
  heroPoints: string[];
  steps: string[];
  metrics: ProductStat[];
  scenarios: ProductScenario[];
  integrations: ProductIntegration[];
  qualitySignals: string[];
  faq: ProductFaq[];
  workspaceRows: ProductWorkspaceRow[];
  items: ProductMenuItem[];
};

const productPages: ProductPage[] = [
  {
    "id": "whatsapp-agents",
    "path": "/whatsapp-agents",
    "label": "WhatsApp agents",
    "eyebrow": "WhatsApp agents",
    "title": "Keep every WhatsApp inquiry warm.",
    "description": "firstreply.nl replies instantly, asks the right questions, and keeps every conversation moving until your team steps in.",
    "audience": "For sales teams handling a high volume of inquiries, replies and follow-ups on WhatsApp.",
    "primaryCta": "Get started with WhatsApp agents",
    "secondaryCta": "Explore all features",
    "heroPoints": [
      "Instant replies outside business hours",
      "Qualification that feels like a conversation",
      "Handoff to sales with context"
    ],
    "steps": [
      "A customer sends a message or responds to a campaign.",
      "The WhatsApp agent replies instantly and asks follow-up questions.",
      "firstreply.nl tags, scores and summarizes the conversation.",
      "Your team takes over with the right context."
    ],
    "metrics": [
      {
        "value": "24/7",
        "label": "Always responsive",
        "description": "New WhatsApp messages receive a helpful reply, even outside business hours."
      },
      {
        "value": "4 steps",
        "label": "From message to follow-up",
        "description": "Replies, qualification, summaries and handoffs come together in one flow."
      },
      {
        "value": "1 inbox",
        "label": "Clarity for your team",
        "description": "Conversations, tags, status and ownership stay visible in one place."
      }
    ],
    "scenarios": [
      {
        "title": "New lead from an ad",
        "description": "firstreply.nl responds immediately, explores the customer's needs and prepares interested leads for sales."
      },
      {
        "title": "A customer asks a quick question",
        "description": "Common questions get clear answers without constantly interrupting your team."
      },
      {
        "title": "A conversation goes quiet",
        "description": "The agent schedules a friendly reminder and pauses when a team member takes over."
      }
    ],
    "integrations": [
      {
        "name": "WhatsApp Cloud API",
        "description": "For official Meta integrations and messaging at scale."
      },
      {
        "name": "Evolution API",
        "description": "For teams that want to keep using their existing WhatsApp instances."
      },
      {
        "name": "CRM",
        "description": "Contacts, tags and scores flow into your sales process."
      },
      {
        "name": "Campaigns",
        "description": "Replies to bulk messages enter the same workflow."
      },
      {
        "name": "Team inbox",
        "description": "Team members take over with context, notes and status."
      },
      {
        "name": "Webhooks",
        "description": "External tools receive real-time updates about key events."
      }
    ],
    "qualitySignals": [
      "Human handoff with a summary and score.",
      "Automatic follow-up stops when your team takes over the conversation.",
      "Replies follow your brand voice and rules."
    ],
    "faq": [
      {
        "question": "Can my team still reply themselves?",
        "answer": "Yes. The agent prepares the conversation and can pause automatically when a team member takes over."
      },
      {
        "question": "Does this work with existing WhatsApp accounts?",
        "answer": "firstreply.nl supports both official Meta connections and setups such as Evolution API, depending on your configuration."
      },
      {
        "question": "Can I customize replies for each campaign?",
        "answer": "Yes. Tags, context and rules let you handle campaign questions differently from support inquiries."
      }
    ],
    "workspaceRows": [
      {
        "label": "New message",
        "title": "Campaign inquiry",
        "detail": "A customer asks about pricing, availability and delivery times.",
        "status": "Reply ready"
      },
      {
        "label": "Qualification",
        "title": "High intent",
        "detail": "Budget, timing and needs are gathered through a natural conversation.",
        "status": "Score 82"
      },
      {
        "label": "Handoff",
        "title": "Sales gets the context",
        "detail": "A summary, tags and suggested next step are ready.",
        "status": "Team action"
      }
    ],
    "items": [
      {
        "slug": "direct-antwoord",
        "title": "Instant replies to every inquiry",
        "description": "New messages get a clear, human-sounding response right away.",
        "benefit": "Fewer drop-offs",
        "bullets": [
          "Replies as soon as a WhatsApp message arrives.",
          "Keeps the tone calm, clear and naturally human.",
          "Answers common questions without a wait.",
          "Turns interest into an immediate next step."
        ]
      },
      {
        "slug": "kwalificatie",
        "title": "Qualification inside the chat",
        "description": "The agent asks about budget, intent, timing, and need.",
        "benefit": "Better sales context",
        "bullets": [
          "Asks only what is needed to understand the inquiry.",
          "Recognizes urgency, purchase intent and objections.",
          "Adds a score and tags to the conversation.",
          "Prepares sales without extra manual work."
        ]
      },
      {
        "slug": "omzetinbox",
        "title": "One revenue inbox",
        "description": "Messages, tags, notes, and status live together.",
        "benefit": "Calmer team work",
        "bullets": [
          "All active conversations in one place.",
          "Team members can see the owner, status and next step.",
          "No more scattered screenshots or spreadsheets.",
          "Conversations stay easy to find for follow-up."
        ]
      },
      {
        "slug": "automatische-opvolging",
        "title": "Automatic follow-up",
        "description": "Reminders, confirmations, and next steps keep running.",
        "benefit": "No conversation stalls",
        "bullets": [
          "Sends reminders when someone does not reply.",
          "Confirms appointments and gathers missing details.",
          "Pauses when a team member takes over.",
          "Keeps interested leads engaged without adding pressure to your team."
        ]
      },
      {
        "slug": "campagnereacties",
        "title": "Capture campaign replies",
        "description": "Campaign responses land directly in the same workflow.",
        "benefit": "More value from campaigns",
        "bullets": [
          "Handles replies to bulk messages and promotions.",
          "Separates interested prospects from general inquiries.",
          "Automatically qualifies interested contacts.",
          "Routes the most promising replies to follow-up."
        ]
      },
      {
        "slug": "menselijke-overdracht",
        "title": "Human handoff",
        "description": "Your team receives the summary, score, and best next step.",
        "benefit": "Faster professional takeover",
        "bullets": [
          "Hands over with conversation context and customer needs.",
          "Shows which questions have already been asked and answered.",
          "Gives sales the best next action.",
          "Saves customers from having to repeat themselves."
        ]
      }
    ]
  },
  {
    "id": "voice-agents",
    "path": "/voice-agents",
    "label": "Voice agents",
    "eyebrow": "Voice agents",
    "title": "Let firstreply.nl answer, call back, and book meetings.",
    "description": "Voice agents follow up when customers prefer calling over typing, with recordings and summaries afterward.",
    "audience": "For teams that want to answer calls, call back and keep clear records.",
    "primaryCta": "Get started with voice agents",
    "secondaryCta": "Explore all voice features",
    "heroPoints": [
      "Answers incoming calls",
      "Calls interested leads back",
      "Summarizes every call for your team"
    ],
    "steps": [
      "A customer calls or requests a callback.",
      "The voice agent holds a natural conversation.",
      "firstreply.nl captures intent, urgency and appointment preferences.",
      "Your team receives a recording, summary and next step."
    ],
    "metrics": [
      {
        "value": "Always",
        "label": "Available when you are busy",
        "description": "The voice agent handles calls when your team is busy or unavailable."
      },
      {
        "value": "1 minute",
        "label": "To a useful summary",
        "description": "After the call, intent, urgency and the next step are clearly recorded."
      },
      {
        "value": "Live",
        "label": "Test in your browser",
        "description": "Agents can be tested safely in the browser before going live."
      }
    ],
    "scenarios": [
      {
        "title": "Incoming call during peak hours",
        "description": "The agent answers, identifies the reason for the call and prepares the right follow-up."
      },
      {
        "title": "Call an interested lead back",
        "description": "firstreply.nl calls an interested lead back while sales focuses on the most promising conversations."
      },
      {
        "title": "Schedule or confirm an appointment",
        "description": "The agent gathers details, suggests a time and gives your team a clear next step."
      }
    ],
    "integrations": [
      {
        "name": "Twilio",
        "description": "For phone numbers, inbound calls and outbound follow-up."
      },
      {
        "name": "Realtime bridge",
        "description": "For live audio streams to the agent runtime."
      },
      {
        "name": "OpenAI Realtime",
        "description": "For natural conversations with low latency."
      },
      {
        "name": "Knowledge base",
        "description": "Agents use established context, files and business rules."
      },
      {
        "name": "CRM",
        "description": "Calls, summaries and appointments are linked to contacts."
      },
      {
        "name": "Reporting",
        "description": "Runs, errors, credits and performance remain measurable."
      }
    ],
    "qualitySignals": [
      "Make a browser test call before publishing an agent.",
      "Clear setup status when Twilio, the bridge or real-time configuration is missing.",
      "The recording, transcript and summary stay linked to the run."
    ],
    "faq": [
      {
        "question": "Can I test the agent without a real phone number?",
        "answer": "Yes. The browser test lets you safely validate the voice, prompt, workflow and transcript first."
      },
      {
        "question": "What happens if the phone configuration is missing?",
        "answer": "The interface should show setup status rather than fail silently, so you can see exactly what is missing."
      },
      {
        "question": "Can a person take over the call?",
        "answer": "Yes. The workflow can escalate, giving the team the transcript, summary and reason for the handoff."
      }
    ],
    "workspaceRows": [
      {
        "label": "Inbound",
        "title": "A customer calls with a question",
        "detail": "The agent greets the caller, asks follow-up questions and identifies urgency.",
        "status": "Live call"
      },
      {
        "label": "Workflow",
        "title": "Appointment flow active",
        "detail": "The main question, contact details and preferred next step are gathered.",
        "status": "Published"
      },
      {
        "label": "After the call",
        "title": "Transcript and summary",
        "detail": "Sales can see intent, objections, the recording and a recommended next step.",
        "status": "Ready"
      }
    ],
    "items": [
      {
        "slug": "inkomende-gesprekken",
        "title": "Answer inbound calls",
        "description": "The agent greets customers and understands why they are calling.",
        "benefit": "Fewer missed calls",
        "bullets": [
          "Answers when your team is busy.",
          "Greets customers in a calm, professional tone.",
          "Identifies the reason for the call.",
          "Turns the conversation into actionable follow-up."
        ]
      },
      {
        "slug": "automatisch-terugbellen",
        "title": "Automatic callbacks",
        "description": "Warm inquiries get follow-up without manual calling.",
        "benefit": "More contact moments",
        "bullets": [
          "Calls back when intent is high.",
          "Prevents interested leads from going cold.",
          "Uses the same customer context as WhatsApp.",
          "Keeps sales focused on the most promising conversations."
        ]
      },
      {
        "slug": "natuurlijke-kwalificatie",
        "title": "Natural qualification",
        "description": "The agent asks calmly and captures what sales needs.",
        "benefit": "Better conversations",
        "bullets": [
          "Sounds like a conversation, not a phone menu or form.",
          "Asks about needs, timing and objections.",
          "Records answers in a structured format.",
          "Gives sales a clear starting point."
        ]
      },
      {
        "slug": "afspraken-voorstellen",
        "title": "Suggest meeting times",
        "description": "firstreply.nl can propose times, confirm details, and route the booking.",
        "benefit": "More demos booked",
        "bullets": [
          "Suggests suitable times based on availability.",
          "Confirms the date, time and contact details.",
          "Prepares the appointment for your team.",
          "Reduces back-and-forth messages."
        ]
      },
      {
        "slug": "opnames-samenvattingen",
        "title": "Recordings and summaries",
        "description": "Calls stay available for handoff and coaching.",
        "benefit": "No lost context",
        "bullets": [
          "Stores important calls securely.",
          "Creates a concise summary afterward.",
          "Helps with coaching, reviews and handoffs.",
          "Gives your team the full context."
        ]
      },
      {
        "slug": "escaleren-team",
        "title": "Escalate to your team",
        "description": "When needed, the conversation moves to a human with context.",
        "benefit": "You stay in control",
        "bullets": [
          "Recognizes when a person is needed.",
          "Routes to the right person or department.",
          "Includes the transcript and summary.",
          "Keeps sensitive moments under human control."
        ]
      }
    ]
  },
  {
    "id": "api-koppelingen",
    "path": "/api-koppelingen",
    "label": "API integrations",
    "eyebrow": "API and integrations",
    "title": "Connect firstreply.nl to your own systems.",
    "description": "Use APIs and webhooks to connect WhatsApp, voice, campaigns, CRM, and reporting.",
    "audience": "For teams connecting firstreply.nl to their CRM, dashboards, workflows and custom tools.",
    "primaryCta": "Explore the API",
    "secondaryCta": "Explore all integrations",
    "heroPoints": [
      "Real-time webhooks to your CRM",
      "Connect messages, campaigns and contacts",
      "Keep control of recordings and media"
    ],
    "steps": [
      "firstreply.nl captures a customer interaction through WhatsApp, voice or a campaign.",
      "The API sends events to your systems.",
      "Your CRM or workflow tool updates the status and owner.",
      "Your team has one current view of the customer."
    ],
    "metrics": [
      {
        "value": "Realtime",
        "label": "Events for your stack",
        "description": "Webhooks update external systems whenever conversations or statuses change."
      },
      {
        "value": "1 API",
        "label": "WhatsApp, voice and campaigns",
        "description": "Messages, runs, contacts and campaign actions share a consistent integration layer."
      },
      {
        "value": "Masked",
        "label": "No secrets in the UI",
        "description": "Keys and gateway details are masked and handled securely."
      }
    ],
    "scenarios": [
      {
        "title": "Update your CRM automatically",
        "description": "New contacts, tags, scores and handoffs are sent to your sales stack."
      },
      {
        "title": "Launch a campaign from your own system",
        "description": "An external trigger can start a message or campaign flow without manual exports."
      },
      {
        "title": "Centralize reporting",
        "description": "Conversations, runs, credits and status updates can feed BI tools or internal dashboards."
      }
    ],
    "integrations": [
      {
        "name": "REST API",
        "description": "Use endpoints for messages, campaigns, templates and usage."
      },
      {
        "name": "Webhooks",
        "description": "Receive events for conversations, handoffs and campaign progress."
      },
      {
        "name": "API keys",
        "description": "Use team-scoped keys and limited response data."
      },
      {
        "name": "CRM",
        "description": "Sync contacts, funnel stages and sales notes back to your systems."
      },
      {
        "name": "Data warehouse",
        "description": "Send summaries and status data to your reporting tools."
      },
      {
        "name": "Custom workflows",
        "description": "Let internal tools start actions or change statuses."
      }
    ],
    "qualitySignals": [
      "API keys are not shown again in plain text.",
      "CORS and allowed origins should be explicitly configured for each production environment.",
      "Webhooks and integrations show status without exposing secrets."
    ],
    "faq": [
      {
        "question": "Can I use just the API integrations without the full UI?",
        "answer": "Yes. You can use firstreply.nl as an integration layer for messages, campaigns, events and reporting."
      },
      {
        "question": "Are API keys displayed securely?",
        "answer": "New keys are shown only once; lists show safe metadata such as the name and prefix."
      },
      {
        "question": "Can I separate webhooks by team or process?",
        "answer": "Yes. Events are designed to stay connected to team context, permissions and the relevant customer interaction."
      }
    ],
    "workspaceRows": [
      {
        "label": "Event",
        "title": "conversation.updated",
        "detail": "The conversation received a score, owner and next step.",
        "status": "Webhook sent"
      },
      {
        "label": "API key",
        "title": "Team integration active",
        "detail": "The key prefix is visible; the raw secret stays hidden.",
        "status": "Secure"
      },
      {
        "label": "CRM",
        "title": "Contact status updated",
        "detail": "Tags, the summary and the funnel stage have been sent.",
        "status": "Synced"
      }
    ],
    "items": [
      {
        "slug": "webhooks",
        "title": "Event webhooks",
        "description": "Receive updates for messages, calls, bookings, and handoffs.",
        "benefit": "Realtime to your CRM",
        "bullets": [
          "Receive events when conversations change.",
          "Forward appointments, scores and handoffs.",
          "Keep external systems up to date immediately.",
          "Avoid manual exports and disconnected updates."
        ]
      },
      {
        "slug": "crm-verkoopdata",
        "title": "Connect CRM and sales data",
        "description": "Send contacts, statuses, tags, and scores to your stack.",
        "benefit": "No data silos",
        "bullets": [
          "Keep CRM contacts in sync with firstreply.nl.",
          "Use tags and scores in sales reporting.",
          "Connect funnel stages to external dashboards.",
          "Work with one shared source of customer data."
        ]
      },
      {
        "slug": "berichten-campagnes",
        "title": "Send messages and campaigns",
        "description": "Let external systems start WhatsApp actions or campaigns.",
        "benefit": "Automation without detours",
        "bullets": [
          "Send messages from your own workflows.",
          "Trigger campaign follow-up based on external actions.",
          "Use firstreply.nl as a WhatsApp layer on top of your existing stack.",
          "Keep control of timing and audiences."
        ]
      },
      {
        "slug": "opnames-media",
        "title": "Manage recordings and media",
        "description": "Connect call recordings and media to your own storage.",
        "benefit": "Data stays with you",
        "bullets": [
          "Keep recordings in storage you trust.",
          "Link media to customer records.",
          "Use summaries for coaching and documentation.",
          "Choose how long data is retained."
        ]
      },
      {
        "slug": "teamroutering",
        "title": "Automate team routing",
        "description": "Route conversations by owner, language, stage, or urgency.",
        "benefit": "Faster handoff",
        "bullets": [
          "Route conversations to the right team member.",
          "Use urgency, language or stage as a routing rule.",
          "Avoid queues without an owner.",
          "Give teams clear responsibilities."
        ]
      },
      {
        "slug": "ontwikkelaarsdocumentatie",
        "title": "Developer documentation",
        "description": "Use clear endpoints, keys, and examples to connect quickly.",
        "benefit": "Go live faster",
        "bullets": [
          "Work with clear API examples.",
          "Use keys and permissions for each team.",
          "Test endpoints without unnecessary setup.",
          "Build reliable integrations faster."
        ]
      }
    ]
  }
];

function channelLabel(page: ProductPage) {
  if (page.id === 'voice-agents') return "call";
  if (page.id === 'api-koppelingen') return 'event';
  return "message";
}

function detailFlow(page: ProductPage, item: ProductMenuItem) {
  const channel = channelLabel(page);
  return [
    {
      title: `Trigger: ${item.title}`,
      description: `firstreply.nl identifies the customer interaction for this ${channel} and immediately uses the right context.`,
    },
    {
      title: "The agent handles the core task",
      description: item.bullets[0] ?? item.description,
    },
    {
      title: "Context is captured",
      description: item.bullets[1] ?? "Important details, intent and the next step are saved.",
    },
    {
      title: "Your team receives a clear handoff",
      description: item.bullets[2] ?? "The right team member sees what happened and the best next step.",
    },
  ];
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

const itemIcons = [MessageCircle, PhoneCall, BrainCircuit, Inbox, Workflow, Database, Code2, ShieldCheck];

const accentClasses = [
  'bg-primary/10 text-primary border-primary/20',
  'bg-sky-500/10 text-sky-700 border-sky-500/20 dark:text-sky-300',
  'bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-300',
];

function ProductWorkspacePreview({ page }: { page: ProductPage }) {
  return (
    <div className="border border-border bg-card shadow-2xl shadow-black/10">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Live workspace</p>
          <h2 className="mt-1 text-lg font-semibold">{page.label}</h2>
        </div>
        <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{"Active"}</span>
      </div>

      <div className="grid divide-y divide-border">
        {page.workspaceRows.map((row, index) => {
          const Icon = itemIcons[index % itemIcons.length] ?? ShieldCheck;
          return (
            <div key={row.title} className="grid gap-4 px-5 py-4 sm:grid-cols-[auto_1fr_auto] sm:items-center">
              <span className={`flex h-10 w-10 items-center justify-center border ${accentClasses[index % accentClasses.length]}`}>
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">{row.label}</p>
                <h3 className="mt-1 text-sm font-semibold">{row.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{row.detail}</p>
              </div>
              <span className="w-fit rounded-full bg-muted px-3 py-1 text-xs font-semibold text-foreground">
                {row.status}
              </span>
            </div>
          );
        })}
      </div>

      <div className="grid border-t border-border bg-muted/25 sm:grid-cols-3">
        {page.heroPoints.map((point) => (
          <div key={point} className="border-b border-border px-5 py-4 last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0">
            <CheckCircle2 className="mb-3 h-5 w-5 text-primary" />
            <p className="text-sm font-medium leading-6">{point}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function SectionContent({product = "whatsapp-agents"}: {product?: string}) {

const page = productPages.find(p => p.id === product) ?? productPages[0];
const item = page.items[0];
const related = page.items.slice(1,4);
const flow = detailFlow(page,item);
return (<section className="border-b border-border bg-background py-14 md:py-20">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:px-8">
            <div>
              <Link href="https://firstreply.nl/" className="mb-8 inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground">
                <ArrowLeft className="mr-2 h-4 w-4" />{" Back to home"}</Link>
              <p className="mb-4 text-sm font-semibold uppercase tracking-[0.22em] text-primary">{page.eyebrow}</p>
              <h1 className="max-w-4xl text-4xl font-bold md:text-6xl">{page.title}</h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">{page.description}</p>
              <p className="mt-4 max-w-2xl text-sm font-medium leading-7 text-foreground">{page.audience}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="rounded-full">
                  <Link href="https://firstreply.nl/sign-up">
                    {page.primaryCta} <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="rounded-full">
                  <a href="https://firstreply.nl/#onderdelen">{page.secondaryCta}</a>
                </Button>
              </div>
            </div>

            <ProductWorkspacePreview page={page} />
          </div>
        </section>);
}

const sectionCss = ".firstreply-section{font-family:Manrope,ui-sans-serif,system-ui,sans-serif;overflow-wrap:anywhere;line-height:1.5;min-width:0}.firstreply-section :is(a,button,input,textarea,summary,select):focus-visible{outline:3px solid var(--color-ring);outline-offset:3px}.firstreply-section :is(a,button,summary){min-height:44px}.firstreply-section a{align-content:center}.firstreply-section img{max-width:100%}.firstreply-section svg{flex-shrink:0}.firstreply-section .firstreply-gradient-text{color:var(--color-primary)}.firstreply-section .firstreply-wave-bar{background:var(--color-primary)}.firstreply-section :is(.firstreply-message-in,.firstreply-message-out){opacity:1}@media(prefers-reduced-motion:reduce){.firstreply-section *{animation:none!important;transition:none!important;scroll-behavior:auto!important}}";

export default function FirstReplyProductHero({ className = '', product = "whatsapp-agents", }: {product?: string; className?: string} = {}) {
 return <div lang={"en"} data-firstreply-section="product-hero" className={cn('firstreply-section bg-background text-foreground ',className)}><style>{sectionCss}</style><SectionContent product={product} /></div>;
}
