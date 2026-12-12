// Electrician template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of a finished consumer unit, taken before you close the cover, and of you or your apprentice at work, with the customer's permission.
//  - Prices and registration: the price list is the one place a price changes. Write only what is true for you: name your real registration scheme and number in the footer or on a quote when you have them, and keep the jobs listed to the ones you do.
//  - Forms: set `action` on the quote form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The live demo never submits.
//  - Style: cool cyan-blue accent on a pale grey-blue page, DM Sans throughout, light and dark. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import CtaSplit, { spec as CtaSplitSpec } from '../blocks/cta-split';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Mono",
  "mode": "light",
  "colors": {
    "canvas": "#f4f8f9",
    "surface": "#ffffff",
    "ink": "#10242c",
    "muted": "#4a626c",
    "line": "#d6e3e8",
    "accent": "#207c86",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0b1a20",
    "surface": "#12262e",
    "ink": "#e9f4f8",
    "muted": "#a2bcc6",
    "line": "#25414c",
    "accent": "#5fc4e4",
    "accentFg": "#04202a"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 8,
  "size": 16
};

export default function ElectricianTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Tillotson Electrical",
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
                  "label": "Landlords",
                  "href": "#landlords"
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
              "eyebrow": "Domestic electrician in Leeds",
              "title": "Rewires, fuse boards and sockets, at a price you know first",
              "description": "One electrician and an apprentice, working in homes across Leeds. You get a written price before we start, and a test certificate for the work when we finish.",
              "primary": {
                "label": "Get a quote",
                "href": "#quote"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-elec1.avif",
                "alt": "A row of white circuit breakers"
              },
              "note": "Mon to Fri 8am to 5pm. Emergencies: 0113 496 0142.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="jobs" tone="muted">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "The jobs we do",
              "title": "Work for homeowners, tenants and landlords",
              "description": "If it is inside a house or flat and runs on mains, we can probably do it. If we cannot, we say so and point you to someone who can.",
              "columns": "3",
              "items": [
                {
                  "icon": "layers",
                  "title": "Full and part rewires",
                  "description": "Old wiring replaced room by room or all at once. We lift floorboards and make good, and plaster is left for your decorator."
                },
                {
                  "icon": "box",
                  "title": "Consumer units",
                  "description": "Old fuse boards swapped for a new consumer unit with RCD protection, tested and certified."
                },
                {
                  "icon": "zap",
                  "title": "Sockets and lights",
                  "description": "New sockets, spotlights, outside lights and extra circuits for a kitchen, loft or garden room."
                },
                {
                  "icon": "gauge",
                  "title": "EV charger fitting",
                  "description": "A home charge point fitted on its own circuit. We check your supply and say if it needs more."
                },
                {
                  "icon": "check",
                  "title": "Safety reports",
                  "description": "An electrical installation condition report (EICR) for landlords, buyers and sellers, with a clear list of anything to fix."
                },
                {
                  "icon": "search",
                  "title": "Fault finding",
                  "description": "Tripping circuits, dead sockets, flickering lights or a burning smell. If you smell burning, switch the circuit off at the consumer unit and call us. We find the cause and give you a price to fix it."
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
              "title": "Fixed prices for the common jobs",
              "description": "These cover labour, materials and the test certificate where one is needed. Anything bigger gets a written quote after a free visit.",
              "groups": [
                {
                  "title": "Common jobs",
                  "note": "One electrician, certificate included where needed",
                  "items": [
                    {
                      "name": "Consumer unit change",
                      "description": "New unit up to 10 ways with RCD protection, fully tested.",
                      "price": "from £550",
                      "tags": []
                    },
                    {
                      "name": "EV charger fitting",
                      "description": "Charger on its own circuit, cable run up to 10 metres. The unit itself is extra.",
                      "price": "from £450",
                      "tags": []
                    },
                    {
                      "name": "Extra double socket",
                      "description": "On an existing circuit, wiring chased into the wall.",
                      "price": "£95",
                      "tags": []
                    },
                    {
                      "name": "Light fitting swap",
                      "description": "Replace one fitting with your own. Spotlights are priced per light.",
                      "price": "£40",
                      "tags": []
                    },
                    {
                      "name": "Fault finding",
                      "description": "Call-out and the first hour. After that it is charged at the half hour.",
                      "price": "£80",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Safety reports (EICR)",
                  "note": "Report within two days of the visit",
                  "items": [
                    {
                      "name": "Flat or one bedroom home",
                      "description": "Up to 8 circuits tested.",
                      "price": "£150",
                      "tags": []
                    },
                    {
                      "name": "Two or three bedroom house",
                      "description": "Up to 12 circuits tested.",
                      "price": "£200",
                      "tags": []
                    },
                    {
                      "name": "Four bedroom house",
                      "description": "Up to 16 circuits tested.",
                      "price": "£260",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Larger work and day rate",
                  "note": "Quoted in writing after a visit",
                  "items": [
                    {
                      "name": "Rewire, three bedroom house",
                      "description": "About a week, with the house kept liveable where we can.",
                      "price": "from £4,200",
                      "tags": [
                        "Free visit"
                      ]
                    },
                    {
                      "name": "Day rate, one electrician",
                      "description": "For jobs that are hard to price. Materials at cost.",
                      "price": "£340",
                      "tags": []
                    },
                    {
                      "name": "Day rate, with apprentice",
                      "description": "Two on site for a longer day's work.",
                      "price": "£420",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in pounds sterling, correct for 2026. We are not VAT registered, so the price is the price.",
              "link": {
                "label": "Get a quote",
                "href": "#quote"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="registered" tone="muted">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Registered and insured",
              "title": "What you can expect when the work is done",
              "description": "",
              "columns": "3",
              "items": [
                {
                  "icon": "shield",
                  "title": "Registered with a competent person scheme",
                  "description": "We are registered with a competent person scheme, so notifiable work such as a consumer unit or a new circuit is reported to building control for you."
                },
                {
                  "icon": "book",
                  "title": "Paperwork you keep",
                  "description": "A test certificate for the work, written in plain words. Keep it for your insurer, a buyer or your landlord."
                },
                {
                  "icon": "users",
                  "title": "Insured and tidy",
                  "description": "We carry public liability insurance, use dust sheets, and take our rubbish away."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="landlords">
        <CtaSplit
          props={{
            ...CtaSplitSpec.defaults,
            ...{
              "title": "Landlords: an EICR you can hand to the council",
              "description": "If you let a home in England, you need an electrical report every five years, and each new tenant gets a copy. We test the whole installation, rank any faults by urgency and quote the fixes. Several flats are priced together.",
              "primary": {
                "label": "Book a safety report",
                "href": "#quote"
              },
              "secondary": {
                "label": "See report prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-elec2.avif",
                "alt": "Wires connected in a switch box"
              }
            },
          } as typeof CtaSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "Short answers before you call",
              "description": "Not here? Ask on the form and a person replies, usually the same day.",
              "items": [
                {
                  "question": "How do I book?",
                  "answer": "Send the form below or phone. We reply the same working day, agree a date, and for bigger jobs visit first and send a written price."
                },
                {
                  "question": "How soon can you start?",
                  "answer": "Small jobs are usually within a fortnight. Rewires are booked a few weeks ahead. If a circuit is dead or tripping, call and we fit you in sooner."
                },
                {
                  "question": "Will you leave a mess?",
                  "answer": "No. Floorboards go back, holes are filled to a rough finish and the dust sheets come up with us. Painting and plastering are for your decorator."
                },
                {
                  "question": "What do I need to do before an EICR?",
                  "answer": "Make sure we can reach the consumer unit and each room. The power goes off for a short time during the test, so save your work."
                },
                {
                  "question": "Do you give a guarantee?",
                  "answer": "We put right any fault in our own work at no charge. Ask us for the terms when we quote, and we write them on the quote."
                },
                {
                  "question": "How do I pay?",
                  "answer": "By bank transfer or card when the job is done. Rewires are paid in stages, agreed in the quote."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="quote" tone="muted">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Get a quote",
              "title": "Tell us the job, get a price",
              "description": "Write what you want done and the first half of your postcode. We reply the same working day with a price or a time to visit.",
              "details": [
                {
                  "label": "Phone",
                  "value": "0113 496 0142"
                },
                {
                  "label": "Email",
                  "value": "jobs@tillotson-electrical.example"
                },
                {
                  "label": "Area",
                  "value": "Leeds and ten miles around"
                },
                {
                  "label": "Hours",
                  "value": "Mon to Fri 8am to 5pm"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone (we may call back)",
              "messageLabel": "The job and your postcode",
              "submit": "Send my request",
              "consent": "We use your details to reply about this job and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your request and will reply the same working day.",
                "error": "Something went wrong. Please try again, or phone 0113 496 0142."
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
              "brand": "Tillotson Electrical",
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
                  "label": "Landlords",
                  "href": "#landlords"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Tillotson Electrical, Leeds. Registered with a competent person scheme. Insured."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
