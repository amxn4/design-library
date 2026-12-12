// Plant nursery template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own daylight photos of the plants as they stand on the benches, with the pot size visible.
//  - Stock: the gallery is a for-sale grid, so name, price and one line sit together. Swap the plants as the season changes and write prices as said at the counter.
//  - Forms: set `action` on the enquiry form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The phone number is optional, so reply by email when it is empty.
//  - Style: deep moss green on a warm sand canvas, DM Sans throughout, light and dark. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import CtaSplit, { spec as CtaSplitSpec } from '../blocks/cta-split';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Sand",
  "mode": "light",
  "colors": {
    "canvas": "#f3f3e6",
    "surface": "#fbfbf3",
    "ink": "#1d2616",
    "muted": "#4f5a44",
    "line": "#dcdcc4",
    "accent": "#4b5f2b",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#12170f",
    "surface": "#1a2115",
    "ink": "#eef0e2",
    "muted": "#b0b8a0",
    "line": "#2d3626",
    "accent": "#a9c77c",
    "accentFg": "#12170f"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function PlantNurseryTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Wattle Creek Nursery",
              "links": [
                {
                  "label": "In stock",
                  "href": "#stock"
                },
                {
                  "label": "Find a plant",
                  "href": "#find"
                },
                {
                  "label": "Big orders",
                  "href": "#orders"
                },
                {
                  "label": "Workshops",
                  "href": "#workshops"
                }
              ],
              "cta": {
                "label": "Enquire",
                "href": "#enquiry"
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
              "eyebrow": "Family plant nursery, western Sydney",
              "title": "Plants for western Sydney gardens, grown and potted by our family",
              "description": "Natives, edibles, shade plants and pots, grown and potted up here. Come in, ask what suits your sun and soil, and we load it into the car with you.",
              "primary": {
                "label": "See what is in stock",
                "href": "#stock"
              },
              "secondary": {
                "label": "Send an enquiry",
                "href": "#enquiry"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-plant1.avif",
                "alt": "Rows of potted plants with labels"
              },
              "note": "Open Tuesday to Sunday, closed Monday.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="stock" tone="muted">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "In stock now",
              "title": "On the benches now",
              "description": "Prices in Australian dollars. Ask about anything not listed.",
              "columns": "3",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-plant2.avif",
                    "alt": "A bed of flowering begonias in a garden"
                  },
                  "caption": "Grevillea 'Robyn Gordon'",
                  "price": "$22",
                  "note": "Red flowers that honeyeaters visit. 200 mm pot."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-patio1.avif",
                    "alt": "A stone path lined with ferns and flowers"
                  },
                  "caption": "Kangaroo paw",
                  "price": "$14",
                  "note": "Likes full sun and soil that drains well. 140 mm pot."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-plant1.avif",
                    "alt": "Rows of potted plants with labels"
                  },
                  "caption": "Lomandra",
                  "price": "$9",
                  "note": "Tough, strappy clumps for edges and slopes. 140 mm pot."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-plant2.avif",
                    "alt": "A bed of flowering begonias in a garden"
                  },
                  "caption": "Dwarf lemon tree",
                  "price": "$48",
                  "note": "Grafted, for a pot or a sunny bed. 300 mm pot."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-patio1.avif",
                    "alt": "A stone path lined with ferns and flowers"
                  },
                  "caption": "Herb six-packs",
                  "price": "$6",
                  "note": "Basil, parsley, coriander, thyme or chives, ready to plant out."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-plant1.avif",
                    "alt": "Rows of potted plants with labels"
                  },
                  "caption": "Tomato seedlings",
                  "price": "$5",
                  "note": "Cherry and large-fruited types, grown on in 100 mm pots."
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="find">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Find a plant",
              "title": "Start with your sun and your soil",
              "description": "The right plant in the right spot saves you work. These are the questions we ask first at the counter.",
              "columns": "3",
              "items": [
                {
                  "title": "Full sun, dry soil",
                  "description": "Westringia, lavender, rosemary and kangaroo paw like sun and soil that drains well."
                },
                {
                  "title": "Shade and dry shade",
                  "description": "Ferns, native violet and clivia cope with the low light under trees and along fences."
                },
                {
                  "title": "Heavy clay",
                  "description": "Lomandra, callistemon and correa put up with clay better than most plants."
                },
                {
                  "title": "Sandy soil",
                  "description": "Banksia and grevillea suit sandy, well-drained ground. Mulch to hold the moisture in."
                },
                {
                  "title": "Natives for birds and bees",
                  "description": "Grevillea and bottlebrush flowers feed honeyeaters and native bees."
                },
                {
                  "title": "Edibles for pots and beds",
                  "description": "Citrus, herbs and tomatoes grow best in sun with regular feeding and water."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="orders" tone="muted">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Advice and big orders",
              "title": "Help at the counter, and a way to get it home",
              "description": "Planting out a whole garden or a long hedge? Tell us the size of the job and we sort out the plants and the transport.",
              "layout": "cards",
              "items": [
                {
                  "title": "Ask at the counter",
                  "description": "Bring a photo of the spot and tell us the sun it gets. We suggest plants and tell you how far apart to set them.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Potting help",
                  "description": "Pick a pot and we fill it with the right mix and plant it with you. Potting mix is sold by the bag, and the planting is free.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Delivery",
                  "description": "We deliver orders of 20 plants or more within 25 km, from $35. Tell us the day that suits and we confirm it the day before.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Trailer hire",
                  "description": "A 1.8 by 1.2 metre box trailer, $45 for a half day. Bring your licence and a car with a tow bar.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="workshops">
        <CtaSplit
          props={{
            ...CtaSplitSpec.defaults,
            ...{
              "title": "Saturday workshops: potting, pruning and planting a herb garden",
              "description": "Small groups, an hour and a half, in the nursery yard. The potting workshop is $25 and you take home the pot you plant. Ask for the next dates in the form and we reply with times.",
              "primary": {
                "label": "Ask about a workshop",
                "href": "#enquiry"
              },
              "secondary": {
                "label": "See what is in stock",
                "href": "#stock"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-plant2.avif",
                "alt": "A bed of flowering begonias in a garden"
              }
            },
          } as typeof CtaSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="enquiry" tone="muted">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Enquiries",
              "title": "Tell us what you are planting",
              "description": "Write your plant list, a big order, a delivery day or a workshop you would like. We reply within two working days.",
              "details": [
                {
                  "label": "Call",
                  "value": "02 5550 0148"
                },
                {
                  "label": "Email",
                  "value": "hello@wattlecreek.example"
                },
                {
                  "label": "Hours",
                  "value": "Tuesday to Friday 8 am to 4:30 pm, Saturday 8 am to 4 pm, Sunday 9 am to 2 pm. Closed Monday."
                },
                {
                  "label": "Find us",
                  "value": "On a rural road in western Sydney. Directions come with your reply."
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone (optional)",
              "messageLabel": "Plants, order or workshop",
              "submit": "Send enquiry",
              "consent": "We use your details to answer this enquiry and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your enquiry and will reply within two working days.",
                "error": "Something went wrong. Please try again, or call 02 5550 0148."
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
              "brand": "Wattle Creek Nursery",
              "links": [
                {
                  "label": "In stock",
                  "href": "#stock"
                },
                {
                  "label": "Big orders",
                  "href": "#orders"
                },
                {
                  "label": "Workshops",
                  "href": "#workshops"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Wattle Creek Nursery, western Sydney."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
