// Florist template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point Order online at your own order form and the rest at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of this week's buckets, finished bouquets, wedding work and the shop, taken in daylight.
//  - Prices: the bouquets are a price list, so a price or a size changes in one place. Prices are written as said at the counter and the currency is named once under the list. The enquiry button leads to your own form.
//  - Style: blush pink and deep green with a rose accent, DM Sans throughout, soft corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import GalleryMasonry, { spec as GalleryMasonrySpec } from '../blocks/gallery-masonry';
import CtaSplit, { spec as CtaSplitSpec } from '../blocks/cta-split';
import TestimonialsGrid, { spec as TestimonialsGridSpec } from '../blocks/testimonials-grid';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Forest",
  "mode": "light",
  "colors": {
    "canvas": "#fbf0ed",
    "surface": "#fffaf8",
    "ink": "#17382a",
    "muted": "#5b6b60",
    "line": "#efd9d4",
    "accent": "#a3304f",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0f1b15",
    "surface": "#17271e",
    "ink": "#f8ece8",
    "muted": "#b3beb5",
    "line": "#2c4034",
    "accent": "#f0a1b6",
    "accentFg": "#2a0d17"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 14,
  "size": 16
};

export default function FloristTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Fernbank Flowers",
              "links": [
                {
                  "label": "Bouquets",
                  "href": "#bouquets"
                },
                {
                  "label": "Delivery",
                  "href": "#delivery"
                },
                {
                  "label": "Weddings",
                  "href": "#weddings"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                }
              ],
              "cta": {
                "label": "Order online",
                "href": "https://example.com/order"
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
              "eyebrow": "Florist on Tory Street, Wellington",
              "title": "Hand-tied flowers, delivered in Wellington today",
              "description": "Order before 1 pm and we deliver across central Wellington the same day. The flowers come fresh from two growers in the Hutt Valley and change with the season.",
              "primary": {
                "label": "Order for today",
                "href": "https://example.com/order"
              },
              "secondary": {
                "label": "See bouquets",
                "href": "#bouquets"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-florist1.avif",
                "alt": "A flower shop window in a brick building"
              },
              "note": "",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="bouquets" tone="muted">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Bouquets",
              "title": "Three sizes, tied the morning you order",
              "description": "What goes in depends on what came in. Tell us a colour or a person and we choose the flowers; we do not swap in anything that is past its best.",
              "groups": [
                {
                  "title": "Seasonal bouquets",
                  "note": "Wrapped in paper, with a card",
                  "items": [
                    {
                      "name": "Small",
                      "description": "A handful of the best stems this week.",
                      "price": "$45",
                      "tags": []
                    },
                    {
                      "name": "Medium",
                      "description": "Our usual. Fits a large jug.",
                      "price": "$75",
                      "tags": []
                    },
                    {
                      "name": "Large",
                      "description": "Generous and loose, for a table or a host.",
                      "price": "$120",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Other arrangements",
                  "note": "",
                  "items": [
                    {
                      "name": "Posy in a jar",
                      "description": "Small and low, with a glass jar you keep.",
                      "price": "$38",
                      "tags": []
                    },
                    {
                      "name": "Dried bunch",
                      "description": "Bleached and dyed stems that last a year.",
                      "price": "$55",
                      "tags": [
                        "Pick up"
                      ]
                    },
                    {
                      "name": "Monthly flowers",
                      "description": "A medium bouquet on the first Friday of each month.",
                      "price": "$70",
                      "tags": [
                        "Per month"
                      ]
                    },
                    {
                      "name": "Sympathy arrangement",
                      "description": "White and green, in a low bowl. Order online or in the shop.",
                      "price": "from $110",
                      "tags": [
                        "Next day"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in New Zealand dollars. Delivery is $9 inside our zone.",
              "link": {
                "label": "Order online",
                "href": "https://example.com/order"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="delivery">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Ordering and delivery",
              "title": "Order by 1 pm, flowers at the door by 5",
              "description": "We deliver in Te Aro, Mount Victoria, Newtown, Thorndon and Kelburn. Further out, ask and we will tell you the day.",
              "layout": "cards",
              "items": [
                {
                  "title": "Choose a size",
                  "description": "Pick small, medium or large, or tell us a budget, a colour and who it is for.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Write the card",
                  "description": "Your message is handwritten and tucked in with the stems. Delivery is $9 inside the zone.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We deliver",
                  "description": "Orders before 1 pm arrive between 2 and 5 pm. We send a text when the driver leaves.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="work" tone="muted">
        <GalleryMasonry
          props={{
            ...GalleryMasonrySpec.defaults,
            ...{
              "eyebrow": "In the shop",
              "title": "Some of what left the door this month",
              "description": "",
              "columns": "3",
              "items": [
                {
                  "shape": "tall",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-florist2.avif",
                    "alt": "A shop front with flowers outside"
                  },
                  "caption": "Peach and eucalyptus"
                },
                {
                  "shape": "square",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-florist3.avif",
                    "alt": "Shelves and tables of cut flowers in a bright shop"
                  },
                  "caption": "Sweet peas in a jar"
                },
                {
                  "shape": "wide",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-florist1.avif",
                    "alt": "A flower shop window in a brick building"
                  },
                  "caption": "Monday sorting"
                },
                {
                  "shape": "square",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-florist2.avif",
                    "alt": "A shop front with flowers outside"
                  },
                  "caption": "Dried bunch"
                },
                {
                  "shape": "tall",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-florist3.avif",
                    "alt": "Shelves and tables of cut flowers in a bright shop"
                  },
                  "caption": "Autumn dahlias"
                },
                {
                  "shape": "wide",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-florist1.avif",
                    "alt": "A flower shop window in a brick building"
                  },
                  "caption": "Low bowl in white and green"
                }
              ]
            },
          } as typeof GalleryMasonrySpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="weddings">
        <CtaSplit
          props={{
            ...CtaSplitSpec.defaults,
            ...{
              "title": "Weddings and events, from one bunch to the whole room",
              "description": "Tell us the date, the place and a rough budget. We reply within two days, and book a chat in the shop to talk through colours and flowers in season.",
              "primary": {
                "label": "Send an enquiry",
                "href": "https://example.com/weddings"
              },
              "secondary": {
                "label": "See bouquets",
                "href": "#bouquets"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-florist2.avif",
                "alt": "A shop front with flowers outside"
              }
            },
          } as typeof CtaSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="reviews">
        <TestimonialsGrid
          props={{
            ...TestimonialsGridSpec.defaults,
            ...{
              "eyebrow": "Customers",
              "title": "From the cards and messages",
              "items": [
                {
                  "quote": "I ordered at noon from the other side of the country. My mother had the flowers by four and rang me in tears. They looked exactly like the photo.",
                  "name": "Hamish B.",
                  "role": "Sent a medium bouquet"
                },
                {
                  "quote": "They did the flowers for our wedding in March. They were soft and a bit wild, and nothing wilted by the end of the night.",
                  "name": "Aroha and Tane R.",
                  "role": "Wedding clients"
                }
              ]
            },
          } as typeof TestimonialsGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit" tone="muted">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "Come in and smell the sweet peas",
              "address": "Fernbank Flowers\n58 Tory Street\nTe Aro, Wellington 6011",
              "hoursTitle": "Shop hours",
              "hours": [
                {
                  "day": "Monday",
                  "time": "Closed"
                },
                {
                  "day": "Tuesday to Friday",
                  "time": "08:00 to 17:30"
                },
                {
                  "day": "Saturday",
                  "time": "08:00 to 15:00"
                },
                {
                  "day": "Sunday",
                  "time": "10:00 to 14:00"
                }
              ],
              "phone": "",
              "email": "",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-1.svg",
                "alt": "Map of Te Aro with the shop marked on Tory Street, a short walk from Cuba Street",
                "srcDark": "https://ui.klarhimmel.com/pictures/map-1-dark.svg"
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
              "brand": "Fernbank Flowers",
              "links": [
                {
                  "label": "Bouquets",
                  "href": "#bouquets"
                },
                {
                  "label": "Delivery",
                  "href": "#delivery"
                },
                {
                  "label": "Weddings",
                  "href": "#weddings"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Fernbank Flowers Ltd, Wellington."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
