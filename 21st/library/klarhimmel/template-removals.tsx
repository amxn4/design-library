// House removals template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point them at your own pages. Images: the empty `media.src` takes a real photo of your own crew and van on a job (with the customer's permission); keep the alt text honest.
//  - Prices: the quote is a price list by home size, with crew and van as tags, so a price or a van changes in one place. The currency and the distance the price covers are written once under the list.
//  - Forms: set `action` on the quote form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively. The form asks for a phone number, so you can ring back.
//  - Style: pale van yellow with ink and a dark mustard accent (bright yellow in dark mode), DM Sans headlines, Inter text, square corners, light and dark. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsTimeline, { spec as StepsTimelineSpec } from '../blocks/steps-timeline';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Mono",
  "mode": "light",
  "colors": {
    "canvas": "#fbf5dc",
    "surface": "#fffbea",
    "ink": "#1d1b14",
    "muted": "#5c5642",
    "line": "#e9dfb8",
    "accent": "#6b5800",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#16140d",
    "surface": "#1f1c13",
    "ink": "#f5f0dc",
    "muted": "#b8b096",
    "line": "#353020",
    "accent": "#f2c94c",
    "accentFg": "#1d1b14"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 4,
  "size": 16
};

export default function RemovalsTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Aireside Removals",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Moving day",
                  "href": "#day"
                },
                {
                  "label": "Included",
                  "href": "#included"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                }
              ],
              "cta": {
                "label": "Get a quote",
                "href": "#quote"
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
              "eyebrow": "House removals in Leeds and West Yorkshire",
              "title": "A fixed price for your move, from £280",
              "description": "Tell us the size of your home and the date. You get one price in writing before the day, with the crew, the van and the blankets included. It does not change when the van arrives.",
              "primary": {
                "label": "Get a fixed quote",
                "href": "#quote"
              },
              "secondary": {
                "label": "See prices by home size",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-box1.avif",
                "alt": "A room with stacked cardboard boxes and plants"
              },
              "note": "Our own crew and our own vans. No agency staff.",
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
              "eyebrow": "Fixed quotes",
              "title": "Priced by the size of your home",
              "description": "Each price covers the crew, the van, fuel and up to a full day on site. We confirm it in writing after a short call or a video walk-through of your rooms.",
              "groups": [
                {
                  "title": "House moves in Leeds",
                  "note": "Up to 15 miles between the two addresses",
                  "items": [
                    {
                      "name": "Studio or one bedroom flat",
                      "description": "Two movers and a small van. Usually done in a morning.",
                      "price": "£280",
                      "tags": [
                        "2 movers",
                        "Small van"
                      ]
                    },
                    {
                      "name": "Two bedroom home",
                      "description": "Two movers and a medium van.",
                      "price": "£420",
                      "tags": [
                        "2 movers",
                        "Medium van"
                      ]
                    },
                    {
                      "name": "Three bedroom house",
                      "description": "Three movers and a Luton van. The usual family move.",
                      "price": "£640",
                      "tags": [
                        "3 movers",
                        "Luton van"
                      ]
                    },
                    {
                      "name": "Four bedroom house",
                      "description": "Four movers and a Luton van. A second van is included if the move needs one.",
                      "price": "£890",
                      "tags": [
                        "4 movers",
                        "Second van included"
                      ]
                    }
                  ]
                },
                {
                  "title": "Extras",
                  "note": "Added to any move, quoted up front",
                  "items": [
                    {
                      "name": "Packing service",
                      "description": "We pack your kitchen, books and wardrobes, boxes and paper included.",
                      "price": "from £150",
                      "tags": [
                        "Per day"
                      ]
                    },
                    {
                      "name": "Removal boxes",
                      "description": "Strong boxes in two sizes, collected free after the move.",
                      "price": "£2.50",
                      "tags": [
                        "Each"
                      ]
                    },
                    {
                      "name": "Storage",
                      "description": "Dry, locked unit at our yard. Charged by the week.",
                      "price": "from £18",
                      "tags": [
                        "Per week"
                      ]
                    },
                    {
                      "name": "Long distance",
                      "description": "Moves beyond 15 miles get a fixed quote. Ask us for a price.",
                      "price": "Ask us",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in pounds sterling, VAT included. Moves between 15 and 100 miles get a fixed quote on request.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="day">
        <StepsTimeline
          props={{
            ...StepsTimelineSpec.defaults,
            ...{
              "eyebrow": "Moving day",
              "title": "How a three bedroom move goes, hour by hour",
              "description": "A smaller home runs shorter, a larger one longer. The order stays the same.",
              "items": [
                {
                  "label": "8:00 am",
                  "title": "The crew arrives",
                  "description": "We walk every room with you, check the access at both ends and agree what goes first."
                },
                {
                  "label": "8:30 am",
                  "title": "Wrapping and protecting",
                  "description": "Furniture goes in blankets and stretch wrap. Floors and door frames are covered on the way out."
                },
                {
                  "label": "9:00 am",
                  "title": "Beds and wardrobes come apart",
                  "description": "We dismantle what needs it and keep every screw in a labelled bag."
                },
                {
                  "label": "9:30 am",
                  "title": "Loading, heaviest first",
                  "description": "Wardrobes, sofas and appliances go in first. Boxes fill the gaps and nothing slides."
                },
                {
                  "label": "12:00 pm",
                  "title": "Last look and drive",
                  "description": "You check each room with us. Then we lock the van and follow your route to the new place."
                },
                {
                  "label": "1:00 pm",
                  "title": "Unloading",
                  "description": "Each box goes to the room written on it. Furniture goes where you point."
                },
                {
                  "label": "3:30 pm",
                  "title": "Rebuilt and signed off",
                  "description": "Beds are rebuilt, the wrapping leaves with us, and you sign when you are happy."
                }
              ]
            },
          } as typeof StepsTimelineSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="included">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Included and extra",
              "title": "What is in the price, before any extras",
              "description": "Everything below is in your fixed quote. Packing, boxes and storage are the only things we add, and only if you ask.",
              "columns": "3",
              "items": [
                {
                  "icon": "shield",
                  "title": "Blankets and wrap",
                  "description": "Quilted moving blankets and stretch wrap on every piece of furniture."
                },
                {
                  "icon": "settings",
                  "title": "Beds taken apart and rebuilt",
                  "description": "Beds, wardrobes and tables dismantled at one end and put back at the other."
                },
                {
                  "icon": "box",
                  "title": "Trolleys, straps and ramps",
                  "description": "Our own kit, so nothing is borrowed from you or your neighbours."
                },
                {
                  "icon": "compass",
                  "title": "Fuel and parking",
                  "description": "Fuel is in the price. We sort out where the van parks, and tell you if a permit is needed."
                },
                {
                  "icon": "users",
                  "title": "A trained crew",
                  "description": "The owners train every mover. Your crew leader phones you the day before."
                },
                {
                  "icon": "check",
                  "title": "No hidden extras",
                  "description": "If the move takes longer than quoted because of us, you pay nothing more."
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
              "title": "Dates, insurance and the small print",
              "description": "Anything not here, ask when you request your quote. A person replies.",
              "items": [
                {
                  "question": "When do dates fill up?",
                  "answer": "The last week of the month and Fridays go first. For those days, ask 3 to 4 weeks ahead. Mid-month midweek, a week or two is usually fine."
                },
                {
                  "question": "Are my things insured?",
                  "answer": "Yes. Goods in transit insurance covers your furniture and belongings while we move them, up to £25,000 for the whole move. Ask and we send the policy page by email."
                },
                {
                  "question": "What if something gets damaged?",
                  "answer": "Tell the crew leader on the day, or tell us within 48 hours. We take photos and the insurer handles the claim. We do not cover boxes you packed yourself, because we cannot see what is inside."
                },
                {
                  "question": "What if the move takes longer than the quote?",
                  "answer": "The price is fixed for the home size and the rooms you described. If the time runs over because of stairs or a long carry we did not know about, we tell you before we start, not after."
                },
                {
                  "question": "Can you move one big item?",
                  "answer": "Yes. A piano, a sofa or a wardrobe is a short job with two movers. Ask us for a price."
                },
                {
                  "question": "How do I pay?",
                  "answer": "By card or bank transfer when the move is finished and you have signed. We do not take cash on the day."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="quote">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Fixed quote",
              "title": "Tell us the date and the two postcodes",
              "description": "Write your home size, your move date and the first half of each postcode, like LS6 to LS17. We ring you the same working day with a fixed price.",
              "details": [
                {
                  "label": "Call",
                  "value": "0113 496 0142"
                },
                {
                  "label": "Yard",
                  "value": "Unit 6, Wortley Yard, Leeds LS12"
                },
                {
                  "label": "Hours",
                  "value": "Monday to Saturday, 8:00 am to 6:00 pm"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone",
              "messageLabel": "Home size, date, from and to (LS6, LS17)",
              "submit": "Get my fixed quote",
              "consent": "We use your details to give you this quote and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your details and will ring you today with a price.",
                "error": "Something went wrong. Please try again, or call 0113 496 0142."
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
              "brand": "Aireside Removals",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Moving day",
                  "href": "#day"
                },
                {
                  "label": "Get a quote",
                  "href": "#quote"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Aireside Removals Ltd, Leeds. Insured for goods in transit."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
