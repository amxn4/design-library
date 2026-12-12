// Cobbler template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone number is a `tel:` link on a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own before and after photos of real repairs, taken on the same bench in the same light, in pairs side by side.
//  - Forms: set `action` on the question form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The form asks for an email, so the reply goes by email.
//  - Style: warm paper and dark olive ink with a sage green accent (soft pale green in dark mode), DM Sans throughout, gently rounded corners. Prices and times are the owner's own; change them in the price list and the timing cards.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "light",
  "colors": {
    "canvas": "#f5f4ec",
    "surface": "#fdfcf7",
    "ink": "#232a1c",
    "muted": "#586050",
    "line": "#dcdecd",
    "accent": "#687850",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#151911",
    "surface": "#1e2418",
    "ink": "#eef0e4",
    "muted": "#adb39f",
    "line": "#333b2a",
    "accent": "#c4cf8e",
    "accentFg": "#161c0d"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function CobblerTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Fenwick Shoe Repair",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "How long",
                  "href": "#time"
                },
                {
                  "label": "Repairs",
                  "href": "#work"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                }
              ],
              "cta": {
                "label": "Ask us",
                "href": "#ask"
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
              "eyebrow": "Shoe and leather repair on Fenwick Road, Peckham",
              "title": "Shoes, bags and belts mended at one bench",
              "description": "I repair shoes, boots, bags and belts at the bench in the shop. Heel tips, belt holes and keys take minutes while you wait. Resoling, zips and straps take two days to a week.",
              "primary": {
                "label": "See the prices",
                "href": "#prices"
              },
              "secondary": {
                "label": "Opening hours",
                "href": "#visit"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-shoe1.avif",
                "alt": "Brown leather lace-up shoes"
              },
              "note": "One person, one bench. Open Monday to Saturday, no need to ask first.",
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
              "title": "What it costs, by job",
              "description": "Shoe prices are per pair unless it says per shoe or per boot. If a job needs more than the list says, I tell you the price before I start and you decide.",
              "groups": [
                {
                  "title": "Heels and soles",
                  "note": "Rubber unless it says leather",
                  "items": [
                    {
                      "name": "Heel tips",
                      "description": "New tips on worn heels.",
                      "price": "£11",
                      "tags": [
                        "10 minutes"
                      ]
                    },
                    {
                      "name": "Full heel rebuild",
                      "description": "Stacked and trimmed, in the colour you pick.",
                      "price": "£26",
                      "tags": [
                        "2 days"
                      ]
                    },
                    {
                      "name": "Half soles, rubber",
                      "description": "Front half of the sole.",
                      "price": "£38",
                      "tags": [
                        "1 day"
                      ]
                    },
                    {
                      "name": "Full resole, rubber",
                      "description": "Whole sole, glued and stitched.",
                      "price": "£58",
                      "tags": [
                        "3 days"
                      ]
                    },
                    {
                      "name": "Half soles, leather",
                      "description": "For leather-soled shoes.",
                      "price": "£52",
                      "tags": [
                        "3 days"
                      ]
                    },
                    {
                      "name": "Full resole, leather",
                      "description": "Stitched, edges finished and polished.",
                      "price": "from £90",
                      "tags": [
                        "1 week"
                      ]
                    }
                  ]
                },
                {
                  "title": "Stretching and fitting",
                  "note": "Done on the stretching machine",
                  "items": [
                    {
                      "name": "Stretch for width",
                      "description": "Per shoe, leather only.",
                      "price": "£12",
                      "tags": [
                        "1 day"
                      ]
                    },
                    {
                      "name": "Stretch for length",
                      "description": "Up to half a size. Per shoe.",
                      "price": "£16",
                      "tags": [
                        "2 days"
                      ]
                    },
                    {
                      "name": "Boot calf stretch",
                      "description": "Per boot.",
                      "price": "£22",
                      "tags": [
                        "2 days"
                      ]
                    }
                  ]
                },
                {
                  "title": "Bags, belts and zips",
                  "note": "Leather, canvas and nylon",
                  "items": [
                    {
                      "name": "New hole in a belt",
                      "description": "",
                      "price": "£4",
                      "tags": [
                        "While you wait"
                      ]
                    },
                    {
                      "name": "Shorten a belt",
                      "description": "",
                      "price": "£12",
                      "tags": [
                        "1 day"
                      ]
                    },
                    {
                      "name": "Bag strap restitched",
                      "description": "Handle or shoulder strap.",
                      "price": "£18",
                      "tags": [
                        "2 days"
                      ]
                    },
                    {
                      "name": "Zip on a bag or purse",
                      "description": "",
                      "price": "from £22",
                      "tags": [
                        "2 days"
                      ]
                    },
                    {
                      "name": "Zip on a boot",
                      "description": "Per boot.",
                      "price": "from £30",
                      "tags": [
                        "3 days"
                      ]
                    }
                  ]
                },
                {
                  "title": "Keys",
                  "note": "At the side counter",
                  "items": [
                    {
                      "name": "House key, standard",
                      "description": "",
                      "price": "£4.50",
                      "tags": [
                        "While you wait"
                      ]
                    },
                    {
                      "name": "Padlock or cabinet key",
                      "description": "",
                      "price": "£5",
                      "tags": [
                        "While you wait"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in pounds sterling. I do not repair trainers with a glued foam sole. If I cannot fix it, there is no charge.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="time">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "How long it takes",
              "title": "Some jobs wait, some stay",
              "description": "These are my own times for one pair at a normal week. Bring it in, tell me when you need it, and I say yes or no on the spot.",
              "columns": "2",
              "items": [
                {
                  "icon": "clock",
                  "title": "While you wait: 10 to 20 minutes",
                  "description": "Heel tips, a new belt hole, a stitch on a loose strap and keys. Take a seat or come back after a coffee."
                },
                {
                  "icon": "check",
                  "title": "Next day: width stretch, belts, rubber half soles",
                  "description": "Bring it in before 10:00 and it is ready the next working day after 15:00."
                },
                {
                  "icon": "box",
                  "title": "Two to three days: zips, straps, rebuilds",
                  "description": "Zips, bag straps, heel rebuilds, length stretches, rubber resoles and leather half soles. I call you if I find anything else worn."
                },
                {
                  "icon": "compass",
                  "title": "One week: leather resoling",
                  "description": "Leather soles are glued, stitched and left to set. I will not rush one, so it takes the week."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="work">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "Before and after",
              "title": "Three repairs from the bench",
              "description": "Each pair is the same job on the same bench, before I touched it and when it left the shop.",
              "columns": "2",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-shoe2.avif",
                    "alt": "A close-up of a brown leather shoe"
                  },
                  "caption": "Before: soles worn through"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-shoe1.avif",
                    "alt": "Brown leather lace-up shoes"
                  },
                  "caption": "After: full rubber resole"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-shoe2.avif",
                    "alt": "A close-up of a brown leather shoe"
                  },
                  "caption": "Before: torn strap, broken zip"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-shoe1.avif",
                    "alt": "Brown leather lace-up shoes"
                  },
                  "caption": "After: strap restitched, new zip"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-shoe2.avif",
                    "alt": "A close-up of a brown leather shoe"
                  },
                  "caption": "Before: heels worn on one side"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-shoe1.avif",
                    "alt": "Brown leather lace-up shoes"
                  },
                  "caption": "After: new heels, toes dyed"
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "The shop on Fenwick Road",
              "address": "Fenwick Shoe Repair\nFenwick Road\nPeckham, London",
              "hoursTitle": "Opening hours",
              "hours": [
                {
                  "day": "Monday to Friday",
                  "time": "08:30 to 17:30"
                },
                {
                  "day": "Saturday",
                  "time": "09:00 to 16:00"
                },
                {
                  "day": "Sunday",
                  "time": "Closed"
                }
              ],
              "phone": "020 7946 0166",
              "email": "",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-1.svg",
                "alt": "Map of Peckham with the shop marked on Fenwick Road",
                "srcDark": "https://ui.klarhimmel.com/pictures/map-1-dark.svg"
              }
            },
          } as typeof ContactMapSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="ask" tone="muted">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Not sure?",
              "title": "Ask about a repair",
              "description": "Write what it is and what is wrong with it. I reply by email, usually the same working day, with a yes or no and a price.",
              "details": [
                {
                  "label": "In person",
                  "value": "Just come in, no need to ask first"
                },
                {
                  "label": "Phone",
                  "value": "020 7946 0166"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "messageLabel": "What needs fixing",
              "submit": "Send the question",
              "consent": "I use your details to answer this question and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. I have your question and will reply by email, usually the same working day.",
                "error": "Something went wrong. Please try again, or call 020 7946 0166."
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
              "brand": "Fenwick Shoe Repair",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "How long",
                  "href": "#time"
                },
                {
                  "label": "Repairs",
                  "href": "#work"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                }
              ],
              "legal": "© 2026 Fenwick Shoe Repair, London."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
