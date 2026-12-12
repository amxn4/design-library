// Swim school template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos, taken with permission from parents (children's faces only with written consent).
//  - Forms: set `action` on the assessment form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The class the visitor picks is sent as `choice`, next to the time, name, email and phone. The live demo never submits.
//  - Style: pool green accent on a soft green-white page, DM Sans throughout, rounded corners, light and dark. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Harbor",
  "mode": "light",
  "colors": {
    "canvas": "#f3f8f5",
    "surface": "#ffffff",
    "ink": "#142b22",
    "muted": "#4a6055",
    "line": "#d6e5db",
    "accent": "#3f7d4a",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0d1c16",
    "surface": "#142a21",
    "ink": "#eaf5ee",
    "muted": "#a2bbab",
    "line": "#254437",
    "accent": "#5cbf78",
    "accentFg": "#06210f"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 12,
  "size": 16
};

export default function SwimSchoolTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Green Lake Swim School",
              "links": [
                {
                  "label": "Classes",
                  "href": "#classes"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Bring",
                  "href": "#bring"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                }
              ],
              "cta": {
                "label": "Free assessment",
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
              "eyebrow": "Learn-to-swim classes in Seattle",
              "title": "Swim lessons for children and adults, in small classes",
              "description": "Six levels, from parent and baby to stroke work. Classes of at most six, 30 minutes a week, in a warm pool in Seattle. Not sure which level? Come for a free assessment and we place you.",
              "primary": {
                "label": "Book a free assessment",
                "href": "#book"
              },
              "secondary": {
                "label": "Find the right class",
                "href": "#classes"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-pool1.avif",
                "alt": "An indoor pool with marked lanes"
              },
              "note": "10-week terms. We send the start date when you book.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="classes" tone="muted">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Which class fits",
              "title": "Pick by what the swimmer can do today",
              "description": "Age is a guide, not a rule. If in doubt, choose the lower level or book the assessment. Aged 13 to 15? The assessment places you too.",
              "layout": "cards",
              "items": [
                {
                  "title": "Parent and baby, 6 to 24 months",
                  "description": "You are in the water with your baby. Songs, floating on your hands and getting used to water on the face. A teacher leads.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Splash, 2 to 4 years",
                  "description": "For children new to water. Still with a grown-up in the pool, and learning to blow bubbles, kick on a noodle and get in and out.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Beginner, 4 to 7 years",
                  "description": "The teacher is in the water with the class. For children who do not yet float or swim. They learn to put their face in, float and kick with a board.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Improver, 5 to 9 years",
                  "description": "For children who can float and glide a few metres. They learn to swim a short distance on front and back and to breathe to the side.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Strokes, 7 to 12 years",
                  "description": "For children who can swim one length of the shallow end. We teach front crawl, back crawl and breaststroke, and treading water.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Adults, 16 and over",
                  "description": "For adults who never learned or who want to feel at ease in deep water. Small groups and a patient teacher.",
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
              "eyebrow": "Prices and times",
              "title": "Fall term: 10 weekly classes",
              "description": "One class a week, the same day and time all term. Each class is 30 minutes with at most six swimmers. We skip Thanksgiving week and the winter holiday, so a term runs a little longer than 10 calendar weeks; we send the dates when you book.",
              "groups": [
                {
                  "title": "Children",
                  "note": "Per child, for the 10-week term",
                  "items": [
                    {
                      "name": "Parent and baby",
                      "description": "Tuesday 9:30 am or Saturday 9:00 am. Pick one. Up to six babies, each with a parent.",
                      "price": "$180",
                      "tags": []
                    },
                    {
                      "name": "Splash",
                      "description": "Tuesday 10:15 am, Thursday 4:00 pm or Saturday 9:45 am. Pick one.",
                      "price": "$180",
                      "tags": []
                    },
                    {
                      "name": "Beginner",
                      "description": "Monday 4:30 pm, Wednesday 4:30 pm or Saturday 10:30 am. Pick one.",
                      "price": "$190",
                      "tags": []
                    },
                    {
                      "name": "Improver",
                      "description": "Monday 5:15 pm, Thursday 5:15 pm or Saturday 11:15 am. Pick one.",
                      "price": "$190",
                      "tags": []
                    },
                    {
                      "name": "Strokes",
                      "description": "Tuesday 5:15 pm, Wednesday 5:15 pm or Saturday 12:00 pm. Pick one.",
                      "price": "$190",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Adults",
                  "note": "Per person, for the 10-week term",
                  "items": [
                    {
                      "name": "Adult beginner",
                      "description": "Thursday 7:00 pm or Sunday 10:00 am. Pick one.",
                      "price": "$210",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in US dollars, paid for the whole term. A sibling in the same term takes $20 off. Missed a class? Ask for a make-up in another slot the same term, if there is space.",
              "link": {
                "label": "Book a free assessment",
                "href": "#book"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="bring" tone="muted">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Before the first class",
              "title": "What to bring and how a class runs",
              "description": "Arrive ten minutes early so everyone has time to change and shower before the start.",
              "columns": "2",
              "items": [
                {
                  "icon": "box",
                  "title": "In the bag",
                  "description": "Swimsuit, towel, goggles if your child likes them, and a swim cap for long hair. Babies need a swim diaper; we sell them at the desk."
                },
                {
                  "icon": "users",
                  "title": "Parents on the poolside",
                  "description": "Under 6s need a parent or carer at the pool all class: in the water for Parent and baby and Splash, on the poolside for Beginner. Older children need an adult in the building until collected."
                },
                {
                  "icon": "shield",
                  "title": "In the water and on deck",
                  "description": "The teacher is in the water with the youngest levels. A lifeguard is on deck during every class, as the pool's rules require."
                },
                {
                  "icon": "check",
                  "title": "Not feeling well",
                  "description": "Please stay home with a stomach bug and come back 48 hours after the last symptom. Tell us and we offer a make-up class if there is space."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "What parents ask before booking",
              "description": "Anything else, ask when you book your assessment.",
              "items": [
                {
                  "question": "How long until my child can swim?",
                  "answer": "It differs for every child, so we do not promise a number of lessons. Your teacher tells you at the end of each term what your child can do and which level comes next."
                },
                {
                  "question": "What happens at the free assessment?",
                  "answer": "A teacher spends 15 minutes in the water with your child, or with you if you are an adult, and sees what they can already do. Then we suggest a class and a time. There is no charge and no need to sign up afterwards."
                },
                {
                  "question": "Can my child change level mid term?",
                  "answer": "If the teacher thinks another level fits better, we move them to a class with space, at no extra cost."
                },
                {
                  "question": "What if my child is afraid of the water?",
                  "answer": "That is normal. Tell the teacher at the start. Children go at their own pace, and nobody is made to jump in or put their face in before they are ready."
                },
                {
                  "question": "What if I need to cancel?",
                  "answer": "Tell us before the term starts and we refund the term fee in full, minus a $20 booking charge. After the first class we cannot refund, but we can move you to another slot."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book" tone="muted">
        <ContactBooking
          props={{
            ...ContactBookingSpec.defaults,
            ...{
              "eyebrow": "Free assessment",
              "title": "Book a free 15-minute assessment",
              "description": "Pick the class you think fits, or the closest, and a time. Add a phone number and we text to confirm. We place you in a class after the assessment.",
              "options": [
                {
                  "label": "Call",
                  "description": "206-555-0150. Answered when the desk is open: see the hours below.",
                  "link": {
                    "label": "Call the office",
                    "href": "tel:2065550150"
                  }
                },
                {
                  "label": "Email",
                  "description": "classes@greenlakeswim.example. A reply within a working day.",
                  "link": {
                    "label": "Send an email",
                    "href": "mailto:classes@greenlakeswim.example"
                  }
                }
              ],
              "choiceLabel": "Class you are asking about",
              "choices": [
                "Parent and baby",
                "Splash",
                "Beginner",
                "Improver",
                "Strokes",
                "Adult beginner",
                "Not sure"
              ],
              "slotsTitle": "Pick a time",
              "slots": [
                "Mon 4:00 pm",
                "Wed 4:00 pm",
                "Thu 6:30 pm",
                "Sat 8:30 am",
                "Sat 1:00 pm",
                "Sun 9:30 am"
              ],
              "nameLabel": "Name of the swimmer",
              "emailLabel": "Email",
              "phoneLabel": "Cell number",
              "submit": "Book assessment",
              "action": "/replace-with-your-endpoint",
              "method": "post"
            },
          } as typeof ContactBookingSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Where we teach",
              "title": "A warm pool near Green Lake",
              "address": "Green Lake Swim School\nGreen Lake, Seattle",
              "hoursTitle": "Desk hours",
              "hours": [
                {
                  "day": "Monday",
                  "time": "3:30 pm to 8:00 pm"
                },
                {
                  "day": "Tuesday",
                  "time": "9:00 am to 8:00 pm"
                },
                {
                  "day": "Wednesday and Thursday",
                  "time": "3:30 pm to 8:00 pm"
                },
                {
                  "day": "Friday",
                  "time": "Closed"
                },
                {
                  "day": "Saturday",
                  "time": "8:30 am to 2:00 pm"
                },
                {
                  "day": "Sunday",
                  "time": "9:30 am to 11:30 am"
                }
              ],
              "phone": "206-555-0150",
              "email": "classes@greenlakeswim.example",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-2.svg",
                "alt": "Map of the Green Lake neighborhood with the pool marked and street parking nearby",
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
              "brand": "Green Lake Swim School",
              "links": [
                {
                  "label": "Classes",
                  "href": "#classes"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Free assessment",
                  "href": "#book"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Green Lake Swim School LLC, Seattle. We rent the pool and follow its safety rules."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
