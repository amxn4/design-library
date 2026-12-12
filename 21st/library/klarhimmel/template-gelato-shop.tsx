// Gelato shop template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point the cart enquiry at your own form and the rest at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of the case, the tubs and the cart, taken in daylight.
//  - Flavours and prices: the flavour grid is the board for this week, edit it as the case changes; scoop prices sit in one price list and tub prices in the tubs grid. The allergen note says what the kitchen handles and sends people to staff, so keep it that way.
//  - Style: warm cream and aubergine ink with a raspberry-magenta accent (soft pink in dark mode), DM Sans throughout, rounded corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import CtaSplit, { spec as CtaSplitSpec } from '../blocks/cta-split';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "light",
  "colors": {
    "canvas": "#fdf4ee",
    "surface": "#fffaf6",
    "ink": "#2e1626",
    "muted": "#6a4d5f",
    "line": "#f0d9d8",
    "accent": "#ad3f85",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#1c0f19",
    "surface": "#27161f",
    "ink": "#fbeff3",
    "muted": "#c4a6b6",
    "line": "#40283a",
    "accent": "#fa8cc4",
    "accentFg": "#2a0a1c"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 16,
  "size": 16
};

export default function GelatoShopTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Aire Gelato",
              "links": [
                {
                  "label": "Flavours",
                  "href": "#flavours"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Tubs",
                  "href": "#tubs"
                },
                {
                  "label": "Events",
                  "href": "#events"
                }
              ],
              "cta": {
                "label": "Find us",
                "href": "#visit"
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
              "eyebrow": "Gelato and sorbet on Harrogate Road, Chapel Allerton, Leeds",
              "title": "Fresh gelato and sorbet, scooped every day but Monday",
              "description": "We churn small batches every morning from milk from a Yorkshire dairy, real pistachios and fruit in season. About a dozen flavours are in the case each day. Scoops from £3.20, tubs to take home, and a cart for your event.",
              "primary": {
                "label": "See the flavours",
                "href": "#flavours"
              },
              "secondary": {
                "label": "Event cart",
                "href": "#events"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-gelato1.avif",
                "alt": "Tubs of gelato in a display case"
              },
              "note": "Open Tuesday to Sunday. Closed Mondays.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="flavours" tone="muted">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "In the case",
              "title": "Six that come round most weeks",
              "description": "We rotate flavours through the week, so the case changes. Ask at the counter for today's, and taste before you choose.",
              "columns": "3",
              "items": [
                {
                  "title": "Pistachio",
                  "description": "Roasted Sicilian pistachios, a little salt, no colouring. Milk based."
                },
                {
                  "title": "Salted caramel",
                  "description": "Slow cooked caramel with sea salt flakes. Milk based."
                },
                {
                  "title": "Dark chocolate",
                  "description": "70% cocoa and nothing else but milk and sugar. Milk based."
                },
                {
                  "title": "Raspberry sorbet",
                  "description": "Fruit, sugar and lemon juice. No milk in the recipe, made in a kitchen that uses milk."
                },
                {
                  "title": "Lemon and basil sorbet",
                  "description": "Sharp and green, with basil from the greengrocer next door. No milk in the recipe, made in a kitchen that uses milk."
                },
                {
                  "title": "Rhubarb and custard",
                  "description": "Forced Yorkshire rhubarb folded through egg custard gelato. Milk based."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Prices",
              "title": "Pay by the scoop, in a cup or a cone",
              "description": "Two scoops can be two flavours. Tasting spoons are free.",
              "groups": [
                {
                  "title": "Scoops",
                  "note": "Cup or plain cone included",
                  "items": [
                    {
                      "name": "One scoop",
                      "description": "Any gelato or sorbet.",
                      "price": "£3.20",
                      "tags": []
                    },
                    {
                      "name": "Two scoops",
                      "description": "Two flavours, or the same one twice.",
                      "price": "£5.80",
                      "tags": []
                    },
                    {
                      "name": "Three scoops",
                      "description": "For one hungry person or two sharing.",
                      "price": "£8.00",
                      "tags": []
                    },
                    {
                      "name": "Waffle cone",
                      "description": "Baked here each morning. Added to any size.",
                      "price": "+£0.80",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Other things",
                  "note": "",
                  "items": [
                    {
                      "name": "Affogato",
                      "description": "One scoop of vanilla with a hot espresso poured over.",
                      "price": "£4.90",
                      "tags": []
                    },
                    {
                      "name": "Sundae",
                      "description": "Three scoops, sauce, cream and crushed biscuit.",
                      "price": "£8.50",
                      "tags": []
                    },
                    {
                      "name": "Kids' cup",
                      "description": "One small scoop and a wafer.",
                      "price": "£2.40",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in pounds sterling, card or cash. Our kitchen handles milk, eggs, nuts and gluten. We cannot promise any flavour is free of them, so please ask staff about the ingredients.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="tubs">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "To take home",
              "title": "Tubs packed to order",
              "description": "Choose the flavours at the counter and we pack them cold. Up to three tubs the same day; a party box or more, order a day ahead.",
              "columns": "3",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-gelato2.avif",
                    "alt": "A lit shop front in the evening"
                  },
                  "caption": "Small tub, 250 ml",
                  "price": "£6.00",
                  "note": "One flavour, about two portions."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-gelato1.avif",
                    "alt": "Tubs of gelato in a display case"
                  },
                  "caption": "Medium tub, 500 ml",
                  "price": "£10.50",
                  "note": "One flavour, about four portions."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-gelato2.avif",
                    "alt": "A lit shop front in the evening"
                  },
                  "caption": "Large tub, 1 litre",
                  "price": "£18.00",
                  "note": "One flavour, about eight portions."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-gelato1.avif",
                    "alt": "Tubs of gelato in a display case"
                  },
                  "caption": "Sorbet trio",
                  "price": "£16.00",
                  "note": "Three 250 ml tubs, three sorbet flavours."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/scr-card.avif",
                    "alt": "A card with a badge, a title, a short description and a button",
                    "srcDark": "https://ui.klarhimmel.com/pictures/scr-card-dark.avif"
                  },
                  "caption": "Biscuit sandwiches",
                  "price": "£17.00",
                  "note": "Box of six, vanilla or chocolate gelato."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-gelato2.avif",
                    "alt": "A lit shop front in the evening"
                  },
                  "caption": "Party box",
                  "price": "£38.00",
                  "note": "Four 500 ml tubs, packed on ice."
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="events" tone="muted">
        <CtaSplit
          props={{
            ...CtaSplitSpec.defaults,
            ...{
              "title": "The gelato cart, at your party, wedding or street fair",
              "description": "We bring a hand-pushed cart, two staff and six flavours, and serve for two hours from £420. Tell us the date, the place and roughly how many people, and we reply within two days. We cover Leeds and the towns around it.",
              "primary": {
                "label": "Ask about the cart",
                "href": "https://example.com/events"
              },
              "secondary": {
                "label": "See tub prices",
                "href": "#tubs"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-gelato1.avif",
                "alt": "Tubs of gelato in a display case"
              }
            },
          } as typeof CtaSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "Before you come in",
              "description": "",
              "items": [
                {
                  "question": "Which flavours have no milk in them?",
                  "answer": "Our sorbets are made with fruit, sugar and water and no milk. They are made in the same kitchen as our milk and egg gelato, so we cannot promise they are dairy free or safe for an allergy. Ask staff how a flavour is made."
                },
                {
                  "question": "What about nuts and other allergies?",
                  "answer": "Nuts, milk, eggs and gluten are all used in the kitchen every day. We cannot promise any flavour is free of them. Ask at the counter and staff will go through the ingredients with you."
                },
                {
                  "question": "Can I order a tub for the same day?",
                  "answer": "Yes, for up to three tubs. Come in and we pack them while you wait. For a party box or more, order a day ahead."
                },
                {
                  "question": "Can I book the cart for a small event?",
                  "answer": "Yes. The cart suits groups from 30 to about 120 people. For fewer than 30, a party box from the shop usually suits better."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit" tone="muted">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "Find us in Chapel Allerton",
              "address": "Aire Gelato\nHarrogate Road\nChapel Allerton, Leeds",
              "hoursTitle": "Opening hours",
              "hours": [
                {
                  "day": "Monday",
                  "time": "Closed"
                },
                {
                  "day": "Tuesday to Thursday",
                  "time": "12:00 to 20:00"
                },
                {
                  "day": "Friday",
                  "time": "12:00 to 21:00"
                },
                {
                  "day": "Saturday",
                  "time": "11:00 to 21:00"
                },
                {
                  "day": "Sunday",
                  "time": "11:00 to 19:00"
                }
              ],
              "phone": "0113 496 0158",
              "email": "hello@airegelato.example",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-2.svg",
                "alt": "Map of Chapel Allerton with the shop marked on Harrogate Road, a short walk from the bus stop and the high street",
                "srcDark": "https://ui.klarhimmel.com/pictures/map-2-dark.svg"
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
              "brand": "Aire Gelato",
              "links": [
                {
                  "label": "Flavours",
                  "href": "#flavours"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Events",
                  "href": "#events"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Aire Gelato Ltd, Leeds."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
