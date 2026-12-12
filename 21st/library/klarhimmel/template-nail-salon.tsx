// Nail salon template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point Instagram and directions at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of finished sets, taken in daylight with the client's permission.
//  - Forms: set `action` on the booking panel (it is `/replace-with-your-endpoint` now) with method post. The service the visitor picks is sent as `choice`, with the time slot, name, email and mobile. The live demo never submits.
//  - Style: deep magenta-violet on cool off-white, DM Sans throughout, Studio preset. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroMinimal, { spec as HeroMinimalSpec } from '../blocks/hero-minimal';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "light",
  "colors": {
    "canvas": "#f6f2fa",
    "surface": "#ffffff",
    "ink": "#1d1526",
    "muted": "#5e5568",
    "line": "#e4dcec",
    "accent": "#6407af",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#15101b",
    "surface": "#1e1726",
    "ink": "#f3edf7",
    "muted": "#b9adc4",
    "line": "#352b40",
    "accent": "#cca8ff",
    "accentFg": "#1c0b2e"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function NailSalonTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Marlo Nail Studio",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Recent sets",
                  "href": "#sets"
                },
                {
                  "label": "Hygiene",
                  "href": "#hygiene"
                },
                {
                  "label": "Questions",
                  "href": "#questions"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                }
              ],
              "cta": {
                "label": "Book a set",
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
              "eyebrow": "Nail studio in Fitzroy, Melbourne",
              "title": "Nails done by four technicians, with the price and the time said up front",
              "description": "Manicures, gel, acrylic sets and infills, pedicures and nail art. Every service below has a price and a time, and we clean our tools between every client.",
              "primary": {
                "label": "See prices and times",
                "href": "#prices"
              },
              "align": "start",
              "height": "auto"
            },
          } as typeof HeroMinimalSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices" tone="muted">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Services and prices",
              "title": "What it costs and how long it takes",
              "description": "Each time is for the service shown. Long or very curved nails can take a little longer; we tell you before we start.",
              "groups": [
                {
                  "title": "Manicures",
                  "note": "Shape, cuticle care and polish",
                  "items": [
                    {
                      "name": "Classic manicure",
                      "description": "Regular polish.",
                      "price": "$45",
                      "tags": [
                        "40 min"
                      ]
                    },
                    {
                      "name": "Gel manicure",
                      "description": "Gel polish, cured under a lamp.",
                      "price": "$65",
                      "tags": [
                        "60 min"
                      ]
                    },
                    {
                      "name": "Builder gel overlay",
                      "description": "A strong clear or tinted layer on natural nails.",
                      "price": "$80",
                      "tags": [
                        "75 min"
                      ]
                    }
                  ]
                },
                {
                  "title": "Acrylic",
                  "note": "Includes shaping and one colour",
                  "items": [
                    {
                      "name": "Full set",
                      "description": "New acrylic nails, any length up to medium.",
                      "price": "$110",
                      "tags": [
                        "105 min"
                      ]
                    },
                    {
                      "name": "Infill",
                      "description": "Every two to three weeks, to fill the grown-out gap.",
                      "price": "$85",
                      "tags": [
                        "75 min"
                      ]
                    }
                  ]
                },
                {
                  "title": "Pedicures",
                  "note": "Soak, scrub, shaping and polish",
                  "items": [
                    {
                      "name": "Classic pedicure",
                      "description": "",
                      "price": "$65",
                      "tags": [
                        "50 min"
                      ]
                    },
                    {
                      "name": "Gel pedicure",
                      "description": "",
                      "price": "$85",
                      "tags": [
                        "70 min"
                      ]
                    }
                  ]
                },
                {
                  "title": "Removal and nail art",
                  "note": "",
                  "items": [
                    {
                      "name": "Gel removal",
                      "description": "$15 if you book a new set the same day.",
                      "price": "$25",
                      "tags": [
                        "20 min"
                      ]
                    },
                    {
                      "name": "Acrylic removal",
                      "description": "",
                      "price": "$35",
                      "tags": [
                        "30 min"
                      ]
                    },
                    {
                      "name": "Nail art",
                      "description": "Hand-painted designs, priced per nail.",
                      "price": "from $5",
                      "tags": [
                        "Per nail"
                      ]
                    },
                    {
                      "name": "Chrome or cat-eye finish",
                      "description": "A full set of nails.",
                      "price": "$15",
                      "tags": [
                        "Per set"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in Australian dollars, paid in the studio by card or cash.",
              "link": {
                "label": "Book a set",
                "href": "#book"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="sets">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "Recent sets",
              "title": "Recent work from the studio",
              "description": "Photographed in daylight by the technician who did them, with the client's permission.",
              "columns": "3",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-nail1.avif",
                    "alt": "A hand with tortoiseshell patterned nails"
                  },
                  "caption": "Plum almond, acrylic"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-nail2.avif",
                    "alt": "Stacked nail polish bottles in pink and purple"
                  },
                  "caption": "Milky pink gel"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-nail1.avif",
                    "alt": "A hand with tortoiseshell patterned nails"
                  },
                  "caption": "Silver chrome"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-nail2.avif",
                    "alt": "Stacked nail polish bottles in pink and purple"
                  },
                  "caption": "Line art on cream"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-nail1.avif",
                    "alt": "A hand with tortoiseshell patterned nails"
                  },
                  "caption": "Green cat-eye"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-nail2.avif",
                    "alt": "Stacked nail polish bottles in pink and purple"
                  },
                  "caption": "Coral gel pedicure"
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hygiene" tone="muted">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Hygiene",
              "title": "What we do between every client",
              "description": "You can watch any of it. Ask us if you would like to see how a tool is cleaned.",
              "columns": "2",
              "items": [
                {
                  "icon": "shield",
                  "title": "Tools cleaned after every client",
                  "description": "Metal tools are scrubbed and cleaned after each client and kept sealed until used."
                },
                {
                  "icon": "check",
                  "title": "Files and buffers used once",
                  "description": "Paper files and buffers are new for every client. You can take yours home or we throw it out."
                },
                {
                  "icon": "sparkles",
                  "title": "A wiped station and a fresh towel",
                  "description": "We wipe the bench and put down a clean towel before you sit down."
                },
                {
                  "icon": "book",
                  "title": "Products named on request",
                  "description": "Ask which polish, gel or acrylic we are using and we show you the bottle."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="questions">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Before you come",
              "title": "Allergies, lateness and cancelling",
              "description": "If your question is not here, call the studio and we will answer it.",
              "items": [
                {
                  "question": "Do I need a patch test?",
                  "answer": "We do not run patch tests. Before a first gel or acrylic set we ask if you have ever reacted to nail products, glues or acrylics. If you have, tell us when you book and we will go through what we use before you decide. We are nail technicians, not doctors: if a nail or the skin around it is sore, red or swollen, we cannot work on it, and a doctor is the right next step."
                },
                {
                  "question": "What if I am running late?",
                  "answer": "Up to 10 minutes late, we do what we can in the time left in your booking, and the price stays the same. Later than that we may need to move you to another day. Ring the studio if you are held up."
                },
                {
                  "question": "What if I need to cancel?",
                  "answer": "Tell us at least 24 hours before and there is no charge. Less than 24 hours, or if you do not arrive, we ask for $30 towards your next booking."
                },
                {
                  "question": "Can you remove a set from another salon?",
                  "answer": "Yes. Choose Removal only when you book. Acrylic removal is $35 and gel removal is $25, or $15 if you book a new set the same day."
                },
                {
                  "question": "Which technician will I have?",
                  "answer": "Tahlia, Kirra, Ruby and Mei each take bookings. Tahlia owns the studio and does acrylic and infills. Kirra does gel and builder gel. Ruby does nail art and pedicures. Mei does gel, chrome and cat-eye. Tell us who you would like when we confirm by text, or leave it to us."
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
              "title": "Choose what you want, then a time",
              "description": "Pick a service and a time and we confirm by text the same day. Prefer to talk? Ring the studio.",
              "options": [
                {
                  "label": "Call the studio",
                  "description": "Open Tuesday to Saturday, see the hours below.",
                  "link": {
                    "label": "03 5550 0147",
                    "href": "tel:0355500147"
                  }
                },
                {
                  "label": "Email",
                  "description": "For long sets or nail art ideas, send a photo. We reply within a day.",
                  "link": {
                    "label": "hello@marlonails.example",
                    "href": "mailto:hello@marlonails.example"
                  }
                }
              ],
              "choiceLabel": "What would you like",
              "choices": [
                "Manicure or gel",
                "Acrylic set or infill",
                "Pedicure",
                "Removal only",
                "Nail art"
              ],
              "slotsTitle": "Available this week",
              "slots": [
                "Tue 10 am",
                "Tue 2 pm",
                "Thu 11:30 am",
                "Thu 5 pm",
                "Fri 9:30 am",
                "Sat 10 am"
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Mobile, to confirm by text",
              "submit": "Request this time",
              "action": "/replace-with-your-endpoint",
              "method": "post"
            },
          } as typeof ContactBookingSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "Upstairs on Brunswick Street",
              "address": "Marlo Nail Studio\nBrunswick Street\nFitzroy, Melbourne VIC",
              "hoursTitle": "Opening hours",
              "hours": [
                {
                  "day": "Monday",
                  "time": "Closed"
                },
                {
                  "day": "Tuesday, Wednesday, Friday",
                  "time": "9 am to 6 pm"
                },
                {
                  "day": "Thursday",
                  "time": "9 am to 8 pm"
                },
                {
                  "day": "Saturday",
                  "time": "9 am to 4 pm"
                },
                {
                  "day": "Sunday",
                  "time": "Closed"
                }
              ],
              "phone": "03 5550 0147",
              "email": "hello@marlonails.example",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-1.svg",
                "alt": "Map of Fitzroy with the studio marked on Brunswick Street, near the Gertrude Street tram stop",
                "srcDark": "https://ui.klarhimmel.com/pictures/map-1-dark.svg"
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
              "brand": "Marlo Nail Studio",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Hygiene",
                  "href": "#hygiene"
                },
                {
                  "label": "Book a set",
                  "href": "#book"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Marlo Nail Studio Pty Ltd, Melbourne."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
