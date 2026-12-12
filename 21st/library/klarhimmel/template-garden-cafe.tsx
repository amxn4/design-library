// Garden café template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Add your own photos of the garden, the plates and the cakes.
//  - Forms: this page has no form. If you add one, set its `action` (use `/replace-with-your-endpoint` until you have an endpoint) and a Forms: line.
//  - Style: leaf green on cream, DM Sans, softly rounded corners. The hero note sums up the opening hours in the Visit section: keep both in step.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarCentered, { spec as NavbarCenteredSpec } from '../blocks/navbar-centered';
import HeroCentered, { spec as HeroCenteredSpec } from '../blocks/hero-centered';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import GalleryFeatured, { spec as GalleryFeaturedSpec } from '../blocks/gallery-featured';
import TestimonialQuote, { spec as TestimonialQuoteSpec } from '../blocks/testimonial-quote';
import CtaSplit, { spec as CtaSplitSpec } from '../blocks/cta-split';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Forest",
  "mode": "light",
  "colors": {
    "canvas": "#f6f2e6",
    "surface": "#fffdf6",
    "ink": "#14261b",
    "muted": "#4f5f54",
    "line": "#d9d4bd",
    "accent": "#2a6b3f",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0e1912",
    "surface": "#16251b",
    "ink": "#eef2e6",
    "muted": "#a3b3a5",
    "line": "#2b3d2f",
    "accent": "#7fcf94",
    "accentFg": "#0b1a10"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "Geist Mono"
  },
  "radius": 14,
  "size": 17
};

export default function GardenCafeTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarCentered
          props={{
            ...NavbarCenteredSpec.defaults,
            ...{
              "brand": "Café Jacarandá",
              "links": [
                {
                  "label": "Garden",
                  "href": "#garden"
                },
                {
                  "label": "Menu",
                  "href": "#menu"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                }
              ],
              "secondary": {
                "label": "",
                "href": ""
              },
              "cta": {
                "label": "Find us",
                "href": "#visit"
              }
            },
          } as typeof NavbarCenteredSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroCentered
          props={{
            ...HeroCenteredSpec.defaults,
            ...{
              "eyebrow": "Garden café in Príncipe Real, Lisbon",
              "title": "Breakfast, lunch and cake under the jacaranda",
              "description": "Twelve tables in a walled garden, a short menu cooked every morning, and cake that sells out by four.",
              "primary": {
                "label": "See the menu",
                "href": "#menu"
              },
              "secondary": {
                "label": "",
                "href": ""
              },
              "note": "Daily April to October, weekends in winter. No bookings, just turn up.",
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-food3.avif",
                "alt": "A table seen from above, set with several dishes"
              }
            },
          } as typeof HeroCenteredSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="menu" tone="muted">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "The menu",
              "title": "Three short lists, written each morning",
              "description": "Everything is made in our small kitchen. Eggs from a farm near Sintra, bread from the baker on the corner.",
              "groups": [
                {
                  "title": "Breakfast",
                  "note": "08:30 to 12:00",
                  "items": [
                    {
                      "name": "Scrambled eggs on sourdough",
                      "description": "With tomato and olive oil.",
                      "price": "8.50",
                      "tags": []
                    },
                    {
                      "name": "Pastel de nata",
                      "description": "Warm from 09:00.",
                      "price": "1.80",
                      "tags": []
                    },
                    {
                      "name": "Yoghurt and figs",
                      "description": "Honey and toasted almonds.",
                      "price": "6.50",
                      "tags": []
                    },
                    {
                      "name": "Torrada",
                      "description": "Thick toast with butter and jam.",
                      "price": "3.50",
                      "tags": []
                    },
                    {
                      "name": "Flat white or galão",
                      "description": "",
                      "price": "2.50",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Lunch",
                  "note": "12:00 to 16:00",
                  "items": [
                    {
                      "name": "Soup of the day",
                      "description": "With bread.",
                      "price": "6.00",
                      "tags": [
                        "Vegetarian"
                      ]
                    },
                    {
                      "name": "Chickpea and spinach stew",
                      "description": "With a poached egg.",
                      "price": "12.00",
                      "tags": [
                        "Vegetarian"
                      ]
                    },
                    {
                      "name": "Grilled sardines",
                      "description": "Potato salad and lemon.",
                      "price": "14.00",
                      "tags": [
                        "Fridays"
                      ]
                    },
                    {
                      "name": "Courgette tart",
                      "description": "Green salad.",
                      "price": "11.00",
                      "tags": [
                        "Vegetarian"
                      ]
                    },
                    {
                      "name": "Glass of vinho verde",
                      "description": "",
                      "price": "4.00",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Cakes",
                  "note": "From 10:00 until they are gone",
                  "items": [
                    {
                      "name": "Lemon and almond cake",
                      "description": "",
                      "price": "4.20",
                      "tags": []
                    },
                    {
                      "name": "Chocolate and olive oil cake",
                      "description": "",
                      "price": "4.50",
                      "tags": []
                    },
                    {
                      "name": "Orange blossom cheesecake",
                      "description": "",
                      "price": "4.80",
                      "tags": []
                    },
                    {
                      "name": "Pear and ginger loaf",
                      "description": "",
                      "price": "3.90",
                      "tags": []
                    },
                    {
                      "name": "Pot of tea for two",
                      "description": "",
                      "price": "5.00",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in euros. Vegetarian by default; ask about allergies at the counter.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Find us",
              "title": "Through the green gate, past the bookshop",
              "address": "Rua da Escola Politécnica 118\n1250-100 Lisboa",
              "hoursTitle": "Opening hours",
              "hours": [
                {
                  "day": "Every day, April to October",
                  "time": "08:30 to 18:00"
                },
                {
                  "day": "Fridays, July and August",
                  "time": "until 22:00"
                },
                {
                  "day": "Weekends, November to March",
                  "time": "09:00 to 17:00"
                },
                {
                  "day": "Weekdays, November to March",
                  "time": "Closed"
                }
              ],
              "phone": "",
              "email": "",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-4.svg",
                "alt": "Map of Príncipe Real in Lisbon with the café marked, a five-minute walk from the Rato metro station",
                "srcDark": "https://ui.klarhimmel.com/pictures/map-4-dark.svg"
              }
            },
          } as typeof ContactMapSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="garden" tone="muted">
        <GalleryFeatured
          props={{
            ...GalleryFeaturedSpec.defaults,
            ...{
              "eyebrow": "The garden",
              "title": "Twelve tables, one old tree",
              "description": "A walled courtyard behind Rua da Escola Politécnica, planted with lemon trees, rosemary and a jacaranda that turns the whole garden purple in June.",
              "featured": {
                "media": {
                  "src": "https://ui.klarhimmel.com/pictures/photo-plant2.avif",
                  "alt": "A bed of flowering begonias in a garden"
                },
                "caption": "The garden from the gate, mid-morning in June"
              },
              "thumbs": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-rest1.avif",
                    "alt": "An empty dining room with long tables and pendant lamps"
                  },
                  "caption": "The shady corner by the lemon tree"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-food1.avif",
                    "alt": "Caramelised figs on a white plate"
                  },
                  "caption": "Friday evenings in July, until 22:00"
                }
              ]
            },
          } as typeof GalleryFeaturedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="guests">
        <TestimonialQuote
          props={{
            ...TestimonialQuoteSpec.defaults,
            ...{
              "quote": "We came for breakfast and stayed until the cake was gone. Quiet, green and ten minutes from the busiest street in Lisbon. It is the first place I take visitors.",
              "name": "Inês Duarte",
              "role": "Regular since 2021",
              "company": "Príncipe Real",
              "photo": {
                "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                "alt": "Portrait of a smiling woman",
                "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
              }
            },
          } as typeof TestimonialQuoteSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hire" tone="muted">
        <CtaSplit
          props={{
            ...CtaSplitSpec.defaults,
            ...{
              "title": "Hire the garden for your own table",
              "description": "Birthdays, baby showers and long lunches for 15 to 40 people, Mondays to Thursdays in winter and evenings in summer. Menus from €28 per person.",
              "primary": {
                "label": "Ask about hire",
                "href": "mailto:garden@example.com"
              },
              "secondary": {
                "label": "",
                "href": ""
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-patio1.avif",
                "alt": "A stone path lined with ferns and flowers"
              }
            },
          } as typeof CtaSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "brand": "Café Jacarandá",
              "links": [
                {
                  "label": "Garden",
                  "href": "#garden"
                },
                {
                  "label": "Menu",
                  "href": "#menu"
                },
                {
                  "label": "Hire",
                  "href": "#hire"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                }
              ],
              "legal": "© 2026 Café Jacarandá Lda. Rua da Escola Politécnica 118, Lisboa."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
