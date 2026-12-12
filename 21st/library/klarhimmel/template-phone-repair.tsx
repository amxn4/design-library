// Phone repair template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of the bench, the shop front and each refurbished phone, taken in daylight against a plain surface.
//  - Forms: set `action` on the booking form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The form asks for a phone, so the shop can text to confirm. The time slots are examples: change them to your own.
//  - Style: pale mint and near-black with a deep emerald accent (bright mint in dark mode), DM Sans headlines, Inter text, square-ish corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Mono",
  "mode": "light",
  "colors": {
    "canvas": "#eef6f2",
    "surface": "#fbfefc",
    "ink": "#10241d",
    "muted": "#4a6057",
    "line": "#cfe0d7",
    "accent": "#00785a",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0a1511",
    "surface": "#111f19",
    "ink": "#e8f5ee",
    "muted": "#a4b9ae",
    "line": "#223a2f",
    "accent": "#3ddc9f",
    "accentFg": "#04140d"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 8,
  "size": 16
};

export default function PhoneRepairTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Loop Line Repair",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "How it works",
                  "href": "#how"
                },
                {
                  "label": "Refurbished",
                  "href": "#phones"
                },
                {
                  "label": "Before you come",
                  "href": "#before"
                }
              ],
              "cta": {
                "label": "Book a repair",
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
              "eyebrow": "Phone, tablet and laptop repair in Logan Square, Chicago",
              "title": "Cracked screen? Most are fixed while you wait",
              "description": "Fixed prices, a quote before we touch anything, and a warranty on every part we fit. Walk in any day, or book a time and skip the queue.",
              "primary": {
                "label": "Book a repair",
                "href": "#book"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-phone1.avif",
                "alt": "A screwdriver and a circuit board on a work mat"
              },
              "note": "Open seven days. Screens take about 45 minutes.",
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
              "title": "One price per job, and how long it takes",
              "description": "These are our prices for most phones from the last six years. Bring it in and we confirm the exact price at the counter before we start.",
              "groups": [
                {
                  "title": "Phones",
                  "note": "Part, labor and warranty included",
                  "items": [
                    {
                      "name": "Screen replacement",
                      "description": "New screen and glass, fitted and tested.",
                      "price": "$89",
                      "tags": [
                        "About 45 minutes"
                      ]
                    },
                    {
                      "name": "Battery replacement",
                      "description": "For a phone that dies at 30 percent or runs hot.",
                      "price": "$59",
                      "tags": [
                        "About 30 minutes"
                      ]
                    },
                    {
                      "name": "Charging port",
                      "description": "Cleaned first. Replaced only if cleaning does not fix it.",
                      "price": "$79",
                      "tags": [
                        "About 1 hour"
                      ]
                    },
                    {
                      "name": "Back glass",
                      "description": "Cracked back panel replaced, camera ring included.",
                      "price": "$69",
                      "tags": [
                        "About 1 hour"
                      ]
                    },
                    {
                      "name": "Water damage check",
                      "description": "A check only: we open it, clean the board and test what still works, then quote the repair.",
                      "price": "$25",
                      "tags": [
                        "Same day"
                      ]
                    }
                  ]
                },
                {
                  "title": "Tablets and laptops",
                  "note": "Part, labor and warranty included",
                  "items": [
                    {
                      "name": "Tablet screen",
                      "description": "Glass and display, fitted and tested.",
                      "price": "$109",
                      "tags": [
                        "About 1 hour"
                      ]
                    },
                    {
                      "name": "Laptop battery",
                      "description": "Fitted, then calibrated and tested under load.",
                      "price": "$119",
                      "tags": [
                        "Ready next day"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in US dollars, before Illinois sales tax. The $25 water damage check comes off the repair if we fix it. Folding phones and brand new releases are quoted at the counter.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="how">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "How a repair goes",
              "title": "You know the price before we open it",
              "description": "Four steps, and you can stop after the second one if the quote is not for you.",
              "layout": "cards",
              "items": [
                {
                  "title": "Check-in",
                  "description": "Tell us what happened. We look at the phone with you and write down every scratch and crack that is already there.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Quote",
                  "description": "You get the price and the time in writing. If you say no, you pay nothing for the look.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Repair",
                  "description": "One technician does the whole job at the bench you can see from the counter. We text when it is ready.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Warranty",
                  "description": "Every part we fit has a 90 day warranty. If it fails in that time, we replace it for free.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="phones">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "Refurbished phones",
              "title": "Checked, cleaned and ready to use",
              "description": "Each one has a new battery, wiped storage and a 90 day warranty from us. Stock changes every week, so call to see what is in.",
              "columns": "3",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/scr-shell.avif",
                    "alt": "Klarhimmel UI app shell: a sidebar of sections beside a bookings overview with four figures",
                    "srcDark": "https://ui.klarhimmel.com/pictures/scr-shell-dark.avif"
                  },
                  "caption": "iPhone 11, 64 GB",
                  "price": "$229",
                  "note": "New battery. Black, no marks on the screen."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-phone2.avif",
                    "alt": "A smartphone on a wooden table"
                  },
                  "caption": "iPhone 12, 128 GB",
                  "price": "$329",
                  "note": "New battery. Blue, one small mark on the frame."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-phone1.avif",
                    "alt": "A screwdriver and a circuit board on a work mat"
                  },
                  "caption": "iPhone 13, 128 GB",
                  "price": "$449",
                  "note": "New battery. Midnight, like new."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-phone2.avif",
                    "alt": "A smartphone on a wooden table"
                  },
                  "caption": "Galaxy S21, 128 GB",
                  "price": "$259",
                  "note": "New battery. Grey, light wear on the back."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-phone1.avif",
                    "alt": "A screwdriver and a circuit board on a work mat"
                  },
                  "caption": "Pixel 6, 128 GB",
                  "price": "$239",
                  "note": "New battery. Black, comes with a charger."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/scr-dashboard.avif",
                    "alt": "A hotel dashboard with a sidebar, summary cards and a revenue chart",
                    "srcDark": "https://ui.klarhimmel.com/pictures/scr-dashboard-dark.avif"
                  },
                  "caption": "iPad, 9th generation, 64 GB",
                  "price": "$279",
                  "note": "New battery. Silver, Wi-Fi only."
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="before" tone="muted">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Before you bring it in",
              "title": "Five things that make the repair easier",
              "description": "None of this is required, but it saves time at the counter.",
              "items": [
                {
                  "question": "Should I back up my phone first?",
                  "answer": "Yes, if it still turns on. A repair rarely touches your photos or messages, but a backup to the cloud or a computer keeps them safe if something goes wrong. If the screen is too broken to use, bring it anyway and we will help."
                },
                {
                  "question": "Do I need to give you my passcode?",
                  "answer": "For most repairs we need it to test the phone afterwards. We write it on the job ticket and use it only to test the phone. You can also type it in yourself at the counter."
                },
                {
                  "question": "Should I turn off Find My or screen lock?",
                  "answer": "Leave them on for a screen or battery repair. We only ask you to sign out of your account if the repair means replacing the main board."
                },
                {
                  "question": "What should I bring with me?",
                  "answer": "The phone, its case if you want it back on, and a photo ID. For a laptop battery, bring the charger too."
                },
                {
                  "question": "What if it cannot be fixed?",
                  "answer": "Then you pay nothing for the repair. If we opened it for a water damage check, the $25 check fee still applies."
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
              "title": "Pick a time, or just walk in",
              "description": "A booked time means a technician is waiting for you. We text to confirm, and tell you if we need to order a part.",
              "options": [
                {
                  "label": "Call the shop",
                  "description": "Weekdays 9 am to 7 pm. Saturday and Sunday hours are further down.",
                  "link": {
                    "label": "(312) 555-0142",
                    "href": "tel:3125550142"
                  }
                },
                {
                  "label": "Email",
                  "description": "For laptop and tablet jobs, send the model and what is wrong. We reply the same day.",
                  "link": {
                    "label": "Send an email",
                    "href": "mailto:fix@looplinerepair.example"
                  }
                }
              ],
              "slotsTitle": "Next free times",
              "slots": [
                "Mon 9:30 am",
                "Mon 12:00 pm",
                "Tue 10:00 am",
                "Wed 3:30 pm",
                "Thu 11:00 am",
                "Fri 5:00 pm"
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Mobile phone, for a text",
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
              "title": "Two minutes from the Logan Square train stop",
              "address": "Loop Line Repair\n1840 N Larchmere Ave\nChicago, IL 60647",
              "hoursTitle": "Shop hours",
              "hours": [
                {
                  "day": "Monday to Friday",
                  "time": "9 am to 7 pm"
                },
                {
                  "day": "Saturday",
                  "time": "10 am to 6 pm"
                },
                {
                  "day": "Sunday",
                  "time": "11 am to 4 pm"
                }
              ],
              "phone": "(312) 555-0142",
              "email": "fix@looplinerepair.example",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-3.svg",
                "alt": "Map of Logan Square with the shop marked on Larchmere Avenue, a short walk from the train station",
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
              "brand": "Loop Line Repair",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Refurbished",
                  "href": "#phones"
                },
                {
                  "label": "Book a repair",
                  "href": "#book"
                },
                {
                  "label": "Warranty terms",
                  "href": "https://example.com/warranty"
                }
              ],
              "legal": "© 2026 Loop Line Repair LLC, Chicago. Independent repair shop, not affiliated with any phone maker."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
