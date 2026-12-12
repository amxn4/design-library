// Music teacher template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of the teaching room, the two teachers with their instruments and the recital, taken with permission.
//  - Forms: the trial lesson form sends the instrument as `choice` next to the name, email, phone and the time picked. Set `action` on it (it is `/replace-with-your-endpoint` now); with `method: 'post'` it submits natively. The live demo never submits. Edit the instruments in `choices`.
//  - Style: deep grey-purple with a soft lilac in dark mode, DM Sans throughout, small corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import CtaSplit, { spec as CtaSplitSpec } from '../blocks/cta-split';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "light",
  "colors": {
    "canvas": "#f7f4fa",
    "surface": "#ffffff",
    "ink": "#221a2e",
    "muted": "#5b5068",
    "line": "#e2d9ec",
    "accent": "#5d3180",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#16121c",
    "surface": "#1f1a28",
    "ink": "#f2edf7",
    "muted": "#b5aac3",
    "line": "#352d44",
    "accent": "#d0b0f0",
    "accentFg": "#1d0f33"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function MusicTeacherTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Quill Street Music",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Who it is for",
                  "href": "#levels"
                },
                {
                  "label": "Teachers",
                  "href": "#teachers"
                },
                {
                  "label": "Recital",
                  "href": "#recital"
                }
              ],
              "cta": {
                "label": "Book a trial",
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
              "eyebrow": "Piano and guitar lessons in Hackney, London",
              "title": "Try a lesson for £20, then decide",
              "description": "A small studio with two teachers, one for piano and one for guitar. Children from six and adults, complete beginners and grade candidates. The trial is 30 minutes, one to one, and nothing else is expected of you.",
              "primary": {
                "label": "Book a trial lesson",
                "href": "#book"
              },
              "secondary": {
                "label": "See term prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-piano1.avif",
                "alt": "A piano in a sunlit room"
              },
              "note": "Lessons are one to one. Spare guitars to borrow at the trial.",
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
              "title": "Pay by the term, 11 lessons each",
              "description": "Pick a lesson length and a weekly slot that stays yours all term. Piano and guitar cost the same.",
              "groups": [
                {
                  "title": "Trial lesson",
                  "note": "One time, before you commit",
                  "items": [
                    {
                      "name": "Trial lesson",
                      "description": "30 minutes with your teacher. You play something on the first day.",
                      "price": "£20",
                      "tags": [
                        "30 minutes"
                      ]
                    }
                  ]
                },
                {
                  "title": "Per term",
                  "note": "11 weekly lessons, paid at the start of term",
                  "items": [
                    {
                      "name": "30 minute lesson",
                      "description": "A good start for ages six to nine, and for adults with little time.",
                      "price": "£330",
                      "tags": [
                        "£30 a lesson"
                      ]
                    },
                    {
                      "name": "45 minute lesson",
                      "description": "A solid weekly lesson from age ten, with time for new music and a short review.",
                      "price": "£484",
                      "tags": [
                        "£44 a lesson"
                      ]
                    },
                    {
                      "name": "60 minute lesson",
                      "description": "For grade 5 and up, and for adults who want to go deeper.",
                      "price": "£638",
                      "tags": [
                        "£58 a lesson"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in pounds sterling. A missed lesson with 24 hours' notice moves to a make-up slot in the same term. Exam entry fees go to the exam board, not to us.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="levels">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Who it is for",
              "title": "Any age from six, any starting point",
              "description": "Every lesson is built around the music you want to play.",
              "columns": "3",
              "items": [
                {
                  "icon": "leaf",
                  "title": "Complete beginners",
                  "description": "We start with posture, a few notes and a first tune. No reading music needed on day one."
                },
                {
                  "icon": "users",
                  "title": "Adults welcome",
                  "description": "Evening and Saturday slots fit around work, and adults learn at their own pace."
                },
                {
                  "icon": "heart",
                  "title": "Children from six",
                  "description": "Short lessons, short pieces and a chart of what they can play, so parents see the progress."
                },
                {
                  "icon": "book",
                  "title": "Graded exams",
                  "description": "We prepare ABRSM grades for piano and Trinity grades for guitar, from grade 1 to grade 8. Exams are optional."
                },
                {
                  "icon": "compass",
                  "title": "Back after a break",
                  "description": "Played as a child and stopped? We find the level you are at and build from there."
                },
                {
                  "icon": "sparkles",
                  "title": "Just for fun",
                  "description": "Chords for songs, pop pieces, jazz or hymns. You choose what we learn, we show you how."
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
              "eyebrow": "Your first lesson",
              "title": "What happens in the 30 minutes",
              "description": "Parents are welcome to sit in for a trial lesson. Adults can bring a friend for company.",
              "layout": "cards",
              "items": [
                {
                  "title": "We talk for five minutes",
                  "description": "What you want to play, what you have tried, and whether anything hurts when you play.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "You play something",
                  "description": "A simple tune or a few chords, shown step by step, so you leave having made real music.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "You get a plan",
                  "description": "We say which lesson length suits you, what to practise this week, and what the term costs. No pressure to sign up on the day.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="teachers" tone="muted">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "Teachers",
              "title": "Two teachers, each on their own instrument",
              "description": "Each student keeps the same teacher, in the same room, every week.",
              "members": [
                {
                  "name": "Delphine Corrigan",
                  "role": "Piano",
                  "bio": "Trained at a London conservatoire. Teaches classical and pop piano, and prepares the ABRSM piano candidates.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                    "alt": "Portrait of Delphine Corrigan",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
                  }
                },
                {
                  "name": "Anselm Yusuf",
                  "role": "Guitar",
                  "bio": "Plays acoustic, classical and electric. Teaches songs first and theory as it comes up. Runs the recital with Delphine.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                    "alt": "Portrait of Anselm Yusuf",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="recital">
        <CtaSplit
          props={{
            ...CtaSplitSpec.defaults,
            ...{
              "title": "A recital at the end of every term",
              "description": "On the last Saturday of term, students play one piece each for families and friends, in the studio, with tea afterwards. It is short, kind and entirely optional. Ask about the next date.",
              "primary": {
                "label": "Book a trial lesson",
                "href": "#book"
              },
              "secondary": {
                "label": "See term prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-piano2.avif",
                "alt": "A piano by a window in a high white room"
              }
            },
          } as typeof CtaSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book">
        <ContactBooking
          props={{
            ...ContactBookingSpec.defaults,
            ...{
              "eyebrow": "Trial lesson",
              "title": "Book your £20 trial lesson",
              "description": "Choose your instrument and a time. We confirm by email within one working day. Lessons run Monday to Friday, 3:30 pm to 8:30 pm, and Saturday, 9:00 am to 2:00 pm.",
              "options": [
                {
                  "label": "Email",
                  "description": "hello@quillstreetmusic.example. Ask about ages, levels or a family booking.",
                  "link": {
                    "label": "Send an email",
                    "href": "mailto:hello@quillstreetmusic.example"
                  }
                },
                {
                  "label": "Phone",
                  "description": "020 7946 0148. Leave a message and we ring back after teaching.",
                  "link": {
                    "label": "Call the studio",
                    "href": "tel:02079460148"
                  }
                },
                {
                  "label": "Studio",
                  "description": "Quill Street, Stoke Newington, London. We send the full address with your confirmation.",
                  "link": {
                    "label": "Get directions",
                    "href": "https://example.com/directions"
                  }
                }
              ],
              "choiceLabel": "Which instrument",
              "choices": [
                "Piano",
                "Guitar"
              ],
              "slotsTitle": "Pick a trial time",
              "slots": [
                "Tue 4:30 pm",
                "Wed 6:00 pm",
                "Thu 5:00 pm",
                "Fri 4:00 pm",
                "Sat 10:00 am",
                "Sat 12:00 pm"
              ],
              "nameLabel": "Student name",
              "emailLabel": "Email",
              "phoneLabel": "Phone",
              "submit": "Request this trial",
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
              "brand": "Quill Street Music",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Teachers",
                  "href": "#teachers"
                },
                {
                  "label": "Book a trial",
                  "href": "#book"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Quill Street Music Ltd, London."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
