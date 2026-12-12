// Hair salon template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point Book online at your booking system and the rest at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of the salon, each stylist and finished cuts and colour, with the client's permission.
//  - Prices: the services are a price list, so a price or a time changes in one place. Prices are written as said at the desk and the currency is named once under the list.
//  - Style: plum on warm white, Inter throughout, small corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import TestimonialsGrid, { spec as TestimonialsGridSpec } from '../blocks/testimonials-grid';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Editorial",
  "mode": "light",
  "colors": {
    "canvas": "#faf7f5",
    "surface": "#ffffff",
    "ink": "#231a20",
    "muted": "#6b5d66",
    "line": "#e8dfe3",
    "accent": "#7a2e57",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#161114",
    "surface": "#20191d",
    "ink": "#f4ecf0",
    "muted": "#b5a6ae",
    "line": "#3a2e35",
    "accent": "#e59ac2",
    "accentFg": "#22101a"
  },
  "fonts": {
    "display": "Inter",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 6,
  "size": 16
};

export default function HairSalonTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Lind & Lyng",
              "links": [
                {
                  "label": "Services",
                  "href": "#services"
                },
                {
                  "label": "Stylists",
                  "href": "#stylists"
                },
                {
                  "label": "Work",
                  "href": "#work"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                }
              ],
              "cta": {
                "label": "Book online",
                "href": "https://example.com/book"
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
              "eyebrow": "Hair salon in Grünerløkka, Oslo",
              "title": "Cuts and colour that still look right in eight weeks",
              "description": "Three stylists, one long room on Thorvald Meyers gate. We cut for how your hair grows, not for the photo, and tell you the price before we start.",
              "primary": {
                "label": "Book online",
                "href": "https://example.com/book"
              },
              "secondary": {
                "label": "See prices",
                "href": "#services"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-salon1.avif",
                "alt": "Salon chairs facing round mirrors on a dark wall"
              },
              "note": "Open until 20:00 on Thursdays. Free fringe trims between cuts.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="services" tone="muted">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Services and prices",
              "title": "You know the price before we start",
              "description": "Every visit starts with a short talk about what you want. Long or very thick hair can take longer; we say so before we begin.",
              "groups": [
                {
                  "title": "Cuts",
                  "note": "Wash and finish included",
                  "items": [
                    {
                      "name": "Cut, short hair",
                      "description": "",
                      "price": "690",
                      "tags": [
                        "45 min"
                      ]
                    },
                    {
                      "name": "Cut, long hair",
                      "description": "Past the shoulders.",
                      "price": "850",
                      "tags": [
                        "60 min"
                      ]
                    },
                    {
                      "name": "Child's cut",
                      "description": "Under 12.",
                      "price": "390",
                      "tags": [
                        "30 min"
                      ]
                    },
                    {
                      "name": "Fringe trim",
                      "description": "For clients between cuts.",
                      "price": "Free",
                      "tags": [
                        "10 min"
                      ]
                    }
                  ]
                },
                {
                  "title": "Colour",
                  "note": "Patch test 48 hours before a first colour",
                  "items": [
                    {
                      "name": "Root colour",
                      "description": "One colour at the roots.",
                      "price": "1 150",
                      "tags": [
                        "90 min"
                      ]
                    },
                    {
                      "name": "Full colour",
                      "description": "",
                      "price": "1 450",
                      "tags": [
                        "2 h"
                      ]
                    },
                    {
                      "name": "Balayage",
                      "description": "Hand-painted lightening, toned.",
                      "price": "from 2 400",
                      "tags": [
                        "3 h"
                      ]
                    },
                    {
                      "name": "Gloss",
                      "description": "Shine and tone between colours.",
                      "price": "650",
                      "tags": [
                        "40 min"
                      ]
                    }
                  ]
                },
                {
                  "title": "Finishing",
                  "note": "",
                  "items": [
                    {
                      "name": "Blow-dry",
                      "description": "",
                      "price": "450",
                      "tags": [
                        "30 min"
                      ]
                    },
                    {
                      "name": "Wedding and event hair",
                      "description": "A trial a few weeks before is included.",
                      "price": "from 1 600",
                      "tags": [
                        "90 min"
                      ]
                    },
                    {
                      "name": "Treatment",
                      "description": "A mask matched to your hair, with a head massage.",
                      "price": "350",
                      "tags": [
                        "20 min"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in kroner. Cancel up to 24 hours before at no cost.",
              "link": {
                "label": "Book online",
                "href": "https://example.com/book"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="stylists">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "Stylists",
              "title": "Three stylists, each with their own chair",
              "description": "Book the same person every time if you like; they keep notes on your colour.",
              "members": [
                {
                  "name": "Ingrid Lind",
                  "role": "Owner, cuts and curly hair",
                  "bio": "Seventeen years with scissors in Oslo and Copenhagen. Cuts curly hair dry, curl by curl.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                    "alt": "Portrait of Ingrid Lind",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                  }
                },
                {
                  "name": "Jonas Lyng",
                  "role": "Colour",
                  "bio": "Balayage and grey blending. Will talk you out of a colour that will not suit you.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-2.svg",
                    "alt": "Portrait of Jonas Lyng",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-2-dark.svg"
                  }
                },
                {
                  "name": "Amira Haddad",
                  "role": "Cuts and event hair",
                  "bio": "Short cuts, fades and wedding hair. Does the Thursday late shift.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-1.svg",
                    "alt": "Portrait of Amira Haddad",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-1-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="work" tone="muted">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "Recent work",
              "title": "From the last few weeks",
              "description": "Photographed in the salon, in daylight, with each client's permission.",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-salon2.avif",
                    "alt": "A salon interior in black and white with chairs and mirrors"
                  },
                  "caption": "Copper balayage"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-barber2.avif",
                    "alt": "Clippers, scissors and a comb on a slate mat"
                  },
                  "caption": "Textured pixie"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-salon1.avif",
                    "alt": "Salon chairs facing round mirrors on a dark wall"
                  },
                  "caption": "Dry curl cut"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-salon2.avif",
                    "alt": "A salon interior in black and white with chairs and mirrors"
                  },
                  "caption": "Grey blending"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-barber2.avif",
                    "alt": "Clippers, scissors and a comb on a slate mat"
                  },
                  "caption": "Wedding, low bun"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-salon1.avif",
                    "alt": "Salon chairs facing round mirrors on a dark wall"
                  },
                  "caption": "Child's bob"
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="reviews">
        <TestimonialsGrid
          props={{
            ...TestimonialsGridSpec.defaults,
            ...{
              "eyebrow": "Reviews",
              "title": "What clients say on the way out",
              "items": [
                {
                  "quote": "The first cut in years that grew out well. Ingrid asked how I actually do my hair in the morning, which nobody had done before.",
                  "name": "Siri M.",
                  "role": "Client since 2023"
                },
                {
                  "quote": "Jonas talked me out of platinum and into something I can keep. The price was exactly what he said.",
                  "name": "Thomas B.",
                  "role": "Colour client"
                },
                {
                  "quote": "Booked at nine at night for the next morning, in and out in forty minutes before work.",
                  "name": "Leila K.",
                  "role": "Thursday regular"
                }
              ]
            },
          } as typeof TestimonialsGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "Two doors down from the bakery",
              "address": "Thorvald Meyers gate 41\n0555 Oslo",
              "hoursTitle": "Opening hours",
              "hours": [
                {
                  "day": "Monday to Wednesday",
                  "time": "09:00 to 18:00"
                },
                {
                  "day": "Thursday",
                  "time": "09:00 to 20:00"
                },
                {
                  "day": "Friday",
                  "time": "09:00 to 17:00"
                },
                {
                  "day": "Saturday",
                  "time": "10:00 to 15:00"
                },
                {
                  "day": "Sunday",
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
                "alt": "Map of Grünerløkka with the salon marked on Thorvald Meyers gate, near the Olaf Ryes plass tram stop",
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
              "brand": "Lind & Lyng",
              "links": [
                {
                  "label": "Services",
                  "href": "#services"
                },
                {
                  "label": "Stylists",
                  "href": "#stylists"
                },
                {
                  "label": "Book online",
                  "href": "https://example.com/book"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Lind & Lyng Frisør, Oslo."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
