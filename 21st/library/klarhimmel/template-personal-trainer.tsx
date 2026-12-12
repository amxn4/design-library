// Personal trainer template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point Book a free intro at your booking tool and the rest at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of the room, each coach and real clients training, with their permission.
//  - Prices: the three plans are a short list of what you sell, so a price changes in one place. Prices are written as quoted at the desk and the currency is named in the first plan.
//  - Style: concrete grey and barbell-plate red, Space Grotesk, square corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import TestimonialsGrid, { spec as TestimonialsGridSpec } from '../blocks/testimonials-grid';
import PricingTiers, { spec as PricingTiersSpec } from '../blocks/pricing-tiers';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "light",
  "colors": {
    "canvas": "#f1efea",
    "surface": "#ffffff",
    "ink": "#141312",
    "muted": "#57544e",
    "line": "#d9d4ca",
    "accent": "#b42318",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#121110",
    "surface": "#1c1a18",
    "ink": "#f1eee8",
    "muted": "#a9a49b",
    "line": "#34312d",
    "accent": "#ff7a66",
    "accentFg": "#1a0705"
  },
  "fonts": {
    "display": "Space Grotesk",
    "sans": "Space Grotesk",
    "mono": "JetBrains Mono"
  },
  "radius": 0,
  "size": 16
};

export default function PersonalTrainerTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Iron & Oak Strength",
              "links": [
                {
                  "label": "How it works",
                  "href": "#how"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Coaches",
                  "href": "#coaches"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                }
              ],
              "cta": {
                "label": "Book a free intro",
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
              "eyebrow": "Strength coaching in RiNo, Denver",
              "title": "Get stronger with a coach who knows your name",
              "description": "A single room, three coaches and never more than six people at a time. For adults who are new to lifting, coming back from a break, or tired of guessing in a big gym.",
              "primary": {
                "label": "Book a free intro",
                "href": "https://example.com/book"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-yoga3.avif",
                "alt": "A bright studio with tall windows onto greenery"
              },
              "note": "The first session is free and takes 45 minutes.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="how" tone="muted">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "How it works",
              "title": "Three steps from your first visit to a plan you follow",
              "description": "No sales talk. You decide after you have trained here.",
              "layout": "cards",
              "items": [
                {
                  "title": "Free intro session",
                  "description": "We talk about your goals, injuries and week, then you lift. You leave with a first idea of what to work on.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Your first four weeks",
                  "description": "A written plan, two or three sessions a week, and the coach adjusts the weights in the room, not by email.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Keep going your way",
                  "description": "Stay 1:1, move to a small group or train on a membership. We re-test your lifts every eight weeks.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "Before your first session",
              "items": [
                {
                  "question": "I have never lifted. Is this for me?",
                  "answer": "Yes. Most of our members started as beginners. The first weeks use light weights and focus on learning the movements."
                },
                {
                  "question": "What should I bring?",
                  "answer": "Flat-soled shoes, clothes you can squat in and a water bottle. We have bars, plates and chalk."
                },
                {
                  "question": "I have a bad knee or back. Can I still train?",
                  "answer": "Often, yes. Tell us in the intro session and we plan around it. If you are under a doctor's care, check with them first."
                },
                {
                  "question": "Do I have to sign a contract?",
                  "answer": "No. Sessions are pay as you go or in a pack. Membership is month to month, with 30 days notice."
                },
                {
                  "question": "What if I need to cancel a session?",
                  "answer": "Cancel up to 12 hours before and nothing is charged or used from your pack."
                }
              ],
              "description": "Ask anything at your free intro session. Nobody is too unfit to start."
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="stories" tone="muted">
        <TestimonialsGrid
          props={{
            ...TestimonialsGridSpec.defaults,
            ...{
              "eyebrow": "Client stories",
              "title": "What members say",
              "items": [
                {
                  "quote": "I started at 52 and had never touched a barbell. Six months later I deadlift my own weight and carry the shopping without thinking about it.",
                  "name": "Carol H.",
                  "role": "Member for 6 months"
                },
                {
                  "quote": "Ben rebuilt my squat after my knee operation, one plate at a time. He changes the plan when something feels off.",
                  "name": "Marcus T.",
                  "role": "1:1 client"
                },
                {
                  "quote": "Six people, one coach, no waiting for a rack. I train at 6 a.m. before work and I have not missed a week since March.",
                  "name": "Priya S.",
                  "role": "Small-group member"
                }
              ]
            },
          } as typeof TestimonialsGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices">
        <PricingTiers
          props={{
            ...PricingTiersSpec.defaults,
            ...{
              "eyebrow": "Prices",
              "title": "Pay for the coaching you use",
              "description": "No joining fee. Pause or stop with 30 days notice.",
              "tiers": [
                {
                  "name": "1:1 coaching",
                  "price": "$85",
                  "period": "per 55-minute session",
                  "description": "Your coach, your plan, the whole hour.",
                  "features": [
                    "Written program",
                    "Form checks on every lift",
                    "Pack of 10 for $800",
                    "Book at times that suit you"
                  ],
                  "cta": {
                    "label": "Book a 1:1",
                    "href": "https://example.com/book"
                  },
                  "featured": false
                },
                {
                  "name": "Small group",
                  "price": "$35",
                  "period": "per session, max 6",
                  "description": "Coached lifting with others at a similar level.",
                  "features": [
                    "Programme set by a coach",
                    "Four levels, beginner to advanced",
                    "Pack of 12 for $360",
                    "Mornings, lunch and evenings"
                  ],
                  "cta": {
                    "label": "Try a group class",
                    "href": "https://example.com/book"
                  },
                  "featured": true
                },
                {
                  "name": "Membership",
                  "price": "$149",
                  "period": "per month",
                  "description": "Unlimited group sessions plus open gym hours.",
                  "features": [
                    "Unlimited small-group sessions",
                    "Open gym on weekdays",
                    "One check-in with a coach a month",
                    "Pause up to two months a year"
                  ],
                  "cta": {
                    "label": "Ask about membership",
                    "href": "https://example.com/book"
                  },
                  "featured": false
                }
              ],
              "align": "start"
            },
          } as typeof PricingTiersSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="coaches" tone="muted">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "Coaches",
              "title": "Three coaches, one room",
              "description": "You train with the same coach most weeks, and every coach can see your plan.",
              "members": [
                {
                  "name": "Ben Alvarado",
                  "role": "Owner, strength coach",
                  "bio": "Powerlifting coach for twelve years. Works with beginners and with people returning after injury.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-2.svg",
                    "alt": "Portrait of Ben Alvarado",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-2-dark.svg"
                  }
                },
                {
                  "name": "Dana Kowalski",
                  "role": "Coach, small groups",
                  "bio": "Runs the 6 a.m. and noon groups. Former sprinter, good at making a hard set feel doable.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                    "alt": "Portrait of Dana Kowalski",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                  }
                },
                {
                  "name": "Sam Whitfield",
                  "role": "Coach, mobility",
                  "bio": "Plans the first four weeks for clients with aches or old injuries. Former physical therapy aide.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-5.svg",
                    "alt": "Portrait of Sam Whitfield",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-5-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "Find us behind the climbing shop on Larimer",
              "address": "2318 Larimer Street\nDenver, CO 80205",
              "hoursTitle": "Open hours",
              "hours": [
                {
                  "day": "Monday to Thursday",
                  "time": "6:00 to 20:00"
                },
                {
                  "day": "Friday",
                  "time": "6:00 to 18:00"
                },
                {
                  "day": "Saturday",
                  "time": "8:00 to 13:00"
                },
                {
                  "day": "Sunday",
                  "time": "Closed"
                }
              ],
              "phone": "(303) 555-0142",
              "email": "",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-3.svg",
                "alt": "Map of the RiNo district of Denver with the gym marked on Larimer Street, two blocks from the Larimer and 24th bus stop",
                "srcDark": "https://ui.klarhimmel.com/pictures/map-3-dark.svg"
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
              "brand": "Iron & Oak Strength",
              "links": [
                {
                  "label": "How it works",
                  "href": "#how"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Book a free intro",
                  "href": "https://example.com/book"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Iron & Oak Strength LLC, Denver."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
