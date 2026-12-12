// Accounting firm template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: `media.src` is empty; each slot has alt text that names the photo it needs. Add your own photos.
//  - Forms: this page has no form. The booking button links to a scheduling page: replace the https://example.com/book-a-call placeholder with your own calendar link.
//  - Style: Harbor palette (navy ink, cobalt accent), Inter, 4px radius. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PricingToggle, { spec as PricingToggleSpec } from '../blocks/pricing-toggle';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import TestimonialQuote, { spec as TestimonialQuoteSpec } from '../blocks/testimonial-quote';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import FaqColumns, { spec as FaqColumnsSpec } from '../blocks/faq-columns';
import CtaSplit, { spec as CtaSplitSpec } from '../blocks/cta-split';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Harbor",
  "mode": "light",
  "colors": {
    "canvas": "#f7f9fb",
    "surface": "#ffffff",
    "ink": "#0d1b2a",
    "muted": "#536273",
    "line": "#dde4ec",
    "accent": "#1f5c99",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#08111b",
    "surface": "#101c29",
    "ink": "#e6eef6",
    "muted": "#93a4b6",
    "line": "#223246",
    "accent": "#8db6ea",
    "accentFg": "#08111b"
  },
  "fonts": {
    "display": "Inter",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 4,
  "size": 16
};

export default function AccountingTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Larkfield & Moss",
              "links": [
                {
                  "label": "Pricing",
                  "href": "#pricing"
                },
                {
                  "label": "Switching",
                  "href": "#switching"
                },
                {
                  "label": "Partners",
                  "href": "#partners"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                }
              ],
              "cta": {
                "label": "Book a free call",
                "href": "#book"
              },
              "sticky": true
            },
          } as typeof NavbarSimpleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroSplit
          props={{
            ...(({ command: _command, ...rest }) => rest)(HeroSplitSpec.defaults),
            ...{
              "eyebrow": "Chartered accountants for Toronto small business",
              "title": "Your books, payroll and year-end, for one fixed price",
              "description": "From $349 a month we keep your books current, run payroll and file your annual accounts and tax returns. No hourly billing, no surprise invoices in March.",
              "primary": {
                "label": "Book a free call",
                "href": "#book"
              },
              "secondary": {
                "label": "",
                "href": ""
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                "alt": "Portrait-style photo of the two partners standing side by side in their bright Toronto office",
                "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
              },
              "note": "Free 20-minute call with a partner."
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="pricing" tone="muted">
        <PricingToggle
          props={{
            ...PricingToggleSpec.defaults,
            ...{
              "eyebrow": "Pricing",
              "title": "One monthly price. It does not change at year-end.",
              "description": "For cafes, trades, clinics, studios and online shops with up to 25 employees. Every plan includes a named accountant, unlimited email questions and a reply within one working day.",
              "monthlyLabel": "Monthly",
              "yearlyLabel": "Annual",
              "saving": "2 months free",
              "tiers": [
                {
                  "name": "Bookkeeping",
                  "monthly": "$349",
                  "yearly": "$291",
                  "period": "per month, plus HST",
                  "description": "For businesses with one bank account and no staff.",
                  "features": [
                    "Weekly reconciliation",
                    "Monthly report by the 10th",
                    "GST/HST returns",
                    "Year-end accounts"
                  ],
                  "cta": {
                    "label": "Start with bookkeeping",
                    "href": "#book"
                  },
                  "featured": false
                },
                {
                  "name": "Books and payroll",
                  "monthly": "$549",
                  "yearly": "$458",
                  "period": "per month, plus HST",
                  "description": "For teams of up to 10 paid through payroll.",
                  "features": [
                    "Everything in Bookkeeping",
                    "Payroll for up to 10 people",
                    "CRA remittances and T4s",
                    "Year-end accounts and T2"
                  ],
                  "cta": {
                    "label": "Start with books and payroll",
                    "href": "#book"
                  },
                  "featured": true
                },
                {
                  "name": "Full service",
                  "monthly": "$899",
                  "yearly": "$749",
                  "period": "per month, plus HST",
                  "description": "For growing teams of up to 25 with planning needs.",
                  "features": [
                    "Everything in Books and payroll",
                    "Payroll for up to 25 people",
                    "Quarterly planning meeting",
                    "Tax planning for owners"
                  ],
                  "cta": {
                    "label": "Start full service",
                    "href": "#book"
                  },
                  "featured": false
                }
              ]
            },
          } as typeof PricingToggleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="switching">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Switching to us",
              "title": "Moving takes about a week, and you do very little",
              "description": "",
              "layout": "cards",
              "items": [
                {
                  "title": "Free call",
                  "description": "Twenty minutes on what you have today and what is going wrong.",
                  "meta": "Day 1",
                  "code": ""
                },
                {
                  "title": "We take over",
                  "description": "We collect your files from your old accountant, connect your bank feeds and close any gaps back to the start of the fiscal year.",
                  "meta": "Days 2 to 7",
                  "code": ""
                },
                {
                  "title": "First report",
                  "description": "You get your first monthly report and meet your named accountant.",
                  "meta": "Day 10",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="clients" tone="muted">
        <TestimonialQuote
          props={{
            ...TestimonialQuoteSpec.defaults,
            ...{
              "quote": "I used to dread March. Now I get one email on the 10th with my numbers, payroll just happens, and the fee is the same every month. I stopped thinking about accounting.",
              "name": "Dana Mensah",
              "role": "Owner",
              "company": "Harbord Bakehouse, Toronto",
              "photo": {
                "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                "alt": "Portrait of Dana Mensah",
                "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
              }
            },
          } as typeof TestimonialQuoteSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="partners">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "The partners",
              "title": "Two CPAs. You talk to them, not a call centre.",
              "description": "Every client has a named accountant. You never explain yourself twice.",
              "members": [
                {
                  "name": "Priya Larkfield, CPA",
                  "role": "Partner, tax and year-end",
                  "bio": "Fifteen years in practice. Has filed returns for more than 300 Ontario small businesses.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-2.svg",
                    "alt": "Portrait of Priya Larkfield",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-2-dark.svg"
                  }
                },
                {
                  "name": "Marcus Moss, CPA",
                  "role": "Partner, bookkeeping and payroll",
                  "bio": "Former controller at a Toronto restaurant group. Runs our monthly close.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                    "alt": "Portrait of Marcus Moss",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq" tone="muted">
        <FaqColumns
          props={{
            ...FaqColumnsSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "Before you switch",
              "description": "Anything else? Book the call and ask us directly.",
              "items": [
                {
                  "question": "What is not covered by the fixed price?",
                  "answer": "Audits, CRA disputes and one-off projects such as selling the business are quoted separately, in writing, before we start."
                },
                {
                  "question": "Will you contact my current accountant?",
                  "answer": "Yes. With your signed consent we request your files and handle the handover, so you do not have to."
                },
                {
                  "question": "What if my books are behind?",
                  "answer": "We clean up the backlog first. Up to 12 months is included in your first month; older years are quoted fixed."
                },
                {
                  "question": "Which software do you use?",
                  "answer": "QuickBooks Online and Xero. We set it up for you and you keep full access."
                },
                {
                  "question": "Can I cancel?",
                  "answer": "Yes, with 30 days notice and no exit fee. We hand over every file."
                },
                {
                  "question": "Are you registered?",
                  "answer": "Both partners are Chartered Professional Accountants licensed in Ontario."
                }
              ],
              "align": "start"
            },
          } as typeof FaqColumnsSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book">
        <CtaSplit
          props={{
            ...CtaSplitSpec.defaults,
            ...{
              "title": "Book a free call and get a fixed quote",
              "description": "Twenty minutes with a partner. Bring your last bank statement and we will tell you the monthly price on the call.",
              "primary": {
                "label": "Book a free call",
                "href": "https://example.com/book-a-call"
              },
              "secondary": {
                "label": "",
                "href": ""
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-office2.avif",
                "alt": "A meeting room with a long table and a window wall"
              }
            },
          } as typeof CtaSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="foot">
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "brand": "Larkfield & Moss",
              "links": [
                {
                  "label": "Pricing",
                  "href": "#pricing"
                },
                {
                  "label": "Call 416 555 0142",
                  "href": "tel:+14165550142"
                }
              ],
              "legal": "© 2026 Larkfield & Moss Chartered Professional Accountants, 220 King Street West, Toronto."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
