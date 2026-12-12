// B&B guesthouse template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages. The phone link (`tel:`) calls from a phone.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own daylight photos of the house, each room as a guest sees it from the door, and the breakfast table.
//  - Rates: the table has one row per room and one column per season, so a price changes in one cell. Dates for each season are written once above it; say which weeks you close.
//  - Forms: set `action` on the inquiry form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The live demo never submits. The form asks for a phone because you call back.
//  - Style: warm cream with a heather purple accent (a soft lilac in dark mode), Geist headlines and Inter text, light and dark. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import PricingComparison, { spec as PricingComparisonSpec } from '../blocks/pricing-comparison';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import CtaSplit, { spec as CtaSplitSpec } from '../blocks/cta-split';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Sand",
  "mode": "light",
  "colors": {
    "canvas": "#f7f2ea",
    "surface": "#fffcf7",
    "ink": "#2b2430",
    "muted": "#5c5361",
    "line": "#e6dccd",
    "accent": "#70487f",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#1b1620",
    "surface": "#251e2b",
    "ink": "#f4eee8",
    "muted": "#bbb1c0",
    "line": "#3a3142",
    "accent": "#d3b1e1",
    "accentFg": "#1e1224"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function GuesthouseTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "The Gannet House",
              "links": [
                {
                  "label": "Rooms",
                  "href": "#rooms"
                },
                {
                  "label": "Rates",
                  "href": "#rates"
                },
                {
                  "label": "Breakfast",
                  "href": "#breakfast"
                },
                {
                  "label": "Good to know",
                  "href": "#know"
                }
              ],
              "cta": {
                "label": "Check dates",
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
              "eyebrow": "Bed and breakfast in Port Clyde, Maine",
              "title": "Five rooms at the end of the peninsula, breakfast at a long table",
              "description": "A white clapboard house a minute's walk from the working harbor. We are Joan and Hollis, we live downstairs, and we cook breakfast every morning from May to December. Tell us your dates and we tell you what is free.",
              "primary": {
                "label": "Check your dates",
                "href": "#book"
              },
              "secondary": {
                "label": "See the rooms",
                "href": "#rooms"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-house2.avif",
                "alt": "A red wooden house with white trim in autumn"
              },
              "note": "Open May to December. Breakfast is included.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="rooms" tone="muted">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "The rooms",
              "title": "Five rooms, each a little different",
              "description": "One has a harbor view, one looks at the lighthouse, one is on the ground floor with its own door. Every room has its own bathroom.",
              "columns": "3",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-hotelbed.avif",
                    "alt": "A double bed with white linen under a wall light"
                  },
                  "caption": "The Spruce Room",
                  "note": "Queen bed, window onto the spruces"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-brk1.avif",
                    "alt": "A breakfast plate of fruit with orange juice"
                  },
                  "caption": "The Harbor Room",
                  "note": "King bed, harbor view, private bathroom"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-fire2.avif",
                    "alt": "Logs burning in a fireplace"
                  },
                  "caption": "The Lighthouse Room",
                  "note": "Queen bed, view across the water to the lighthouse"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-dune1.avif",
                    "alt": "Dune grass above a beach and the sea"
                  },
                  "caption": "The Attic Room",
                  "note": "Two single beds under the eaves, treetop view"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-patio1.avif",
                    "alt": "A stone path lined with ferns and flowers"
                  },
                  "caption": "The Garden Suite",
                  "note": "King bed and a daybed, ground floor, own door to the garden"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-house2.avif",
                    "alt": "A red wooden house with white trim in autumn"
                  },
                  "caption": "The front porch",
                  "note": "Where breakfast moves to on warm mornings"
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="rates">
        <PricingComparison
          props={{
            ...PricingComparisonSpec.defaults,
            ...{
              "eyebrow": "Nightly rates",
              "title": "What a night costs, by season",
              "description": "Spring is May 1 to June 14. Summer is June 15 to Labor Day. Fall is the day after Labor Day to October 20. Winter is October 21 to December 31. We are closed January to April.",
              "align": "start",
              "featureLabel": "Room",
              "plans": [
                {
                  "name": "Summer",
                  "featured": true
                },
                {
                  "name": "Fall",
                  "featured": false
                },
                {
                  "name": "Spring",
                  "featured": false
                },
                {
                  "name": "Winter",
                  "featured": false
                }
              ],
              "rows": [
                {
                  "feature": "The Spruce Room",
                  "values": [
                    "$225",
                    "$205",
                    "$165",
                    "$135"
                  ]
                },
                {
                  "feature": "The Harbor Room",
                  "values": [
                    "$285",
                    "$255",
                    "$205",
                    "$165"
                  ]
                },
                {
                  "feature": "The Lighthouse Room",
                  "values": [
                    "$265",
                    "$235",
                    "$185",
                    "$150"
                  ]
                },
                {
                  "feature": "The Attic Room",
                  "values": [
                    "$185",
                    "$165",
                    "$135",
                    "$115"
                  ]
                },
                {
                  "feature": "The Garden Suite",
                  "values": [
                    "$295",
                    "$265",
                    "$215",
                    "$175"
                  ]
                }
              ]
            },
          } as typeof PricingComparisonSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="breakfast">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Breakfast",
              "title": "Served 8:00 to 9:30 am, and already in the price",
              "description": "Joan cooks one hot dish each morning and sets the rest on the table. Tell us about allergies when you write and we plan around them.",
              "groups": [
                {
                  "title": "On the table every morning",
                  "note": "Help yourself",
                  "items": [
                    {
                      "name": "Bread from the Rockland bakery",
                      "description": "With butter and Joan's strawberry and rhubarb jams.",
                      "price": "",
                      "tags": []
                    },
                    {
                      "name": "Yogurt and Maine blueberries",
                      "description": "Frozen berries in winter, wild ones in August.",
                      "price": "",
                      "tags": []
                    },
                    {
                      "name": "Coffee, tea and orange juice",
                      "description": "Coffee is from a roaster in Camden.",
                      "price": "",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "The hot dish",
                  "note": "One each morning, so you do not choose",
                  "items": [
                    {
                      "name": "Blueberry pancakes with maple syrup",
                      "description": "Syrup from a farm in Union.",
                      "price": "",
                      "tags": [
                        "Sat",
                        "Sun"
                      ]
                    },
                    {
                      "name": "Baked eggs with tomato and cheddar",
                      "description": "With toast and a little salad of whatever is in the garden.",
                      "price": "",
                      "tags": [
                        "Mon",
                        "Thu"
                      ]
                    },
                    {
                      "name": "Corn cakes with bacon",
                      "description": "Crisp bacon from the butcher in Thomaston.",
                      "price": "",
                      "tags": [
                        "Tue",
                        "Fri"
                      ]
                    },
                    {
                      "name": "Oatmeal with brown sugar and cream",
                      "description": "Slow-cooked, for the mornings you are heading out on the water.",
                      "price": "",
                      "tags": [
                        "Wed"
                      ]
                    },
                    {
                      "name": "Vegetarian hash",
                      "description": "Potatoes, peppers and a fried egg. Can be made vegan on request.",
                      "price": "",
                      "tags": [
                        "On request"
                      ]
                    }
                  ]
                }
              ],
              "note": "",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hosts" tone="muted">
        <CtaSplit
          props={{
            ...CtaSplitSpec.defaults,
            ...{
              "title": "Joan and Hollis Pruitt, your hosts",
              "description": "We bought the house in 2009 after thirty years of staying in other people's. Hollis keeps the boat and the garden, Joan does the cooking. Call or write, and one of us answers.",
              "primary": {
                "label": "Write to us",
                "href": "#book"
              },
              "secondary": {
                "label": "Call 207-555-0142",
                "href": "tel:2075550142"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-hotelbed.avif",
                "alt": "A double bed with white linen under a wall light"
              }
            },
          } as typeof CtaSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="know">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Good to know",
              "title": "The house, kindly said",
              "description": "A few things worth knowing before you come. Anything else, ask when you write.",
              "items": [
                {
                  "question": "When do we arrive and leave?",
                  "answer": "Check-in is from 3:00 to 7:00 pm. If you will be later, tell us and we leave the porch light and your key. Check-out is by 10:30 am, after breakfast, and your bags can stay with us until you are ready."
                },
                {
                  "question": "How do we get to Port Clyde?",
                  "answer": "Take Route 131 south from Thomaston and keep going to the end. It is about 40 minutes from Rockland and two hours from Portland. Buses from Boston and Portland stop in Rockland, and for $40 one of us will pick you up there."
                },
                {
                  "question": "Where do we park?",
                  "answer": "Behind the house, with space for five cars, free, and no permit needed. If you come with a trailer or a camper, call first and we will find a spot."
                },
                {
                  "question": "Are children welcome?",
                  "answer": "We keep the house for guests aged 14 and over. It is small, the stairs are steep and the rooms are quiet, and we would rather say so now than at the door."
                },
                {
                  "question": "Can we bring a dog?",
                  "answer": "We cannot take pets, because our old cat Biscuit rules the downstairs and some guests are allergic. Service animals are always welcome."
                },
                {
                  "question": "What about quiet and smoking?",
                  "answer": "We ask for quiet after 9:30 pm, since sound carries through the old floors. Please do not smoke in the house; the porch and the lane are fine."
                },
                {
                  "question": "What if our plans change?",
                  "answer": "We take one night as a deposit when you book. Cancel 14 days before arrival and you get it back in full. After that we keep the first night, unless we can fill the room."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book" tone="muted">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Check a date",
              "title": "Tell us when you would like to stay",
              "description": "Write the dates, how many of you there are and a room if you have a favorite. We look at the calendar and call or write back within a day.",
              "details": [
                {
                  "label": "Call",
                  "value": "207-555-0142"
                },
                {
                  "label": "Email",
                  "value": "stay@gannethouse.example"
                },
                {
                  "label": "Address",
                  "value": "14 Harbor Lane, Port Clyde, Maine 04855"
                },
                {
                  "label": "Open",
                  "value": "May to December"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone",
              "messageLabel": "Dates, room and number of guests",
              "submit": "Ask about these dates",
              "consent": "We use your details to answer this inquiry and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your dates and will call or write within a day.",
                "error": "Something went wrong. Please try again, or call 207-555-0142."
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
              "brand": "The Gannet House",
              "links": [
                {
                  "label": "Rooms",
                  "href": "#rooms"
                },
                {
                  "label": "Rates",
                  "href": "#rates"
                },
                {
                  "label": "Breakfast",
                  "href": "#breakfast"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 The Gannet House, 14 Harbor Lane, Port Clyde, Maine."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
