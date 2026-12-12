// Laundromat template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own app and pages.
//  - Images: every `media.src` is empty; the alt names the photo that belongs there. Use your own daylight photo of the machine floor and the folding counter.
//  - Prices: machines and wash and fold sit in one price list, so a price changes in one place. Hours are stated once, in the Visit section; keep the hero line in step.
//  - Style: soft lavender white with an orchid purple accent, DM Sans throughout, light and dark. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import FaqColumns, { spec as FaqColumnsSpec } from '../blocks/faq-columns';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "light",
  "colors": {
    "canvas": "#faf6fc",
    "surface": "#ffffff",
    "ink": "#26162e",
    "muted": "#5d4a67",
    "line": "#e6dbec",
    "accent": "#8f4aa6",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#18101d",
    "surface": "#21162a",
    "ink": "#f6eefa",
    "muted": "#baa8c6",
    "line": "#392a45",
    "accent": "#b97fd6",
    "accentFg": "#1a0b22"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function LaundromatTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Cobble Laundry",
              "links": [
                {
                  "label": "Wash and fold",
                  "href": "#fold"
                },
                {
                  "label": "Pickup",
                  "href": "#pickup"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                }
              ],
              "cta": {
                "label": "Prices",
                "href": "#prices"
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
              "eyebrow": "Laundromat on Western Avenue, Lincoln Square",
              "title": "Open 7 am to 10 pm, every day. Or drop it off and we fold it.",
              "description": "Self-service washers and dryers for a few dollars a load, or wash and fold at $1.85 a pound. Bring it in by 10 am and it is ready the same day.",
              "primary": {
                "label": "See machine prices",
                "href": "#prices"
              },
              "secondary": {
                "label": "Wash and fold",
                "href": "#fold"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-laundry1.avif",
                "alt": "A row of white front-loading washing machines"
              },
              "note": "Free Wi-Fi, a seating area and an attendant on site.",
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
              "title": "Pay by the size of the machine",
              "description": "Every machine shows its price and its capacity on the front. Washers run about 35 minutes. Dryers are paid by the 10 minutes, so add time only if the load is damp.",
              "groups": [
                {
                  "title": "Washers",
                  "note": "Front-load, hot, warm or cold",
                  "items": [
                    {
                      "name": "Small, 20 lb",
                      "description": "A few shirts, towels and jeans.",
                      "price": "$3.50",
                      "tags": []
                    },
                    {
                      "name": "Medium, 30 lb",
                      "description": "A normal week for one or two people.",
                      "price": "$5.00",
                      "tags": []
                    },
                    {
                      "name": "Large, 40 lb",
                      "description": "Sheets, towels and a full hamper.",
                      "price": "$7.00",
                      "tags": []
                    },
                    {
                      "name": "Extra large, 60 lb",
                      "description": "Comforters, duvets and sleeping bags.",
                      "price": "$10.00",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Dryers",
                  "note": "Paid by the time on the clock",
                  "items": [
                    {
                      "name": "Standard dryer",
                      "description": "One dryer takes a medium washer load.",
                      "price": "$0.50",
                      "tags": [
                        "10 minutes"
                      ]
                    },
                    {
                      "name": "Large dryer",
                      "description": "For large and extra large loads.",
                      "price": "$0.75",
                      "tags": [
                        "10 minutes"
                      ]
                    }
                  ]
                },
                {
                  "title": "Wash and fold",
                  "note": "Drop off, we do the rest",
                  "items": [
                    {
                      "name": "Wash, dry and fold",
                      "description": "Detergent and softener included. 15 lb minimum.",
                      "price": "$1.85",
                      "tags": [
                        "Per pound"
                      ]
                    },
                    {
                      "name": "Comforter or duvet",
                      "description": "Washed and dried flat, not folded.",
                      "price": "$18",
                      "tags": [
                        "Each"
                      ]
                    }
                  ]
                }
              ],
              "note": "Same day if dropped off by 10 am (ready from 5 pm, from 2 pm on Sunday); otherwise ready the next day by noon.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="fold">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Wash and fold",
              "title": "Leave it in the morning, take it home folded",
              "description": "We weigh your bag in front of you and write the weight on your ticket. Whites and colors are washed apart unless you ask us to mix them.",
              "layout": "cards",
              "items": [
                {
                  "title": "Drop off by 10 am",
                  "description": "Bring your bag to the counter. Tell us about stains, hot water or no dryer for any item.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We wash, dry and fold",
                  "description": "Your clothes are washed on their own, never with another customer's, then folded and bagged.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Pick up the same day",
                  "description": "Ready from 5 pm if dropped off by 10 am (from 2 pm on Sunday). Later drop-offs are ready by noon the next day. Pay by the pound when you collect.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="pickup">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Pickup and delivery",
              "title": "We come to you in Lincoln Square and Ravenswood",
              "description": "A flat $5 each way, free both ways when the wash and fold bag is over 30 lb. Call or text the shop the day before to book the slot.",
              "columns": "3",
              "items": [
                {
                  "icon": "box",
                  "title": "Pickup on Tuesday and Friday",
                  "description": "Leave the bag at your door or hand it over between 9 am and noon."
                },
                {
                  "icon": "clock",
                  "title": "Delivery on Wednesday and Saturday",
                  "description": "Folded and bagged, back at your door between 4 pm and 7 pm."
                },
                {
                  "icon": "compass",
                  "title": "Where we go",
                  "description": "Lincoln Square, Ravenswood and Andersonville. Further out, call and we will say if we can."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq" tone="muted">
        <FaqColumns
          props={{
            ...FaqColumnsSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "What to know before you come",
              "description": "If it is not here, ask the attendant. Someone is always on the floor while we are open.",
              "items": [
                {
                  "question": "How do I pay at the machines?",
                  "answer": "Every washer and dryer takes a debit or credit card, a phone tap, or the Cobble app. There is no coin slot, so you never need quarters."
                },
                {
                  "question": "What do you not take?",
                  "answer": "Leather, suede and fur. Anything soiled with gasoline, oil, paint or other chemicals. Dry-clean-only items and anything with a care label that says do not machine wash."
                },
                {
                  "question": "Can I leave my own laundry running?",
                  "answer": "Yes, but please come back when the cycle ends. We move finished loads to a basket after 15 minutes so the next person can use the machine."
                },
                {
                  "question": "Can I use my own detergent?",
                  "answer": "Yes, bring your own. Wash and fold already includes detergent and softener, so leave yours at home for that."
                },
                {
                  "question": "What if something is damaged or lost?",
                  "answer": "Tell us when you collect or call the same day. We look into it straight away and talk to you in person."
                },
                {
                  "question": "Is the shop open on holidays?",
                  "answer": "Yes. We keep the same hours every day of the year, holidays included."
                }
              ],
              "align": "start"
            },
          } as typeof FaqColumnsSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "Western Avenue in Lincoln Square",
              "address": "Cobble Laundry\nWestern Avenue\nLincoln Square, Chicago",
              "hoursTitle": "Hours",
              "hours": [
                {
                  "day": "Self-service, daily",
                  "time": "7 am to 10 pm"
                },
                {
                  "day": "Fold counter, Mon to Sat",
                  "time": "8 am to 6 pm"
                },
                {
                  "day": "Fold counter, Sunday",
                  "time": "10 am to 4 pm"
                }
              ],
              "phone": "312-555-0142",
              "email": "",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-4.svg",
                "alt": "Map of Lincoln Square with the laundromat marked on Western Avenue",
                "srcDark": "https://ui.klarhimmel.com/pictures/map-4-dark.svg"
              }
            },
          } as typeof ContactMapSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "brand": "Cobble Laundry",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Wash and fold",
                  "href": "#fold"
                },
                {
                  "label": "Pickup",
                  "href": "#pickup"
                },
                {
                  "label": "Cobble app",
                  "href": "https://example.com/app"
                }
              ],
              "legal": "© 2026 Cobble Laundry, Chicago."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
