// Locksmith template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone links (`tel:`) call from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; the alt names the photo that belongs there. Use a real photo of your own van and of you at a door, taken in daylight.
//  - Prices: the call-out prices are a list, so a price changes in one place. Day and night are written out as hours, and the currency is named once under the list. Edit the hours of day and night to match yours.
//  - Forms: set `action` on the booking form (it is `/replace-with-your-endpoint` now); with `method: 'post'` it submits natively, no JavaScript. The form asks for a phone number so you can confirm by call. The live demo never submits.
//  - Style: near-black green with a bright lime accent in dark mode, a deep leaf green on pale paper in light mode, DM Sans throughout, small corners.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarUtility, { spec as NavbarUtilitySpec } from '../blocks/navbar-utility';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Midnight",
  "mode": "dark",
  "colors": {
    "canvas": "#0f1512",
    "surface": "#16201b",
    "ink": "#eef3ec",
    "muted": "#a9b8ab",
    "line": "#24322a",
    "accent": "#86d44e",
    "accentFg": "#0c1a05"
  },
  "altColors": {
    "canvas": "#f3f6ee",
    "surface": "#ffffff",
    "ink": "#14210f",
    "muted": "#4d5c46",
    "line": "#d9e2cf",
    "accent": "#356b1f",
    "accentFg": "#ffffff"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 8,
  "size": 16
};

export default function LocksmithTemplate() {
  return (
    <Theme theme="brand" style={style} mode="dark">
      <BlockSurface id="top">
        <NavbarUtility
          props={{
            ...NavbarUtilitySpec.defaults,
            ...{
              "brand": "Penhale Locksmiths",
              "note": "Call-outs 24 hours, every day",
              "utility": [
                {
                  "label": "0117 496 0188",
                  "href": "tel:01174960188"
                }
              ],
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "On arrival",
                  "href": "#arrival"
                },
                {
                  "label": "Booked work",
                  "href": "#booked"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                }
              ],
              "cta": {
                "label": "Call now",
                "href": "tel:01174960188"
              }
            },
          } as typeof NavbarUtilitySpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroSplit
          props={{
            ...HeroSplitSpec.defaults,
            ...{
              "eyebrow": "Locksmith in Bristol, out day and night",
              "title": "Locked out? Call 0117 496 0188",
              "description": "I am Idris Penhale and I answer the phone myself. I tell you the arrival time on the call. Lockout from £79 by day and £119 at night, fixed before I set off. The price does not grow once I am at your door.",
              "primary": {
                "label": "Call now",
                "href": "tel:01174960188"
              },
              "secondary": {
                "label": "See what it costs",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-key1.avif",
                "alt": "A bunch of keys on a wooden table"
              },
              "note": "Fixed prices. Photo ID checked before any door is opened.",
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
              "eyebrow": "What it costs",
              "title": "Fixed prices, day and night",
              "description": "Day is 08:00 to 20:00 and night is 20:00 to 08:00, every day including bank holidays. You get the price on the phone and it is the price you pay, except where a line below says a part or a look at the make comes first.",
              "groups": [
                {
                  "title": "Locked out",
                  "note": "Call-out and opening in one price",
                  "items": [
                    {
                      "name": "Lockout, day",
                      "description": "Standard door. Opened without damage wherever the lock allows.",
                      "price": "£79",
                      "tags": [
                        "08:00 to 20:00"
                      ]
                    },
                    {
                      "name": "Lockout, night",
                      "description": "Same job, same care, any hour.",
                      "price": "£119",
                      "tags": [
                        "20:00 to 08:00"
                      ]
                    }
                  ]
                },
                {
                  "title": "Locks and doors",
                  "note": "Supplied and fitted",
                  "items": [
                    {
                      "name": "Lock change",
                      "description": "British Standard 5 lever mortice or night latch, new keys included.",
                      "price": "£95",
                      "tags": []
                    },
                    {
                      "name": "uPVC door mechanism",
                      "description": "New multipoint gearbox and cylinder for a door that will not lock or lift.",
                      "price": "£140",
                      "tags": []
                    },
                    {
                      "name": "Broken key removed",
                      "description": "Snapped in the lock. A new cylinder is extra.",
                      "price": "£60",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Safes and keys",
                  "note": "",
                  "items": [
                    {
                      "name": "Safe opening",
                      "description": "Home safes with a lost key or code. Price confirmed after a look at the make.",
                      "price": "from £120",
                      "tags": []
                    },
                    {
                      "name": "Key cutting",
                      "description": "House and padlock keys, cut at the van or your door.",
                      "price": "£6 a key",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in pounds sterling, VAT not charged. Cash, card or bank transfer.",
              "link": {
                "label": "Call 0117 496 0188",
                "href": "tel:01174960188"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="arrival">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "When the van arrives",
              "title": "What happens at your door",
              "description": "A stranger at your door at midnight should be checked. So should I.",
              "layout": "cards",
              "items": [
                {
                  "title": "You show ID",
                  "description": "Bring a photo ID and something with the address on it. The lock is not touched until I have seen both.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "I name the price again",
                  "description": "The price from the phone call is said again at the door and written on your receipt before I start.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Door open, lock checked",
                  "description": "I open the door, test the lock and tell you if it needs changing. If it does, you choose. If not, you pay the lockout price and I go.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="booked">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Not urgent",
              "title": "Booked work, weekdays",
              "description": "Monday to Friday, 08:00 to 17:30. Pick a slot below, or call.",
              "columns": "2",
              "items": [
                {
                  "icon": "shield",
                  "title": "Security upgrades",
                  "description": "Anti-snap cylinders on uPVC and composite doors, and five lever mortice locks for insurance."
                },
                {
                  "icon": "lock",
                  "title": "Landlord lock changes",
                  "description": "New locks between tenants, with spare keys cut. One invoice per property, if you have several."
                },
                {
                  "icon": "check",
                  "title": "Key cutting for a spare set",
                  "description": "Bring the key you have and I cut copies at your door, £6 a key."
                },
                {
                  "icon": "settings",
                  "title": "Doors that stick or drop",
                  "description": "Hinges, keeps and mechanisms adjusted so the door shuts and locks without a shove."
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
              "title": "Before you call",
              "description": "Anything else, ask on the phone.",
              "items": [
                {
                  "question": "How soon can you get here?",
                  "answer": "I tell you the arrival time on the phone, when I have heard where you are and where the van is. I will not promise a time I cannot keep."
                },
                {
                  "question": "Will you drill my lock?",
                  "answer": "Only as a last resort and only after telling you. Most doors open without damage. If a lock has to be drilled, a new one is fitted and the fitted price is agreed first."
                },
                {
                  "question": "Can you open a car?",
                  "answer": "No. I do house, flat and shed doors, safes and keys. For cars I will point you to someone who does cars."
                },
                {
                  "question": "What if I cannot show ID?",
                  "answer": "Then I cannot open the door. A landlord, a neighbour or the police can confirm who lives there. I will wait a few minutes for that."
                },
                {
                  "question": "Where do you work?",
                  "answer": "Bristol and the roads around it: Clifton, Redland, Bedminster, Southville, Fishponds, Filton and Keynsham."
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
              "eyebrow": "Book a visit",
              "title": "Choose a time for non-urgent work",
              "description": "For locked out right now, call 0117 496 0188 instead. For everything else, pick a slot and I will ring to confirm.",
              "options": [
                {
                  "label": "Call",
                  "description": "0117 496 0188. Answered day and night.",
                  "link": {
                    "label": "Call now",
                    "href": "tel:01174960188"
                  }
                },
                {
                  "label": "Email",
                  "description": "hello@penhale-locksmiths.example. A reply on the next working day.",
                  "link": {
                    "label": "Send an email",
                    "href": "mailto:hello@penhale-locksmiths.example"
                  }
                }
              ],
              "slotsTitle": "Pick a time",
              "slots": [
                "Mon 09:00",
                "Mon 14:00",
                "Tue 10:30",
                "Wed 09:00",
                "Thu 14:00",
                "Fri 11:00"
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone number",
              "submit": "Request this slot",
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
              "brand": "Penhale Locksmiths",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "On arrival",
                  "href": "#arrival"
                },
                {
                  "label": "Book a visit",
                  "href": "#book"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Penhale Locksmiths, Bristol. Insured for public liability."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
