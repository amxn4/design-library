// Tutor template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point the Instagram link at your own page. The phone and email are fictional; use your own.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use a real photo of a tutor and a student at work in your studio, and a portrait of each tutor taken in the same light.
//  - Prices and times: the packages are the price list, so a rate changes in one place. The currency is named once in the heading text. The free-session times are examples; list the slots you really have this week. Name your own subjects, grades and exams.
//  - Style: indigo on a cool paper white, Space Grotesk headings with Inter body, slightly squared corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import PricingPackages, { spec as PricingPackagesSpec } from '../blocks/pricing-packages';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "light",
  "colors": {
    "canvas": "#f5f6fb",
    "surface": "#ffffff",
    "ink": "#14183a",
    "muted": "#4b5075",
    "line": "#dcdff0",
    "accent": "#3a3ca8",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0f1226",
    "surface": "#171b36",
    "ink": "#eef0ff",
    "muted": "#a8aed3",
    "line": "#2b3160",
    "accent": "#9fa6ff",
    "accentFg": "#0f1226"
  },
  "fonts": {
    "display": "Space Grotesk",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function TutorTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Cedar Row Tutoring",
              "links": [
                {
                  "label": "Subjects",
                  "href": "#subjects"
                },
                {
                  "label": "First session",
                  "href": "#first"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Tutors",
                  "href": "#tutors"
                }
              ],
              "cta": {
                "label": "Book a free session",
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
              "eyebrow": "Maths and science tutoring, Commercial Drive, Vancouver",
              "title": "Maths and science tutoring for grades 7 to 12",
              "description": "One-to-one, or small groups of up to four, in our studio or online. Your child's first session is free, and afterwards we tell you honestly whether tutoring is worth your money.",
              "primary": {
                "label": "Book a free session",
                "href": "#book"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-desk1.avif",
                "alt": "An open notebook with a pen and pencils on a desk"
              },
              "note": "BC-certified teachers. Monday to Thursday after school, Saturday mornings.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="subjects" tone="muted">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Subjects and levels",
              "title": "What we teach, and which exams it leads to",
              "description": "We follow the BC curriculum and bring your child's own textbook and tests to every session.",
              "columns": "2",
              "items": [
                {
                  "icon": "book",
                  "title": "Maths 7 to 10",
                  "description": "Fractions, algebra, linear equations and geometry. The years where maths either clicks or starts to feel like a wall."
                },
                {
                  "icon": "chart",
                  "title": "Maths 11 and 12",
                  "description": "Foundations, Pre-calculus and Calculus 12, the provincial exam in Pre-calculus 12, and AP Calculus or IB Maths for students aiming high."
                },
                {
                  "icon": "compass",
                  "title": "Science 7 to 10",
                  "description": "Chemistry, biology and physics basics, plus how to write up a lab report that earns the marks."
                },
                {
                  "icon": "gauge",
                  "title": "Chemistry and physics 11 and 12",
                  "description": "The mole, equilibrium, kinematics and circuits, with AP Physics on request. We start with the problems, then the formulas."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="first">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "The free first session",
              "title": "Forty-five minutes, no payment, no obligation",
              "description": "We want to see how your child thinks before we suggest anything.",
              "layout": "cards",
              "items": [
                {
                  "title": "Bring a recent test",
                  "description": "Send a photo of the last test or a page of homework when you book. A tutor looks at it before you arrive.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Work on real problems",
                  "description": "Your child solves problems with the tutor for 45 minutes. A parent is welcome to sit in, or to wait outside.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Hear a plain answer",
                  "description": "You get a short written note: where the gaps are, how many sessions we think it takes, and what it costs. Not sure? Take the note home.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices" tone="muted">
        <PricingPackages
          props={{
            ...PricingPackagesSpec.defaults,
            ...{
              "eyebrow": "Prices",
              "title": "Pay by the hour, or save with a block",
              "description": "All prices in Canadian dollars. Sessions run 60 minutes. Online and in person cost the same.",
              "label": "",
              "packages": [
                {
                  "name": "One-to-one hour",
                  "summary": "A single session with the tutor of your choice. Good for a test next week.",
                  "duration": "60 minutes",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$75",
                  "badge": "",
                  "cta": {
                    "label": "Book an hour",
                    "href": "#book"
                  }
                },
                {
                  "name": "Block of ten",
                  "summary": "Ten one-to-one hours, used within four months. Same tutor each week.",
                  "duration": "10 hours",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$690",
                  "badge": "Best value",
                  "cta": {
                    "label": "Book a block",
                    "href": "#book"
                  }
                },
                {
                  "name": "Small group",
                  "summary": "Up to four students at the same level, one tutor. Runs weekly all term.",
                  "duration": "60 minutes",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$38",
                  "badge": "",
                  "cta": {
                    "label": "Join a group",
                    "href": "#book"
                  }
                },
                {
                  "name": "Exam push",
                  "summary": "Six hours before a final or provincial exam: past papers, timed, then marked and discussed.",
                  "duration": "6 hours",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$420",
                  "badge": "",
                  "cta": {
                    "label": "Ask about exams",
                    "href": "#book"
                  }
                }
              ],
              "askLabel": "Ask",
              "durationLabel": "Length",
              "keep": {
                "label": "Cancelling",
                "text": "Move or cancel a session up to 12 hours before and nothing is charged. Group prices are per student, per hour."
              }
            },
          } as typeof PricingPackagesSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="tutors">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "Who teaches",
              "title": "Three tutors, all with classroom experience",
              "description": "Every tutor holds a teaching certificate or a degree in the subject, and has passed a criminal record check for working with youth.",
              "members": [
                {
                  "name": "Tomas Vrba",
                  "role": "Maths, founder",
                  "bio": "BSc Mathematics, BEd. Taught high-school maths for 11 years before starting Cedar Row in 2019. Takes Pre-calculus and Calculus.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-3.svg",
                    "alt": "Portrait of Tomas Vrba",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-3-dark.svg"
                  }
                },
                {
                  "name": "Soo-jin Park",
                  "role": "Chemistry and physics",
                  "bio": "MSc Chemistry, BC teaching certificate. Taught Chemistry 11 and 12 and AP Physics for 8 years. Patient with students who are scared of numbers.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-3.svg",
                    "alt": "Portrait of Soo-jin Park",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-3-dark.svg"
                  }
                },
                {
                  "name": "Imani Clarke",
                  "role": "Maths and science, grades 7 to 10",
                  "bio": "BSc Biology, BEd. Teaches the middle years and the move up to Grade 9, when many students start to lose confidence in maths.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                    "alt": "Portrait of Imani Clarke",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book" tone="muted">
        <ContactBooking
          props={{
            ...ContactBookingSpec.defaults,
            ...{
              "eyebrow": "Book",
              "title": "Pick an after-school time for the free session",
              "description": "We teach Monday to Thursday from 3:30 to 8:00 pm and Saturdays from 9:00 am to 2:00 pm, at 1420 Commercial Drive or online. Pick a time, then tell us where to send the confirmation.",
              "options": [
                {
                  "label": "Phone",
                  "description": "604-555-0147. Evenings and Saturdays, Tomas answers.",
                  "link": {
                    "label": "Call the studio",
                    "href": "tel:604-555-0147"
                  }
                },
                {
                  "label": "Email",
                  "description": "hello@cedarrow.example. Send a photo of the last test and we reply within a day.",
                  "link": {
                    "label": "Send an email",
                    "href": "mailto:hello@cedarrow.example"
                  }
                }
              ],
              "slotsTitle": "Free sessions this week",
              "slots": [
                "Mon 4:00 pm",
                "Tue 5:00 pm",
                "Wed 4:30 pm",
                "Thu 6:00 pm",
                "Sat 9:30 am",
                "Sat 11:00 am"
              ],
              "submit": "Request this time",
              "nameLabel": "Parent's name",
              "emailLabel": "Email"
            },
          } as typeof ContactBookingSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "brand": "Cedar Row Tutoring",
              "links": [
                {
                  "label": "Subjects",
                  "href": "#subjects"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Tutors",
                  "href": "#tutors"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Cedar Row Tutoring Ltd, Vancouver, BC."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
