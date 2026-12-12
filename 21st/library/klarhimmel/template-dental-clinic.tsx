// Dental clinic template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point Book online at your booking system and the rest at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of the practice, each dentist and the waiting room, with consent from anyone shown.
//  - Prices: treatments are a price list, so a price or a time changes in one place. Prices are written as said at the desk and the currency is named once under the list.
//  - Style: clinical teal on cool white, DM Sans, rounded corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import TestimonialsGrid, { spec as TestimonialsGridSpec } from '../blocks/testimonials-grid';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Harbor",
  "mode": "light",
  "colors": {
    "canvas": "#f6f9f9",
    "surface": "#ffffff",
    "ink": "#13292b",
    "muted": "#4f6466",
    "line": "#dbe5e5",
    "accent": "#0e6e72",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0e1717",
    "surface": "#162222",
    "ink": "#e6f0f0",
    "muted": "#9db1b2",
    "line": "#273838",
    "accent": "#5cc6c9",
    "accentFg": "#071616"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function DentalClinicTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Beech Road Dental",
              "links": [
                {
                  "label": "First visit",
                  "href": "#first-visit"
                },
                {
                  "label": "Treatments",
                  "href": "#treatments"
                },
                {
                  "label": "Dentists",
                  "href": "#dentists"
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
              "eyebrow": "Dental practice in Bishopston, Bristol",
              "title": "A dentist who explains first and treats second",
              "description": "New patients are welcome. Three dentists, unhurried appointments and a written plan with prices before anything is done. If you have not been in years, that is fine.",
              "primary": {
                "label": "Book online",
                "href": "https://example.com/book"
              },
              "secondary": {
                "label": "See prices",
                "href": "#treatments"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-dental1.avif",
                "alt": "A bright treatment room with an orange chair"
              },
              "note": "Tooth pain? Same-day slots every weekday: 0117 496 0120.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="first-visit">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Your first visit",
              "title": "What happens when you come in",
              "description": "Many of our patients are nervous. Tell us at the desk and we will go at your pace.",
              "layout": "list",
              "items": [
                {
                  "title": "A chat before the chair",
                  "description": "Ten minutes in the consulting room. We ask what worries you and what you would like to change.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "A gentle look",
                  "description": "We check every tooth and your gums. We say what we see as we go, and you can lift a hand to stop at any time.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "A plan on paper",
                  "description": "You leave with what needs doing, what can wait and the price of each part. No pressure to book that day.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="treatments" tone="muted">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Treatments and prices",
              "title": "You see the cost before we start",
              "description": "After your exam we write down what you need, what it costs and what can wait. Nothing is booked without your yes.",
              "groups": [
                {
                  "title": "Check-ups and hygiene",
                  "note": "New patient exam includes X-rays if needed",
                  "items": [
                    {
                      "name": "New patient exam",
                      "description": "A full check of teeth, gums and mouth, and a plan.",
                      "price": "65",
                      "tags": [
                        "45 min"
                      ]
                    },
                    {
                      "name": "Routine check-up",
                      "description": "",
                      "price": "45",
                      "tags": [
                        "20 min"
                      ]
                    },
                    {
                      "name": "Scale and polish",
                      "description": "With the hygienist.",
                      "price": "70",
                      "tags": [
                        "30 min"
                      ]
                    }
                  ]
                },
                {
                  "title": "Fillings and repairs",
                  "note": "Local anaesthetic always offered",
                  "items": [
                    {
                      "name": "White filling",
                      "description": "Matched to the colour of your tooth.",
                      "price": "from 95",
                      "tags": [
                        "30 min"
                      ]
                    },
                    {
                      "name": "Root canal treatment",
                      "description": "",
                      "price": "from 380",
                      "tags": [
                        "90 min"
                      ]
                    },
                    {
                      "name": "Crown",
                      "description": "Two visits, a temporary one in between.",
                      "price": "from 620",
                      "tags": [
                        "2 visits"
                      ]
                    }
                  ]
                },
                {
                  "title": "Cosmetic",
                  "note": "",
                  "items": [
                    {
                      "name": "Teeth whitening",
                      "description": "Custom trays and gel to use at home.",
                      "price": "295",
                      "tags": [
                        "2 visits"
                      ]
                    },
                    {
                      "name": "Composite bonding",
                      "description": "Reshapes a chipped or uneven tooth in one visit.",
                      "price": "from 190",
                      "tags": [
                        "60 min"
                      ]
                    },
                    {
                      "name": "Clear aligners",
                      "description": "Free consultation, plan and price before you decide.",
                      "price": "from 1 800",
                      "tags": [
                        "6 to 12 months"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in pounds. Most dental plans accepted; ask about yours.",
              "link": {
                "label": "Book online",
                "href": "https://example.com/book"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="dentists" tone="muted">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "Dentists",
              "title": "Three dentists who know your name",
              "description": "You see the same dentist each visit, so you never explain your teeth twice.",
              "members": [
                {
                  "name": "Dr Helen Byrne",
                  "role": "Principal dentist",
                  "bio": "Fourteen years in general dentistry. Explains each step before she starts.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-2.svg",
                    "alt": "Portrait of Dr Helen Byrne",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-2-dark.svg"
                  }
                },
                {
                  "name": "Dr Tom Whitaker",
                  "role": "Nervous patients and children",
                  "bio": "Calm care for anxious patients and children. Stickers for the brave ones.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-5.svg",
                    "alt": "Portrait of Dr Tom Whitaker",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-5-dark.svg"
                  }
                },
                {
                  "name": "Dr Priya Nair",
                  "role": "Cosmetic and aligners",
                  "bio": "Bonding, whitening and aligners. Will tell you when a smaller change is the better one.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-1.svg",
                    "alt": "Portrait of Dr Priya Nair",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-1-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="reviews">
        <TestimonialsGrid
          props={{
            ...TestimonialsGridSpec.defaults,
            ...{
              "eyebrow": "Reviews",
              "title": "What patients say after a visit",
              "items": [
                {
                  "quote": "I had not been to a dentist for nine years. Tom let me look at everything first and never once made me feel silly.",
                  "name": "Claire D.",
                  "role": "New patient, 2025"
                },
                {
                  "quote": "The plan came with a price for every line. I did the urgent filling and left the rest for next year, and nobody minded.",
                  "name": "Marcus B.",
                  "role": "Filling and check-up"
                },
                {
                  "quote": "Rang with a broken tooth and they found me a slot the same morning. Calm, quick and fairly priced.",
                  "name": "Aisha R.",
                  "role": "Emergency patient"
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
              "title": "Next to the library, step-free from the street",
              "address": "14 Beech Road\nBishopston, Bristol",
              "hoursTitle": "Opening hours",
              "hours": [
                {
                  "day": "Monday to Wednesday",
                  "time": "08:30 to 17:30"
                },
                {
                  "day": "Thursday",
                  "time": "08:30 to 19:30"
                },
                {
                  "day": "Friday",
                  "time": "08:30 to 16:00"
                },
                {
                  "day": "Saturday",
                  "time": "09:00 to 13:00"
                },
                {
                  "day": "Sunday",
                  "time": "Closed"
                }
              ],
              "phone": "0117 496 0120",
              "email": "",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-4.svg",
                "alt": "Map of Bishopston with the practice marked on Beech Road",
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
              "brand": "Beech Road Dental",
              "links": [
                {
                  "label": "Treatments",
                  "href": "#treatments"
                },
                {
                  "label": "First visit",
                  "href": "#first-visit"
                },
                {
                  "label": "Book online",
                  "href": "https://example.com/book"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Beech Road Dental Ltd, Bristol. Dentists registered with the General Dental Council."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
