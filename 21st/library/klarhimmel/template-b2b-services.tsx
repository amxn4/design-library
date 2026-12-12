// B2B services firm template, page "Home" (/) (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
// Links between the pages (/, /services/, /services/service-name/, /cases/, /about/, /careers/, /contact/) are plain paths: point them at your router.
//
// Wire before shipping:
//  - Copy: every string is neutral placeholder text, and the company name, city and contact details are placeholders too. Replace them with the company's own.
//  - Links: links to the template's own pages (`/services/`, `/contact/`) are plain paths: point them at your router. Links to https://example.com are placeholders.
//  - Forms: set `action` on the contact form and the booking panel (it is `/replace-with-your-endpoint` now). With `method: 'post'` they submit natively, with no JavaScript. The live demo never submits.
//  - Images: image slots are empty and carry a description (alt text): add photographs of the company's own work, people and premises.
//  - Style: uses the default Klarhimmel palette, Geist fonts, radius and spacing. Import theme.css after Tailwind.

import { Theme } from '../../tools/theme/style';
import { style } from './style';
import { BlockSurface } from '../../tools/blocks/surface';
import NavbarMenu, { spec as NavbarMenuSpec } from '../../tools/blocks/navbar-menu';
import HeroSplit, { spec as HeroSplitSpec } from '../../tools/blocks/hero-split';
import LogosStrip, { spec as LogosStripSpec } from '../../tools/blocks/logos-strip';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../../tools/blocks/features-grid';
import StatsRow, { spec as StatsRowSpec } from '../../tools/blocks/stats-row';
import CaseStudyCard, { spec as CaseStudyCardSpec } from '../../tools/blocks/case-study-card';
import TestimonialQuote, { spec as TestimonialQuoteSpec } from '../../tools/blocks/testimonial-quote';
import StepsHorizontal, { spec as StepsHorizontalSpec } from '../../tools/blocks/steps-horizontal';
import CtaBand, { spec as CtaBandSpec } from '../../tools/blocks/cta-band';
import FooterColumns, { spec as FooterColumnsSpec } from '../../tools/blocks/footer-columns';

export default function B2bServicesHomePage() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarMenu
          props={{
            ...NavbarMenuSpec.defaults,
            ...{
              "brand": "Nordlund Konsult AB",
              "groups": [
                {
                  "label": "Services",
                  "links": [
                    {
                      "label": "Advice and planning",
                      "description": "Decide what to do, in what order, and what it costs.",
                      "href": "/services/service-name/"
                    },
                    {
                      "label": "Delivery",
                      "description": "Hands-on help to get it done.",
                      "href": "/services/"
                    },
                    {
                      "label": "Ongoing support",
                      "description": "A named person on call, month to month.",
                      "href": "/services/"
                    }
                  ]
                },
                {
                  "label": "Company",
                  "links": [
                    {
                      "label": "Cases",
                      "description": "What we did and what changed.",
                      "href": "/cases/"
                    },
                    {
                      "label": "About us",
                      "description": "Who we are and how we work.",
                      "href": "/about/"
                    },
                    {
                      "label": "Careers",
                      "description": "Open roles and what it is like here.",
                      "href": "/careers/"
                    }
                  ]
                }
              ],
              "cta": {
                "label": "Book a call",
                "href": "/contact/"
              }
            },
          } as typeof NavbarMenuSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroSplit
          props={{
            ...HeroSplitSpec.defaults,
            ...{
              "eyebrow": "Nordlund Konsult AB, Göteborg",
              "title": "Practical expertise for companies that are growing",
              "description": "We help management teams decide, deliver and keep things running, with a small team you can reach and a way of working that fits yours.",
              "primary": {
                "label": "Book a call",
                "href": "/contact/"
              },
              "secondary": {
                "label": "See our services",
                "href": "/services/"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-office1.avif",
                "alt": "Black chairs around a conference table"
              },
              "command": "",
              "note": "[first-contact promise]"
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="clients" tone="muted">
        <LogosStrip
          props={{
            ...LogosStripSpec.defaults,
            ...{
              "title": "[client proof headline]",
              "description": "",
              "logos": [
                {
                  "name": "[client name]"
                },
                {
                  "name": "[client name]"
                },
                {
                  "name": "[client name]"
                },
                {
                  "name": "[client name]"
                },
                {
                  "name": "[client name]"
                },
                {
                  "name": "[client name]"
                }
              ]
            },
          } as typeof LogosStripSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="services">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "columns": "3",
              "eyebrow": "What we do",
              "title": "Three ways we help",
              "description": "Start with one, add the others when you need them.",
              "items": [
                {
                  "icon": "compass",
                  "title": "Advice and planning",
                  "description": "A clear view of where you are, what to do next and what it will take."
                },
                {
                  "icon": "rocket",
                  "title": "Delivery",
                  "description": "We do the work with your team, and leave you able to run it."
                },
                {
                  "icon": "shield",
                  "title": "Ongoing support",
                  "description": "A named contact and a fixed monthly scope, so nothing waits."
                },
                {
                  "icon": "chart",
                  "title": "Reporting",
                  "description": "Numbers you can read, delivered on a schedule you choose."
                },
                {
                  "icon": "users",
                  "title": "Training",
                  "description": "Short sessions that make your people confident with the new way."
                },
                {
                  "icon": "check",
                  "title": "Quality and compliance",
                  "description": "Checks built into the work, so audits are routine."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="numbers" tone="muted">
        <StatsRow
          props={{
            ...StatsRowSpec.defaults,
            ...{
              "title": "The company in numbers",
              "description": "",
              "items": [
                {
                  "value": "[result]",
                  "label": "years in business"
                },
                {
                  "value": "[number]",
                  "label": "clients served"
                },
                {
                  "value": "[number]",
                  "label": "colleagues"
                },
                {
                  "value": "[result]",
                  "label": "clients who stay"
                }
              ]
            },
          } as typeof StatsRowSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="cases">
        <CaseStudyCard
          props={{
            ...CaseStudyCardSpec.defaults,
            ...{
              "eyebrow": "Cases",
              "title": "What changed for our clients",
              "items": [
                {
                  "client": "A regional manufacturer",
                  "figure": "[result]",
                  "label": "time spent on month-end",
                  "summary": "We simplified the reporting routine and removed the steps nobody used. The finance team now closes the month in four days.",
                  "link": {
                    "label": "Read the case",
                    "href": "/cases/"
                  },
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-office2.avif",
                    "alt": "A meeting room with a long table and a window wall"
                  }
                },
                {
                  "client": "A growing retailer",
                  "figure": "[result]",
                  "label": "online orders in a year",
                  "summary": "A clearer offer, a faster site and one place to follow every order, built with the team over three months.",
                  "link": {
                    "label": "Read the case",
                    "href": "/cases/"
                  },
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-desk2.avif",
                    "alt": "A laptop and open notebooks on a wooden desk"
                  }
                },
                {
                  "client": "A professional services firm",
                  "figure": "[result]",
                  "label": "faster from lead to contract",
                  "summary": "One agreed process from first call to signed contract, with the right person assigned from the start.",
                  "link": {
                    "label": "Read the case",
                    "href": "/cases/"
                  },
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-desk1.avif",
                    "alt": "An open notebook with a pen and pencils on a desk"
                  }
                }
              ]
            },
          } as typeof CaseStudyCardSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="quote" tone="muted">
        <TestimonialQuote
          props={{
            ...TestimonialQuoteSpec.defaults,
            ...{
              "quote": "[client quote]",
              "name": "[name]",
              "role": "Managing director",
              "company": "[client name]",
              "photo": {
                "src": "https://ui.klarhimmel.com/pictures/avatar-2.svg",
                "alt": "Portrait of the client contact",
                "srcDark": "https://ui.klarhimmel.com/pictures/avatar-2-dark.svg"
              }
            },
          } as typeof TestimonialQuoteSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="process">
        <StepsHorizontal
          props={{
            ...StepsHorizontalSpec.defaults,
            ...{
              "eyebrow": "How we work",
              "title": "From first call to results in four steps",
              "description": "No long proposals and no surprises.",
              "steps": [
                {
                  "label": "[timing]",
                  "title": "Listen",
                  "description": "We learn how the company works and what is in the way."
                },
                {
                  "label": "[timing]",
                  "title": "Propose",
                  "description": "A short plan with scope, timeline and [how it is priced]."
                },
                {
                  "label": "[timing]",
                  "title": "Deliver",
                  "description": "We do the work with your team and report every week."
                },
                {
                  "label": "After",
                  "title": "Support",
                  "description": "We stay on call, or hand over cleanly. Your choice."
                }
              ],
              "cta": {
                "label": "Book a call",
                "href": "/contact/"
              }
            },
          } as typeof StepsHorizontalSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="cta" tone="inverse">
        <CtaBand
          props={{
            ...CtaBandSpec.defaults,
            ...{
              "title": "Tell us what you are working on",
              "description": "A first conversation is free, and you will talk to the person who will do the work.",
              "primary": {
                "label": "Book a call",
                "href": "/contact/"
              },
              "secondary": {
                "label": "Write to us",
                "href": "mailto:hello@example.com"
              }
            },
          } as typeof CtaBandSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="footer">
        <FooterColumns
          props={{
            ...(({ newsletter: _newsletter, ...rest }) => rest)(FooterColumnsSpec.defaults),
            ...{
              "brand": "Nordlund Konsult AB",
              "tagline": "Practical help for growing companies in Göteborg and beyond.",
              "columns": [
                {
                  "title": "Services",
                  "links": [
                    {
                      "label": "All services",
                      "href": "/services/"
                    },
                    {
                      "label": "Advice and planning",
                      "href": "/services/service-name/"
                    },
                    {
                      "label": "Cases",
                      "href": "/cases/"
                    }
                  ]
                },
                {
                  "title": "Company",
                  "links": [
                    {
                      "label": "About us",
                      "href": "/about/"
                    },
                    {
                      "label": "Careers",
                      "href": "/careers/"
                    },
                    {
                      "label": "Contact",
                      "href": "/contact/"
                    }
                  ]
                },
                {
                  "title": "Contact",
                  "links": [
                    {
                      "label": "hello@example.com",
                      "href": "mailto:hello@example.com"
                    },
                    {
                      "label": "+46 31 000 00 00",
                      "href": "tel:+4631000000"
                    },
                    {
                      "label": "Book a call",
                      "href": "/contact/"
                    }
                  ]
                }
              ],
              "legal": "© [year] Nordlund Konsult AB",
              "legalLinks": [
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                },
                {
                  "label": "Cookies",
                  "href": "https://example.com/cookies"
                }
              ]
            },
          } as typeof FooterColumnsSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
