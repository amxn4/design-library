// Handyman template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point the rest at your own pages. The mailto and tel links are fictional and go to your own address and number.
//  - Images: this page has no pictures on purpose, because people come for the list and the price. Add a photo of your van or your toolbox only if it is yours.
//  - Forms: set `action` on the booking form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The live demo never submits. The slots are examples: list the times you really have free this week.
//  - Style: warm cream and a deep amber-brown accent (soft amber in dark mode), DM Sans throughout, squarer corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroMinimal, { spec as HeroMinimalSpec } from '../blocks/hero-minimal';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Sand",
  "mode": "light",
  "colors": {
    "canvas": "#f7f1e6",
    "surface": "#fffaf1",
    "ink": "#2a2118",
    "muted": "#61554a",
    "line": "#e3d8c5",
    "accent": "#994a1c",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#1a1511",
    "surface": "#251e18",
    "ink": "#f5ede1",
    "muted": "#baab99",
    "line": "#3a3027",
    "accent": "#e6a063",
    "accentFg": "#1f1208"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 8,
  "size": 16
};

export default function HandymanTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Drummond Odd Jobs",
              "links": [
                {
                  "label": "Jobs",
                  "href": "#jobs"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "How it works",
                  "href": "#how"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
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
              "eyebrow": "Handyman in Edinburgh, one man and a van",
              "title": "Shelves up, doors fixed, flat-pack built. From £45 an hour.",
              "description": "I do the small jobs around the house that nobody else wants to book. Send a photo for a quick quote, or pick a slot below. I am Euan, and I do the work myself.",
              "primary": {
                "label": "Send a photo for a quote",
                "href": "mailto:photos@drummondoddjobs.example"
              },
              "align": "start",
              "height": "auto"
            },
          } as typeof HeroMinimalSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="jobs">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "What I do",
              "title": "Small jobs, done properly",
              "description": "If it is indoors, fits in a day and does not involve gas, mains wiring or a roof, ask. These are the ones I do most.",
              "columns": "3",
              "items": [
                {
                  "title": "Shelves and fixings",
                  "description": "Shelves, mirrors and pictures, fixed level and into the right wall for the weight."
                },
                {
                  "title": "Flat-pack furniture",
                  "description": "Wardrobes, beds, desks and kitchen units built and fixed to the wall where they should be."
                },
                {
                  "title": "Curtain rails and blinds",
                  "description": "Poles, tracks and blinds hung straight, including over bay windows."
                },
                {
                  "title": "Doors that stick",
                  "description": "Planed, re-hung or re-hinged, with new handles and latches fitted."
                },
                {
                  "title": "Silicone and sealant",
                  "description": "Old silicone cut out and the bath, shower or sink resealed with fresh sealant."
                },
                {
                  "title": "TV mounting and small tiling repairs",
                  "description": "Wall brackets with the cables tidied, and loose or cracked tiles replaced and regrouted."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="limits" tone="muted">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "What I do not do",
              "title": "Three things I will not touch",
              "description": "For these I will tell you plainly and point you to a registered trade I would use myself.",
              "columns": "3",
              "items": [
                {
                  "title": "Gas",
                  "description": "Boilers, hobs and gas fires need a Gas Safe registered engineer. Always."
                },
                {
                  "title": "Electrics",
                  "description": "I do no electrical work, not even a light fitting. Sockets, lights and fuse boxes need a registered electrician."
                },
                {
                  "title": "Roofing",
                  "description": "Slates, flat roofs and gutters at height are for a roofer with the right kit and insurance."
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
              "title": "By the hour, with a one-hour minimum",
              "description": "You pay for the time I am there. Materials are charged at what I pay for them, and you get the receipt.",
              "groups": [
                {
                  "title": "Rates",
                  "note": "No call-out fee in the areas I cover",
                  "items": [
                    {
                      "name": "Hourly rate",
                      "description": "Charged in half-hour steps after the first hour.",
                      "price": "£45",
                      "tags": [
                        "1 hour minimum"
                      ]
                    },
                    {
                      "name": "Half day",
                      "description": "Up to four hours on site, for a list of jobs.",
                      "price": "£160",
                      "tags": []
                    },
                    {
                      "name": "Full day",
                      "description": "Up to eight hours, good for a whole flat of small jobs.",
                      "price": "£300",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "How long jobs usually take",
                  "note": "A guide to help you plan",
                  "items": [
                    {
                      "name": "One or two shelves",
                      "description": "",
                      "price": "1 hour",
                      "tags": []
                    },
                    {
                      "name": "Wardrobe or double bed, flat-pack",
                      "description": "",
                      "price": "2 to 3 hours",
                      "tags": []
                    },
                    {
                      "name": "Curtain rail or blind",
                      "description": "",
                      "price": "1 hour",
                      "tags": []
                    },
                    {
                      "name": "Door planed or re-hung",
                      "description": "",
                      "price": "1 hour",
                      "tags": []
                    },
                    {
                      "name": "Bath or shower resealed",
                      "description": "The silicone needs a day to cure before use.",
                      "price": "1 to 2 hours",
                      "tags": []
                    },
                    {
                      "name": "TV on a wall bracket",
                      "description": "",
                      "price": "1 hour",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in pounds sterling. Saturdays cost the same as weekdays. I am not VAT registered.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="how" tone="muted">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "How it works",
              "title": "A photo, a price, then a slot",
              "description": "",
              "layout": "cards",
              "items": [
                {
                  "title": "Send a photo",
                  "description": "Take a picture of the job and a wider one of the room, and tell me what you want done. I reply the same day with the time it will take and the price.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Pick a slot",
                  "description": "Choose one of the free times below. If you have two or three small jobs, put them in one visit so the hour minimum is used up.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Have it ready",
                  "description": "Clear the space, tell me about parking, and have the flat-pack box open and the parts counted. Buy the fixing or fitting if you can, and I will say what to get.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "Before you book",
              "description": "Anything else, add it to your message. I answer in the evening if I am on a job.",
              "items": [
                {
                  "question": "Do you bring your own tools and fixings?",
                  "answer": "Yes, a full van of tools, screws, plugs and fixings. Small fixings are included in the hourly rate. Bigger items, such as a shelf, a rail or a door handle, I can buy for you at cost."
                },
                {
                  "question": "Are you insured?",
                  "answer": "Yes, I carry public liability insurance for the work I do in your home."
                },
                {
                  "question": "What if the job takes longer than we thought?",
                  "answer": "I tell you as soon as I can see it will, and agree the extra time with you before I carry on. You are never billed for time you did not agree."
                },
                {
                  "question": "Where do you work?",
                  "answer": "All of Edinburgh and out to Musselburgh, Dalkeith and South Queensferry. Further than that, ask."
                },
                {
                  "question": "Can I book just one small job?",
                  "answer": "Yes. The minimum is one hour, so a second small job on the same visit costs only the extra time."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book" tone="muted">
        <ContactBooking
          props={{
            ...ContactBookingSpec.defaults,
            ...{
              "eyebrow": "Book",
              "title": "Pick a time for the visit",
              "description": "I work Monday to Friday, 8:00 am to 6:00 pm, and Saturday, 9:00 am to 1:00 pm. Choose a slot and I will confirm by phone or text the same day.",
              "options": [
                {
                  "label": "Photo for a quote",
                  "description": "photos@drummondoddjobs.example. Send two pictures and a line about the job.",
                  "link": {
                    "label": "Email a photo",
                    "href": "mailto:photos@drummondoddjobs.example"
                  }
                },
                {
                  "label": "Phone",
                  "description": "0131 496 0142. I may be on a ladder, so leave a message and I will ring back.",
                  "link": {
                    "label": "Call Euan",
                    "href": "tel:01314960142"
                  }
                }
              ],
              "choiceLabel": "What is the job?",
              "choices": [
                "Shelves, rails or fixings",
                "Flat-pack",
                "Doors or silicone",
                "TV mounting",
                "Something else"
              ],
              "slotsTitle": "Free this week",
              "slots": [
                "Tue 9:00 am",
                "Tue 2:00 pm",
                "Wed 11:00 am",
                "Thu 8:00 am",
                "Fri 1:00 pm",
                "Sat 9:00 am"
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Mobile number",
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
              "brand": "Drummond Odd Jobs",
              "links": [
                {
                  "label": "Jobs",
                  "href": "#jobs"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Book a slot",
                  "href": "#book"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Drummond Odd Jobs, Edinburgh. Public liability insured."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
