// Roofer template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The `tel:` link calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of your crew and finished roofs, taken in daylight, with the owners' permission.
//  - Forms: set `action` on the quote form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The form asks for a phone number, so the page can promise a call back. The live demo never submits.
//  - Style: warm stone paper with ink text and a dark mustard accent (a lighter gold in dark mode), DM Sans throughout, square-ish corners. Prices are the owner's own estimates; change them in the price list and the re-roof cards. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import PricingPackages, { spec as PricingPackagesSpec } from '../blocks/pricing-packages';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Mono",
  "mode": "light",
  "colors": {
    "canvas": "#f8f6ee",
    "surface": "#ffffff",
    "ink": "#25221a",
    "muted": "#5a5546",
    "line": "#e3dfd0",
    "accent": "#847000",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#16150f",
    "surface": "#201e15",
    "ink": "#f5f2e6",
    "muted": "#b8b29f",
    "line": "#383526",
    "accent": "#c8b04c",
    "accentFg": "#1a1500"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 8,
  "size": 16
};

export default function RooferTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Granite Ridge Roofing",
              "links": [
                {
                  "label": "Repairs",
                  "href": "#repairs"
                },
                {
                  "label": "Re-roofs",
                  "href": "#reroofs"
                },
                {
                  "label": "On the day",
                  "href": "#day"
                },
                {
                  "label": "Warranty",
                  "href": "#warranty"
                }
              ],
              "cta": {
                "label": "Get a quote",
                "href": "#quote"
              },
              "sticky": true
            },
          } as typeof NavbarSimpleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroSplit
          props={{
            ...HeroSplitSpec.defaults,
            ...{
              "eyebrow": "Roofers in Vancouver, British Columbia",
              "title": "Roof leaking? We can be on your roof this week",
              "description": "A crew of four that fixes leaks, replaces asphalt shingle and metal roofs, clears gutters and removes moss. Book a leak visit for $165: we find the source, tell you the price and, if you go ahead, take the $165 off the repair.",
              "primary": {
                "label": "Book a leak visit",
                "href": "#quote"
              },
              "secondary": {
                "label": "See re-roof prices",
                "href": "#reroofs"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-roof1.avif",
                "alt": "Dark grey roof tiles in a regular pattern"
              },
              "note": "Call 604-555-0142 for a leak that is coming through now.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="repairs" tone="muted">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Repairs",
              "title": "Leaks, gutters and moss, priced before we start",
              "description": "These are our usual prices. After the visit you get the exact figure in writing, and it does not change on the day unless we find rot you could not see from above.",
              "groups": [
                {
                  "title": "Leaks and repairs",
                  "note": "Visit within the week, sooner for an active leak",
                  "items": [
                    {
                      "name": "Leak visit and inspection",
                      "description": "We go up, find the source and photograph it. The $165 comes off the repair if you go ahead.",
                      "price": "$165",
                      "tags": []
                    },
                    {
                      "name": "Shingle repair",
                      "description": "Lifted, cracked or missing shingles replaced and sealed.",
                      "price": "from $280",
                      "tags": []
                    },
                    {
                      "name": "Flashing and vent repair",
                      "description": "Chimneys, skylights and pipe vents, the usual leak spots.",
                      "price": "from $420",
                      "tags": []
                    },
                    {
                      "name": "Temporary tarp",
                      "description": "If a repair cannot be done the same day, we tarp it so you stay dry.",
                      "price": "$220",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Gutters and moss",
                  "note": "Done in a morning for most houses",
                  "items": [
                    {
                      "name": "Gutter clean and flush",
                      "description": "Cleared by hand, downspouts flushed, a photo of each run when done.",
                      "price": "from $190",
                      "tags": []
                    },
                    {
                      "name": "Moss removal and treatment",
                      "description": "Moss brushed off by hand, with no pressure washer, then treated.",
                      "price": "from $520",
                      "tags": []
                    },
                    {
                      "name": "Gutter replacement",
                      "description": "New aluminum gutters and downspouts, priced by the length.",
                      "price": "$14 a foot",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in Canadian dollars. Tax is shown on your written quote.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="reroofs">
        <PricingPackages
          props={{
            ...PricingPackagesSpec.defaults,
            ...{
              "eyebrow": "Re-roofs",
              "title": "A new roof, by the size of your house",
              "description": "These are our own estimates, not a quote. Asphalt shingle is about $550 to $750 a square (100 square feet) and metal about $1,300 to $1,700. You get a written quote after we visit and measure.",
              "label": "Our estimates",
              "packages": [
                {
                  "name": "Asphalt, small house",
                  "summary": "Up to about 1,400 square feet of roof. Tear-off, new underlayment, shingles and flashing.",
                  "duration": "2 to 3 days",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$8,000 to $11,000",
                  "badge": "",
                  "cta": {
                    "label": "Ask for a quote",
                    "href": "#quote"
                  }
                },
                {
                  "name": "Asphalt, average house",
                  "summary": "About 2,500 square feet of roof. Same job on more slopes, with every hand on the roof.",
                  "duration": "3 to 4 days",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$13,500 to $18,500",
                  "badge": "",
                  "cta": {
                    "label": "Ask for a quote",
                    "href": "#quote"
                  }
                },
                {
                  "name": "Asphalt, large house",
                  "summary": "About 3,500 square feet or a complex roof with dormers and valleys.",
                  "duration": "4 to 6 days",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$19,000 to $26,000",
                  "badge": "",
                  "cta": {
                    "label": "Ask for a quote",
                    "href": "#quote"
                  }
                },
                {
                  "name": "Metal, average house",
                  "summary": "Standing seam steel on about 2,500 square feet, with new underlayment.",
                  "duration": "5 to 7 days",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$32,000 to $43,000",
                  "badge": "",
                  "cta": {
                    "label": "Ask for a quote",
                    "href": "#quote"
                  }
                }
              ],
              "askLabel": "Ask",
              "durationLabel": "Takes",
              "keep": {
                "label": "",
                "text": ""
              }
            },
          } as typeof PricingPackagesSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="day" tone="muted">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "On the day",
              "title": "What the crew does while you are at home or at work",
              "description": "We start at 7:30 am, tell you when we expect to finish, and leave the property the way we found it.",
              "layout": "cards",
              "items": [
                {
                  "title": "Cover and protect",
                  "description": "Tarps over your plants, decks and cars. Drop sheets along the walls where we load.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Tear off and dry in",
                  "description": "Old roofing comes off in sections, so no part of the house is left open overnight. A tarp covers anything unfinished.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Lay the new roof",
                  "description": "Underlayment, flashing and shingles or metal, checked against the written quote before we move on.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Clean up",
                  "description": "Debris hauled away, then a magnet sweep of the lawn, driveway and beds for nails. We walk the job with you.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="warranty">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Warranty and cover",
              "title": "What we stand behind, in plain terms",
              "description": "These are our own terms as the owners. Read them before you sign, and ask us if anything is unclear.",
              "columns": "2",
              "items": [
                {
                  "icon": "shield",
                  "title": "10 years on re-roof workmanship",
                  "description": "If a leak comes from how we installed it, we come back and fix it at no charge for 10 years."
                },
                {
                  "icon": "clock",
                  "title": "2 years on repairs",
                  "description": "A repair we did that fails within 2 years is redone for free. New leaks elsewhere are a fresh visit."
                },
                {
                  "icon": "users",
                  "title": "Insured, with proof on request",
                  "description": "We carry liability insurance. Ask and we send the certificate before the job starts."
                },
                {
                  "icon": "check",
                  "title": "Shingle and metal warranties",
                  "description": "The maker's product warranty is separate from ours. We give you the paperwork and register it for you."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "Quick answers before you call",
              "description": "Anything else, put it in the message when you ask for a call back.",
              "items": [
                {
                  "question": "How quickly can you come for a leak?",
                  "answer": "A leak that is coming through now: call us and we usually get there the same or next day. Other leaks get a visit within the week."
                },
                {
                  "question": "Do I need a new roof or a repair?",
                  "answer": "If a repair will give you several more years, we say so and price it. A re-roof is the answer only when the roof is past repair."
                },
                {
                  "question": "Can you work in the rain?",
                  "answer": "We do repairs and tarping in light rain. We do not lay shingles or metal in the wet, and we tell you the day before if the weather moves the job."
                },
                {
                  "question": "How do you price a re-roof?",
                  "answer": "We visit, measure the roof and check the decking, then send a written quote. The ranges above are our own estimates, not a price."
                },
                {
                  "question": "How do I pay?",
                  "answer": "Repairs are paid when the work is done. Re-roofs are paid in three parts: a deposit, a payment when the old roof is off, and the balance at the end."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="quote">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Free quote",
              "title": "Tell us about your roof, we call you back",
              "description": "Say what is wrong or what you want, the type of house and the street. We call the same working day to book a visit.",
              "details": [
                {
                  "label": "Call",
                  "value": "604-555-0142"
                },
                {
                  "label": "Areas",
                  "value": "Vancouver, Burnaby, North Vancouver"
                },
                {
                  "label": "Yard",
                  "value": "Venables Street, East Vancouver"
                },
                {
                  "label": "Hours",
                  "value": "Monday to Saturday, 7:30 am to 5:30 pm"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone for the call back",
              "messageLabel": "Roof problem and street",
              "submit": "Request a call back",
              "consent": "We use your details to call you about this roof and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your details and will call you the same working day.",
                "error": "Something went wrong. Please try again, or call 604-555-0142."
              }
            },
          } as typeof ContactFormSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "brand": "Granite Ridge Roofing",
              "links": [
                {
                  "label": "Repairs",
                  "href": "#repairs"
                },
                {
                  "label": "Re-roofs",
                  "href": "#reroofs"
                },
                {
                  "label": "Get a quote",
                  "href": "#quote"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Granite Ridge Roofing Ltd, Vancouver, British Columbia."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
