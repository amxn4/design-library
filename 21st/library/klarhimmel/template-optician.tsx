// Optician template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point Book an exam at your own booking page and the rest at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of the frame wall, the exam room and the three of you, taken in daylight.
//  - Forms: the booking card posts to `action` (now `/replace-with-your-endpoint`, method post). The time slots are examples: list the slots you actually have open. It asks for name, email and a phone number so the shop can confirm. Insurance: say only what you do, an itemized receipt, never what a plan pays.
//  - Style: warm paper white with ink and a blue-violet accent (periwinkle in dark mode), Geist headlines and DM Sans text, light and dark. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Editorial",
  "mode": "light",
  "colors": {
    "canvas": "#f5f3ee",
    "surface": "#fffefb",
    "ink": "#1e1a22",
    "muted": "#5d5663",
    "line": "#e1dbe3",
    "accent": "#4936b5",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#17131b",
    "surface": "#211b27",
    "ink": "#f3eff6",
    "muted": "#b5adbb",
    "line": "#2f2a40",
    "accent": "#b3a8f5",
    "accentFg": "#160f2e"
  },
  "fonts": {
    "display": "Geist",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function OpticianTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Lindenfield Optical",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "The exam",
                  "href": "#exam"
                },
                {
                  "label": "Our team",
                  "href": "#team"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                },
                {
                  "label": "Hours",
                  "href": "#visit"
                }
              ],
              "cta": {
                "label": "Book an exam",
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
              "eyebrow": "Independent optician on Roncesvalles Avenue, Toronto",
              "title": "Eye exams from $95, request a time in a minute",
              "description": "An optometrist and two opticians in one small shop. You get your exam, your prescription in writing, and a straight price on frames and lenses before you decide anything.",
              "primary": {
                "label": "Book an exam",
                "href": "#book"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-optic1.avif",
                "alt": "Silver-framed glasses on a white table"
              },
              "note": "",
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
              "title": "What things cost, before you sit down",
              "description": "Exam fees are paid on the day. Frame prices include single-vision lenses. Anything that costs extra is listed here, so the total never surprises you.",
              "groups": [
                {
                  "title": "Eye exams",
                  "note": "Paid on the day, itemized receipt on request",
                  "items": [
                    {
                      "name": "Adult eye exam",
                      "description": "Ages 20 and up. Prescription given to you in writing.",
                      "price": "$95",
                      "tags": [
                        "About 30 min"
                      ]
                    },
                    {
                      "name": "Kids' eye exam",
                      "description": "Ages 3 to 19. Bring any current glasses.",
                      "price": "$65",
                      "tags": [
                        "About 25 min"
                      ]
                    },
                    {
                      "name": "Contact lens fitting",
                      "description": "Added to an exam. Includes the first trial lenses and a check visit.",
                      "price": "$70",
                      "tags": [
                        "About 20 min extra"
                      ]
                    }
                  ]
                },
                {
                  "title": "Frames, lenses included",
                  "note": "Single-vision lenses with every frame",
                  "items": [
                    {
                      "name": "Everyday range",
                      "description": "Light plastic and metal frames, one-year warranty on the frame.",
                      "price": "$159 to $229",
                      "tags": []
                    },
                    {
                      "name": "Mid range",
                      "description": "Acetate and titanium frames from small makers.",
                      "price": "$249 to $399",
                      "tags": []
                    },
                    {
                      "name": "Designer range",
                      "description": "Hand-finished frames, mostly made in Japan and Italy.",
                      "price": "$429 to $650",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Lens extras",
                  "note": "Added to the frame price",
                  "items": [
                    {
                      "name": "Progressive lenses",
                      "description": "Instead of single-vision lenses.",
                      "price": "+$250",
                      "tags": []
                    },
                    {
                      "name": "Thinner lenses",
                      "description": "For stronger prescriptions. We tell you at the fitting if you need them.",
                      "price": "+$80",
                      "tags": []
                    },
                    {
                      "name": "Blue-light coating",
                      "description": "A clear coating on both lenses. Ask us what it does and does not do.",
                      "price": "+$45",
                      "tags": []
                    },
                    {
                      "name": "Prescription sunglasses",
                      "description": "Tinted single-vision lenses in any frame.",
                      "price": "+$60",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "All prices in Canadian dollars, HST included. Frames are priced as one pair with its lenses.",
              "link": {
                "label": "Book an exam",
                "href": "#book"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="exam">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "The exam",
              "title": "What happens in an eye exam",
              "description": "Allow 40 minutes for your first visit while we fill in your history. After that an adult exam is about 30 minutes.",
              "layout": "cards",
              "items": [
                {
                  "title": "We talk first",
                  "description": "What you notice, what you do all day on screens or on the road, and any glasses you wear now.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Measurements and tests",
                  "description": "Your current prescription is read, then the optometrist checks how your eyes focus and move, and looks at the health of the front and back of each eye.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Your prescription",
                  "description": "You are given it in writing, whether or not you buy glasses here. Take it anywhere you like.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Frames, if you want them",
                  "description": "An optician helps you choose, measures the fit and gives you a total. Most pairs are ready in about a week.",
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
              "eyebrow": "Our team",
              "title": "Three people, one small shop",
              "description": "You will meet the same faces each visit.",
              "members": [
                {
                  "name": "Dr. Miriam Szabo",
                  "role": "Optometrist",
                  "bio": "Runs the exam room. Sees adults and children, and does contact lens fittings.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                    "alt": "Portrait of Dr. Miriam Szabo",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
                  }
                },
                {
                  "name": "Colm Fitzgerald",
                  "role": "Optician",
                  "bio": "Fits frames and lenses, adjusts glasses while you wait, and owns the shop.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-2.svg",
                    "alt": "Portrait of Colm Fitzgerald",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-2-dark.svg"
                  }
                },
                {
                  "name": "Yuki Tanaka",
                  "role": "Optician",
                  "bio": "Teaches you to put in and take out contact lenses, repairs glasses and runs the front desk.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-3.svg",
                    "alt": "Portrait of Yuki Tanaka",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-3-dark.svg"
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
              "title": "Short answers before you book",
              "description": "Anything else, write on the form below and a person replies.",
              "items": [
                {
                  "question": "How do insurance receipts work?",
                  "answer": "You pay us on the day. We give you an itemized receipt showing the exam, frames and lenses as separate lines, which you can submit to your own plan. We cannot tell you what your plan will pay."
                },
                {
                  "question": "Do you bill my insurer directly?",
                  "answer": "No. You pay in the shop and send the receipt to your plan yourself. We fill in forms you bring us at no charge."
                },
                {
                  "question": "How old do kids need to be?",
                  "answer": "We see children from age 3. Bring a parent or guardian and any glasses they wear now. For a child under 3, call us and we will tell you what we can do."
                },
                {
                  "question": "Do I need my old glasses?",
                  "answer": "Please bring them, and your contact lens box if you wear contacts. It saves time reading your current prescription."
                },
                {
                  "question": "Can you use a prescription from another optician?",
                  "answer": "Yes. If it is less than two years old we can make glasses from it. We give you a copy of any prescription we write."
                },
                {
                  "question": "What if my glasses do not feel right?",
                  "answer": "Come back within 30 days and we adjust or remake them. Adjusting and tightening is free for as long as you own the frame."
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
              "title": "Book an exam",
              "description": "Pick a time that suits you and we confirm it by email or phone, usually the same working day.",
              "options": [
                {
                  "label": "Phone",
                  "description": "416-555-0142, during opening hours.",
                  "link": {
                    "label": "Call the shop",
                    "href": "tel:+14165550142"
                  }
                },
                {
                  "label": "Email",
                  "description": "hello@lindenfield-optical.example. We reply within a working day.",
                  "link": {
                    "label": "Send an email",
                    "href": "mailto:hello@lindenfield-optical.example"
                  }
                }
              ],
              "slotsTitle": "Pick a time",
              "slots": [
                "Tue 10:00 am",
                "Tue 2:30 pm",
                "Wed 11:30 am",
                "Thu 4:00 pm",
                "Fri 9:30 am",
                "Sat 1:00 pm"
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone number",
              "submit": "Request this time",
              "action": "/replace-with-your-endpoint",
              "method": "post"
            },
          } as typeof ContactBookingSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit" tone="muted">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "Find us on Roncesvalles",
              "address": "Lindenfield Optical\n2184 Roncesvalles Avenue\nToronto, Ontario M6R",
              "hoursTitle": "Opening hours",
              "hours": [
                {
                  "day": "Monday",
                  "time": "Closed"
                },
                {
                  "day": "Tuesday to Friday",
                  "time": "9:30 am to 6:00 pm"
                },
                {
                  "day": "Saturday",
                  "time": "9:30 am to 4:00 pm"
                },
                {
                  "day": "Sunday",
                  "time": "Closed"
                }
              ],
              "phone": "416-555-0142",
              "email": "hello@lindenfield-optical.example",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-3.svg",
                "alt": "Map of Roncesvalles Avenue with the shop marked near the streetcar stop",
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
              "brand": "Lindenfield Optical",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "The exam",
                  "href": "#exam"
                },
                {
                  "label": "Book an exam",
                  "href": "#book"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Lindenfield Optical Inc., Toronto, Ontario."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
