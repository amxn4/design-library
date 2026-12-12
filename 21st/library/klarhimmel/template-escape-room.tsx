// Escape room template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of each room lit as players see it, plus the lobby and lockers.
//  - Forms: the booking card sends the room (`choice`), the time, name, email and phone to `/replace-with-your-endpoint` (method post). The start times are examples: list your real free slots.
//  - Style: near-black blue with a bright green accent in dark mode (deep green on pale grey in light mode), Geist throughout, square corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import PricingComparison, { spec as PricingComparisonSpec } from '../blocks/pricing-comparison';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Midnight",
  "mode": "dark",
  "colors": {
    "canvas": "#0b0e14",
    "surface": "#131822",
    "ink": "#eef2f6",
    "muted": "#a3adba",
    "line": "#232b38",
    "accent": "#3ad43c",
    "accentFg": "#06170a"
  },
  "altColors": {
    "canvas": "#f1f5f1",
    "surface": "#ffffff",
    "ink": "#0f1a12",
    "muted": "#4a5a4e",
    "line": "#d6e0d8",
    "accent": "#1c7a1f",
    "accentFg": "#ffffff"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "JetBrains Mono"
  },
  "radius": 4,
  "size": 16
};

export default function EscapeRoomTemplate() {
  return (
    <Theme theme="brand" style={style} mode="dark">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Tinderlock Escape Rooms",
              "links": [
                {
                  "label": "Rooms",
                  "href": "#rooms"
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
                  "label": "Access",
                  "href": "#access"
                },
                {
                  "label": "Rules",
                  "href": "#rules"
                }
              ],
              "cta": {
                "label": "Book a room",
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
              "eyebrow": "Escape rooms in the Northern Quarter, Manchester",
              "title": "Step inside. You have 60 minutes.",
              "description": "Three rooms, each with its own story, for groups of two to six. Work out the puzzles together, ask for a hint on the radio when you are stuck, and walk out as a team.",
              "primary": {
                "label": "Pick a time",
                "href": "#book"
              },
              "secondary": {
                "label": "See the rooms",
                "href": "#rooms"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-lock1.avif",
                "alt": "A brass padlock on a wooden door"
              },
              "note": "Prices are per group, not per person. Open Wednesday to Sunday.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="rooms" tone="muted">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "The rooms",
              "title": "Three rooms, three different nights out",
              "description": "Every room runs 60 minutes and plays on its own, so you can book one or all three on the same day.",
              "columns": "3",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-lock2.avif",
                    "alt": "A green padlock on a coloured surface"
                  },
                  "caption": "The Signal Room",
                  "price": "from £48",
                  "note": "A pirate radio station, 1974. Gentle, good for a first room."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-key2.avif",
                    "alt": "A key in the lock of a green door"
                  },
                  "caption": "The Cartographer's Study",
                  "price": "from £52",
                  "note": "An explorer's office full of maps and locks. Medium."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-lock1.avif",
                    "alt": "A brass padlock on a wooden door"
                  },
                  "caption": "The Night Mail",
                  "price": "from £69",
                  "note": "A sleeper train with a parcel that must not arrive. Hard."
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices">
        <PricingComparison
          props={{
            ...PricingComparisonSpec.defaults,
            ...{
              "eyebrow": "Prices",
              "title": "One price for your whole group",
              "description": "The price depends on how many of you play. Children's places cost the same as adults'. Pay on the day by card.",
              "featureLabel": "Detail",
              "align": "start",
              "plans": [
                {
                  "name": "Signal Room",
                  "featured": false
                },
                {
                  "name": "Cartographer's Study",
                  "featured": false
                },
                {
                  "name": "Night Mail",
                  "featured": false
                }
              ],
              "rows": [
                {
                  "feature": "Length",
                  "values": [
                    "60 minutes",
                    "60 minutes",
                    "60 minutes"
                  ]
                },
                {
                  "feature": "Players",
                  "values": [
                    "2 to 5",
                    "2 to 6",
                    "3 to 6"
                  ]
                },
                {
                  "feature": "Difficulty",
                  "values": [
                    "Gentle",
                    "Medium",
                    "Hard"
                  ]
                },
                {
                  "feature": "Best for",
                  "values": [
                    "First timers",
                    "Some experience",
                    "Several rooms done"
                  ]
                },
                {
                  "feature": "2 players",
                  "values": [
                    "£48",
                    "£52",
                    "no"
                  ]
                },
                {
                  "feature": "3 players",
                  "values": [
                    "£63",
                    "£66",
                    "£69"
                  ]
                },
                {
                  "feature": "4 players",
                  "values": [
                    "£76",
                    "£80",
                    "£84"
                  ]
                },
                {
                  "feature": "5 players",
                  "values": [
                    "£88",
                    "£92",
                    "£96"
                  ]
                },
                {
                  "feature": "6 players",
                  "values": [
                    "no",
                    "£102",
                    "£108"
                  ]
                }
              ]
            },
          } as typeof PricingComparisonSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit" tone="muted">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Your visit",
              "title": "What happens when you arrive",
              "description": "Plan on about an hour and a half door to door.",
              "layout": "cards",
              "items": [
                {
                  "title": "Arrive 15 minutes early",
                  "description": "Check in at the desk and put coats, bags and phones in a locker. The key goes on your wrist.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "A 10-minute briefing",
                  "description": "Your host explains the story, the safety rules and how the radio works. Ask anything now.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "60 minutes in the room",
                  "description": "Search, solve and talk. Press the radio and a host gives you a hint whenever you ask, as often as you like.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Afterwards",
                  "description": "Your host walks you through what you missed. There is a table in the lobby for tea, and a group photo if you want one.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="access">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Access",
              "title": "Who can play, in plain words",
              "description": "Ring us on 0161 496 0148 if your question is not covered here.",
              "columns": "2",
              "items": [
                {
                  "title": "Getting in",
                  "description": "The entrance, lobby, toilets and all three rooms are on the ground floor with no steps. The accessible toilet is in the lobby."
                },
                {
                  "title": "Moving around",
                  "description": "The Signal Room and the Study fit a wheelchair. The Night Mail is a narrow carriage, and a wheelchair user can only play the first compartment. Ring us on 0161 496 0148 before you book."
                },
                {
                  "title": "Light, sound and nerves",
                  "description": "The Signal Room has loud audio and the Night Mail is dim with some flashing lights. We can turn either down or off, just tell your host."
                },
                {
                  "icon": "shield",
                  "title": "You can always leave",
                  "description": "No room is locked in. A release button on the door opens it at any time and the host can see and hear the room. Stopping the game for a break is fine."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="rules" tone="muted">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Rules and parties",
              "title": "The small print, kept short",
              "description": "Not here? Ring us on 0161 496 0148.",
              "items": [
                {
                  "question": "How old do we need to be?",
                  "answer": "Players aged 12 and over can play with a paying adult in the room. Ages 8 to 11 can play the Signal Room with two adults. Under 8s are too young for the puzzles. Anyone 16 or over can book without an adult."
                },
                {
                  "question": "What if we are late?",
                  "answer": "If you arrive after your start time, we shorten the briefing first and then the game, and the price stays the same. The next group starts on time."
                },
                {
                  "question": "Can we bring a party or a work team?",
                  "answer": "Yes. Book two or three rooms at the same start time for up to 17 players and race each other. Afterwards the lobby table is yours for 30 minutes with your own food and cake, and we bring plates. Write to parties@tinderlock.example."
                },
                {
                  "question": "Can we change or cancel?",
                  "answer": "Move your date for free up to 48 hours before. Within 48 hours, cancel and we keep half the price."
                },
                {
                  "question": "What can we bring in?",
                  "answer": "Nothing needs bringing. Phones, bags and coats go in a locker, and there are no cameras in the rooms. We ask that nobody plays after drinking."
                },
                {
                  "question": "What do we wear?",
                  "answer": "Anything comfortable. You will stand, kneel and reach, and you are never asked to climb or crawl."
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
              "title": "Pick a start time",
              "description": "Pick a room and a time below. We email or text to confirm and ask how many of you are coming. Open Wednesday to Friday 17:00 to 22:00, Saturday and Sunday 10:00 to 22:00. The last game starts at 20:30.",
              "options": [
                {
                  "label": "Call",
                  "description": "0161 496 0148, during opening hours.",
                  "link": {
                    "label": "Call us",
                    "href": "tel:01614960148"
                  }
                },
                {
                  "label": "Parties and teams",
                  "description": "parties@tinderlock.example. Tell us the date and how many are coming.",
                  "link": {
                    "label": "Email about a party",
                    "href": "mailto:parties@tinderlock.example"
                  }
                },
                {
                  "label": "Find us",
                  "description": "Unit 2, 14 Cutler Street, Northern Quarter, Manchester M4.",
                  "link": {
                    "label": "Get directions",
                    "href": "https://example.com/directions"
                  }
                }
              ],
              "slotsTitle": "Start times this week",
              "slots": [
                "Fri 18:00",
                "Fri 19:30",
                "Sat 11:00",
                "Sat 14:00",
                "Sat 16:30",
                "Sun 12:00"
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone, so we can confirm",
              "submit": "Request this time",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "choiceLabel": "Pick a room",
              "choices": [
                "The Signal Room",
                "The Cartographer's Study",
                "The Night Mail"
              ]
            },
          } as typeof ContactBookingSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "brand": "Tinderlock Escape Rooms",
              "links": [
                {
                  "label": "Rooms",
                  "href": "#rooms"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Rules",
                  "href": "#rules"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Tinderlock Escape Rooms Ltd, Manchester."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
