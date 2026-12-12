// Driving school template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: the hero takes a real photo of one of your cars with a learner at the wheel and the instructor beside them (with permission). Each instructor needs a real portrait. Replace the empty `media.src` and keep the alt text honest.
//  - Forms: set `action` on the booking form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The live demo never submits. The form asks for a mobile so you can confirm by text. The time slots are examples: list your real free times.
//  - Style: warm cream with deep violet buttons (soft lilac in dark mode), DM Sans headlines and Inter text, light and dark. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "light",
  "colors": {
    "canvas": "#fbfaf4",
    "surface": "#ffffff",
    "ink": "#1b1633",
    "muted": "#524d6b",
    "line": "#e4e0d2",
    "accent": "#6a35c9",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#14102a",
    "surface": "#1d1838",
    "ink": "#f4f1ff",
    "muted": "#b3acd0",
    "line": "#322b58",
    "accent": "#b79bff",
    "accentFg": "#14102a"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 14,
  "size": 16
};

export default function DrivingSchoolTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Kestrel Driving School",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "How it works",
                  "href": "#journey"
                },
                {
                  "label": "Instructors",
                  "href": "#instructors"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                }
              ],
              "cta": {
                "label": "Book a lesson",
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
              "eyebrow": "Driving lessons in Halifax and Dartmouth",
              "title": "Learn to drive calmly, in a car that suits you",
              "description": "One instructor, one hour at a time, in a manual or an automatic. We pick you up from home, school or work, and we go at the speed you need. Your first lesson is $55.",
              "primary": {
                "label": "Book a first lesson",
                "href": "#book"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-car2.avif",
                "alt": "A car on a lift with its bonnet open in a bright workshop"
              },
              "note": "Dual-control cars. Monday to Saturday, 8 am to 8 pm.",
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
              "eyebrow": "Prices",
              "title": "Pay per lesson, or save with a block",
              "description": "Lessons are 60 minutes. Prices are in Canadian dollars and include tax.",
              "groups": [
                {
                  "title": "Single lessons",
                  "note": "60 minutes, picked up where you are",
                  "items": [
                    {
                      "name": "First lesson",
                      "description": "60 minutes, starting in a quiet car park. We talk about what you want and how nervous you are.",
                      "price": "$55",
                      "tags": [
                        "Manual or automatic"
                      ]
                    },
                    {
                      "name": "Automatic lesson",
                      "description": "Any lesson after the first.",
                      "price": "$68",
                      "tags": []
                    },
                    {
                      "name": "Manual lesson",
                      "description": "Any lesson after the first.",
                      "price": "$72",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Blocks",
                  "note": "Pay up front, use within six months",
                  "items": [
                    {
                      "name": "Five automatic lessons",
                      "description": "",
                      "price": "$320",
                      "tags": []
                    },
                    {
                      "name": "Ten automatic lessons",
                      "description": "",
                      "price": "$620",
                      "tags": []
                    },
                    {
                      "name": "Five manual lessons",
                      "description": "",
                      "price": "$340",
                      "tags": []
                    },
                    {
                      "name": "Ten manual lessons",
                      "description": "",
                      "price": "$660",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Road test day",
                  "note": "Your car and your instructor",
                  "items": [
                    {
                      "name": "Test day package",
                      "description": "A 60 minute warm-up on the roads near the test centre, then our car for the test, and a lift home.",
                      "price": "$220",
                      "tags": [
                        "Manual or automatic"
                      ]
                    }
                  ]
                }
              ],
              "note": "The road test fee is paid to the province, not to us. A block is not refundable once started, but can be shared with a family member.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="journey">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "From first lesson to road test",
              "title": "How learning to drive goes here",
              "description": "How many lessons you need depends on your practice between them. We tell you honestly how you are doing.",
              "layout": "cards",
              "items": [
                {
                  "title": "Get your learner's licence",
                  "description": "Your province sets the steps for a learner's licence. Bring it to your first lesson; we give you a free study sheet when you book.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "First lesson",
                  "description": "We start in an empty car park: seat, mirrors, pedals, steering. Then a few quiet streets if you feel ready.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Quiet roads",
                  "description": "Turns, junctions, parking and roundabouts, one new skill a lesson, at a pace that feels fine to you.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Busier roads",
                  "description": "Hills, bridge traffic, highway on-ramps and driving in rain and in the dark, the roads you will meet on test day.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Mock road test",
                  "description": "A full test route with no help from us, then an honest list of what to tidy up. We only book your test when we would.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Road test day",
                  "description": "A warm-up, then your road test in our car with the instructor you know, and a lift home.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="instructors" tone="muted">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "Instructors",
              "title": "Three instructors, one for every lesson",
              "description": "You get the same instructor each lesson unless you ask to change.",
              "members": [
                {
                  "name": "Kerry-Ann Doucette",
                  "role": "Owner, automatic and manual",
                  "bio": "Has taught driving since 2012 and started Kestrel in 2019. Good with nervous learners and with adults who have never driven.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-5.svg",
                    "alt": "Portrait of Kerry-Ann Doucette",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-5-dark.svg"
                  }
                },
                {
                  "name": "Callum Pellerin",
                  "role": "Manual and automatic",
                  "bio": "Teaches clutch control without fuss and prepares students for the hills and bridge traffic. Mostly works weekday evenings.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                    "alt": "Portrait of Callum Pellerin",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                  }
                },
                {
                  "name": "Hana Boudreau",
                  "role": "Automatic, teenage learners",
                  "bio": "Works with students from age 16 and keeps parents in the picture. Teaches Saturdays and school-day afternoons.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-2.svg",
                    "alt": "Portrait of Hana Boudreau",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-2-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="areas">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Cars and pickup",
              "title": "We come to you",
              "description": "Pickup is free inside our area. Lessons end where you want them to.",
              "columns": "2",
              "items": [
                {
                  "icon": "compass",
                  "title": "Where we pick you up",
                  "description": "Halifax peninsula, Clayton Park, Fairview and Armdale; Dartmouth, Bedford and Lower Sackville. From home, school or work."
                },
                {
                  "icon": "gauge",
                  "title": "A manual or an automatic",
                  "description": "A 2023 manual hatchback and two 2024 automatics, all with a second brake pedal for the instructor. You take your road test in the car you learned in."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq" tone="muted">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "What learners and parents ask",
              "description": "Anything else, ask when you book. A person replies the same day.",
              "items": [
                {
                  "question": "Do I need a learner's licence before the first lesson?",
                  "answer": "Yes. You need your Class 7 learner's licence, so pass the written knowledge test first. Bring the card to the first lesson."
                },
                {
                  "question": "Should I learn in a manual or an automatic?",
                  "answer": "Most people choose an automatic, and it is quicker to learn. If you might need to drive a manual for work or abroad, learn in one; you can switch partway through."
                },
                {
                  "question": "How many lessons will I need?",
                  "answer": "It depends on your practice outside lessons. We say after the first lesson how it is going, and again before we book your road test."
                },
                {
                  "question": "Can a parent come along?",
                  "answer": "Yes, to the first lesson if that helps. After that we send parents a short note after each lesson on what to practise."
                },
                {
                  "question": "What if I need to cancel?",
                  "answer": "Tell us 24 hours before and nothing is charged. Later than that we charge the full lesson, because the slot is gone."
                },
                {
                  "question": "Do you teach people who have a licence from another country?",
                  "answer": "Yes. We help you get used to Halifax roads, winter driving and the rules here. Tell us what you have driven before."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book">
        <ContactBooking
          props={{
            ...ContactBookingSpec.defaults,
            ...{
              "eyebrow": "Book",
              "title": "Pick a time for your first lesson",
              "description": "We teach Monday to Saturday, 8 am to 8 pm, and are closed on Sundays. Pick a time, tell us where to pick you up and we text to confirm.",
              "options": [
                {
                  "label": "Phone",
                  "description": "902-555-0174. Leave a message if we are out on a lesson.",
                  "link": {
                    "label": "Call 902-555-0174",
                    "href": "tel:902-555-0174"
                  }
                },
                {
                  "label": "Email",
                  "description": "lessons@kestreldriving.example. We reply the same day.",
                  "link": {
                    "label": "Send an email",
                    "href": "mailto:lessons@kestreldriving.example"
                  }
                }
              ],
              "slotsTitle": "First lessons this week",
              "slots": [
                "Mon 4 pm",
                "Tue 5 pm",
                "Wed 10 am",
                "Thu 6 pm",
                "Fri 4 pm",
                "Sat 9 am"
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Mobile, for a text",
              "submit": "Request this time",
              "action": "/replace-with-your-endpoint",
              "method": "post"
            },
          } as typeof ContactBookingSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "brand": "Kestrel Driving School",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Instructors",
                  "href": "#instructors"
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
              "legal": "© 2026 Kestrel Driving School Ltd, Halifax, Nova Scotia."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
