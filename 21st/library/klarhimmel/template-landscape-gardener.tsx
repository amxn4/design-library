// Landscape gardener template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. The gallery works in pairs: take the before and the after from the same spot at the same height, and keep each pair side by side.
//  - Forms: set `action` on the booking form (it is `/replace-with-your-endpoint` now); with `method: 'post'` it submits natively. It asks for a mobile because you confirm visits by text. The live demo never submits.
//  - Style: warm stone canvas with slate-blue accents, light; charcoal with sage in dark mode. Space Grotesk headlines, Inter text, square-ish corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import ContactBooking, { spec as ContactBookingSpec } from '../blocks/contact-booking';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Sand",
  "mode": "light",
  "colors": {
    "canvas": "#f3f0ea",
    "surface": "#fbf9f5",
    "ink": "#25292b",
    "muted": "#585d5c",
    "line": "#dcd7cb",
    "accent": "#46596a",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#1b1e1f",
    "surface": "#25292a",
    "ink": "#eeebe3",
    "muted": "#aeb3ae",
    "line": "#3a4040",
    "accent": "#a9c2a3",
    "accentFg": "#17201a"
  },
  "fonts": {
    "display": "Space Grotesk",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 6,
  "size": 16
};

export default function LandscapeGardenerTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Bellwether Garden Design",
              "links": [
                {
                  "label": "What we do",
                  "href": "#services"
                },
                {
                  "label": "Gardens",
                  "href": "#work"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Seasons",
                  "href": "#seasons"
                }
              ],
              "cta": {
                "label": "Book a visit",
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
              "eyebrow": "Garden design and landscaping in Asheville, North Carolina",
              "title": "A garden you walk out into every morning",
              "description": "Nora Vance designs, and a crew of four builds and plants. We make patios, paths, borders and kitchen gardens on the slopes and clay of Buncombe County, and keep them tidy after.",
              "primary": {
                "label": "Book a garden visit",
                "href": "#book"
              },
              "secondary": {
                "label": "See finished gardens",
                "href": "#work"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-patio1.avif",
                "alt": "A stone path lined with ferns and flowers"
              },
              "note": "The first visit is $95 and comes off your design fee.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="services">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "What we do",
              "title": "Four things, done by the same small team",
              "description": "One firm from the first sketch to the last plant, so nobody has to explain your garden twice.",
              "columns": "2",
              "items": [
                {
                  "icon": "compass",
                  "title": "Garden design",
                  "description": "A measured plan drawn by Nora: where the paths, seats and beds go, what grows where, and a planting list you can keep."
                },
                {
                  "icon": "box",
                  "title": "Patios and paths",
                  "description": "Flagstone, gravel and brick laid on a proper base, with retaining walls and steps where your garden slopes."
                },
                {
                  "icon": "leaf",
                  "title": "Planting",
                  "description": "Trees, shrubs, perennials and kitchen beds chosen for our heavy clay and hot summers, planted by the crew."
                },
                {
                  "icon": "settings",
                  "title": "Regular maintenance",
                  "description": "Visits every two or four weeks to prune, weed, mulch, edge and feed, from the season we plant until you take it over."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="work" tone="muted">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "Finished gardens",
              "title": "Three gardens, before and after",
              "description": "Each pair is the same corner of the same garden, a few months apart.",
              "columns": "2",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-patio2.avif",
                    "alt": "A curved paved path beside a stone wall"
                  },
                  "caption": "Montford yard, before"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-plant2.avif",
                    "alt": "A bed of flowering begonias in a garden"
                  },
                  "caption": "Montford yard, after"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-patio1.avif",
                    "alt": "A stone path lined with ferns and flowers"
                  },
                  "caption": "West Asheville side path, before"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-patio2.avif",
                    "alt": "A curved paved path beside a stone wall"
                  },
                  "caption": "West Asheville side path, after"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-plant2.avif",
                    "alt": "A bed of flowering begonias in a garden"
                  },
                  "caption": "Biltmore Forest lawn, before"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-patio1.avif",
                    "alt": "A stone path lined with ferns and flowers"
                  },
                  "caption": "Biltmore Forest lawn, after"
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="process">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "How a project goes",
              "title": "From the first visit to the first planting",
              "description": "Most gardens take six to ten weeks from the visit to planting day. Building starts when you have said yes to the plan.",
              "layout": "cards",
              "items": [
                {
                  "title": "Garden visit",
                  "description": "Nora walks the garden with you for an hour, checks sun, slope and soil, and asks how you want to use it.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Design and quote",
                  "description": "Two to three weeks later you get a scaled plan, a planting list and a fixed quote. We change it until it is right.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Build",
                  "description": "The crew of four digs, lays the base, builds paths, patios and walls, and brings in soil. You get a message each Friday.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Plant and aftercare",
                  "description": "Planting comes last, when the ground is ready. We water in, mulch, and leave you a one-page care sheet.",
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
              "title": "What things usually cost",
              "description": "Every garden is different, so the final quote follows the visit. These are the numbers we start from.",
              "groups": [
                {
                  "title": "Design",
                  "note": "Drawn by Nora Vance",
                  "items": [
                    {
                      "name": "Garden visit",
                      "description": "One hour on site and a written summary. Taken off your design fee if you go ahead.",
                      "price": "$95",
                      "tags": []
                    },
                    {
                      "name": "Design fee, a full garden",
                      "description": "Scaled plan, planting list and a fixed quote.",
                      "price": "from $1,400",
                      "tags": []
                    },
                    {
                      "name": "Planting plan only",
                      "description": "For a bed or a border you will plant yourself.",
                      "price": "from $450",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Building and planting",
                  "note": "Labour and materials",
                  "items": [
                    {
                      "name": "Flagstone patio",
                      "description": "On a compacted gravel base, about 200 square feet.",
                      "price": "from $9,500",
                      "tags": []
                    },
                    {
                      "name": "Garden path",
                      "description": "Gravel or stepping stones, per linear foot.",
                      "price": "from $38",
                      "tags": []
                    },
                    {
                      "name": "Planted border",
                      "description": "Soil, plants and mulch, per square foot.",
                      "price": "from $16",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Regular maintenance",
                  "note": "Two of the crew, about three hours",
                  "items": [
                    {
                      "name": "Every two weeks",
                      "description": "Spring to autumn.",
                      "price": "$165 a visit",
                      "tags": []
                    },
                    {
                      "name": "Every four weeks",
                      "description": "Good for established beds. Visits run longer, about four hours.",
                      "price": "$185 a visit",
                      "tags": []
                    },
                    {
                      "name": "Autumn clear-up",
                      "description": "Cut back, leaf clearing and mulch, once.",
                      "price": "from $420",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in US dollars, before tax. A big retaining wall, drainage or a hot tub deck is quoted after the visit.",
              "link": {
                "label": "Book a garden visit",
                "href": "#book"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="seasons">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Through the year",
              "title": "What we do in each season",
              "description": "We build and plant when the ground allows it, and design when it does not.",
              "columns": "2",
              "items": [
                {
                  "icon": "sparkles",
                  "title": "Spring, March to May",
                  "description": "Planting season for perennials, shrubs and kitchen beds, and the busiest time for new patios."
                },
                {
                  "icon": "star",
                  "title": "Summer, June to August",
                  "description": "Building continues in the mornings. Maintenance visits, watering in and a close eye on new plants."
                },
                {
                  "icon": "leaf",
                  "title": "Autumn, September to November",
                  "description": "The best time to plant trees and shrubs. Last builds finish before the first hard frost."
                },
                {
                  "icon": "clock",
                  "title": "Winter, December to February",
                  "description": "Garden visits and design work, pruning, and booking your spring build."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book">
        <ContactBooking
          props={{
            ...ContactBookingSpec.defaults,
            ...{
              "eyebrow": "Book a visit",
              "title": "Pick a time for Nora to walk your garden",
              "description": "Visits are Monday to Friday, 9 am to 4 pm. Pick a time; we text to confirm and ask for your address then, with a short list of what to have ready.",
              "options": [
                {
                  "label": "Phone",
                  "description": "828-555-0163. Leave a message if the crew is on site.",
                  "link": {
                    "label": "Call 828-555-0163",
                    "href": "tel:828-555-0163"
                  }
                },
                {
                  "label": "Email",
                  "description": "hello@bellwethergardens.example. We reply within two working days.",
                  "link": {
                    "label": "Send an email",
                    "href": "mailto:hello@bellwethergardens.example"
                  }
                }
              ],
              "slotsTitle": "Garden visits this week",
              "slots": [
                "Mon 10 am",
                "Tue 1 pm",
                "Wed 9 am",
                "Wed 3 pm",
                "Thu 11 am",
                "Fri 2 pm"
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Mobile, for a text",
              "submit": "Request this time",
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
              "brand": "Bellwether Garden Design",
              "links": [
                {
                  "label": "What we do",
                  "href": "#services"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Book a visit",
                  "href": "#book"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Bellwether Garden Design LLC, Asheville, North Carolina."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
