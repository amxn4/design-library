// Car repair garage template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The tel: link calls from a phone. Links to https://example.com are placeholders: point them at your own booking form and pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos: the front of the garage, a car on the lift, the waiting room.
//  - Booking and prices: the time slots are static examples; set `action` on the booking form to your own endpoint. The price list is one place to change a price, and the fine print says what the prices include.
//  - Forms: set `action` on the booking form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The live demo never submits.
//  - Style: workshop grey with a graphite accent (light grey in dark mode), Inter throughout, small square corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Mono",
  "mode": "light",
  "colors": {
    "canvas": "#eceef0",
    "surface": "#ffffff",
    "ink": "#14191f",
    "muted": "#4a5560",
    "line": "#d0d6dc",
    "accent": "#2b2f36",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#101418",
    "surface": "#181e25",
    "ink": "#eef1f4",
    "muted": "#a5afba",
    "line": "#2b343e",
    "accent": "#e6e8eb",
    "accentFg": "#16181c"
  },
  "fonts": {
    "display": "Inter",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 6,
  "size": 16
};

export default function CarRepairTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Brennan Family Auto",
              "links": [
                {
                  "label": "Book",
                  "href": "#book"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Drop-off",
                  "href": "#dropoff"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                }
              ],
              "cta": {
                "label": "Book a service",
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
              "eyebrow": "Car repair and servicing, Lawrenceville, Pittsburgh",
              "title": "Honest car repair, with the price agreed before we start",
              "description": "Three mechanics, one family, the same workshop since 1998. Book a service or a state inspection online, and we call you before any work you did not ask for.",
              "primary": {
                "label": "Book a service",
                "href": "#book"
              },
              "secondary": {
                "label": "See fixed prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-car1.avif",
                "alt": "A mechanic at work in a garage"
              },
              "note": "Most services are done the same day.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book" tone="muted">
        <ContactBooking
          props={{
            ...ContactBookingSpec.defaults,
            ...{
              "eyebrow": "Book",
              "title": "Pick a drop-off time",
              "description": "Choose a morning slot and we text the same day to confirm and ask about the car. Not sure what it needs? Book a diagnostic and we will find out.",
              "options": [
                {
                  "label": "Call the workshop",
                  "description": "Monday to Friday 7:30 to 5:30, Saturday 8 to 12. Ask for Mike or Dee.",
                  "link": {
                    "label": "(412) 555-0163",
                    "href": "tel:4125550163"
                  }
                },
                {
                  "label": "Email",
                  "description": "We reply within one working day.",
                  "link": {
                    "label": "Send an email",
                    "href": "mailto:service@brennanauto.example"
                  }
                }
              ],
              "slotsTitle": "Next drop-off times",
              "slots": [
                "Tue 7:30 am",
                "Tue 8:30 am",
                "Wed 7:30 am",
                "Thu 8:00 am",
                "Fri 7:30 am",
                "Sat 8:00 am"
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "submit": "Request this time",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "phoneLabel": "Mobile, for a text"
            },
          } as typeof ContactBookingSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Prices",
              "title": "Fixed prices for the jobs most cars need",
              "description": "These are the prices for a typical car. If yours needs more, such as a European brand or a large truck, we say so when you book, not at the counter.",
              "groups": [
                {
                  "title": "Servicing",
                  "note": "Parts, oil and labor included",
                  "items": [
                    {
                      "name": "Oil and filter service",
                      "description": "Up to 5 quarts of synthetic oil, new filter, fluids topped up and a 20-point check.",
                      "price": "$89",
                      "tags": [
                        "45 minutes"
                      ]
                    },
                    {
                      "name": "Full service",
                      "description": "Oil service plus air and cabin filters, spark plugs where due and a brake and tire check.",
                      "price": "$229",
                      "tags": [
                        "Same day"
                      ]
                    },
                    {
                      "name": "Pennsylvania state inspection",
                      "description": "Safety check, and emissions test where your county needs one.",
                      "price": "$60",
                      "tags": [
                        "30 minutes"
                      ]
                    }
                  ]
                },
                {
                  "title": "Brakes and tires",
                  "note": "Per axle for brakes, per tire for tires",
                  "items": [
                    {
                      "name": "Front or rear brake pads",
                      "description": "New pads, discs resurfaced or replaced if worn below the limit. Discs are extra if replaced.",
                      "price": "from $189",
                      "tags": [
                        "Same day"
                      ]
                    },
                    {
                      "name": "Brake fluid change",
                      "description": "Old fluid out, new fluid in, brakes bled.",
                      "price": "$95",
                      "tags": []
                    },
                    {
                      "name": "New tire, fitted and balanced",
                      "description": "Mid-range tire from our shelf. Ask for budget or premium.",
                      "price": "from $118",
                      "tags": []
                    },
                    {
                      "name": "Wheel alignment",
                      "description": "Four wheels measured and set, with a printout.",
                      "price": "$110",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Finding the fault",
                  "note": "Counts against the repair if you go ahead",
                  "items": [
                    {
                      "name": "Warning light diagnostic",
                      "description": "We read the codes, then test the part, so you do not pay for a guess.",
                      "price": "$95",
                      "tags": [
                        "1 hour"
                      ]
                    },
                    {
                      "name": "Battery test and replacement",
                      "description": "Test is free. A new battery is fitted for the price on the label plus $20.",
                      "price": "Free test",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Tax not included. Repairs carry a 12 month, 12,000 mile warranty. Anything beyond the list, we quote first and wait for your yes.",
              "link": {
                "label": "Book a service",
                "href": "#book"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="dropoff">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Drop-off",
              "title": "What happens when you leave the car with us",
              "description": "This is the order we work in.",
              "layout": "cards",
              "items": [
                {
                  "title": "We write it up",
                  "description": "At the counter we note what you have noticed, the mileage and any warning lights. You get a copy.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We check and call",
                  "description": "A mechanic inspects the car. If we find something beyond the job you booked, we call or text you with the price and a photo.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "You say yes or no",
                  "description": "Nothing extra is done without your yes. If you say no, we put it in writing so you can come back to it.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "You collect and we explain",
                  "description": "We show you the old parts if you want them, and go through the bill line by line. Repairs carry a 12 month, 12,000 mile warranty.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="waiting" tone="muted">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "While you wait",
              "title": "Wait with us, or get on with your day",
              "description": "",
              "columns": "3",
              "items": [
                {
                  "title": "Waiting room",
                  "description": "Coffee, wifi and a window onto the workshop floor. Oil services and inspections are done while you wait."
                },
                {
                  "title": "Courtesy car",
                  "description": "Two small cars for jobs that take the day. Free for full services and repairs over $300. Book it with your slot."
                },
                {
                  "title": "Drop-off before we open",
                  "description": "Leave the key in the box at the side door from 6:30 am and we will start on your car first thing."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "On Butler Street, with parking at the back",
              "address": "Brennan Family Auto\n4120 Butler Street\nLawrenceville, Pittsburgh, PA 15201",
              "hoursTitle": "Workshop hours",
              "hours": [
                {
                  "day": "Monday to Friday",
                  "time": "7:30 am to 5:30 pm"
                },
                {
                  "day": "Saturday",
                  "time": "8:00 am to 12:00 pm"
                },
                {
                  "day": "Sunday",
                  "time": "Closed"
                }
              ],
              "phone": "(412) 555-0163",
              "email": "service@brennanauto.example",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-4.svg",
                "alt": "Map of Lawrenceville with the garage marked on Butler Street, between 41st and 42nd Street, and the parking lot behind it",
                "srcDark": "https://ui.klarhimmel.com/pictures/map-4-dark.svg"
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
              "brand": "Brennan Family Auto",
              "links": [
                {
                  "label": "Book",
                  "href": "#book"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Drop-off",
                  "href": "#dropoff"
                },
                {
                  "label": "Terms",
                  "href": "https://example.com/terms"
                }
              ],
              "legal": "© 2026 Brennan Family Auto LLC, Pittsburgh. Licensed state inspection station."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
