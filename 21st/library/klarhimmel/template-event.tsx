// Event template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: the illustrations ship with the template (public/klarhimmel/art/event/). They are artwork, not photographs: replace the `media.src` values with your own photos.
//  - Forms: set `action` on the footer newsletter (it is `/replace-with-your-endpoint` now). With `method: 'post'` the form submits natively, with no JavaScript. The live demo never submits.
//  - Style: uses the default Klarhimmel palette, Geist fonts, radius and spacing. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import BannerAnnouncement, { spec as BannerAnnouncementSpec } from '../blocks/banner-announcement';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroFrame, { spec as HeroFrameSpec } from '../blocks/hero-frame';
import StatsRow, { spec as StatsRowSpec } from '../blocks/stats-row';
import TeamList, { spec as TeamListSpec } from '../blocks/team-list';
import StepsTimeline, { spec as StepsTimelineSpec } from '../blocks/steps-timeline';
import PricingTiers, { spec as PricingTiersSpec } from '../blocks/pricing-tiers';
import ContactOffices, { spec as ContactOfficesSpec } from '../blocks/contact-offices';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import CtaBand, { spec as CtaBandSpec } from '../blocks/cta-band';
import FooterColumns, { spec as FooterColumnsSpec } from '../blocks/footer-columns';

const style: Style = {
  "preset": "Klarhimmel",
  "mode": "light",
  "colors": {
    "canvas": "#faf9f7",
    "surface": "#ffffff",
    "ink": "#17171a",
    "muted": "#6b6b75",
    "line": "#e8e6e1",
    "accent": "#1c6ee0",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0b0b0d",
    "surface": "#1a1a1f",
    "ink": "#f2f1ee",
    "muted": "#8f8f9a",
    "line": "#383842",
    "accent": "#5b9bf5",
    "accentFg": "#0b1a2c"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "Geist Mono"
  },
  "radius": 8,
  "size": 16
};

export default function EventTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface>
        <BannerAnnouncement
          props={{
            ...BannerAnnouncementSpec.defaults,
            ...{
              "text": "Early-bird tickets end on 31 January.",
              "link": {
                "label": "Get tickets",
                "href": "#tickets"
              },
              "dismissLabel": "Dismiss"
            },
          } as typeof BannerAnnouncementSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ search: _search, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Småstad Summit",
              "links": [
                {
                  "label": "Speakers",
                  "href": "#speakers"
                },
                {
                  "label": "Programme",
                  "href": "#programme"
                },
                {
                  "label": "Tickets",
                  "href": "#tickets"
                },
                {
                  "label": "Venue",
                  "href": "#venue"
                }
              ],
              "cta": {
                "label": "Get tickets",
                "href": "#tickets"
              },
              "secondary": {
                "label": "Past years",
                "href": "https://example.com/2026"
              },
              "themeToggle": false
            },
          } as typeof NavbarSimpleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroFrame
          props={{
            ...HeroFrameSpec.defaults,
            ...{
              "eyebrow": "One day, one hall",
              "title": "One day for people who build things in small towns",
              "description": "12 March 2027 in Jönköping. Twelve talks, no slides about hype, and sixteen hundred people who run shops, studios and small software companies outside the big cities.",
              "primary": {
                "label": "Get tickets",
                "href": "#tickets"
              },
              "secondary": {
                "label": "See the programme",
                "href": "#programme"
              },
              "frameTitle": "Småstad Summit 2027 · Jönköping · 12 March",
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-stage1.avif",
                "alt": "A stage lit in blue"
              }
            },
          } as typeof HeroFrameSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="numbers" tone="muted">
        <StatsRow
          props={{
            ...StatsRowSpec.defaults,
            ...{
              "title": "Last year in numbers",
              "description": "The 2026 summit, for the record.",
              "items": [
                {
                  "value": "1,600",
                  "label": "attendees"
                },
                {
                  "value": "12",
                  "label": "talks"
                },
                {
                  "value": "2",
                  "label": "days"
                },
                {
                  "value": "38",
                  "label": "towns represented"
                }
              ]
            },
          } as typeof StatsRowSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="speakers">
        <TeamList
          props={{
            ...TeamListSpec.defaults,
            ...{
              "eyebrow": "Speakers",
              "title": "Four of the twelve speakers",
              "description": "Practitioners, not professional speakers. All of them have run what they talk about. The other eight are announced in January.",
              "members": [
                {
                  "name": "Elin Sandberg",
                  "role": "Founder, a booking tool for small hotels",
                  "location": "",
                  "bio": "On building software for people who have no time to configure it.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                    "alt": "Portrait of Elin Sandberg",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
                  },
                  "link": {
                    "label": "",
                    "href": ""
                  }
                },
                {
                  "name": "Lena Strömberg",
                  "role": "Owner, a neighbourhood bakery",
                  "location": "",
                  "bio": "How a chalkboard became a queue-free pre-order system.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-2.svg",
                    "alt": "Portrait of Lena Strömberg",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-2-dark.svg"
                  },
                  "link": {
                    "label": "",
                    "href": ""
                  }
                },
                {
                  "name": "Ines Carvalho",
                  "role": "Engineer, open-source maintainer",
                  "location": "",
                  "bio": "Keeping a project alive for ten years with four hours a week.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-3.svg",
                    "alt": "Portrait of Ines Carvalho",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-3-dark.svg"
                  },
                  "link": {
                    "label": "",
                    "href": ""
                  }
                },
                {
                  "name": "Greta Holm",
                  "role": "CFO, a family manufacturer",
                  "location": "",
                  "bio": "Pricing when your customers know your grandfather.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-1.svg",
                    "alt": "Portrait of Greta Holm",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-1-dark.svg"
                  },
                  "link": {
                    "label": "",
                    "href": ""
                  }
                }
              ]
            },
          } as typeof TeamListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="programme" tone="muted">
        <StepsTimeline
          props={{
            ...StepsTimelineSpec.defaults,
            ...{
              "eyebrow": "Programme",
              "title": "The day, hour by hour",
              "description": "Doors at 08:30. Lunch is included and vegetarian by default.",
              "items": [
                {
                  "label": "09:30",
                  "title": "Opening: why small towns",
                  "description": "The year in one hall, and why we are here."
                },
                {
                  "label": "10:15",
                  "title": "Talks, first block",
                  "description": "Four 20-minute talks on starting and staying small."
                },
                {
                  "label": "12:30",
                  "title": "Lunch and the long table",
                  "description": "Sit with someone you have not met. We assign seats gently."
                },
                {
                  "label": "14:00",
                  "title": "Talks, second block",
                  "description": "Four more, ending with the audience questions."
                },
                {
                  "label": "17:00",
                  "title": "Evening at the harbour",
                  "description": "Drinks, food and no agenda until late."
                }
              ]
            },
          } as typeof StepsTimelineSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="tickets">
        <PricingTiers
          props={{
            ...PricingTiersSpec.defaults,
            ...{
              "eyebrow": "Tickets",
              "title": "Pick a ticket",
              "description": "All tickets include lunch and the evening. Group discounts for five or more.",
              "tiers": [
                {
                  "name": "Early bird",
                  "price": "1 490 kr",
                  "period": "until 31 January",
                  "description": "The lowest full price, for anyone who books before February.",
                  "features": [
                    "All talks",
                    "Lunch",
                    "The evening",
                    "Recordings after the event",
                    "A place at the long table"
                  ],
                  "cta": {
                    "label": "Buy early bird",
                    "href": "#tickets"
                  },
                  "featured": true
                },
                {
                  "name": "Standard",
                  "price": "1 990 kr",
                  "period": "from 1 February",
                  "description": "The regular ticket.",
                  "features": [
                    "All talks",
                    "Lunch",
                    "The evening",
                    "Recordings after the event"
                  ],
                  "cta": {
                    "label": "Buy standard",
                    "href": "#tickets"
                  },
                  "featured": false
                },
                {
                  "name": "Student",
                  "price": "490 kr",
                  "period": "one person",
                  "description": "With a valid student card.",
                  "features": [
                    "All talks",
                    "Lunch",
                    "The evening",
                    "Recordings after the event"
                  ],
                  "cta": {
                    "label": "Buy student ticket",
                    "href": "#tickets"
                  },
                  "featured": false
                }
              ]
            },
          } as typeof PricingTiersSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="venue" tone="muted">
        <ContactOffices
          props={{
            ...ContactOfficesSpec.defaults,
            ...{
              "eyebrow": "Venue",
              "title": "Where to find us",
              "description": "The Folkets Hus hall, five minutes from the train station and a short walk from three hotels.",
              "offices": [
                {
                  "city": "Folkets Hus",
                  "address": "Exempelvägen 1\n553 00 Jönköping",
                  "hours": "Doors 08:30, close 22:00",
                  "email": "hello@summit.example",
                  "phone": "+46 36 000 00 00"
                }
              ],
              "note": "We have set aside rooms at two hotels nearby. Ask us for the code."
            },
          } as typeof ContactOfficesSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Practical",
              "title": "Before you buy",
              "description": "Anything missing? Write to hello@summit.example.",
              "items": [
                {
                  "question": "Can I get a refund?",
                  "answer": "Yes, in full until 1 March. After that you can transfer the ticket to a colleague for free."
                },
                {
                  "question": "Is the venue accessible?",
                  "answer": "Yes. The hall is step-free, with a quiet room, a hearing loop and seats reserved at the front."
                },
                {
                  "question": "Will the talks be recorded?",
                  "answer": "Yes. All ticket holders get the recordings two weeks after the event."
                },
                {
                  "question": "Is there food for special diets?",
                  "answer": "Lunch is vegetarian by default. Tell us about allergies when you buy and we will sort it."
                },
                {
                  "question": "Can my company buy several tickets?",
                  "answer": "Yes, with a discount from five tickets. Write to us and we send one invoice."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="join" tone="inverse">
        <CtaBand
          props={{
            ...CtaBandSpec.defaults,
            ...{
              "title": "Join us in Jönköping",
              "description": "Sixteen hundred seats and early-bird prices until 31 January.",
              "primary": {
                "label": "Get tickets",
                "href": "#tickets"
              },
              "secondary": {
                "label": "Ask a question",
                "href": "mailto:hello@summit.example"
              }
            },
          } as typeof CtaBandSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterColumns
          props={{
            ...FooterColumnsSpec.defaults,
            ...{
              "brand": "Småstad Summit",
              "tagline": "One day for people who build things in small towns.",
              "columns": [
                {
                  "title": "Summit",
                  "links": [
                    {
                      "label": "Speakers",
                      "href": "#speakers"
                    },
                    {
                      "label": "Programme",
                      "href": "#programme"
                    },
                    {
                      "label": "Tickets",
                      "href": "#tickets"
                    }
                  ]
                },
                {
                  "title": "Practical",
                  "links": [
                    {
                      "label": "Venue",
                      "href": "#venue"
                    },
                    {
                      "label": "Questions",
                      "href": "#faq"
                    },
                    {
                      "label": "Accessibility",
                      "href": "https://example.com/access"
                    }
                  ]
                },
                {
                  "title": "Past years",
                  "links": [
                    {
                      "label": "2026",
                      "href": "https://example.com/2026"
                    },
                    {
                      "label": "2025",
                      "href": "https://example.com/2025"
                    },
                    {
                      "label": "Talks online",
                      "href": "https://example.com/talks"
                    }
                  ]
                }
              ],
              "legal": "© 2027 Småstad Summit",
              "newsletter": {
                "title": "Get the programme first",
                "placeholder": "you@example.com",
                "submit": "Join",
                "note": "Three emails a year.",
                "action": "/replace-with-your-endpoint",
                "method": "post"
              },
              "legalLinks": [
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                },
                {
                  "label": "Code of conduct",
                  "href": "https://example.com/conduct"
                }
              ]
            },
          } as typeof FooterColumnsSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
