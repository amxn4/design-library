// Restaurant template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of the room, the plates and the kitchen.
//  - Forms: set `action` on the booking panel (it is `/replace-with-your-endpoint` now). With `method: 'post'` the form submits natively, with no JavaScript. The live demo never submits.
//  - Style: dark first (warm charcoal, a brass accent, DM Sans, nearly square corners); the light palette is the alternate mode. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarUtility, { spec as NavbarUtilitySpec } from '../blocks/navbar-utility';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import GalleryFeatured, { spec as GalleryFeaturedSpec } from '../blocks/gallery-featured';
import TestimonialQuote, { spec as TestimonialQuoteSpec } from '../blocks/testimonial-quote';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import ContactOffices, { spec as ContactOfficesSpec } from '../blocks/contact-offices';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Midnight",
  "mode": "dark",
  "colors": {
    "canvas": "#15120f",
    "surface": "#1f1a16",
    "ink": "#f3ece2",
    "muted": "#b5a998",
    "line": "#3a322a",
    "accent": "#d9a35b",
    "accentFg": "#1a1208"
  },
  "altColors": {
    "canvas": "#f7f2ea",
    "surface": "#ffffff",
    "ink": "#211b15",
    "muted": "#6b5f52",
    "line": "#e4dacb",
    "accent": "#8a5a1c",
    "accentFg": "#ffffff"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 3,
  "size": 16
};

export default function RestaurantTemplate() {
  return (
    <Theme theme="brand" style={style} mode="dark">
      <BlockSurface id="top">
        <NavbarUtility
          props={{
            ...NavbarUtilitySpec.defaults,
            ...{
              "brand": "Kolonien Kök",
              "note": "Tuesday to Sunday from 17:00. Six-course tasting menu on Fridays.",
              "utility": [
                {
                  "label": "031-390 06 12",
                  "href": "tel:+46313900612"
                },
                {
                  "label": "Gift cards",
                  "href": "https://example.com/gift"
                }
              ],
              "links": [
                {
                  "label": "Menu",
                  "href": "#menu"
                },
                {
                  "label": "The room",
                  "href": "#gallery"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                }
              ],
              "cta": {
                "label": "Book a table",
                "href": "#book"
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
              "eyebrow": "Seasonal cooking in Majorna",
              "title": "Dinner from the garden next door",
              "description": "A twenty-seat dining room, a short menu that changes with the week, and vegetables that were in the ground this morning. Sit at the bar or book a table.",
              "primary": {
                "label": "Book a table",
                "href": "#book"
              },
              "secondary": {
                "label": "See the menu",
                "href": "#menu"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-rest1.avif",
                "alt": "An empty dining room with long tables and pendant lamps"
              },
              "command": "",
              "note": "Walk-ins welcome at the bar from 17:00."
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="menu" tone="muted">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "This week",
              "title": "A short menu, written on Monday",
              "description": "We cook what the market garden down the street brings, and change a dish when an ingredient runs out. Plates come when they are ready; pass them round.",
              "groups": [
                {
                  "title": "To start",
                  "note": "",
                  "items": [
                    {
                      "name": "Grilled leeks",
                      "description": "Brown butter and hazelnut, from the garden.",
                      "price": "145",
                      "tags": [
                        "Vegetarian"
                      ]
                    },
                    {
                      "name": "Cured mackerel",
                      "description": "Pickled cucumber and dill, lightly smoked.",
                      "price": "165",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Mains",
                  "note": "",
                  "items": [
                    {
                      "name": "Barley risotto",
                      "description": "Mushrooms and aged cheese.",
                      "price": "195",
                      "tags": [
                        "Vegetarian"
                      ]
                    },
                    {
                      "name": "Pan-fried cod",
                      "description": "Beurre blanc and kale.",
                      "price": "285",
                      "tags": [
                        "Gluten-free"
                      ]
                    },
                    {
                      "name": "Lamb shoulder",
                      "description": "Slow-cooked, with beets and yoghurt. Takes 20 minutes.",
                      "price": "265",
                      "tags": [
                        "For two"
                      ]
                    },
                    {
                      "name": "Roast chicken",
                      "description": "Potato gratin and jus. Sundays only.",
                      "price": "245",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "To finish",
                  "note": "",
                  "items": [
                    {
                      "name": "Burnt honey ice cream",
                      "description": "Rye crumble.",
                      "price": "95",
                      "tags": []
                    },
                    {
                      "name": "Apple tart",
                      "description": "Baked to order, 15 minutes, with whipped cream.",
                      "price": "105",
                      "tags": []
                    },
                    {
                      "name": "Three cheeses",
                      "description": "Crispbread and fig jam.",
                      "price": "125",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in kronor, including VAT. Vegan and gluten-free on request; tell us about allergies when you book.",
              "link": {
                "label": "Book a table",
                "href": "#book"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="gallery">
        <GalleryFeatured
          props={{
            ...GalleryFeaturedSpec.defaults,
            ...{
              "eyebrow": "The room",
              "title": "Twenty seats and a view of the kitchen",
              "description": "A low ceiling, paper-shaded lamps and a counter where you can watch dinner being made.",
              "featured": {
                "media": {
                  "src": "https://ui.klarhimmel.com/pictures/photo-food1.avif",
                  "alt": "Caramelised figs on a white plate"
                },
                "caption": "The dining room before the first seating"
              },
              "thumbs": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-food2.avif",
                    "alt": "Three pasta dishes on white plates"
                  },
                  "caption": "A short list of natural wines"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-food3.avif",
                    "alt": "A table seen from above, set with several dishes"
                  },
                  "caption": "Bread from our own oven"
                }
              ]
            },
          } as typeof GalleryFeaturedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="press">
        <TestimonialQuote
          props={{
            ...TestimonialQuoteSpec.defaults,
            ...{
              "quote": "The kind of small restaurant that makes you want to move to the neighbourhood. Order the leeks, then order them again.",
              "name": "Ines Åkerlund",
              "role": "Food critic",
              "company": "Göteborgs Matblad",
              "photo": {
                "src": "https://ui.klarhimmel.com/pictures/avatar-5.svg",
                "alt": "Portrait of Ines Åkerlund",
                "srcDark": "https://ui.klarhimmel.com/pictures/avatar-5-dark.svg"
              }
            },
          } as typeof TestimonialQuoteSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book" tone="muted">
        <ContactBooking
          props={{
            ...ContactBookingSpec.defaults,
            ...{
              "eyebrow": "Book a table",
              "title": "Pick a time and we keep the table",
              "description": "Tables for one to six. For larger groups, write to us.",
              "options": [
                {
                  "label": "Call us",
                  "description": "Tuesday to Sunday, 15:00 to 22:00.",
                  "link": {
                    "label": "031-390 06 12",
                    "href": "tel:+46313900612"
                  }
                },
                {
                  "label": "Write to us",
                  "description": "Groups, allergies and special occasions.",
                  "link": {
                    "label": "Email us",
                    "href": "mailto:hello@kolonien.example"
                  }
                }
              ],
              "slotsTitle": "Free tables tonight and this weekend",
              "slots": [
                "17:30 tonight",
                "19:00 tonight",
                "20:30 tonight",
                "Fri 18:00",
                "Fri 20:00",
                "Sat 18:30"
              ],
              "submit": "Request this table",
              "action": "/replace-with-your-endpoint",
              "method": "post"
            },
          } as typeof ContactBookingSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit">
        <ContactOffices
          props={{
            ...ContactOfficesSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "Majorna, five minutes from the tram",
              "description": "The green door with the lamp over it. Book by phone or online; walk-ins at the bar.",
              "offices": [
                {
                  "city": "Kolonien Kök",
                  "address": "Allmänna vägen 14\n414 60 Göteborg",
                  "hours": "Tue to Sun, 17:00 to 23:00",
                  "email": "",
                  "phone": ""
                }
              ],
              "note": "Tram 3 or 9 to Mariaplan, then two minutes on foot. Step-free entrance at the back."
            },
          } as typeof ContactOfficesSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "brand": "Kolonien Kök",
              "links": [
                {
                  "label": "Menu",
                  "href": "#menu"
                },
                {
                  "label": "Book",
                  "href": "#book"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Kolonien Kök, Göteborg."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
