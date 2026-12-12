// Cleaning service template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: the hero takes a real photo of one of your cleaners at work in a customer's home (with permission): replace the empty `media.src` and keep the alt text honest.
//  - Reviews: the quotes are examples. The score card shows only when you fill `score`, `scoreStars` and `basis` from your real reviews (your Google rating and its count, as they stand); leave them empty until then.
//  - Forms: set `action` on the quote form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The live demo never submits. Ask for the postcode and the number of bedrooms in the message.
//  - Style: fresh sky blue and a golden yellow button (bright yellow in dark mode), DM Sans headlines and Inter text, light and dark. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import PricingComparison, { spec as PricingComparisonSpec } from '../blocks/pricing-comparison';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import TestimonialsRating, { spec as TestimonialsRatingSpec } from '../blocks/testimonials-rating';
import FaqColumns, { spec as FaqColumnsSpec } from '../blocks/faq-columns';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Harbor",
  "mode": "light",
  "colors": {
    "canvas": "#f1f9fd",
    "surface": "#ffffff",
    "ink": "#0c2a3b",
    "muted": "#44606f",
    "line": "#d5e7f0",
    "accent": "#a8780a",
    "accentFg": "#1d1500"
  },
  "altColors": {
    "canvas": "#0a1f2c",
    "surface": "#102c3d",
    "ink": "#eaf6fb",
    "muted": "#9db9c7",
    "line": "#23465a",
    "accent": "#ffd24d",
    "accentFg": "#1d1500"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 12,
  "size": 16
};

export default function CleaningServiceTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Brightwell Home Cleaning",
              "links": [
                {
                  "label": "What is included",
                  "href": "#included"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Reviews",
                  "href": "#reviews"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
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
              "eyebrow": "Home cleaning across Waltham Forest, London",
              "title": "A clean home every week, from £58 a visit",
              "description": "A small local team that cleans flats and houses weekly or fortnightly, and does deep cleans and end of tenancy cleans when you need them. Tell us your home, get a price the same day.",
              "primary": {
                "label": "Get a quote in two minutes",
                "href": "#quote"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-clean1.avif",
                "alt": "A bright white kitchen with a marble island"
              },
              "note": "The same cleaner each visit. We bring our own supplies.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices" tone="muted">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Prices",
              "title": "Priced by the size of your home, not by the hour",
              "description": "The price depends on bedrooms, bathrooms, pets and how long since the last clean. We confirm it in writing before we come, and it does not change on the day.",
              "groups": [
                {
                  "title": "Regular clean, every visit",
                  "note": "Weekly or fortnightly, same cleaner",
                  "items": [
                    {
                      "name": "Studio or one bedroom flat",
                      "description": "One cleaner, supplies and vacuum included.",
                      "price": "£58",
                      "tags": [
                        "About 2 hours"
                      ]
                    },
                    {
                      "name": "Two bedroom flat or house",
                      "description": "One cleaner, supplies and vacuum included.",
                      "price": "£72",
                      "tags": [
                        "About 3 hours"
                      ]
                    },
                    {
                      "name": "Three bedroom house",
                      "description": "One or two cleaners, depending on the day.",
                      "price": "£92",
                      "tags": [
                        "About 4 hours"
                      ]
                    },
                    {
                      "name": "Four bedroom house",
                      "description": "Two cleaners, so it is done in one morning.",
                      "price": "£118",
                      "tags": [
                        "About 4 hours"
                      ]
                    }
                  ]
                },
                {
                  "title": "Deep clean, once",
                  "note": "Best as a first visit or a spring reset",
                  "items": [
                    {
                      "name": "One bedroom flat",
                      "description": "",
                      "price": "from £120",
                      "tags": []
                    },
                    {
                      "name": "Two bedroom flat",
                      "description": "",
                      "price": "from £165",
                      "tags": []
                    },
                    {
                      "name": "Three bedroom house",
                      "description": "",
                      "price": "from £215",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "End of tenancy",
                  "note": "Done to an agent's checklist",
                  "items": [
                    {
                      "name": "One bedroom flat",
                      "description": "",
                      "price": "from £175",
                      "tags": []
                    },
                    {
                      "name": "Two bedroom flat",
                      "description": "",
                      "price": "from £235",
                      "tags": []
                    },
                    {
                      "name": "Three bedroom house",
                      "description": "",
                      "price": "from £300",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Extras",
                  "note": "Added to any clean",
                  "items": [
                    {
                      "name": "Inside the oven",
                      "description": "Hob, tray and racks too.",
                      "price": "£40",
                      "tags": []
                    },
                    {
                      "name": "Inside the fridge",
                      "description": "Shelves and drawers out and washed.",
                      "price": "£20",
                      "tags": []
                    },
                    {
                      "name": "Inside windows",
                      "description": "Glass, frames and sills.",
                      "price": "from £30",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Weekly visits take £6 off each clean. Prices include supplies and VAT. Homes over four bedrooms get a quote.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="included">
        <PricingComparison
          props={{
            ...PricingComparisonSpec.defaults,
            ...{
              "eyebrow": "What is included",
              "title": "What you get with each kind of clean",
              "description": "Every clean follows a written checklist, so you know what is done before we arrive. The time is for a two bedroom flat.",
              "featureLabel": "Task",
              "plans": [
                {
                  "name": "Regular clean",
                  "featured": true
                },
                {
                  "name": "Deep clean",
                  "featured": false
                },
                {
                  "name": "End of tenancy",
                  "featured": false
                }
              ],
              "rows": [
                {
                  "feature": "Kitchen worktops, hob and sink",
                  "values": [
                    "yes",
                    "yes",
                    "yes"
                  ]
                },
                {
                  "feature": "Bathroom, toilet and shower",
                  "values": [
                    "yes",
                    "yes",
                    "yes"
                  ]
                },
                {
                  "feature": "Floors vacuumed and mopped",
                  "values": [
                    "yes",
                    "yes",
                    "yes"
                  ]
                },
                {
                  "feature": "Dusting of all reachable surfaces",
                  "values": [
                    "yes",
                    "yes",
                    "yes"
                  ]
                },
                {
                  "feature": "Beds made, bins emptied",
                  "values": [
                    "yes",
                    "yes",
                    "no"
                  ]
                },
                {
                  "feature": "Skirting boards and door frames",
                  "values": [
                    "no",
                    "yes",
                    "yes"
                  ]
                },
                {
                  "feature": "Limescale and grout scrubbed",
                  "values": [
                    "no",
                    "yes",
                    "yes"
                  ]
                },
                {
                  "feature": "Inside the oven and extractor",
                  "values": [
                    "Extra",
                    "yes",
                    "yes"
                  ]
                },
                {
                  "feature": "Inside the fridge and cupboards",
                  "values": [
                    "no",
                    "yes",
                    "yes"
                  ]
                },
                {
                  "feature": "Inside windows and sills",
                  "values": [
                    "Extra",
                    "Extra",
                    "yes"
                  ]
                },
                {
                  "feature": "Photos for your deposit check",
                  "values": [
                    "no",
                    "no",
                    "yes"
                  ]
                },
                {
                  "feature": "Time on site, two bedroom flat",
                  "values": [
                    "About 3 hours",
                    "About 6 hours",
                    "About 8 hours"
                  ]
                }
              ],
              "align": "start"
            },
          } as typeof PricingComparisonSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="why" tone="muted">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Why us",
              "title": "A small firm you can ask a straight question",
              "description": "Eight cleaners, one office and the owners on the phone. Here is what we promise and keep to.",
              "columns": "2",
              "items": [
                {
                  "icon": "shield",
                  "title": "Insured and vetted",
                  "description": "Public liability cover on every visit. Each cleaner has had ID and two references checked before their first day."
                },
                {
                  "icon": "users",
                  "title": "The same cleaner each time",
                  "description": "One named cleaner learns your home and how you like it. If they are away, we tell you who is covering."
                },
                {
                  "icon": "check",
                  "title": "No contract",
                  "description": "Skip a visit or stop with 48 hours notice. No contract and no exit fee."
                },
                {
                  "icon": "clock",
                  "title": "We put it right",
                  "description": "Missed a spot? Tell us within 24 hours and we come back and fix it, free."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="reviews">
        <TestimonialsRating
          props={{
            ...TestimonialsRatingSpec.defaults,
            ...{
              "eyebrow": "Reviews",
              "title": "What customers say after the first clean",
              "score": "",
              "outOf": "out of 5 stars",
              "basis": "",
              "reviews": [
                {
                  "stars": "5",
                  "headline": "Same face every other Thursday",
                  "text": "Rosa has cleaned our flat for a year. She knows where everything goes and I never have to explain anything twice. The price has not moved.",
                  "name": "Fiona K., Walthamstow",
                  "when": "3 weeks ago"
                },
                {
                  "stars": "5",
                  "headline": "Got our full deposit back",
                  "text": "They did the end of tenancy clean in a day and sent photos of every room. The agent found nothing to mark down.",
                  "name": "Ayo B., Leyton",
                  "when": "1 month ago"
                },
                {
                  "stars": "5",
                  "headline": "Worth it with two dogs",
                  "text": "I was nervous about the hair and the muddy paws. The floors are spotless every time and the dogs like her.",
                  "name": "Gareth M., Highams Park",
                  "when": "2 months ago"
                }
              ]
            },
          } as typeof TestimonialsRatingSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq" tone="muted">
        <FaqColumns
          props={{
            ...FaqColumnsSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "Quick answers before you book",
              "description": "Anything else, ask when you request your quote. A person replies, usually within two hours.",
              "items": [
                {
                  "question": "Do I need to be at home?",
                  "answer": "No. Many customers leave a key in a coded safe or with a neighbour. For the first visit, we like to meet you for ten minutes."
                },
                {
                  "question": "Do you bring your own products and vacuum?",
                  "answer": "Yes, all of it. If you prefer fragrance-free, eco products or your own, tell us and we use those."
                },
                {
                  "question": "What if I need to cancel a visit?",
                  "answer": "Tell us 48 hours before and nothing is charged. Later than that we charge half the visit."
                },
                {
                  "question": "How is the first clean different?",
                  "answer": "It takes about an hour longer, because we catch up on what has built up. After that it is the regular visit."
                },
                {
                  "question": "Will an end of tenancy clean pass the check?",
                  "answer": "We work to the usual agent checklist and send photos. If the agent finds something we missed, we return within 48 hours at no charge."
                },
                {
                  "question": "How do I pay?",
                  "answer": "By card or bank transfer after each clean. You get a receipt by email. We never ask for cash."
                }
              ],
              "align": "start"
            },
          } as typeof FaqColumnsSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="quote">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Free quote",
              "title": "Tell us about your home, get a price today",
              "description": "Write the number of bedrooms and bathrooms, your postcode and how often you would like us. We reply with a price, usually within two hours.",
              "details": [
                {
                  "label": "Call",
                  "value": "020 7946 0137"
                },
                {
                  "label": "Areas",
                  "value": "Walthamstow, Leyton, Leytonstone, Highams Park"
                },
                {
                  "label": "Office",
                  "value": "Unit 3, 52 Coppermill Lane, London E17"
                },
                {
                  "label": "Hours",
                  "value": "Monday to Saturday, 8:00 to 18:00"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "messageLabel": "Postcode, bedrooms and how often",
              "submit": "Get my quote",
              "consent": "We use your details to send this quote and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your details and will send a price within two hours.",
                "error": "Something went wrong. Please try again, or call 020 7946 0137."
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
              "brand": "Brightwell Home Cleaning",
              "links": [
                {
                  "label": "What is included",
                  "href": "#included"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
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
              "legal": "© 2026 Brightwell Home Cleaning Ltd, London. Fully insured."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
