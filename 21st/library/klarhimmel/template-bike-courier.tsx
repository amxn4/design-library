// Bike courier template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photo of the bike loaded, taken in daylight.
//  - Forms: set `action` on the booking form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The live demo never submits. The form asks for a phone number, so the pickup contact can be rung.
//  - Style: cool grey canvas with a deep steel blue accent (light blue in dark mode), Geist throughout, square corners and monospace labels. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Mono",
  "mode": "light",
  "colors": {
    "canvas": "#f3f6f8",
    "surface": "#ffffff",
    "ink": "#10202c",
    "muted": "#4a5b68",
    "line": "#d3dde4",
    "accent": "#004e7e",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0b141b",
    "surface": "#121e27",
    "ink": "#e9f1f6",
    "muted": "#a2b3bf",
    "line": "#243541",
    "accent": "#62aef8",
    "accentFg": "#04182a"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "JetBrains Mono"
  },
  "radius": 6,
  "size": 16
};

export default function BikeCourierTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Torrens Cargo Couriers",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Booking",
                  "href": "#booking"
                },
                {
                  "label": "Accounts",
                  "href": "#accounts"
                }
              ],
              "cta": {
                "label": "Book a pickup",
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
              "eyebrow": "Same-day cargo-bike courier in Adelaide",
              "title": "Book before 2:00 pm and it is delivered today",
              "description": "We carry envelopes, boxes and loads up to 100 kg by cargo bike inside the city and the inner suburbs. Pickups are from $12 a job, with a price you see before you book.",
              "primary": {
                "label": "Book a pickup",
                "href": "#book"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-bike3.avif",
                "alt": "A bicycle in a workshop with tools on the wall behind"
              },
              "note": "Monday to Friday, 7:30 am to 5:30 pm. Outer ring: book before 12:00 pm.",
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
              "eyebrow": "Price per job",
              "title": "Priced by distance from the depot and by size",
              "description": "One pickup, one drop-off, no fuel levy, no peak surcharge. Envelope: flat, up to A4 and 1 kg. Box: up to 40 cm each way and 10 kg. Cargo bike load: up to 100 kg, within 110 x 60 x 70 cm. Choose the larger size if between two. We name your ring before you book.",
              "groups": [
                {
                  "title": "Inner ring, up to 2.5 km",
                  "note": "The city grid and North Adelaide",
                  "items": [
                    {
                      "name": "Envelope",
                      "description": "",
                      "price": "$12",
                      "tags": []
                    },
                    {
                      "name": "Box",
                      "description": "",
                      "price": "$16",
                      "tags": []
                    },
                    {
                      "name": "Cargo bike load",
                      "description": "",
                      "price": "$28",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Middle ring, 2.5 to 5 km",
                  "note": "The suburbs just around the city",
                  "items": [
                    {
                      "name": "Envelope",
                      "description": "",
                      "price": "$16",
                      "tags": []
                    },
                    {
                      "name": "Box",
                      "description": "",
                      "price": "$21",
                      "tags": []
                    },
                    {
                      "name": "Cargo bike load",
                      "description": "",
                      "price": "$36",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Outer ring, 5 to 8 km",
                  "note": "The next suburbs out, up to 8 km from the depot",
                  "items": [
                    {
                      "name": "Envelope",
                      "description": "",
                      "price": "$22",
                      "tags": []
                    },
                    {
                      "name": "Box",
                      "description": "",
                      "price": "$28",
                      "tags": []
                    },
                    {
                      "name": "Cargo bike load",
                      "description": "",
                      "price": "$48",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Extras",
                  "note": "Added to any job",
                  "items": [
                    {
                      "name": "Extra drop-off",
                      "description": "On the same run, in the same ring or closer.",
                      "price": "$6",
                      "tags": []
                    },
                    {
                      "name": "Return trip",
                      "description": "Signed paperwork or the empty crate comes back to you.",
                      "price": "Half the price",
                      "tags": []
                    },
                    {
                      "name": "Waiting at pickup",
                      "description": "The first 5 minutes are free.",
                      "price": "$1 a minute",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in Australian dollars and include GST. Beyond 8 km we quote the job; call or use the form.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="booking">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "How booking works",
              "title": "Book before 2:00 pm, or 12:00 pm for the outer ring",
              "description": "Inner and middle ring jobs booked before 2:00 pm are delivered the same day. Outer ring jobs need booking before 12:00 pm. Later than that, we ride first thing the next working morning.",
              "layout": "cards",
              "items": [
                {
                  "title": "Tell us the job",
                  "description": "Pickup and drop-off street and suburb, the size, and who to ask for at each end. Use the form or ring the depot.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We confirm the price",
                  "description": "You get the price and a pickup window by email, or by text if you gave a phone number. It does not change on the day.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We pick up and ride",
                  "description": "The rider collects within the window and goes direct. One job on the bike at a time unless you book extra drops.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Delivered and signed",
                  "description": "The recipient signs on the rider's phone, and you get a photo of the parcel at the door.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="accounts" tone="muted">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Regular accounts",
              "title": "For offices that send something most days",
              "description": "Open an account after your first job. There is no joining fee and no minimum.",
              "columns": "2",
              "items": [
                {
                  "icon": "mail",
                  "title": "One invoice a month",
                  "description": "All jobs listed by date, pickup and reference, with one payment on 14 day terms."
                },
                {
                  "icon": "check",
                  "title": "10% off from 20 jobs a month",
                  "description": "The price list comes down by a tenth on every job in a month with 20 jobs or more."
                },
                {
                  "icon": "clock",
                  "title": "Standing pickups",
                  "description": "The rider comes at the same time every weekday, for example 4:00 pm. Skip a day by telling us before 9:00 am."
                },
                {
                  "icon": "users",
                  "title": "Your people can book",
                  "description": "Add up to five staff who can book under the account, with a reference or cost code on each job."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "Quick answers before you book",
              "description": "Anything else, ring the depot on 08 5550 0187.",
              "items": [
                {
                  "question": "What do you not carry?",
                  "answer": "Anything alive, anything that leaks, cash, medicines, and anything over 100 kg or bigger than the front box."
                },
                {
                  "question": "What if it rains?",
                  "answer": "We ride in rain, with the box covered. We tell you before booking is confirmed if a load needs to stay dry in a way we cannot manage, for example loose paper plans."
                },
                {
                  "question": "Can you take it back to us if nobody is there?",
                  "answer": "We ring the recipient and wait 5 minutes. If no one comes, it returns to you the same day for the return trip price."
                },
                {
                  "question": "Do you ride on weekends?",
                  "answer": "No. We ride Monday to Friday, 7:30 am to 5:30 pm, except public holidays in South Australia."
                },
                {
                  "question": "How do I pay for a single job?",
                  "answer": "By card, using a payment link we send when we confirm the job, or by card to the rider on the day. We send a tax receipt by email."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Book a pickup",
              "title": "Tell us what goes where",
              "description": "Put the pickup street and suburb, the drop-off street and suburb, the size, and the time it must arrive. We confirm the price before the rider leaves.",
              "details": [
                {
                  "label": "Call",
                  "value": "08 5550 0187"
                },
                {
                  "label": "Depot",
                  "value": "Gouger Street, Adelaide"
                },
                {
                  "label": "Hours",
                  "value": "Monday to Friday, 7:30 am to 5:30 pm"
                },
                {
                  "label": "Cut-off",
                  "value": "2:00 pm inner and middle ring, 12:00 pm outer ring"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone for the pickup",
              "messageLabel": "Pickup, drop-off, size and time",
              "submit": "Request a pickup",
              "consent": "We use your details to confirm this job and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your job and will confirm the price shortly.",
                "error": "Something went wrong. Please try again, or call 08 5550 0187."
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
              "brand": "Torrens Cargo Couriers",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Booking",
                  "href": "#booking"
                },
                {
                  "label": "Accounts",
                  "href": "#accounts"
                },
                {
                  "label": "Terms",
                  "href": "https://example.com/terms"
                }
              ],
              "legal": "© 2026 Torrens Cargo Couriers Pty Ltd, Adelaide."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
