// Massage therapist template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own daylight photos of the treatment room and of you, with your say-so on any photo of a person.
//  - Forms: the booking card picks one of six slots and asks for a name, email and phone. Set `action` (it is `/replace-with-your-endpoint` now) with method post; the live demo never submits. Keep the slots in step with your real diary.
//  - Style: cool fog grey with a quiet mushroom brown accent (pale stone in dark mode), Geist throughout, square-ish corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroMinimal, { spec as HeroMinimalSpec } from '../blocks/hero-minimal';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FeaturesSplit, { spec as FeaturesSplitSpec } from '../blocks/features-split';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "light",
  "colors": {
    "canvas": "#eceff0",
    "surface": "#f7f8f8",
    "ink": "#1f2527",
    "muted": "#55605f",
    "line": "#d6dcdc",
    "accent": "#6e5f55",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#151819",
    "surface": "#1d2123",
    "ink": "#eceeed",
    "muted": "#a3acab",
    "line": "#2f3638",
    "accent": "#d2c4b8",
    "accentFg": "#1a1612"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "JetBrains Mono"
  },
  "radius": 8,
  "size": 16
};

export default function MassageTherapistTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Haldane Massage",
              "links": [
                {
                  "label": "Book",
                  "href": "#book"
                },
                {
                  "label": "Treatments",
                  "href": "#treatments"
                },
                {
                  "label": "First visit",
                  "href": "#first"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                }
              ],
              "cta": {
                "label": "Book a slot",
                "href": "#book"
              },
              "sticky": true
            },
          } as typeof NavbarSimpleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroMinimal
          props={{
            ...HeroMinimalSpec.defaults,
            ...{
              "eyebrow": "Massage therapist in Stockbridge, Edinburgh",
              "title": "A quiet hour, on a table, with one therapist",
              "description": "Morven Haldane gives every massage herself, in one small room on Deanhaugh Lane. Pick a slot below, or read what a visit is like first.",
              "primary": {
                "label": "See free slots",
                "href": "#book"
              },
              "align": "start"
            },
          } as typeof HeroMinimalSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book" tone="muted">
        <ContactBooking
          props={{
            ...ContactBookingSpec.defaults,
            ...{
              "eyebrow": "Book",
              "title": "Pick a slot this week",
              "description": "Choose a time, then tell me your name, email and phone and which treatment you want. I confirm by text the same day. Cancel up to 24 hours before and nothing is charged.",
              "options": [
                {
                  "label": "Call",
                  "description": "0131 496 0142. If I am with someone it goes to voicemail; I ring back between appointments.",
                  "link": {
                    "label": "Call 0131 496 0142",
                    "href": "tel:01314960142"
                  }
                },
                {
                  "label": "Email",
                  "description": "morven@haldane-massage.example. I reply within a day.",
                  "link": {
                    "label": "Send an email",
                    "href": "mailto:morven@haldane-massage.example"
                  }
                }
              ],
              "slotsTitle": "Free this week",
              "slots": [
                "Tue 10:00",
                "Tue 17:30",
                "Wed 12:00",
                "Thu 15:00",
                "Fri 11:30",
                "Sat 09:30"
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone, for the confirming text",
              "submit": "Request this slot",
              "action": "/replace-with-your-endpoint",
              "method": "post"
            },
          } as typeof ContactBookingSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="treatments">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Treatments",
              "title": "Choose a length, then tell me where you want the time",
              "description": "Every treatment starts with a few minutes of talk about what you would like. Oil is unscented unless you ask.",
              "groups": [
                {
                  "title": "Full body massage",
                  "note": "Table, oil, towels and blankets included",
                  "items": [
                    {
                      "name": "30 minutes",
                      "description": "Back, neck and shoulders only.",
                      "price": "£38",
                      "tags": []
                    },
                    {
                      "name": "60 minutes",
                      "description": "Back, legs, arms and neck, at an even pace.",
                      "price": "£68",
                      "tags": []
                    },
                    {
                      "name": "90 minutes",
                      "description": "The same, with longer time on the places you name.",
                      "price": "£96",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Other treatments",
                  "note": "",
                  "items": [
                    {
                      "name": "Deep tissue, 60 minutes",
                      "description": "Slower and firmer pressure, on fewer areas.",
                      "price": "£76",
                      "tags": []
                    },
                    {
                      "name": "Pregnancy massage, 60 minutes",
                      "description": "Side-lying with pillows. My own policy: I book it from the start of the second trimester.",
                      "price": "£72",
                      "tags": []
                    },
                    {
                      "name": "Back, neck and shoulders, 45 minutes",
                      "description": "Clothes off to the waist, or through a T-shirt if you prefer.",
                      "price": "£52",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in pounds sterling, paid by card or cash after the massage. Gift vouchers are the same price as the treatment.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="first">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Your first appointment",
              "title": "What happens when you arrive",
              "description": "Come five minutes early. Wear what is comfortable to travel in; you undress only as far as you like.",
              "layout": "cards",
              "items": [
                {
                  "title": "A short chat",
                  "description": "We sit for about five minutes. You tell me what you would like from the time and anything you want me to avoid.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "On the table",
                  "description": "I leave the room while you get under the sheet. Only the part I am working on is uncovered. Say at any point if you want lighter or firmer.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Afterwards",
                  "description": "You get a few minutes alone to dress slowly, and a glass of water. Then we book the next one, if you want one.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="room" tone="muted">
        <FeaturesSplit
          props={{
            ...FeaturesSplitSpec.defaults,
            ...{
              "eyebrow": "The room and the therapist",
              "title": "One person, one room, no rush between clients",
              "description": "",
              "items": [
                {
                  "title": "Morven Haldane",
                  "description": "I have been a massage therapist in Edinburgh since 2014 and trained at a college in Glasgow. I work alone, so the person who answers the phone is the person who gives the massage.",
                  "points": [
                    "The same room and the same therapist every time",
                    "Appointments are never double booked"
                  ],
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                    "alt": "Portrait of Morven Haldane",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                  }
                },
                {
                  "title": "The room",
                  "description": "A ground-floor room with its own door, a heated table, a window onto a back garden and a small basin. I leave twenty minutes between clients to change the linen and air it.",
                  "points": [
                    "Step-free from the street",
                    "Music off unless you ask for it",
                    "Fresh towels and linen every time"
                  ],
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-spa1.avif",
                    "alt": "A treatment room with a massage table by a window"
                  }
                }
              ]
            },
          } as typeof FeaturesSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Before you come",
              "title": "What to tell me, and a few answers",
              "description": "Anything not here, ask when you book. I would rather answer a question than guess.",
              "items": [
                {
                  "question": "What should I tell you beforehand?",
                  "answer": "Anything you want me to work around or avoid: an injury, a recent operation, a medicine, an allergy to oils, or if you are pregnant. If you are unsure whether to book, ask me first. I may ask you to check with your doctor or midwife before we start."
                },
                {
                  "question": "Do I have to undress?",
                  "answer": "Only as far as you are comfortable. You are covered with a sheet and blanket the whole time, and I uncover one area at a time."
                },
                {
                  "question": "Can I choose the pressure?",
                  "answer": "Yes, and you can change your mind during the massage. Say lighter, firmer or stop, and I do."
                },
                {
                  "question": "What is your cancellation policy?",
                  "answer": "Cancel or move an appointment up to 24 hours before and nothing is charged. Inside 24 hours I charge half the treatment; if you do not come, the full price. Running late means your time ends when it would have."
                },
                {
                  "question": "Can I bring someone?",
                  "answer": "You can bring someone to wait in the hall, but the room fits one client. Children under 16 do not book massages here."
                },
                {
                  "question": "Do you offer vouchers?",
                  "answer": "Yes, for any treatment on the list, valid for twelve months. I post them or email a printable one."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "Find the room on Deanhaugh Lane",
              "address": "Haldane Massage\nGround floor, 6 Deanhaugh Lane\nStockbridge, Edinburgh",
              "hoursTitle": "Appointment hours",
              "hours": [
                {
                  "day": "Monday",
                  "time": "Closed"
                },
                {
                  "day": "Tuesday to Friday",
                  "time": "10:00 to 19:00"
                },
                {
                  "day": "Saturday",
                  "time": "09:00 to 15:00"
                },
                {
                  "day": "Sunday",
                  "time": "Closed"
                }
              ],
              "phone": "0131 496 0142",
              "email": "morven@haldane-massage.example",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-1.svg",
                "alt": "Map of Stockbridge with the room marked on Deanhaugh Lane, a three minute walk from the Water of Leith",
                "srcDark": "https://ui.klarhimmel.com/pictures/map-1-dark.svg"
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
              "brand": "Haldane Massage",
              "links": [
                {
                  "label": "Book",
                  "href": "#book"
                },
                {
                  "label": "Treatments",
                  "href": "#treatments"
                },
                {
                  "label": "Cancelling",
                  "href": "#faq"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Haldane Massage, Edinburgh."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
