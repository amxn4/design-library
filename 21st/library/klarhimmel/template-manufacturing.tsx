// Product and manufacturing company template, page "Home" (/) (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
// Links between the pages (/, /products/, /products/product-name/, /references/, /about/, /careers/, /contact/) are plain paths: point them at your router.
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
import NavbarUtility, { spec as NavbarUtilitySpec } from '../../tools/blocks/navbar-utility';
import HeroSplit, { spec as HeroSplitSpec } from '../../tools/blocks/hero-split';
import LogosStrip, { spec as LogosStripSpec } from '../../tools/blocks/logos-strip';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../../tools/blocks/features-grid';
import FeaturesSplit, { spec as FeaturesSplitSpec } from '../../tools/blocks/features-split';
import StatsRow, { spec as StatsRowSpec } from '../../tools/blocks/stats-row';
import LogosResults, { spec as LogosResultsSpec } from '../../tools/blocks/logos-results';
import TestimonialQuote, { spec as TestimonialQuoteSpec } from '../../tools/blocks/testimonial-quote';
import CtaSplit, { spec as CtaSplitSpec } from '../../tools/blocks/cta-split';
import FooterColumns, { spec as FooterColumnsSpec } from '../../tools/blocks/footer-columns';

export default function ManufacturingHomePage() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarUtility
          props={{
            ...NavbarUtilitySpec.defaults,
            ...{
              "brand": "Nordic Components AB",
              "note": "Open [opening hours]",
              "utility": [
                {
                  "label": "+46 36 000 00 00",
                  "href": "tel:+4636000000"
                },
                {
                  "label": "Request a quote",
                  "href": "/contact/"
                }
              ],
              "links": [
                {
                  "label": "Products",
                  "href": "/products/"
                },
                {
                  "label": "References",
                  "href": "/references/"
                },
                {
                  "label": "About us",
                  "href": "/about/"
                },
                {
                  "label": "Careers",
                  "href": "/careers/"
                }
              ],
              "cta": {
                "label": "Get a quote",
                "href": "/contact/"
              }
            },
          } as typeof NavbarUtilitySpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroSplit
          props={{
            ...HeroSplitSpec.defaults,
            ...{
              "eyebrow": "Nordic Components AB, Jönköping",
              "title": "Components built to last, delivered on time",
              "description": "We design and manufacture [to customer drawings, your own range, or both], [how and where you make it].",
              "primary": {
                "label": "Request a quote",
                "href": "/contact/"
              },
              "secondary": {
                "label": "See products",
                "href": "/products/"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-factory1.avif",
                "alt": "A factory floor with machines and marked walkways"
              },
              "command": "",
              "note": "Quote within [reply time]."
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="customers" tone="muted">
        <LogosStrip
          props={{
            ...LogosStripSpec.defaults,
            ...{
              "title": "Supplier to industry across the region",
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
      <BlockSurface id="ranges">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "columns": "3",
              "eyebrow": "Products",
              "title": "What we make",
              "description": "A standard range and made-to-order production.",
              "items": [
                {
                  "icon": "box",
                  "title": "Standard range",
                  "description": "Stocked items, shipped within [delivery time]."
                },
                {
                  "icon": "settings",
                  "title": "Made to order",
                  "description": "Built to your drawing, in series from ten pieces."
                },
                {
                  "icon": "gauge",
                  "title": "Prototypes",
                  "description": "First articles in days, to test before you commit."
                },
                {
                  "icon": "layers",
                  "title": "Assemblies",
                  "description": "Finished sub-assemblies, ready to fit."
                },
                {
                  "icon": "shield",
                  "title": "[quality claim]",
                  "description": "[quality or traceability claim]"
                },
                {
                  "icon": "leaf",
                  "title": "Responsible production",
                  "description": "[An environmental fact that is true for you]."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="why" tone="muted">
        <FeaturesSplit
          props={{
            ...FeaturesSplitSpec.defaults,
            ...{
              "eyebrow": "Why Nordic Components AB",
              "title": "Three things our customers rely on",
              "description": "",
              "items": [
                {
                  "title": "[quality claim]",
                  "description": "[quality or traceability claim]",
                  "points": [
                    "[quality claim]",
                    "[documentation claim]",
                    "[What documentation comes with an order]"
                  ],
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-factory2.avif",
                    "alt": "A production line in a large industrial hall"
                  }
                },
                {
                  "title": "Delivery you can plan around",
                  "description": "We commit to a date and keep it.",
                  "points": [
                    "[on-time delivery rate]",
                    "Call-off and stock agreements",
                    "One contact from order to delivery"
                  ],
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-factory1.avif",
                    "alt": "A factory floor with machines and marked walkways"
                  }
                },
                {
                  "title": "Engineering that listens",
                  "description": "Our engineers work with yours before production starts.",
                  "points": [
                    "Design for manufacture review",
                    "[How fast a prototype takes]",
                    "Cost-saving proposals"
                  ],
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-factory2.avif",
                    "alt": "A production line in a large industrial hall"
                  }
                }
              ]
            },
          } as typeof FeaturesSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="facts">
        <StatsRow
          props={{
            ...StatsRowSpec.defaults,
            ...{
              "title": "The company in numbers",
              "description": "",
              "items": [
                {
                  "value": "[year]",
                  "label": "[what the number counts]"
                },
                {
                  "value": "[number]",
                  "label": "colleagues"
                },
                {
                  "value": "[result]",
                  "label": "on-time delivery"
                },
                {
                  "value": "[result]",
                  "label": "countries served"
                }
              ]
            },
          } as typeof StatsRowSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="references" tone="muted">
        <LogosResults
          props={{
            ...LogosResultsSpec.defaults,
            ...{
              "eyebrow": "References",
              "title": "What customers have achieved with us",
              "description": "",
              "items": [
                {
                  "name": "[client name]",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/logo-client-name.svg",
                    "alt": "[client name] logo",
                    "srcDark": "https://ui.klarhimmel.com/pictures/logo-client-name-dark.svg"
                  },
                  "figure": "[result]",
                  "label": "unit cost after redesign"
                },
                {
                  "name": "[client name]",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/logo-client-name.svg",
                    "alt": "[client name] logo",
                    "srcDark": "https://ui.klarhimmel.com/pictures/logo-client-name-dark.svg"
                  },
                  "figure": "[result]",
                  "label": "from drawing to prototype"
                },
                {
                  "name": "[client name]",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/logo-client-name.svg",
                    "alt": "[client name] logo",
                    "srcDark": "https://ui.klarhimmel.com/pictures/logo-client-name-dark.svg"
                  },
                  "figure": "0",
                  "label": "rejected deliveries in [period]"
                }
              ],
              "more": {
                "label": "See all references",
                "href": "/references/"
              }
            },
          } as typeof LogosResultsSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="quote">
        <TestimonialQuote
          props={{
            ...TestimonialQuoteSpec.defaults,
            ...{
              "quote": "[client quote]",
              "name": "[name]",
              "role": "Purchasing manager",
              "company": "[client name]",
              "photo": {
                "src": "https://ui.klarhimmel.com/pictures/avatar-5.svg",
                "alt": "Portrait of the customer contact",
                "srcDark": "https://ui.klarhimmel.com/pictures/avatar-5-dark.svg"
              }
            },
          } as typeof TestimonialQuoteSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="cta" tone="muted">
        <CtaSplit
          props={{
            ...CtaSplitSpec.defaults,
            ...{
              "title": "Send us your drawing",
              "description": "We will tell you what we can make, in what quantities, and what it costs, within [reply time].",
              "primary": {
                "label": "Request a quote",
                "href": "/contact/"
              },
              "secondary": {
                "label": "Call us",
                "href": "tel:+4636000000"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-factory2.avif",
                "alt": "A production line in a large industrial hall"
              }
            },
          } as typeof CtaSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="footer">
        <FooterColumns
          props={{
            ...(({ newsletter: _newsletter, ...rest }) => rest)(FooterColumnsSpec.defaults),
            ...{
              "brand": "Nordic Components AB",
              "tagline": "Made in Jönköping, delivered on time.",
              "columns": [
                {
                  "title": "Products",
                  "links": [
                    {
                      "label": "All products",
                      "href": "/products/"
                    },
                    {
                      "label": "Product detail",
                      "href": "/products/product-name/"
                    },
                    {
                      "label": "References",
                      "href": "/references/"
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
                      "label": "sales@example.com",
                      "href": "mailto:sales@example.com"
                    },
                    {
                      "label": "+46 36 000 00 00",
                      "href": "tel:+4636000000"
                    },
                    {
                      "label": "Request a quote",
                      "href": "/contact/"
                    }
                  ]
                }
              ],
              "legal": "© [year] Nordic Components AB",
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
