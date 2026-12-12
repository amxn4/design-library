// Bakery template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; add your own photos (the alt text says which photo belongs where).
//  - Order ahead: the `#order` section explains ordering by text to the number in the navbar, so no form is needed. Replace the number (a range reserved for fiction) with your own.
//  - Style: sand and terracotta palette, DM Sans, radius 10. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import GalleryStrip, { spec as GalleryStripSpec } from '../blocks/gallery-strip';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import TestimonialQuote, { spec as TestimonialQuoteSpec } from '../blocks/testimonial-quote';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Sand",
  "mode": "light",
  "colors": {
    "canvas": "#fbf6ee",
    "surface": "#fffdf9",
    "ink": "#2a1d14",
    "muted": "#6a5848",
    "line": "#eadccb",
    "accent": "#b24a22",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#17110c",
    "surface": "#221a13",
    "ink": "#f6ece0",
    "muted": "#baa996",
    "line": "#3d3126",
    "accent": "#f29566",
    "accentFg": "#1f0f06"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 17
};

export default function BakeryTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Ember & Rye",
              "sticky": true,
              "links": [
                {
                  "label": "Today's bake",
                  "href": "#bake"
                },
                {
                  "label": "The bakery",
                  "href": "#gallery"
                },
                {
                  "label": "How to order",
                  "href": "#order"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                }
              ],
              "cta": {
                "label": "Order ahead",
                "href": "#order"
              },
              "secondary": {
                "label": "040-628 04 10",
                "href": "tel:+46406280410"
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
              "eyebrow": "Sourdough bakery in Möllevången, Malmö",
              "title": "Bread that was dough at midnight",
              "description": "Long-fermented sourdough, shaped by hand and out of the oven by 07:00. Cardamom buns on Saturdays and Sundays. Order ahead and your loaf is bagged with your name on it.",
              "primary": {
                "label": "Order ahead",
                "href": "#order"
              },
              "secondary": {
                "label": "",
                "href": ""
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-bakery1.avif",
                "alt": "A bakery counter with loaves and pastries behind glass"
              },
              "command": "",
              "note": "Open Tuesday to Sunday from 07:00. Most loaves are gone by 13:00."
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="bake" tone="muted">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Today's bake",
              "title": "On the shelf from 07:00",
              "description": "Baked fresh each morning. Reserve any of it for pickup and we hold it until 13:00.",
              "groups": [
                {
                  "title": "Loaves",
                  "note": "Every day we are open",
                  "items": [
                    {
                      "name": "Country sourdough",
                      "description": "Open crumb, blistered crust, 36-hour ferment.",
                      "price": "58",
                      "tags": []
                    },
                    {
                      "name": "Rye and caraway",
                      "description": "Dense, damp and sweet; keeps for a week.",
                      "price": "62",
                      "tags": []
                    },
                    {
                      "name": "Seeded wholegrain",
                      "description": "Sunflower, flax and sesame, 70 percent whole wheat.",
                      "price": "64",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Buns and pastries",
                  "note": "Until they are gone",
                  "items": [
                    {
                      "name": "Cardamom bun",
                      "description": "Rolled with Malmö-ground cardamom.",
                      "price": "32",
                      "tags": [
                        "Weekends"
                      ]
                    },
                    {
                      "name": "Butter croissant",
                      "description": "Laminated over three days, 27 layers.",
                      "price": "38",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in kronor, including 12 percent VAT. The bake changes with the flour.",
              "link": {
                "label": "Reserve your loaves",
                "href": "#order"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="gallery">
        <GalleryStrip
          props={{
            ...GalleryStripSpec.defaults,
            ...{
              "eyebrow": "From the oven",
              "title": "A morning at the bakery",
              "description": "",
              "stripLabel": "Photos of the bakes and the bakery, scroll sideways",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-bakery2.avif",
                    "alt": "Brown bread in a glass display counter"
                  },
                  "caption": "Country sourdough, scored by hand"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-bakery3.avif",
                    "alt": "Trays of bread and pastries in a bakery"
                  },
                  "caption": "Cardamom buns, Saturday and Sunday"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-bakery1.avif",
                    "alt": "A bakery counter with loaves and pastries behind glass"
                  },
                  "caption": "Shaping at 05:30"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-bakery2.avif",
                    "alt": "Brown bread in a glass display counter"
                  },
                  "caption": "Rye, cut open"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-bakery3.avif",
                    "alt": "Trays of bread and pastries in a bakery"
                  },
                  "caption": "Pickup orders, tagged and waiting"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-bakery1.avif",
                    "alt": "A bakery counter with loaves and pastries behind glass"
                  },
                  "caption": "Croissants, cooling"
                }
              ]
            },
          } as typeof GalleryStripSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="order" tone="muted">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Order ahead",
              "title": "Reserve tonight, collect tomorrow",
              "description": "No account, no app. Orders close at 20:00 the evening before.",
              "layout": "cards",
              "items": [
                {
                  "title": "Pick your loaves",
                  "description": "Choose from tomorrow's list by message or at the counter. Add buns on weekends.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Send your name",
                  "description": "Text us the order and a pickup time. We reply to confirm within the hour.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Collect and pay",
                  "description": "Your bag is on the shelf by the door with your name on it. Pay by card or Swish.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="quote">
        <TestimonialQuote
          props={{
            ...TestimonialQuoteSpec.defaults,
            ...{
              "quote": "I walk past three bakeries to get to this one. The rye is the reason, and the fact that they remember which loaf is mine.",
              "name": "Marta Lindqvist",
              "role": "Regular since 2022",
              "company": "Möllevången",
              "photo": {
                "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                "alt": "Portrait of a woman",
                "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
              }
            },
          } as typeof TestimonialQuoteSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "Find us on the corner",
              "address": "Rönneholmsvägen 14\n211 47 Malmö",
              "hoursTitle": "Opening hours",
              "hours": [
                {
                  "day": "Tuesday to Friday",
                  "time": "07:00 to 17:00"
                },
                {
                  "day": "Saturday and Sunday",
                  "time": "07:00 to 15:00"
                },
                {
                  "day": "Monday",
                  "time": "Closed"
                }
              ],
              "phone": "+46 40 628 04 10",
              "email": "",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-2.svg",
                "alt": "Map of Möllevången with the bakery marked on the corner, two minutes from the bus stop",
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
              "brand": "Ember & Rye",
              "links": [
                {
                  "label": "Today's bake",
                  "href": "#bake"
                },
                {
                  "label": "Order ahead",
                  "href": "#order"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Ember & Rye Bageri, Malmö."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
