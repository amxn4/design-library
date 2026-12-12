// Bike shop template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of the workshop, the team and each bike for sale, taken in daylight. Bike prices sit in the captions, so change them there.
//  - Forms: set `action` on the booking form (it is `/replace-with-your-endpoint` now), method post. It asks for a mobile because the shop texts when the bike is ready.
//  - Style: pale lime-grey with a deep green accent (bright lime in dark mode), Space Grotesk headlines and Inter text, light and dark. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "light",
  "colors": {
    "canvas": "#f4f6ee",
    "surface": "#ffffff",
    "ink": "#1a2210",
    "muted": "#555f47",
    "line": "#dde3cf",
    "accent": "#4d7c0f",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#12170c",
    "surface": "#1b2214",
    "ink": "#e9efdd",
    "muted": "#a7b394",
    "line": "#2e3a20",
    "accent": "#a3e635",
    "accentFg": "#14210a"
  },
  "fonts": {
    "display": "Space Grotesk",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 8,
  "size": 16
};

export default function BikeShopTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Backwheel Cycles",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Drop-off",
                  "href": "#dropoff"
                },
                {
                  "label": "Bikes for sale",
                  "href": "#bikes"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                }
              ],
              "cta": {
                "label": "Book a service",
                "href": "#book"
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
              "eyebrow": "Bike repair and sales on Gloucester Road, Bristol",
              "title": "Your bike fixed, usually the same week",
              "description": "Book a service online, or wheel it in for a puncture or a quick fix while you wait. We text you the moment it is ready.",
              "primary": {
                "label": "Book a service",
                "href": "#book"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-bike3.avif",
                "alt": "A bicycle in a workshop with tools on the wall behind"
              },
              "note": "Drop-ins welcome for punctures and small fixes.",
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
              "eyebrow": "Service prices",
              "title": "Fixed prices, parts extra",
              "description": "The price you see is for the labour. If we find a worn part, we ring and tell you the cost before we fit anything.",
              "groups": [
                {
                  "title": "Services",
                  "note": "Booked in, back in 3 to 5 working days",
                  "items": [
                    {
                      "name": "Safety check",
                      "description": "Brakes, tyres, gears, chain and bolts checked. Small adjustments included.",
                      "price": "£35",
                      "tags": []
                    },
                    {
                      "name": "Standard service",
                      "description": "Safety check, plus gears and brakes set up, chain cleaned and wheels trued.",
                      "price": "£85",
                      "tags": []
                    },
                    {
                      "name": "Full overhaul",
                      "description": "Bike stripped, every part cleaned, bearings regreased and rebuilt.",
                      "price": "£185",
                      "tags": [
                        "Up to 5 days"
                      ]
                    }
                  ]
                },
                {
                  "title": "Quick fixes",
                  "note": "Drop in, no booking needed",
                  "items": [
                    {
                      "name": "Puncture repair",
                      "description": "Tube patched or replaced, tyre checked for what caused it.",
                      "price": "£12",
                      "tags": [
                        "While you wait"
                      ]
                    },
                    {
                      "name": "Brake bleed",
                      "description": "Hydraulic brakes bled with fresh fluid.",
                      "price": "£25",
                      "tags": [
                        "Per brake"
                      ]
                    },
                    {
                      "name": "Gear adjustment",
                      "description": "Indexing set so it shifts cleanly again.",
                      "price": "£15",
                      "tags": [
                        "While you wait"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in pounds sterling and include VAT. Parts are extra and we show you the old ones.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="dropoff">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Dropping off your bike",
              "title": "What happens when you leave it with us",
              "description": "Bring it any time we are open. Leaving a bike takes about five minutes.",
              "layout": "cards",
              "items": [
                {
                  "title": "We look it over",
                  "description": "A mechanic checks the bike with you at the counter and writes down what you want done.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "You get a ticket",
                  "description": "Your name and number go on a tag on the bike. You get a ticket with the price and a day it should be done.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We fix it",
                  "description": "If we find more than we agreed, we ring you with the cost. Nothing extra is done without a yes.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We text you",
                  "description": "You get a text when it is ready. Pay when you collect it, by card or cash.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="bikes">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "Refurbished bikes",
              "title": "Ex-commuters, serviced and ready to ride",
              "description": "Every bike for sale is stripped, rebuilt and test-ridden by us, with a three-month check-up free. Come and try one.",
              "columns": "3",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-bike1.avif",
                    "alt": "A workshop wall with tools and a workbench"
                  },
                  "caption": "Dutch-style city bike",
                  "price": "£260",
                  "note": "7 speed hub, new tyres and chain, rack and lights. Medium frame."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-bike3.avif",
                    "alt": "A bicycle in a workshop with tools on the wall behind"
                  },
                  "caption": "Hybrid commuter",
                  "price": "£185",
                  "note": "21 speed, new brake pads and cables, mudguards fitted. Large frame."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-bike1.avif",
                    "alt": "A workshop wall with tools and a workbench"
                  },
                  "caption": "Road bike",
                  "price": "£340",
                  "note": "16 speed, aluminium frame, new bar tape and tyres. 56 cm."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-bike3.avif",
                    "alt": "A bicycle in a workshop with tools on the wall behind"
                  },
                  "caption": "Kids 20 inch bike",
                  "price": "£75",
                  "note": "For about 6 to 9 years. Single speed, new grips."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-bike1.avif",
                    "alt": "A workshop wall with tools and a workbench"
                  },
                  "caption": "Folding bike",
                  "price": "£210",
                  "note": "6 speed, folds in under a minute, new saddle."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-bike3.avif",
                    "alt": "A bicycle in a workshop with tools on the wall behind"
                  },
                  "caption": "Hardtail mountain bike",
                  "price": "£230",
                  "note": "24 speed, front suspension serviced, new tyres. Medium frame."
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="team" tone="muted">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "The mechanics",
              "title": "Three people who will tell you the truth about your bike",
              "description": "If it is cheaper to replace than to repair, we say so.",
              "members": [
                {
                  "name": "Rhys Tanner",
                  "role": "Owner, head mechanic",
                  "bio": "Opened the shop in 2014 after ten years in workshops. Does the full overhauls himself.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-1.svg",
                    "alt": "Portrait of Rhys Tanner",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-1-dark.svg"
                  }
                },
                {
                  "name": "Zainab Okoro",
                  "role": "Mechanic",
                  "bio": "Trained at a racing bike workshop. Your first call for gears, brakes and wheel truing.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-3.svg",
                    "alt": "Portrait of Zainab Okoro",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-3-dark.svg"
                  }
                },
                {
                  "name": "Joel Marlow",
                  "role": "Mechanic, front desk",
                  "bio": "Fixes the punctures, books you in and sends the texts. Will find you a bike that fits.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                    "alt": "Portrait of Joel Marlow smiling",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Book a service",
              "title": "Tell us about your bike",
              "description": "Say what kind of bike it is and what you would like done. We reply within one working day with a drop-off time.",
              "details": [
                {
                  "label": "Phone",
                  "value": "0117 496 0142"
                },
                {
                  "label": "Email",
                  "value": "service@backwheel.example"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Mobile, for the ready text",
              "messageLabel": "Your bike and what it needs",
              "submit": "Request a booking",
              "consent": "We use your number only to text you about this bike.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your request and will reply within one working day.",
                "error": "Something went wrong. Please try again, or ring 0117 496 0142."
              }
            },
          } as typeof ContactFormSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit" tone="muted">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "Find us on Gloucester Road",
              "address": "Backwheel Cycles\n214 Gloucester Road\nBishopston, Bristol BS7",
              "hoursTitle": "Opening hours",
              "hours": [
                {
                  "day": "Monday to Friday",
                  "time": "8:30am to 6pm"
                },
                {
                  "day": "Saturday",
                  "time": "9am to 5pm"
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
                "src": "https://ui.klarhimmel.com/pictures/map-2.svg",
                "alt": "Map of Bishopston with the shop marked on Gloucester Road, close to the Horfield Road junction",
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
              "brand": "Backwheel Cycles",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Bikes for sale",
                  "href": "#bikes"
                },
                {
                  "label": "Book a service",
                  "href": "#book"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Backwheel Cycles Ltd, Bristol."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
