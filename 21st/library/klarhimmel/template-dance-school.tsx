// Dance school template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of a real class and your own teachers, with a parent's written permission for any child, taken in the studio's own light.
//  - Timetable: the table reads down by style and across by age group, so a new term changes one cell. Day and time are the owner's facts; update them each term, and the show date under the Show section.
//  - Forms: set `action` on the trial form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. It asks for the child's age or the adult's level and a phone number, so the studio can ring back.
//  - Style: dark night violet with a coral accent by default and a warm peach light mode, DM Sans headlines and Inter text. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PricingComparison, { spec as PricingComparisonSpec } from '../blocks/pricing-comparison';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import CtaSplit, { spec as CtaSplitSpec } from '../blocks/cta-split';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Midnight",
  "mode": "dark",
  "colors": {
    "canvas": "#170f24",
    "surface": "#211733",
    "ink": "#f7efff",
    "muted": "#c3b3d6",
    "line": "#3a2b52",
    "accent": "#ff6f73",
    "accentFg": "#1d0a04"
  },
  "altColors": {
    "canvas": "#fff4ee",
    "surface": "#ffffff",
    "ink": "#2a1238",
    "muted": "#5f4a6b",
    "line": "#f0d9d0",
    "accent": "#a8283c",
    "accentFg": "#ffffff"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function DanceSchoolTemplate() {
  return (
    <Theme theme="brand" style={style} mode="dark">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Bronte Lane Dance",
              "links": [
                {
                  "label": "Timetable",
                  "href": "#timetable"
                },
                {
                  "label": "Term fees",
                  "href": "#fees"
                },
                {
                  "label": "What to bring",
                  "href": "#bring"
                },
                {
                  "label": "Teachers",
                  "href": "#teachers"
                }
              ],
              "cta": {
                "label": "Free trial",
                "href": "#trial"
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
              "eyebrow": "Dance classes for ages 3 to adult, Paddington, Brisbane",
              "title": "Your first class is free. Come and dance.",
              "description": "Ballet, jazz, hip hop, tap, contemporary and musical theatre, with classes from age 3 to adult. No audition and no experience needed. Try one class, then decide.",
              "primary": {
                "label": "Book a free trial",
                "href": "#trial"
              },
              "secondary": {
                "label": "See the timetable",
                "href": "#timetable"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-dance1.avif",
                "alt": "A dance studio with a wooden barre and tall windows"
              },
              "note": "Small classes, never more than 14 dancers.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="timetable" tone="muted">
        <PricingComparison
          props={{
            ...PricingComparisonSpec.defaults,
            ...{
              "eyebrow": "Weekly timetable",
              "title": "Find your age group, then your style",
              "description": "Classes run in school terms. Adult classes suit beginners. A dash means we do not run that style for that age.",
              "featureLabel": "Style",
              "align": "start",
              "plans": [
                {
                  "name": "Ages 3 to 5",
                  "featured": false
                },
                {
                  "name": "Ages 6 to 9",
                  "featured": false
                },
                {
                  "name": "Ages 10 to 14",
                  "featured": false
                },
                {
                  "name": "Adults",
                  "featured": true
                }
              ],
              "rows": [
                {
                  "feature": "Ballet",
                  "values": [
                    "Sat 9:00am",
                    "Sat 10:15am",
                    "Tue 4:45pm",
                    "Wed 7:00pm"
                  ]
                },
                {
                  "feature": "Jazz",
                  "values": [
                    "Sat 9:45am",
                    "Tue 4:00pm",
                    "Tue 5:30pm",
                    "Thu 6:30pm"
                  ]
                },
                {
                  "feature": "Hip hop",
                  "values": [
                    "no",
                    "Thu 4:30pm",
                    "Thu 5:30pm",
                    "Mon 7:30pm"
                  ]
                },
                {
                  "feature": "Contemporary",
                  "values": [
                    "no",
                    "no",
                    "Wed 4:30pm",
                    "Wed 8:00pm"
                  ]
                },
                {
                  "feature": "Tap",
                  "values": [
                    "Sat 10:30am",
                    "Sat 11:00am",
                    "Mon 4:30pm",
                    "Mon 6:30pm"
                  ]
                },
                {
                  "feature": "Musical theatre",
                  "values": [
                    "no",
                    "Fri 4:30pm",
                    "Fri 5:30pm",
                    "no"
                  ]
                },
                {
                  "feature": "Class length",
                  "values": [
                    "30 minutes",
                    "45 minutes",
                    "45 minutes",
                    "60 minutes"
                  ]
                }
              ]
            },
          } as typeof PricingComparisonSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="fees">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Term fees",
              "title": "Pay by the term, not by the class",
              "description": "A term is 10 weeks. Your fee covers every week of that class, and a missed class can be made up in another class of the same level.",
              "groups": [
                {
                  "title": "Children and teens",
                  "note": "Per term, per class",
                  "items": [
                    {
                      "name": "Ages 3 to 5",
                      "description": "30 minute class.",
                      "price": "$135",
                      "tags": []
                    },
                    {
                      "name": "Ages 6 to 9",
                      "description": "45 minute class.",
                      "price": "$180",
                      "tags": []
                    },
                    {
                      "name": "Ages 10 to 14",
                      "description": "45 minute class.",
                      "price": "$180",
                      "tags": []
                    },
                    {
                      "name": "Each extra class",
                      "description": "A second or third style in the same term.",
                      "price": "$150",
                      "tags": [
                        "Per class"
                      ]
                    }
                  ]
                },
                {
                  "title": "Adults",
                  "note": "Per term, per class",
                  "items": [
                    {
                      "name": "One class a week",
                      "description": "60 minutes, any style on the timetable.",
                      "price": "$200",
                      "tags": []
                    },
                    {
                      "name": "Two classes a week",
                      "description": "Any two styles, same term.",
                      "price": "$360",
                      "tags": []
                    },
                    {
                      "name": "Casual class",
                      "description": "Drop in on a class that has space.",
                      "price": "$24",
                      "tags": [
                        "Pay on the day"
                      ]
                    }
                  ]
                },
                {
                  "title": "Once a year",
                  "note": "Not repeated each term",
                  "items": [
                    {
                      "name": "Enrolment fee",
                      "description": "Per family, covers your child's name on the roll and the show programme.",
                      "price": "$30",
                      "tags": []
                    },
                    {
                      "name": "Show costume",
                      "description": "Hired for the end-of-year show, returned after.",
                      "price": "$45",
                      "tags": [
                        "Per dancer"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in Australian dollars, GST included. The trial class costs nothing and you do not need to enrol afterwards.",
              "link": {
                "label": "",
                "href": ""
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
              "eyebrow": "What to wear and bring",
              "title": "Come as you are, and bring water",
              "description": "You do not need to buy anything new for your trial class.",
              "columns": "2",
              "items": [
                {
                  "icon": "check",
                  "title": "Wear what you can move in",
                  "description": "Leggings or shorts and a fitted top. Hair tied back off the face. Bare feet or clean socks for the trial."
                },
                {
                  "icon": "leaf",
                  "title": "Shoes come later",
                  "description": "Ballet, jazz and tap shoes are bought after a few weeks. We send a size and shop list; we do not sell them."
                },
                {
                  "icon": "clock",
                  "title": "Arrive ten minutes early",
                  "description": "Time to change, fill your bottle and meet the teacher. Parents can wait in the front room."
                },
                {
                  "icon": "book",
                  "title": "Bring a drink bottle",
                  "description": "Fill it at the studio tap. Phones stay in bags during class, and a note of any injury or allergy helps us."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="teachers">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "Teachers",
              "title": "Three teachers you will see every week",
              "description": "Every class is taught by one of these three.",
              "members": [
                {
                  "name": "Leilani Ashby",
                  "role": "Director, ballet and jazz",
                  "bio": "Has danced since she was four, and opened the school in 2014. Teaches the youngest ballet and jazz classes herself.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                    "alt": "Portrait of Leilani Ashby",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
                  }
                },
                {
                  "name": "Darius Okafor",
                  "role": "Hip hop and musical theatre",
                  "bio": "Choreographs the end-of-year show and runs the Thursday hip hop classes. Loud in the best way.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                    "alt": "Portrait of Darius Okafor",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                  }
                },
                {
                  "name": "Tamsin Falconer",
                  "role": "Contemporary and tap",
                  "bio": "Teaches tap from age 3 up and contemporary to teens and adults, and runs the Wednesday night beginners' contemporary class.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                    "alt": "Portrait of Tamsin Falconer",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="show" tone="muted">
        <CtaSplit
          props={{
            ...CtaSplitSpec.defaults,
            ...{
              "title": "The end-of-year show is on Saturday 5 December 2026",
              "description": "Every class dances on a real stage at a local community theatre, at 2:00pm. Tickets are $18 for adults and $10 for children, on sale from 1 November. Dancers rehearse in class from week 4 of term.",
              "primary": {
                "label": "Join in time for the show",
                "href": "#trial"
              },
              "secondary": {
                "label": "See the timetable",
                "href": "#timetable"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-stage2.avif",
                "alt": "Rows of empty seats in a hall"
              }
            },
          } as typeof CtaSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="trial">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Free trial class",
              "title": "Tell us who is dancing and we will ring you back",
              "description": "Write the child's age or the adult's level, and the style you would like to try. We ring to find the class that fits, usually the next working day.",
              "details": [
                {
                  "label": "Call",
                  "value": "07 5550 0142"
                },
                {
                  "label": "Studio",
                  "value": "Unit 2, 41 Bronte Lane, Paddington QLD"
                },
                {
                  "label": "Office hours",
                  "value": "Monday to Friday, 3:00pm to 7:30pm; Saturday, 8:30am to 12:30pm"
                }
              ],
              "nameLabel": "Dancer's name",
              "emailLabel": "Parent or adult's email",
              "phoneLabel": "Phone number",
              "messageLabel": "Child's age or adult's level, and style",
              "submit": "Book my free trial",
              "consent": "We use your details to arrange your trial and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your details and will ring you by the next working day.",
                "error": "Something went wrong. Please try again, or call 07 5550 0142."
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
              "brand": "Bronte Lane Dance",
              "links": [
                {
                  "label": "Timetable",
                  "href": "#timetable"
                },
                {
                  "label": "Term fees",
                  "href": "#fees"
                },
                {
                  "label": "Free trial",
                  "href": "#trial"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Bronte Lane Dance Pty Ltd, Brisbane."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
