// Surf school template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point the Book buttons at your own booking page or leave them on the form.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own daylight photos of your beach, your boards and your three coaches, with permission from anyone shown.
//  - Forms: set `action` on the booking form (it is `/replace-with-your-endpoint` now), method post. The form asks for a mobile because lesson times are texted the evening before; keep that field if you keep that promise.
//  - Style: warm sand with a coral-red accent that is not an ocean blue, DM Sans throughout, round corners, light and dark. Prices are in Australian dollars. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PricingPackages, { spec as PricingPackagesSpec } from '../blocks/pricing-packages';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Sand",
  "mode": "light",
  "colors": {
    "canvas": "#fbf3e6",
    "surface": "#fffaf1",
    "ink": "#2b1f1d",
    "muted": "#6a5650",
    "line": "#ecdcc4",
    "accent": "#c0384a",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#1a1514",
    "surface": "#241d1b",
    "ink": "#f8eee2",
    "muted": "#c3b2a6",
    "line": "#3a2f2b",
    "accent": "#ff8f9a",
    "accentFg": "#2b0a10"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 16,
  "size": 16
};

export default function SurfSchoolTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Bellaroo Surf School",
              "links": [
                {
                  "label": "Lessons",
                  "href": "#lessons"
                },
                {
                  "label": "Tide times",
                  "href": "#times"
                },
                {
                  "label": "Kids",
                  "href": "#kids"
                },
                {
                  "label": "Coaches",
                  "href": "#coaches"
                }
              ],
              "cta": {
                "label": "Book now",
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
              "eyebrow": "Surf lessons at Bellaroo Beach, NSW south coast",
              "title": "Your first surf lesson is $55, board and wetsuit included",
              "description": "Small group lessons for beginners, and for parents who want to watch their kids stand up. You need to be able to swim 50 m without stopping. The lesson time follows the tide, and we text it to you the evening before.",
              "primary": {
                "label": "Book a lesson",
                "href": "#book"
              },
              "secondary": {
                "label": "How the times work",
                "href": "#times"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-surf1.avif",
                "alt": "Surfboards lined up against a tree"
              },
              "note": "Board, wetsuit and rash vest included. Prices in Australian dollars.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="lessons" tone="muted">
        <PricingPackages
          props={{
            ...PricingPackagesSpec.defaults,
            ...{
              "eyebrow": "Lessons",
              "title": "Group, private or a block of three",
              "description": "Every lesson includes a soft foam board, a wetsuit in your size, a rash vest and a short talk on the beach about currents and where to stand.",
              "label": "",
              "packages": [
                {
                  "name": "First lesson",
                  "summary": "For first-timers. A small group, shallow whitewater, and a coach beside you for your first stand-up attempts.",
                  "duration": "90 minutes",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$55",
                  "badge": "",
                  "cta": {
                    "label": "Book a first lesson",
                    "href": "#book"
                  }
                },
                {
                  "name": "Group lesson",
                  "summary": "For when you have been up once and want to ride waves further out.",
                  "duration": "90 minutes",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$69",
                  "badge": "",
                  "cta": {
                    "label": "Book a group lesson",
                    "href": "#book"
                  }
                },
                {
                  "name": "Private lesson",
                  "summary": "One coach to one or two people, at your pace. Good for nervous beginners and for adults who want to go slowly.",
                  "duration": "60 minutes",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$140",
                  "badge": "",
                  "cta": {
                    "label": "Book a private lesson",
                    "href": "#book"
                  }
                },
                {
                  "name": "3-lesson block",
                  "summary": "Three group lessons on three different days, with the same coach where we can. Pay once, use within eight weeks.",
                  "duration": "3 x 90 minutes",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$165",
                  "badge": "",
                  "cta": {
                    "label": "Book a block",
                    "href": "#book"
                  }
                }
              ],
              "askLabel": "Ask",
              "durationLabel": "Length",
              "keep": {
                "label": "Group sizes",
                "text": "A coach takes up to six people in the water. Private lessons are one coach to one or two people."
              }
            },
          } as typeof PricingPackagesSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="times">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Lesson times",
              "title": "The time moves with the tide, so we text it the night before",
              "description": "We teach when the waves are small and the water is not rushing out. That changes every day, so we do not print a fixed timetable.",
              "layout": "cards",
              "items": [
                {
                  "title": "Pick a day",
                  "description": "Tell us the day you would like in the form below, and any other days that would also work. Mornings are quietest.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We text the time",
                  "description": "By 6 pm the evening before, we text your mobile with the start time, set by the tide and the swell. That is why the form asks for a mobile number.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Meet at the hut",
                  "description": "Arrive 15 minutes before, at the surf hut by the beach car park. We fit your wetsuit, then walk down together.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="kids">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Kids' holiday program",
              "title": "Summer holidays, by the week",
              "description": "Five mornings in the surf for ages 7 to 14. Children need to pass the 50 m swim check below. Start times follow the tide and are texted to the parent the evening before.",
              "groups": [
                {
                  "title": "Summer 2026 to 2027",
                  "note": "Monday to Friday, morning sessions",
                  "items": [
                    {
                      "name": "Mon 14 to Fri 18 December",
                      "description": "Five mornings, a different skill each day.",
                      "price": "$285",
                      "tags": [
                        "Ages 7 to 14"
                      ]
                    },
                    {
                      "name": "Mon 4 to Fri 8 January",
                      "description": "",
                      "price": "$285",
                      "tags": [
                        "Ages 7 to 14"
                      ]
                    },
                    {
                      "name": "Mon 11 to Fri 15 January",
                      "description": "",
                      "price": "$285",
                      "tags": [
                        "Ages 7 to 14"
                      ]
                    },
                    {
                      "name": "Mon 18 to Fri 22 January",
                      "description": "",
                      "price": "$285",
                      "tags": [
                        "Ages 7 to 14"
                      ]
                    }
                  ]
                },
                {
                  "title": "Just one day",
                  "note": "Any day inside a program week",
                  "items": [
                    {
                      "name": "Single day",
                      "description": "Good for a trial before you book the week.",
                      "price": "$69",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Bring a hat, water and a snack. Parents can watch from the beach.",
              "link": {
                "label": "Book the holiday program",
                "href": "#book"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="know" tone="muted">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Before you come",
              "title": "What to know on the day",
              "description": "",
              "columns": "2",
              "items": [
                {
                  "icon": "check",
                  "title": "Can you swim 50 m?",
                  "description": "We ask every student to swim 50 m without stopping and without a float. Not sure? Say so in the form and we will book a private lesson with a coach who stays close."
                },
                {
                  "title": "What to bring",
                  "description": "Swimmers to wear under the wetsuit, a towel, a hat, sunscreen and a bottle of water. We supply the board, wetsuit and rash vest. Leave watches and jewellery at home.",
                  "icon": "box"
                },
                {
                  "icon": "clock",
                  "title": "If the surf is too big or too flat",
                  "description": "The head coach checks the beach at dawn. If the surf is too big or too flat to learn on, we move your lesson to another day at no cost to you."
                },
                {
                  "icon": "shield",
                  "title": "Safety in the water",
                  "description": "Every coach holds a first aid certificate. We brief you on rips and where the flagged area is before anyone goes in."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="coaches">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "Coaches",
              "title": "Three coaches who surf this beach",
              "description": "You will meet one of them on the beach.",
              "members": [
                {
                  "name": "Mia Treloar",
                  "role": "Head coach, owner",
                  "bio": "Grew up surfing Bellaroo and started the school in 2014. Checks the beach every dawn and makes the call on the day.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-5.svg",
                    "alt": "Portrait of Mia Treloar",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-5-dark.svg"
                  }
                },
                {
                  "name": "Lachlan Pryor",
                  "role": "Coach, kids' program",
                  "bio": "Teaches the holiday program. Patient with first-timers and good at games that get nervous kids into the water.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                    "alt": "Portrait of Lachlan Pryor",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
                  }
                },
                {
                  "name": "Tess Okonjo",
                  "role": "Coach, private lessons",
                  "bio": "Takes private lessons and adults who are nervous. Moved here from Perth and surfs the point break most days.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-1.svg",
                    "alt": "Portrait of Tess Okonjo",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-1-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book" tone="muted">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Book",
              "title": "Tell us the day, we text you the time",
              "description": "Say which day you would like, how many are coming and their ages. Add a mobile: we text your start time by 6 pm the evening before, once the tide is set.",
              "details": [
                {
                  "label": "Phone",
                  "value": "02 5550 0148"
                },
                {
                  "label": "Email",
                  "value": "hello@bellaroosurf.example"
                },
                {
                  "label": "Meet at",
                  "value": "Surf hut, Bellaroo Beach car park"
                },
                {
                  "label": "Office hours",
                  "value": "Every day, 7:00 am to 5:00 pm"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Mobile (for the time text)",
              "messageLabel": "Day, lesson, who is coming and ages",
              "submit": "Send booking request",
              "consent": "We use your details to confirm this booking and text your lesson time, nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your request. We will confirm the day by email and text your start time the evening before.",
                "error": "Something went wrong. Please try again, or phone 02 5550 0148."
              }
            },
          } as typeof ContactFormSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "brand": "Bellaroo Surf School",
              "links": [
                {
                  "label": "Lessons",
                  "href": "#lessons"
                },
                {
                  "label": "Tide times",
                  "href": "#times"
                },
                {
                  "label": "Book",
                  "href": "#book"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Bellaroo Surf School Pty Ltd, NSW."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
