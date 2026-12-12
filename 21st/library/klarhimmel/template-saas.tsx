// SaaS template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: the illustrations ship with the template (public/klarhimmel/art/saas/). They are artwork, not photographs: replace the `media.src` values with your own.
//  - Forms: set `action` on the footer newsletter (it is `/replace-with-your-endpoint` now). With `method: 'post'` the form submits natively, with no JavaScript. The live demo never submits.
//  - Style: uses the default Klarhimmel palette, Geist fonts, radius and spacing. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import LogosStrip, { spec as LogosStripSpec } from '../blocks/logos-strip';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import StatsRow, { spec as StatsRowSpec } from '../blocks/stats-row';
import TestimonialsGrid, { spec as TestimonialsGridSpec } from '../blocks/testimonials-grid';
import PricingTiers, { spec as PricingTiersSpec } from '../blocks/pricing-tiers';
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

export default function SaasTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...NavbarSimpleSpec.defaults,
            ...{
              "brand": "Northlight",
              "links": [
                {
                  "label": "Product",
                  "href": "#features"
                },
                {
                  "label": "Pricing",
                  "href": "#pricing"
                },
                {
                  "label": "Customers",
                  "href": "#reviews"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                }
              ],
              "cta": {
                "label": "Get started",
                "href": "#start"
              },
              "secondary": {
                "label": "Docs",
                "href": "https://example.com/docs"
              }
            },
          } as typeof NavbarSimpleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroSplit
          props={{
            ...HeroSplitSpec.defaults,
            ...{
              "primary": {
                "label": "Start for free",
                "href": "#start"
              },
              "secondary": {
                "label": "See how it works",
                "href": "#features"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/scr-dashboard.avif",
                "alt": "A hotel dashboard with a sidebar, summary cards and a revenue chart",
                "srcDark": "https://ui.klarhimmel.com/pictures/scr-dashboard-dark.avif"
              }
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="clients" tone="muted"><LogosStrip props={LogosStripSpec.defaults} /></BlockSurface>
      <BlockSurface id="features"><FeaturesGrid props={FeaturesGridSpec.defaults} /></BlockSurface>
      <BlockSurface id="numbers" tone="muted"><StatsRow props={StatsRowSpec.defaults} /></BlockSurface>
      <BlockSurface id="reviews"><TestimonialsGrid props={TestimonialsGridSpec.defaults} /></BlockSurface>
      <BlockSurface id="pricing" tone="muted">
        <PricingTiers
          props={{
            ...PricingTiersSpec.defaults,
            ...{
              "tiers": [
                {
                  "name": "Starter",
                  "price": "$0",
                  "period": "per month",
                  "description": "For individuals and tiny teams getting started.",
                  "features": [
                    "Up to 3 projects",
                    "2 team members",
                    "30 days of history",
                    "Community support"
                  ],
                  "cta": {
                    "label": "Start for free",
                    "href": "#start"
                  },
                  "featured": false
                },
                {
                  "name": "Team",
                  "price": "$12",
                  "period": "per person, per month",
                  "description": "For growing teams that plan and review together.",
                  "features": [
                    "Unlimited projects",
                    "Workload planning",
                    "Review and approvals",
                    "Unlimited history",
                    "Priority support"
                  ],
                  "cta": {
                    "label": "Start free trial",
                    "href": "#start"
                  },
                  "featured": true
                },
                {
                  "name": "Business",
                  "price": "$24",
                  "period": "per person, per month",
                  "description": "For organisations with security and control needs.",
                  "features": [
                    "Everything in Team",
                    "Single sign-on",
                    "Audit log",
                    "Custom roles",
                    "Dedicated success manager"
                  ],
                  "cta": {
                    "label": "Talk to sales",
                    "href": "#start"
                  },
                  "featured": false
                }
              ]
            },
          } as typeof PricingTiersSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq"><FaqList props={FaqListSpec.defaults} /></BlockSurface>
      <BlockSurface id="start" tone="inverse">
        <CtaBand
          props={{
            ...CtaBandSpec.defaults,
            ...{
              "primary": {
                "label": "Get started",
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
              "columns": [
                {
                  "title": "Product",
                  "links": [
                    {
                      "label": "Features",
                      "href": "#features"
                    },
                    {
                      "label": "Pricing",
                      "href": "#pricing"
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
                      "label": "Docs",
                      "href": "https://example.com/docs"
                    },
                    {
                      "label": "Guides",
                      "href": "https://example.com/guides"
                    },
                    {
                      "label": "Status",
                      "href": "https://example.com/status"
                    }
                  ]
                }
              ],
              "newsletter": {
                "title": "Stay in the loop",
                "placeholder": "you@example.com",
                "submit": "Subscribe",
                "note": "One short email a month. Unsubscribe any time.",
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
                },
                {
                  "label": "GitHub",
                  "href": "https://example.com/github"
                },
                {
                  "label": "LinkedIn",
                  "href": "https://example.com/linkedin"
                }
              ]
            },
          } as typeof FooterColumnsSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
