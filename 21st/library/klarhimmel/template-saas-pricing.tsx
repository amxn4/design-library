// SaaS pricing template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: the illustrations ship with the template (public/klarhimmel/art/saas-pricing/). They are artwork, not photographs: replace the `media.src` values with your own photos.
//  - Forms: set `action` on the footer newsletter (it is `/replace-with-your-endpoint` now). With `method: 'post'` the form submits natively, with no JavaScript. The live demo never submits.
//  - Style: uses the default Klarhimmel palette, Geist fonts, radius and spacing. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroCentered, { spec as HeroCenteredSpec } from '../blocks/hero-centered';
import LogosStrip, { spec as LogosStripSpec } from '../blocks/logos-strip';
import PricingToggle, { spec as PricingToggleSpec } from '../blocks/pricing-toggle';
import PricingComparison, { spec as PricingComparisonSpec } from '../blocks/pricing-comparison';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import CtaBand, { spec as CtaBandSpec } from '../blocks/cta-band';
import FooterColumns, { spec as FooterColumnsSpec } from '../blocks/footer-columns';

const style: Style = {
  "preset": "Klarhimmel",
  "mode": "light",
  "colors": {
    "canvas": "#faf9f7",
    "surface": "#ffffff",
    "ink": "#17171a",
    "muted": "#6b6b75",
    "line": "#e8e6e1",
    "accent": "#1c6ee0",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0b0b0d",
    "surface": "#1a1a1f",
    "ink": "#f2f1ee",
    "muted": "#8f8f9a",
    "line": "#383842",
    "accent": "#5b9bf5",
    "accentFg": "#0b1a2c"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "Geist Mono"
  },
  "radius": 8,
  "size": 16
};

export default function SaasPricingTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...NavbarSimpleSpec.defaults,
            ...{
              "brand": "Tidewater",
              "links": [
                {
                  "label": "Plans",
                  "href": "#plans"
                },
                {
                  "label": "Compare",
                  "href": "#compare"
                },
                {
                  "label": "Customers",
                  "href": "#customers"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                }
              ],
              "cta": {
                "label": "Start free",
                "href": "#start"
              },
              "secondary": {
                "label": "Sign in",
                "href": "https://example.com/signin"
              },
              "themeToggle": true
            },
          } as typeof NavbarSimpleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroCentered
          props={{
            ...HeroCenteredSpec.defaults,
            ...{
              "eyebrow": "Pricing",
              "title": "Simple pricing that grows with your practice",
              "description": "Start free. Pay when you have more clients than hours. Cancel with one click, and keep every invoice you ever sent.",
              "primary": {
                "label": "Start free",
                "href": "#start"
              },
              "secondary": {
                "label": "Compare plans",
                "href": "#compare"
              },
              "note": "No card needed for Starter. 14 days of Studio free.",
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/scr-dashboard.avif",
                "alt": "A hotel dashboard with a sidebar, summary cards and a revenue chart",
                "srcDark": "https://ui.klarhimmel.com/pictures/scr-dashboard-dark.avif"
              }
            },
          } as typeof HeroCenteredSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="customers" tone="muted">
        <LogosStrip
          props={{
            ...LogosStripSpec.defaults,
            ...{
              "title": "Freelancers and studios who send their invoices from Tidewater",
              "description": "",
              "logos": [
                {
                  "name": "Studio Kanel"
                },
                {
                  "name": "Fjord & Co"
                },
                {
                  "name": "Nordisk Form"
                },
                {
                  "name": "Atelje Lund"
                },
                {
                  "name": "Byrå Sju"
                },
                {
                  "name": "Halm Design"
                }
              ]
            },
          } as typeof LogosStripSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="plans">
        <PricingToggle
          props={{
            ...PricingToggleSpec.defaults,
            ...{
              "eyebrow": "Plans",
              "title": "Pick a plan, change it any time",
              "description": "Prices are per month. Yearly billing saves about 25%.",
              "monthlyLabel": "Monthly",
              "yearlyLabel": "Yearly",
              "saving": "Save 25%",
              "tiers": [
                {
                  "name": "Starter",
                  "monthly": "$0",
                  "yearly": "$0",
                  "period": "free forever",
                  "description": "For your first clients.",
                  "features": [
                    "Up to 3 clients",
                    "5 invoices a month",
                    "Card and bank payments",
                    "Email support"
                  ],
                  "cta": {
                    "label": "Start free",
                    "href": "#start"
                  },
                  "featured": false
                },
                {
                  "name": "Studio",
                  "monthly": "$12",
                  "yearly": "$9",
                  "period": "per month",
                  "description": "For a busy freelance practice.",
                  "features": [
                    "Unlimited clients and invoices",
                    "Recurring invoices",
                    "Automatic reminders",
                    "Time tracking",
                    "Priority support"
                  ],
                  "cta": {
                    "label": "Start 14 days free",
                    "href": "#start"
                  },
                  "featured": true
                },
                {
                  "name": "Team",
                  "monthly": "$29",
                  "yearly": "$24",
                  "period": "per month, 5 seats",
                  "description": "For a small studio or agency.",
                  "features": [
                    "Everything in Studio",
                    "5 seats, $5 each after",
                    "Roles and approvals",
                    "Accounting export",
                    "Onboarding call"
                  ],
                  "cta": {
                    "label": "Talk to us",
                    "href": "https://example.com/sales"
                  },
                  "featured": false
                }
              ]
            },
          } as typeof PricingToggleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="compare" tone="muted">
        <PricingComparison
          props={{
            ...PricingComparisonSpec.defaults,
            ...{
              "eyebrow": "Compare",
              "title": "Everything, side by side",
              "description": "The full list, so nothing is a surprise at checkout.",
              "plans": [
                {
                  "name": "Starter",
                  "featured": false
                },
                {
                  "name": "Studio",
                  "featured": true
                },
                {
                  "name": "Team",
                  "featured": false
                }
              ],
              "rows": [
                {
                  "feature": "Clients",
                  "values": [
                    "3",
                    "Unlimited",
                    "Unlimited"
                  ]
                },
                {
                  "feature": "Invoices per month",
                  "values": [
                    "5",
                    "Unlimited",
                    "Unlimited"
                  ]
                },
                {
                  "feature": "Recurring invoices",
                  "values": [
                    "No",
                    "Yes",
                    "Yes"
                  ]
                },
                {
                  "feature": "Automatic reminders",
                  "values": [
                    "No",
                    "Yes",
                    "Yes"
                  ]
                },
                {
                  "feature": "Time tracking",
                  "values": [
                    "No",
                    "Yes",
                    "Yes"
                  ]
                },
                {
                  "feature": "Multi-currency",
                  "values": [
                    "No",
                    "Yes",
                    "Yes"
                  ]
                },
                {
                  "feature": "Seats",
                  "values": [
                    "1",
                    "1",
                    "5, then $5 each"
                  ]
                },
                {
                  "feature": "Roles and approvals",
                  "values": [
                    "No",
                    "No",
                    "Yes"
                  ]
                },
                {
                  "feature": "Accounting export",
                  "values": [
                    "No",
                    "CSV",
                    "CSV and API"
                  ]
                },
                {
                  "feature": "Support",
                  "values": [
                    "Email",
                    "Priority email",
                    "Priority and onboarding call"
                  ]
                },
                {
                  "feature": "Data export",
                  "values": [
                    "Yes",
                    "Yes",
                    "Yes"
                  ]
                }
              ]
            },
          } as typeof PricingComparisonSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "Before you pick a plan",
              "description": "Anything else? Write to us, a person answers within a day.",
              "items": [
                {
                  "question": "Can I change plan later?",
                  "answer": "Any time. Upgrades apply immediately and downgrades at the end of the billing period, with the difference credited."
                },
                {
                  "question": "What happens if I stop paying?",
                  "answer": "Your account drops to Starter. You keep every invoice and can export all of it as a CSV or PDF archive."
                },
                {
                  "question": "Do you charge a fee on payments?",
                  "answer": "No. Tidewater adds nothing. The payment provider charges its own fee, shown on each invoice before you send it."
                },
                {
                  "question": "Is there a discount for non-profits or students?",
                  "answer": "Yes, 50% off any plan. Write to us from your organisation address."
                },
                {
                  "question": "Where is my data stored?",
                  "answer": "In the EU, encrypted at rest. We sign a data processing agreement on request, at no cost."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="start" tone="inverse">
        <CtaBand
          props={{
            ...CtaBandSpec.defaults,
            ...{
              "title": "Send your first invoice in ten minutes",
              "description": "Free to start, no card, nothing to install.",
              "primary": {
                "label": "Start free",
                "href": "#start"
              },
              "secondary": {
                "label": "Talk to sales",
                "href": "https://example.com/sales"
              }
            },
          } as typeof CtaBandSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="footer" tone="muted">
        <FooterColumns
          props={{
            ...FooterColumnsSpec.defaults,
            ...{
              "brand": "Tidewater",
              "tagline": "Invoicing for freelancers and small studios.",
              "columns": [
                {
                  "title": "Product",
                  "links": [
                    {
                      "label": "Plans",
                      "href": "#plans"
                    },
                    {
                      "label": "Compare",
                      "href": "#compare"
                    },
                    {
                      "label": "Questions",
                      "href": "#faq"
                    }
                  ]
                },
                {
                  "title": "Company",
                  "links": [
                    {
                      "label": "About",
                      "href": "https://example.com/about"
                    },
                    {
                      "label": "Careers",
                      "href": "https://example.com/careers"
                    },
                    {
                      "label": "Contact",
                      "href": "https://example.com/contact"
                    }
                  ]
                },
                {
                  "title": "Resources",
                  "links": [
                    {
                      "label": "Guides",
                      "href": "https://example.com/guides"
                    },
                    {
                      "label": "API",
                      "href": "https://example.com/api"
                    },
                    {
                      "label": "Status",
                      "href": "https://example.com/status"
                    }
                  ]
                }
              ],
              "legal": "© 2026 Tidewater AB",
              "newsletter": {
                "title": "Product news",
                "placeholder": "you@example.com",
                "submit": "Subscribe",
                "note": "One email a month.",
                "action": "/replace-with-your-endpoint",
                "method": "post"
              },
              "legalLinks": [
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                },
                {
                  "label": "Terms",
                  "href": "https://example.com/terms"
                }
              ]
            },
          } as typeof FooterColumnsSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
