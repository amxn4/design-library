// Physiotherapy practice template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of the treatment room, the physios at work (with permission) and the front desk, taken in daylight.
//  - Forms: set `action` on the booking form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The live demo never submits. The time slots are examples: replace them with your real free times.
//  - Style: cool off-white and deep ink with a steel blue accent (a lighter blue in dark mode), Geist throughout, light and dark. Keep the copy to what you treat and what happens in a visit; add no health claims. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Editorial",
  "mode": "light",
  "colors": {
    "canvas": "#f4f7fa",
    "surface": "#ffffff",
    "ink": "#14232f",
    "muted": "#475a69",
    "line": "#d8e2ea",
    "accent": "#3a6fa0",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0d1822",
    "surface": "#14232f",
    "ink": "#eaf1f7",
    "muted": "#a3b5c4",
    "line": "#26394a",
    "accent": "#6a9cc8",
    "accentFg": "#08141f"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function PhysioTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Bulimba Physio",
              "links": [
                {
                  "label": "What we treat",
                  "href": "#treat"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Your visit",
                  "href": "#visit"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                }
              ],
              "cta": {
                "label": "Book a time",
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
              "eyebrow": "Physiotherapy on Oxford Street, Bulimba, Brisbane",
              "title": "Back and neck pain, sports injuries and rehab after surgery",
              "description": "Three physiotherapists in a small practice. You do not need a referral: ring 07 5550 0142 or book online and we see you. A first appointment is 45 minutes and costs $140.",
              "primary": {
                "label": "Book a time",
                "href": "#book"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-spa1.avif",
                "alt": "A treatment room with a massage table by a window"
              },
              "note": "Claim on the spot if your health fund cover includes physio.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="treat" tone="muted">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "What we treat",
              "title": "What people come to see us about",
              "description": "If your problem is not on this list, ring and ask. We will say if we can help or point you to someone who can.",
              "columns": "3",
              "items": [
                {
                  "title": "Back pain",
                  "description": "Lower back, mid back, sciatica and stiffness after sitting or lifting."
                },
                {
                  "title": "Neck and shoulder pain",
                  "description": "Neck tension, and sore or stiff shoulders and upper back."
                },
                {
                  "title": "Sports injuries",
                  "description": "Sprains, strains, tendon pain and joint problems from football, netball, cricket, gym and the rest."
                },
                {
                  "title": "Running injuries",
                  "description": "Knee, shin, hip, foot and heel pain in runners. We watch you run on the treadmill."
                },
                {
                  "title": "After surgery",
                  "description": "Rehab after knee, hip, shoulder and other operations, working with your surgeon's instructions."
                },
                {
                  "title": "Joint and muscle aches",
                  "description": "Hips, knees, ankles, elbows and wrists that hurt when you move or load them."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Prices",
              "title": "What an appointment costs",
              "description": "You pay after each appointment. We take card and health fund claims at the counter.",
              "groups": [
                {
                  "title": "Appointments",
                  "note": "No referral needed to book",
                  "items": [
                    {
                      "name": "First appointment",
                      "description": "Your history, an assessment, treatment and a plan.",
                      "price": "$140",
                      "tags": [
                        "45 minutes"
                      ]
                    },
                    {
                      "name": "Follow-up",
                      "description": "Treatment and exercises, adjusted to how you are going.",
                      "price": "$95",
                      "tags": [
                        "30 minutes"
                      ]
                    },
                    {
                      "name": "Long follow-up",
                      "description": "When there is more to work on, or after surgery.",
                      "price": "$130",
                      "tags": [
                        "45 minutes"
                      ]
                    },
                    {
                      "name": "Running assessment",
                      "description": "We film you on the treadmill and go through it with you.",
                      "price": "$160",
                      "tags": [
                        "60 minutes"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in Australian dollars. If you are covered by WorkCover Queensland or DVA, or have a GP care plan under Medicare, ring us before you book, as these need paperwork first.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit" tone="muted">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Your visit",
              "title": "What happens in an appointment",
              "description": "Wear something you can move in. Bring any scans or reports you have, and the name of your surgeon if you have had an operation.",
              "layout": "cards",
              "items": [
                {
                  "title": "We ask and we look",
                  "description": "We ask what is going on, what you do in a normal week and what you want to get back to. Then we check how you move and where it hurts.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Hands-on treatment",
                  "description": "Depending on what we find, that can be massage, joint mobilisation or stretching. You tell us what feels right and we stop if it does not.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Exercises for home",
                  "description": "We show you a few exercises, write them down and send them to your phone. Next time we go through how they went and change them.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="team">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "The physios",
              "title": "Three physiotherapists, one front desk",
              "description": "You see the same physio each visit unless you ask otherwise.",
              "members": [
                {
                  "name": "Marnie Dreyer",
                  "role": "Principal physiotherapist",
                  "bio": "Opened the practice in 2014. Works mostly with back and neck pain and people after surgery.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-5.svg",
                    "alt": "Portrait of Marnie Dreyer",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-5-dark.svg"
                  }
                },
                {
                  "name": "Kofi Tomasi",
                  "role": "Sports and running physiotherapist",
                  "bio": "Runs the Saturday morning clinic. Sees weekend footballers, netballers and runners of all distances.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-1.svg",
                    "alt": "Portrait of Kofi Tomasi",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-1-dark.svg"
                  }
                },
                {
                  "name": "Wenona Hatch",
                  "role": "Physiotherapist",
                  "bio": "Joined in 2021. Sees shoulders, knees and hips, and looks after the follow-up exercise programs.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                    "alt": "Portrait of Wenona Hatch",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq" tone="muted">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "Quick answers before you book",
              "description": "Anything else, ring the front desk and a person answers.",
              "items": [
                {
                  "question": "Do I need a referral?",
                  "answer": "No. You can book with us directly. If your doctor has already sent you, bring the letter or scan reports."
                },
                {
                  "question": "Can I claim on my health fund?",
                  "answer": "If your cover includes physiotherapy, you can claim on the spot. We have a terminal at the counter, so you pay only the difference. Bring your health fund card."
                },
                {
                  "question": "What should I wear and bring?",
                  "answer": "Something loose that lets us see and move the sore area: shorts for a knee, a singlet for a shoulder. Bring any scans, reports or surgeon's notes, and running shoes if you run."
                },
                {
                  "question": "Will it hurt?",
                  "answer": "Some of what we do can be uncomfortable, like pressing on a sore spot. You tell us how much is okay and we adjust, or stop."
                },
                {
                  "question": "How many visits will I need?",
                  "answer": "We cannot say before we have seen you. At the end of your first appointment we tell you what we suggest for the next few weeks, and you decide."
                },
                {
                  "question": "What if I need to cancel?",
                  "answer": "Tell us by 5:00 pm the day before and there is no charge. Later than that we charge half the appointment."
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
              "eyebrow": "Book a time",
              "title": "Pick a time and we will see you",
              "description": "Choose the kind of appointment and a time. We confirm by phone or text the same day.",
              "options": [
                {
                  "label": "Ring the front desk",
                  "description": "Monday to Friday, 7:00 am to 6:00 pm. Saturday, 8:00 am to 12:00 pm.",
                  "link": {
                    "label": "07 5550 0142",
                    "href": "tel:+61755500142"
                  }
                },
                {
                  "label": "Find us",
                  "description": "Bulimba Physio, Oxford Street, Bulimba, Brisbane. Street parking out the front.",
                  "link": {
                    "label": "Get directions",
                    "href": "https://example.com/directions"
                  }
                }
              ],
              "choiceLabel": "Type of appointment",
              "choices": [
                "First appointment",
                "Follow-up",
                "Long follow-up",
                "Running assessment"
              ],
              "slotsTitle": "Free times this week",
              "slots": [
                "Mon 7:30 am",
                "Tue 12:15 pm",
                "Wed 4:15 pm",
                "Thu 9:00 am",
                "Thu 5:00 pm",
                "Sat 8:30 am"
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Mobile phone",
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
              "brand": "Bulimba Physio",
              "links": [
                {
                  "label": "What we treat",
                  "href": "#treat"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Book a time",
                  "href": "#book"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Bulimba Physio Pty Ltd, Brisbane QLD."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
