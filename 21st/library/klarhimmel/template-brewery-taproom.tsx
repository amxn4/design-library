// Brewery taproom template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point Tour spots and Directions at your own booking and map pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of the taps, the cans on the shelf, the brewhouse and the patio, taken in the taproom's own light.
//  - Forms: set `action` on the private hire form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively. The form asks for a phone number, so you can ring back.
//  - Style: dark first, a stout-brown canvas with a hop-green accent, Geist throughout, tight corners; the light mode is a cream hop-flower page. The tap list is a price list, so a beer changes in one place. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Midnight",
  "mode": "dark",
  "colors": {
    "canvas": "#1a110d",
    "surface": "#251a14",
    "ink": "#f5ecdd",
    "muted": "#bfae9a",
    "line": "#413027",
    "accent": "#cddc4a",
    "accentFg": "#1a1a05"
  },
  "altColors": {
    "canvas": "#f6f2e2",
    "surface": "#fffdf4",
    "ink": "#241a12",
    "muted": "#615443",
    "line": "#e1d9bd",
    "accent": "#566100",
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

export default function BreweryTaproomTemplate() {
  return (
    <Theme theme="brand" style={style} mode="dark">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Foghorn Row Brewing",
              "links": [
                {
                  "label": "On tap",
                  "href": "#tap"
                },
                {
                  "label": "Visit rules",
                  "href": "#house"
                },
                {
                  "label": "Cans",
                  "href": "#cans"
                },
                {
                  "label": "Tours",
                  "href": "#tours"
                }
              ],
              "cta": {
                "label": "Private hire",
                "href": "#hire"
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
              "eyebrow": "Brewery and taproom on SE Stark Street, Portland",
              "title": "Beer brewed in the building, poured at the bar",
              "description": "Seven beers brewed here in 15-barrel batches, plus root beer and cold brew. Open Tuesday to Sunday, with a food truck on weekends, cans to take home and a patio that takes dogs.",
              "primary": {
                "label": "See what is on tap",
                "href": "#tap"
              },
              "secondary": {
                "label": "Hours and address",
                "href": "#visit"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-brew1.avif",
                "alt": "Beer poured from a tap into a glass"
              },
              "note": "Kids and dogs welcome. Beer served to guests 21 and over.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="tap" tone="muted">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "On tap",
              "title": "Nine taps, written on the board each day",
              "description": "Strength is the ABV we measure in our own tanks. Prices are for a 16 oz pint; a 10 oz pour is $1.50 less, and a 4 oz taster is $2.50.",
              "groups": [
                {
                  "title": "Year round",
                  "note": "Always on",
                  "items": [
                    {
                      "name": "Foghorn Pale",
                      "description": "Pale ale with citrus and pine. Clean and dry.",
                      "price": "$7",
                      "tags": [
                        "5.4% ABV"
                      ]
                    },
                    {
                      "name": "Low Tide Lager",
                      "description": "Crisp Pilsner-style lager, brewed cold for six weeks.",
                      "price": "$6.50",
                      "tags": [
                        "4.8% ABV"
                      ]
                    },
                    {
                      "name": "Row House IPA",
                      "description": "West Coast IPA, bitter up front, resin on the finish.",
                      "price": "$7.50",
                      "tags": [
                        "6.7% ABV"
                      ]
                    },
                    {
                      "name": "Night Shift Stout",
                      "description": "Roasty and smooth, with cocoa and a little coffee.",
                      "price": "$7.50",
                      "tags": [
                        "5.9% ABV",
                        "Nitro"
                      ]
                    }
                  ]
                },
                {
                  "title": "This season",
                  "note": "Small batches, gone when they are gone",
                  "items": [
                    {
                      "name": "Cloudline Hazy",
                      "description": "Soft, juicy hazy IPA with mango and orange peel.",
                      "price": "$8",
                      "tags": [
                        "6.2% ABV"
                      ]
                    },
                    {
                      "name": "Marionberry Sour",
                      "description": "Tart kettle sour with Oregon marionberries.",
                      "price": "$8",
                      "tags": [
                        "4.5% ABV"
                      ]
                    },
                    {
                      "name": "Harvest Amber",
                      "description": "Malty amber ale with toast and caramel.",
                      "price": "$7",
                      "tags": [
                        "5.6% ABV"
                      ]
                    }
                  ]
                },
                {
                  "title": "Not beer",
                  "note": "Poured by the glass",
                  "items": [
                    {
                      "name": "Root beer",
                      "description": "Brewed in house with vanilla and anise. Kids like it.",
                      "price": "$4",
                      "tags": [
                        "Alcohol free"
                      ]
                    },
                    {
                      "name": "Cold brew on nitro",
                      "description": "From a roaster two blocks away.",
                      "price": "$4.50",
                      "tags": [
                        "Alcohol free"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in US dollars.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="house">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Before you come",
              "title": "Kids, dogs, food and the door policy",
              "description": "The taproom's own house rules, so there are no surprises at the door.",
              "columns": "2",
              "items": [
                {
                  "icon": "users",
                  "title": "Kids are welcome until 8 pm",
                  "description": "With a grown-up, at any table. We have board games, and root beer on tap."
                },
                {
                  "icon": "heart",
                  "title": "Dogs are welcome on the patio",
                  "description": "Leashed and friendly. Water bowls are by the door. Inside, only service dogs."
                },
                {
                  "icon": "box",
                  "title": "Food truck on weekends",
                  "description": "A taco truck parks outside on Saturday and Sunday. On other days we have pretzels, nuts and cheese and crackers, and you may bring your own food."
                },
                {
                  "icon": "shield",
                  "title": "21 and over for beer",
                  "description": "We serve beer only to guests who are 21 or older, and we ask for photo ID. Guests under 21 are welcome and can have the root beer."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="cans" tone="muted">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "Cans to go",
              "title": "Take it home",
              "description": "Cold from the cooler at the end of the bar, any open hour. Cans are 16 oz and sold to guests 21 and over.",
              "columns": "2",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wine2.avif",
                    "alt": "Bottles lying on a wooden shelf"
                  },
                  "caption": "Foghorn Pale, 4-pack",
                  "price": "$15",
                  "note": "The one we brew most. Keep it cold and drink it fresh."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-terr2.avif",
                    "alt": "A roof terrace with chairs, tables and lights at night"
                  },
                  "caption": "Low Tide Lager, 6-pack",
                  "price": "$16",
                  "note": "Light and easy, good for a picnic or a long dinner."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-brew1.avif",
                    "alt": "Beer poured from a tap into a glass"
                  },
                  "caption": "Row House IPA, 4-pack",
                  "price": "$16",
                  "note": "Canned on a Thursday and in the cooler by Friday."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wine2.avif",
                    "alt": "Bottles lying on a wooden shelf"
                  },
                  "caption": "Night Shift Stout, single",
                  "price": "$5",
                  "note": "Pour it hard into a glass for the creamy head."
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="tours">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Brewery tours",
              "title": "Forty minutes in the brewhouse, $15",
              "description": "Saturdays at 1 pm and 3 pm, up to 12 people. Book at the bar, or call 503-555-0182.",
              "layout": "cards",
              "items": [
                {
                  "title": "Meet at the bar",
                  "description": "Your guide is one of our brewers. Pay $15 each. Kids can come along and get a root beer.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Walk the brewhouse",
                  "description": "Follow the grain from the mill to the mash tun, the kettle and the fermenters, and smell the hops.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Finish with a flight",
                  "description": "Four 4 oz pours of beers we choose that day, served to guests 21 and over. ",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hire" tone="muted">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Private hire",
              "title": "Book the back room for your party",
              "description": "Birthdays, team nights and small receptions. Tell us the date and the number of people, and we call you back to talk through beer and food.",
              "details": [
                {
                  "label": "Room",
                  "value": "The barrel room, behind the bar"
                },
                {
                  "label": "Holds",
                  "value": "40 seated or 60 standing"
                },
                {
                  "label": "Room fee",
                  "value": "$150 for three hours, beer on a tab"
                },
                {
                  "label": "Call",
                  "value": "503-555-0182"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone",
              "messageLabel": "Date, headcount and what for",
              "submit": "Ask about the room",
              "consent": "We use your details to reply about this booking and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your request and will call you within two working days.",
                "error": "Something went wrong. Please try again, or call 503-555-0182."
              }
            },
          } as typeof ContactFormSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "Find the taproom",
              "address": "Foghorn Row Brewing\n2215 SE Stark Street\nPortland, OR",
              "hoursTitle": "Taproom hours",
              "hours": [
                {
                  "day": "Monday",
                  "time": "Closed"
                },
                {
                  "day": "Tuesday to Thursday",
                  "time": "3 pm to 10 pm"
                },
                {
                  "day": "Friday",
                  "time": "2 pm to 11 pm"
                },
                {
                  "day": "Saturday",
                  "time": "Noon to 11 pm"
                },
                {
                  "day": "Sunday",
                  "time": "Noon to 8 pm"
                }
              ],
              "phone": "503-555-0182",
              "email": "taproom@foghornrow.example",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-2.svg",
                "alt": "Map of inner Southeast Portland with the taproom marked on SE Stark Street, near the bus stop and a bike rack",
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
              "brand": "Foghorn Row Brewing",
              "links": [
                {
                  "label": "On tap",
                  "href": "#tap"
                },
                {
                  "label": "Cans",
                  "href": "#cans"
                },
                {
                  "label": "Tours",
                  "href": "#tours"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Foghorn Row Brewing LLC, Portland, Oregon. Please drink responsibly."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
