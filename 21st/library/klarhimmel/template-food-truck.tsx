// Food truck template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point Instagram at your own page, where you post changes.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of the truck at the window, the food in hand and the crew, taken in daylight.
//  - Forms: set `action` on the booking form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively. It asks for a phone, because the crew calls back. The minimum spend is yours to set.
//  - Style: butter yellow with a hot pink accent (bright pink in dark mode), Geist headlines and DM Sans text, light and dark. Update the week each Monday. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import StepsTimeline, { spec as StepsTimelineSpec } from '../blocks/steps-timeline';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import CtaMinimal, { spec as CtaMinimalSpec } from '../blocks/cta-minimal';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "light",
  "colors": {
    "canvas": "#fff1b8",
    "surface": "#fffaf0",
    "ink": "#2b0f2e",
    "muted": "#5e4560",
    "line": "#f0d98a",
    "accent": "#c4125e",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#1f0d26",
    "surface": "#2c1635",
    "ink": "#fff1d6",
    "muted": "#cdb5c9",
    "line": "#4a2a56",
    "accent": "#ff7ab0",
    "accentFg": "#2a0716"
  },
  "fonts": {
    "display": "Geist",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function FoodTruckTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "El Cometa Tacos",
              "links": [
                {
                  "label": "This week",
                  "href": "#week"
                },
                {
                  "label": "Menu",
                  "href": "#menu"
                },
                {
                  "label": "The crew",
                  "href": "#crew"
                },
                {
                  "label": "Book us",
                  "href": "#book"
                }
              ],
              "cta": {
                "label": "Book us",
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
              "eyebrow": "Taco truck, Austin, Texas",
              "title": "Tacos off the truck, hot and loud, six days a week",
              "description": "Corn tortillas pressed to order, meat off the trompo and salsas made every morning. Check the week below to see where we are parked, then come hungry.",
              "primary": {
                "label": "Where we are",
                "href": "#week"
              },
              "secondary": {
                "label": "See the menu",
                "href": "#menu"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-food3.avif",
                "alt": "A table seen from above, set with several dishes"
              },
              "note": "Closed Sundays. Cash and card.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="week" tone="muted">
        <StepsTimeline
          props={{
            ...StepsTimelineSpec.defaults,
            ...{
              "eyebrow": "This week",
              "title": "Where the truck is parked",
              "description": "Same spots every week unless it rains hard. If we move, we say so on our page, linked at the bottom.",
              "items": [
                {
                  "label": "Monday",
                  "title": "Rainey Street lot",
                  "description": "In the lot off Rainey Street, 11am to 3pm. Lunch crowd, short line before noon."
                },
                {
                  "label": "Tuesday",
                  "title": "Zilker Park, Barton Springs Road",
                  "description": "At the Lamar entrance, 11am to 4pm. Tacos to eat on the grass."
                },
                {
                  "label": "Wednesday",
                  "title": "East Cesar Chavez",
                  "description": "The gravel lot on East Cesar Chavez, 11am to 2pm and again 5pm to 9pm."
                },
                {
                  "label": "Thursday",
                  "title": "North Austin shopping center",
                  "description": "Food truck row by the fountain, 11am to 3pm. Office lunch run."
                },
                {
                  "label": "Friday",
                  "title": "South Congress",
                  "description": "Behind the vintage shop on Elizabeth Street, 11am to 10pm. Our long day."
                },
                {
                  "label": "Saturday",
                  "title": "Saturday farmers market",
                  "description": "By the pond, 9am to 1pm. Breakfast tacos until 11am, then the full menu."
                }
              ]
            },
          } as typeof StepsTimelineSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="menu">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "The menu",
              "title": "Tacos from $4, plates from $12",
              "description": "Everything comes on a fresh corn tortilla with onion and cilantro. Ask for the hot salsa and we will warn you once.",
              "groups": [
                {
                  "title": "Tacos",
                  "note": "One taco, or three on a plate for $13",
                  "items": [
                    {
                      "name": "Al pastor",
                      "description": "Pork off the trompo with pineapple, onion and cilantro.",
                      "price": "$4",
                      "tags": []
                    },
                    {
                      "name": "Brisket",
                      "description": "Smoked 12 hours, with pickled red onion and salsa roja.",
                      "price": "$5",
                      "tags": [
                        "Spicy"
                      ]
                    },
                    {
                      "name": "Carnitas",
                      "description": "Slow-cooked pork with salsa verde.",
                      "price": "$4",
                      "tags": []
                    },
                    {
                      "name": "Baja fish",
                      "description": "Beer-battered cod, cabbage and lime crema.",
                      "price": "$5",
                      "tags": []
                    },
                    {
                      "name": "Roasted poblano",
                      "description": "Peppers, corn, black beans and queso fresco.",
                      "price": "$4",
                      "tags": [
                        "Vegetarian"
                      ]
                    },
                    {
                      "name": "Potato and chorizo",
                      "description": "Crispy potato with chorizo and egg for breakfast.",
                      "price": "$4",
                      "tags": [
                        "Breakfast"
                      ]
                    }
                  ]
                },
                {
                  "title": "Plates and sides",
                  "note": "",
                  "items": [
                    {
                      "name": "Taco plate",
                      "description": "Three tacos of your pick, rice and beans.",
                      "price": "$13",
                      "tags": []
                    },
                    {
                      "name": "Veggie plate",
                      "description": "Three poblano tacos, rice and beans.",
                      "price": "$12",
                      "tags": [
                        "Vegetarian"
                      ]
                    },
                    {
                      "name": "Street corn",
                      "description": "Grilled corn with crema, cotija and chile.",
                      "price": "$5",
                      "tags": [
                        "Vegetarian",
                        "Spicy"
                      ]
                    },
                    {
                      "name": "Chips and salsa",
                      "description": "A bag of chips with a cup of salsa roja or verde.",
                      "price": "$4",
                      "tags": [
                        "Vegetarian"
                      ]
                    },
                    {
                      "name": "Horchata",
                      "description": "Rice and cinnamon, cold. 16 oz.",
                      "price": "$4",
                      "tags": [
                        "Vegetarian"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in US dollars, tax included. Ask us about allergens before you order.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="food" tone="muted">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "On the counter",
              "title": "What comes out of the window",
              "description": "",
              "columns": "3",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-food2.avif",
                    "alt": "Three pasta dishes on white plates"
                  },
                  "caption": "Al pastor",
                  "note": "Shaved off the trompo to order"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-brk1.avif",
                    "alt": "A breakfast plate of fruit with orange juice"
                  },
                  "caption": "Brisket",
                  "note": "The one with the red salsa"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-terr2.avif",
                    "alt": "A roof terrace with chairs, tables and lights at night"
                  },
                  "caption": "Street corn",
                  "note": "Messy on purpose"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-food3.avif",
                    "alt": "A table seen from above, set with several dishes"
                  },
                  "caption": "Baja fish",
                  "note": "Crisp, with lime"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-food2.avif",
                    "alt": "Three pasta dishes on white plates"
                  },
                  "caption": "The salsas",
                  "note": "Made fresh every morning"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-brk1.avif",
                    "alt": "A breakfast plate of fruit with orange juice"
                  },
                  "caption": "Horchata",
                  "note": "Cold, with cinnamon"
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="crew">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "The crew",
              "title": "Three people in a very small kitchen",
              "description": "We started with one borrowed truck and a Saturday market stall. Now it is our own, painted by a friend.",
              "members": [
                {
                  "name": "Marisol Vega",
                  "role": "Owner, salsas and trompo",
                  "bio": "Grew up in San Antonio on her grandmother's pastor recipe. Makes every salsa before the truck rolls.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                    "alt": "Portrait of Marisol Vega",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
                  }
                },
                {
                  "name": "Rudy Salgado",
                  "role": "Grill and brisket",
                  "bio": "Smokes the brisket on Sunday night, our day off. Does not share the rub.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                    "alt": "Portrait of Rudy Salgado",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
                  }
                },
                {
                  "name": "Kenji Ward",
                  "role": "Window and bookings",
                  "bio": "Takes the orders, runs the card reader and answers the event inquiries himself.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-2.svg",
                    "alt": "Portrait of Kenji Ward",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-2-dark.svg"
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
              "eyebrow": "Book the truck",
              "title": "We come to your office lunch, party or wedding",
              "description": "Tell us the date, the place and how many people. Kenji calls you back within a day to talk menu and parking.",
              "details": [
                {
                  "label": "Minimum",
                  "value": "$900 for private events, $600 for weekday office lunches"
                },
                {
                  "label": "Group size",
                  "value": "30 to 250 people"
                },
                {
                  "label": "Area",
                  "value": "Austin and 30 miles around it"
                },
                {
                  "label": "Call",
                  "value": "512-555-0142"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone, so Kenji can call",
              "messageLabel": "Date, place and number of people",
              "submit": "Ask for a quote",
              "consent": "We use your details to answer this request and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. Kenji will call you within a day.",
                "error": "Something went wrong. Please try again, or call 512-555-0142."
              }
            },
          } as typeof ContactFormSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="follow">
        <CtaMinimal
          props={{
            ...CtaMinimalSpec.defaults,
            ...{
              "eyebrow": "Changes",
              "title": "If the truck moves, we post it that morning",
              "link": {
                "label": "Follow El Cometa on Instagram",
                "href": "https://example.com/instagram"
              },
              "hint": "Rain, a sold-out day or a new spot: it is posted there first."
            },
          } as typeof CtaMinimalSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "brand": "El Cometa Tacos",
              "links": [
                {
                  "label": "This week",
                  "href": "#week"
                },
                {
                  "label": "Menu",
                  "href": "#menu"
                },
                {
                  "label": "Book us",
                  "href": "#book"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 El Cometa Tacos LLC, Austin, Texas."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
