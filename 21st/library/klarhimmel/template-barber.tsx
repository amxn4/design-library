// Barbershop template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point Instagram and Privacy at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of the shop and the chairs in daylight, a real portrait of each barber, and fresh cuts shot from the side and the back.
//  - Forms: set `action` on the booking form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The barber the visitor picks is sent as `choice`, next to the slot, name, email and phone. The live demo never submits.
//  - Style: dark first (near-black blue-green with a cold cyan-steel accent, Geist, small corners); the light palette is the alternate mode. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Midnight",
  "mode": "dark",
  "colors": {
    "canvas": "#0a1214",
    "surface": "#111b1e",
    "ink": "#e9f2f4",
    "muted": "#9db2b7",
    "line": "#22343a",
    "accent": "#68d3ca",
    "accentFg": "#04181c"
  },
  "altColors": {
    "canvas": "#f1f6f7",
    "surface": "#ffffff",
    "ink": "#0f1c20",
    "muted": "#4a5d63",
    "line": "#d3e0e3",
    "accent": "#0a6680",
    "accentFg": "#ffffff"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "JetBrains Mono"
  },
  "radius": 6,
  "size": 16
};

export default function BarberTemplate() {
  return (
    <Theme theme="brand" style={style} mode="dark">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Ironside Barbers",
              "links": [
                {
                  "label": "Walk-ins",
                  "href": "#walk-ins"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Barbers",
                  "href": "#barbers"
                },
                {
                  "label": "Hours",
                  "href": "#visit"
                }
              ],
              "cta": {
                "label": "Book a chair",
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
              "eyebrow": "Barbershop, Highlands, Denver",
              "title": "Three chairs, no rush, a proper cut",
              "description": "Walk in any day and put your name on the board, or book a chair ahead. Most cuts take 30 minutes, shaves 40, and every haircut ends with a hot towel and a neck shave.",
              "primary": {
                "label": "Book a chair",
                "href": "#book"
              },
              "secondary": {
                "label": "How walk-ins work",
                "href": "#walk-ins"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-barber1.avif",
                "alt": "An empty barbershop with chairs and mirrors"
              },
              "command": "",
              "note": "Open Tuesday to Sunday."
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="walk-ins" tone="muted">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Walk-ins and booking",
              "title": "Walk in, or book ahead. Both work.",
              "description": "Booked times are held for you, so a booking never waits behind the board. Walk-ins take the next free chair.",
              "layout": "cards",
              "items": [
                {
                  "title": "Put your name on the board",
                  "description": "Come in and write your name on the board by the door. We cut in the order of the board.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We text when you are two away",
                  "description": "Leave a mobile number and we text when two people are ahead of you. Without a number, stay within sight of the door.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Or book a chair",
                  "description": "Booked times are held for ten minutes. After that the chair goes to the board, and we rebook you.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Cuts and shaves",
              "title": "What it costs and how long it takes",
              "description": "The price is the same for all three barbers. Times are the chair time we plan for.",
              "groups": [
                {
                  "title": "Haircuts",
                  "note": "Neck shave and hot towel included",
                  "items": [
                    {
                      "name": "Classic cut",
                      "description": "Scissors or clippers, finished with a razor line.",
                      "price": "$38",
                      "tags": [
                        "30 min"
                      ]
                    },
                    {
                      "name": "Skin fade",
                      "description": "Taken down to the skin, blended by hand.",
                      "price": "$44",
                      "tags": [
                        "45 min"
                      ]
                    },
                    {
                      "name": "Buzz cut",
                      "description": "One length all over, with a tidy edge.",
                      "price": "$26",
                      "tags": [
                        "20 min"
                      ]
                    },
                    {
                      "name": "Kids' cut, 12 and under",
                      "description": "Any style. A parent can sit in the next chair.",
                      "price": "$25",
                      "tags": [
                        "25 min"
                      ]
                    }
                  ]
                },
                {
                  "title": "Shaves and beards",
                  "note": "",
                  "items": [
                    {
                      "name": "Hot towel shave",
                      "description": "Two towels, hot lather and a straight razor.",
                      "price": "$42",
                      "tags": [
                        "40 min"
                      ]
                    },
                    {
                      "name": "Beard trim",
                      "description": "Shaped, lined up and oiled.",
                      "price": "$24",
                      "tags": [
                        "20 min"
                      ]
                    },
                    {
                      "name": "Cut and beard",
                      "description": "A classic cut and a beard trim in one sitting.",
                      "price": "$58",
                      "tags": [
                        "50 min"
                      ]
                    },
                    {
                      "name": "Line up",
                      "description": "Hairline, temples and neck only.",
                      "price": "$16",
                      "tags": [
                        "10 min"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in US dollars. We take cash and cards. Tips are kept by the barber who cut.",
              "link": {
                "label": "Book a chair",
                "href": "#book"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="barbers" tone="muted">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "The barbers",
              "title": "Three barbers, three strengths",
              "description": "Ask for one by name when you book, or choose first available and we put you in the next chair.",
              "members": [
                {
                  "name": "Terrence Boyd",
                  "role": "Fades and tapers",
                  "bio": "Skin fades, tapers and sharp lines on short hair. Owner, fourteen years behind the chair.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                    "alt": "Portrait of Terrence Boyd",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                  }
                },
                {
                  "name": "Lupe Arellano",
                  "role": "Scissor cuts and longer hair",
                  "bio": "Classic cuts, textured tops and anything that needs scissors. Also cuts most of our kids. Nine years.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                    "alt": "Portrait of Lupe Arellano",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
                  }
                },
                {
                  "name": "Wes Okafor",
                  "role": "Shaves and beards",
                  "bio": "Straight razor shaves, beard shaping and close line-ups. Six years, and the hot towels are his.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-2.svg",
                    "alt": "Portrait of Wes Okafor beside the towel warmer",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-2-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book">
        <ContactBooking
          props={{
            ...ContactBookingSpec.defaults,
            ...{
              "eyebrow": "Book a chair",
              "title": "Pick a barber and a time",
              "description": "Choose who you want, or first available, then a time. Add a phone number and we text to confirm. Walk-ins do not need any of this.",
              "options": [
                {
                  "label": "Call",
                  "description": "303-555-0142. Answered during opening hours.",
                  "link": {
                    "label": "Call the shop",
                    "href": "tel:3035550142"
                  }
                },
                {
                  "label": "Email",
                  "description": "chairs@ironside-barbers.example. A reply by the next day.",
                  "link": {
                    "label": "Send an email",
                    "href": "mailto:chairs@ironside-barbers.example"
                  }
                }
              ],
              "choiceLabel": "Pick a barber",
              "choices": [
                "First available",
                "Terrence",
                "Lupe",
                "Wes"
              ],
              "slotsTitle": "Pick a time",
              "slots": [
                "Wed 10 am",
                "Wed 2:30 pm",
                "Thu 11 am",
                "Fri 4 pm",
                "Sat 9:30 am",
                "Sun noon"
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Mobile number",
              "submit": "Book this time",
              "action": "/replace-with-your-endpoint",
              "method": "post"
            },
          } as typeof ContactBookingSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit" tone="muted">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "Find us in the Highlands",
              "address": "Ironside Barbers\nWest 32nd Avenue\nHighlands, Denver, CO",
              "hoursTitle": "Shop hours",
              "hours": [
                {
                  "day": "Monday",
                  "time": "Closed"
                },
                {
                  "day": "Tuesday to Friday",
                  "time": "9 am to 7 pm"
                },
                {
                  "day": "Saturday",
                  "time": "8 am to 5 pm"
                },
                {
                  "day": "Sunday",
                  "time": "10 am to 4 pm"
                }
              ],
              "phone": "303-555-0142",
              "email": "chairs@ironside-barbers.example",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-4.svg",
                "alt": "Map of the Highlands in Denver with the shop marked on West 32nd Avenue, a short walk from the park",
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
              "brand": "Ironside Barbers",
              "links": [
                {
                  "label": "Walk-ins",
                  "href": "#walk-ins"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Ironside Barbers LLC, Denver."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
