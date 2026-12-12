// Funeral director template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use calm, daylight photos of the building and the family room, never staged grief.
//  - Prices: the services are a price list, so a price changes in one place. Costs paid to others (cemetery, clergy, death certificates) are listed apart because you do not set them. Link your full price list in the footer.
//  - Style: soft lilac-grey canvas with a muted violet accent, DM Sans throughout, quiet corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroCentered, { spec as HeroCenteredSpec } from '../blocks/hero-centered';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Editorial",
  "mode": "light",
  "colors": {
    "canvas": "#f7f5f8",
    "surface": "#ffffff",
    "ink": "#26222e",
    "muted": "#5c5666",
    "line": "#e2dce8",
    "accent": "#74629a",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#17141b",
    "surface": "#201c26",
    "ink": "#efebf3",
    "muted": "#b0a9ba",
    "line": "#343040",
    "accent": "#b3a6cf",
    "accentFg": "#1b1626"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function FuneralDirectorTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Ashgrove Funeral Home",
              "links": [
                {
                  "label": "What to do now",
                  "href": "#now"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "The meeting",
                  "href": "#meeting"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                }
              ],
              "cta": {
                "label": "Call us",
                "href": "tel:+14165550176"
              },
              "sticky": true
            },
          } as typeof NavbarSimpleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroCentered
          props={{
            ...HeroCenteredSpec.defaults,
            ...{
              "eyebrow": "Family funeral home on Danforth Avenue, Toronto",
              "title": "We are here when you need us, any hour",
              "description": "If someone has just died, call us. A person answers day and night, tells you what happens next and what can wait, and nothing is decided before you are ready. We work with any faith or none.",
              "primary": {
                "label": "Call 416-555-0176",
                "href": "tel:+14165550176"
              },
              "secondary": {
                "label": "What to do now",
                "href": "#now"
              },
              "note": "Answered day and night, every day of the year.",
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-lily1.avif",
                "alt": "A white lily in soft light"
              }
            },
          } as typeof HeroCenteredSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="now">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "What to do now",
              "title": "If someone has died, you do not have to do everything today",
              "description": "Take it one step at a time. We can do the practical parts with you by phone.",
              "layout": "cards",
              "items": [
                {
                  "title": "Call us, at any hour",
                  "description": "We will tell you who else to call and what can wait. If it is an emergency or the death was sudden, call 911 first.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We come and bring them into our care",
                  "description": "We can come at any hour, with two people and no hurry. You can stay with them, and we will wait until you are ready.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We meet when you are ready",
                  "description": "Usually within a day or two. Until then, nothing needs deciding, and you do not need to bring anything to the first call.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices" tone="muted">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Prices",
              "title": "What we charge, written plainly",
              "description": "These are our own fees. You get this list before you decide anything, and a written total before you sign.",
              "groups": [
                {
                  "title": "Direct cremation",
                  "note": "No service, family may gather briefly",
                  "items": [
                    {
                      "name": "Direct cremation",
                      "description": "Care of the person, transfer, cremation and a simple container. Ashes are returned in a plain urn, usually within a week.",
                      "price": "$1,950",
                      "tags": []
                    },
                    {
                      "name": "Viewing before cremation",
                      "description": "A private hour with the person, in our family room.",
                      "price": "$350",
                      "tags": [
                        "Optional"
                      ]
                    }
                  ]
                },
                {
                  "title": "Burial service",
                  "note": "Funeral at the home, a place of worship or the graveside",
                  "items": [
                    {
                      "name": "Our professional services",
                      "description": "Planning, paperwork, a funeral director at the service and the care of the person.",
                      "price": "$2,400",
                      "tags": []
                    },
                    {
                      "name": "Preparation and a casket",
                      "description": "Washing, dressing and placing in a casket. Caskets from $1,100, shown with their prices.",
                      "price": "from $1,100",
                      "tags": []
                    },
                    {
                      "name": "Service at our chapel",
                      "description": "The room for up to sixty people for two hours, with staff.",
                      "price": "$650",
                      "tags": []
                    },
                    {
                      "name": "Hearse and driver",
                      "description": "Within Toronto, to the service and the cemetery.",
                      "price": "$480",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Memorial service",
                  "note": "Held after cremation, with or without the ashes present",
                  "items": [
                    {
                      "name": "Memorial service at our chapel",
                      "description": "The room for up to sixty people for two hours, a funeral director and a printed order of service.",
                      "price": "$1,100",
                      "tags": []
                    },
                    {
                      "name": "Refreshments room",
                      "description": "Tea, coffee and a table for food you bring. Set up and cleared by us.",
                      "price": "$220",
                      "tags": [
                        "Optional"
                      ]
                    },
                    {
                      "name": "Recording of the service",
                      "description": "A simple audio recording, sent by link.",
                      "price": "$90",
                      "tags": [
                        "Optional"
                      ]
                    }
                  ]
                },
                {
                  "title": "Paid to others",
                  "note": "We pass these on at cost and show you the receipts",
                  "items": [
                    {
                      "name": "Cremation authorisation and permits",
                      "description": "Fees set by the authorities and the crematorium.",
                      "price": "at cost",
                      "tags": []
                    },
                    {
                      "name": "Cemetery plot, opening and closing",
                      "description": "Set by the cemetery you choose. We ask for the figure before you decide.",
                      "price": "at cost",
                      "tags": []
                    },
                    {
                      "name": "Death certificates",
                      "description": "Ordered for you. You may need several copies, and we tell you how many.",
                      "price": "at cost",
                      "tags": []
                    },
                    {
                      "name": "Clergy or celebrant",
                      "description": "Their own fee, paid to them directly.",
                      "price": "their fee",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in Canadian dollars. Taxes are included where they apply.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="meeting">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "The arrangement meeting",
              "title": "One meeting, about an hour, at our office or your home",
              "description": "We ask what the person would have wanted, and you choose only what you want. Nothing is pushed.",
              "columns": "3",
              "items": [
                {
                  "icon": "book",
                  "title": "We listen first",
                  "description": "You tell us about them, and any wishes they left. We write down only what you want written."
                },
                {
                  "icon": "check",
                  "title": "We go through the choices",
                  "description": "Cremation or burial, a service or none, here or elsewhere. We show every price before you choose."
                },
                {
                  "icon": "mail",
                  "title": "You leave with it in writing",
                  "description": "A written total, the paperwork we will file for you and the dates. Take it home before you sign."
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
              "title": "Plain answers to what people ask us",
              "description": "Not here? Call. There are no wrong questions.",
              "items": [
                {
                  "question": "What paperwork is needed?",
                  "answer": "We help with the paperwork the province asks for and tell you what we need from you. You do not need to bring anything to the first call."
                },
                {
                  "question": "Who pays the cemetery and clergy?",
                  "answer": "You do, and we pass these on at cost or you pay them directly. They are listed under Paid to others, and we tell you the figure before you decide."
                },
                {
                  "question": "Can we do it without a service?",
                  "answer": "Yes. You can hold a gathering later, or not at all, and change your mind about it at any point."
                },
                {
                  "question": "Do you work with every faith?",
                  "answer": "Yes, and with none. We will follow your customs, work with your faith leader, or arrange a service with no religious words. Tell us what is right for you."
                },
                {
                  "question": "Can we plan ahead for ourselves?",
                  "answer": "Yes. Come in or call, and we write down your wishes and prices as they are today. You are not asked to pay anything, and nothing needs to be prepaid."
                },
                {
                  "question": "Can we pay in parts?",
                  "answer": "Yes. Tell us what is manageable and we agree it in writing. We do not charge interest."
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
              "eyebrow": "Visit or call",
              "title": "Come in, or call at any hour",
              "address": "Ashgrove Funeral Home\nDanforth Avenue\nEast Toronto",
              "hoursTitle": "Office and phone",
              "hours": [
                {
                  "day": "Phone",
                  "time": "Day and night"
                },
                {
                  "day": "Office, Monday to Friday",
                  "time": "9 am to 5 pm"
                },
                {
                  "day": "Office, weekends",
                  "time": "By arrangement"
                }
              ],
              "phone": "416-555-0176",
              "email": "care@ashgrovefuneral.example",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-3.svg",
                "alt": "Map of East Toronto with the funeral home marked on Danforth Avenue, close to the subway and a parking lot at the rear",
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
              "brand": "Ashgrove Funeral Home",
              "links": [
                {
                  "label": "What to do now",
                  "href": "#now"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                },
                {
                  "label": "Price list (PDF)",
                  "href": "https://example.com/price-list"
                }
              ],
              "legal": "© 2026 Ashgrove Funeral Home Inc., Toronto."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
