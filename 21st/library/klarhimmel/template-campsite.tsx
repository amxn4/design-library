// Campsite template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages and your own bus timetable.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos, taken in daylight: the loch from the pitches, a pod, the washing block.
//  - Forms: set `action` on the request form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively. The live demo never submits. The form asks for dates, pitch type and group in one message and for a phone number, because we ring back to confirm.
//  - Style: cool loch grey with a heather accent (pale heather in dark mode), Geist throughout, square-ish corners, light and dark. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import FaqColumns, { spec as FaqColumnsSpec } from '../blocks/faq-columns';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "light",
  "colors": {
    "canvas": "#eceff1",
    "surface": "#f8fafb",
    "ink": "#1d262b",
    "muted": "#4a585f",
    "line": "#d0d8dc",
    "accent": "#7a2a7c",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#12181b",
    "surface": "#1a2327",
    "ink": "#e9eff1",
    "muted": "#a2b1b8",
    "line": "#2e3c42",
    "accent": "#e9a8d0",
    "accentFg": "#2a0c2b"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "JetBrains Mono"
  },
  "radius": 6,
  "size": 16
};

export default function CampsiteTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Culrannoch Campsite",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "On site",
                  "href": "#onsite"
                },
                {
                  "label": "Rules",
                  "href": "#rules"
                },
                {
                  "label": "No car",
                  "href": "#travel"
                }
              ],
              "cta": {
                "label": "Request dates",
                "href": "#request"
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
              "eyebrow": "Family campsite by Loch Culrannoch, Lochaber",
              "title": "Camp on the shore of the loch, April to October",
              "description": "Twenty-two pitches, two wooden pods and a campervan row, run by the Lindsay family. Tell us your dates and what you are bringing, and we answer within a day.",
              "primary": {
                "label": "Request your dates",
                "href": "#request"
              },
              "secondary": {
                "label": "See nightly prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-camp1.avif",
                "alt": "Tents pitched on grass above a lake"
              },
              "note": "Open 1 April to 31 October",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Prices per night",
              "title": "Three seasons, one price for each pitch",
              "description": "Prices are per night for the pitch, in pounds. Spring is April and May, summer is June to August and autumn is September and October.",
              "groups": [
                {
                  "title": "Tent pitch",
                  "note": "Two people included. Extra adult £6, child 5 to 15 £3, under 5 free.",
                  "items": [
                    {
                      "name": "Spring",
                      "description": "April and May. Quietest weeks, coldest nights.",
                      "price": "£18",
                      "tags": []
                    },
                    {
                      "name": "Summer",
                      "description": "June to August. Light until after 10 pm in June.",
                      "price": "£24",
                      "tags": []
                    },
                    {
                      "name": "Autumn",
                      "description": "September and October. Midges fade, the bracken turns.",
                      "price": "£18",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Campervan with hook-up",
                  "note": "Electric hook-up on firm gravel. Two people included.",
                  "items": [
                    {
                      "name": "Spring",
                      "description": "",
                      "price": "£28",
                      "tags": []
                    },
                    {
                      "name": "Summer",
                      "description": "",
                      "price": "£36",
                      "tags": []
                    },
                    {
                      "name": "Autumn",
                      "description": "",
                      "price": "£28",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Wooden camping pod",
                  "note": "Two pods, each sleeps up to four. Bring your own bedding.",
                  "items": [
                    {
                      "name": "Spring",
                      "description": "Heater, lights and a deck facing the loch.",
                      "price": "£62",
                      "tags": []
                    },
                    {
                      "name": "Summer",
                      "description": "Minimum two nights.",
                      "price": "£84",
                      "tags": [
                        "2 nights"
                      ]
                    },
                    {
                      "name": "Autumn",
                      "description": "Fewer midges, and the heater earns its keep.",
                      "price": "£62",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in pounds sterling. A dog is £2 a night. The drying room and the hot showers cost nothing extra.",
              "link": {
                "label": "Request your dates",
                "href": "#request"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="onsite" tone="muted">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "On site",
              "title": "What there is, and what there is not",
              "description": "It is a simple site. The nearest shop is nine miles away by road.",
              "columns": "3",
              "items": [
                {
                  "title": "Hot showers",
                  "description": "Four showers and four toilets in the washing block, cleaned twice a day. Free, with no coins."
                },
                {
                  "title": "Washing-up area",
                  "description": "Covered sinks with hot water and a drainer, a short walk from every pitch."
                },
                {
                  "title": "Drying room",
                  "description": "A heated room for wet coats, boots and tents after a rainy day. Open all day and night."
                },
                {
                  "title": "Fire pits",
                  "description": "Raised fire pits in the field. Bags of logs are at reception for £7. Bring a lighter."
                },
                {
                  "title": "No shop",
                  "description": "Reception sells logs and not much else, so buy your food before you arrive."
                },
                {
                  "title": "Phone signal",
                  "description": "Patchy. One network works from the shore, none from the back pitches. Plan for a quiet week."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="rules">
        <FaqColumns
          props={{
            ...FaqColumnsSpec.defaults,
            ...{
              "eyebrow": "The rules",
              "title": "Six things we ask, in plain words",
              "description": "Ask at reception if something here is not clear. We would rather answer than tell you off.",
              "align": "start",
              "items": [
                {
                  "question": "When is quiet time?",
                  "answer": "After 10 pm. Voices low, no speakers, and cars off the field. People are here to hear the loch."
                },
                {
                  "question": "Can I bring my dog?",
                  "answer": "Yes, on a lead at all times, including the loch shore, because sheep graze the next field. Please pick up after it. Dogs are £2 a night."
                },
                {
                  "question": "Can I have a fire?",
                  "answer": "Only in the fire pits. No ground fires, no stoves on the grass, and no fires at all if we put up the dry-weather sign."
                },
                {
                  "question": "What about midges?",
                  "answer": "They are real. From late June to early September they are worst at dusk and on still, damp days. Bring repellent and a head net. A breeze or a cold dry day keeps them away."
                },
                {
                  "question": "What is the season?",
                  "answer": "We open on 1 April and close on 31 October. Snow is rare in April but nights near freezing are not, so bring a warm sleeping bag."
                },
                {
                  "question": "What about rubbish?",
                  "answer": "Sort it into the bins by the washing block: general, recycling and glass. Please take nothing from the loch, including stones."
                }
              ]
            },
          } as typeof FaqColumnsSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="travel" tone="muted">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Without a car",
              "title": "Train, bus, then we collect you",
              "description": "Check the bus times before you set out, as they change in winter and on holidays.",
              "layout": "cards",
              "items": [
                {
                  "title": "Train to Fort William",
                  "description": "The West Highland Line runs from Glasgow Queen Street and takes several hours. Check the timetable before you book.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Bus to the road end",
                  "description": "A local bus leaves from Fort William bus station and takes about 50 minutes. Tell the driver you want the Culrannoch road end.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We collect you",
                  "description": "Phone from the bus stop and we come to fetch you and your bags for the last three miles. It is free for guests.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="request">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Booking request",
              "title": "Send us your dates, we confirm by phone or email",
              "description": "Nothing is charged when you ask. We check the dates, reply with the price for your stay and hold the pitch for three days while you decide.",
              "details": [
                {
                  "label": "Phone",
                  "value": "0131 496 0184"
                },
                {
                  "label": "Reception",
                  "value": "9 am to 6 pm, April to October"
                },
                {
                  "label": "Check in",
                  "value": "From 2 pm. Check out by 11 am."
                },
                {
                  "label": "Find us",
                  "value": "By Loch Culrannoch, near Fort William, PH33"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone (we ring to confirm)",
              "messageLabel": "Dates, pitch type and who is coming",
              "submit": "Send my request",
              "consent": "We use your details to answer this request and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your dates and will reply within a day.",
                "error": "Something went wrong. Please try again, or phone 0131 496 0184."
              }
            },
          } as typeof ContactFormSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="family" tone="muted">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "The family",
              "title": "The Lindsay family, on one small field",
              "description": "We have run the site since 2009. One of us is always at reception between 9 am and 6 pm.",
              "members": [
                {
                  "name": "Morag Lindsay",
                  "role": "Bookings and reception",
                  "bio": "Answers the phone and the emails. Knows which pitch is driest after rain.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-3.svg",
                    "alt": "Portrait of Morag Lindsay",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-3-dark.svg"
                  }
                },
                {
                  "name": "Struan Lindsay",
                  "role": "Grounds and fire pits",
                  "bio": "Mows, fixes the washing block and splits the logs. Ask him about the best walk from the gate.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-3.svg",
                    "alt": "Portrait of Struan Lindsay",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-3-dark.svg"
                  }
                },
                {
                  "name": "Eilidh Lindsay",
                  "role": "Pods and cleaning",
                  "bio": "Gets the pods ready, runs the drying room and keeps the washing block clean.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-2.svg",
                    "alt": "Portrait of Eilidh Lindsay",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-2-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "brand": "Culrannoch Campsite",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Rules",
                  "href": "#rules"
                },
                {
                  "label": "Request dates",
                  "href": "#request"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Culrannoch Campsite, Lochaber. Run by the Lindsay family."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
