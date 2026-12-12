// Coffee roaster template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point Order beans at your own shop and Ask about wholesale at your own form.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own daylight photos of the roaster, the bags and the counter.
//  - Coffees: each item is a coffee for sale, with the caption as its name, the price per 250 g bag and a line on origin and taste. Change them when a coffee runs out.
//  - Style: cream paper and dark amber-brown with a toasted-gold accent in dark mode, DM Sans throughout, soft corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import PricingPackages, { spec as PricingPackagesSpec } from '../blocks/pricing-packages';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import CtaSplit, { spec as CtaSplitSpec } from '../blocks/cta-split';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Sand",
  "mode": "light",
  "colors": {
    "canvas": "#f8f1e6",
    "surface": "#fffaf1",
    "ink": "#2b1d0e",
    "muted": "#65543e",
    "line": "#e6d8c0",
    "accent": "#684200",
    "accentFg": "#fff8ea"
  },
  "altColors": {
    "canvas": "#1a130b",
    "surface": "#241a10",
    "ink": "#f6ecdc",
    "muted": "#bfae94",
    "line": "#3b2e1d",
    "accent": "#f0cc8e",
    "accentFg": "#2a1a00"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function CoffeeRoasterTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Lantern Yard Coffee",
              "links": [
                {
                  "label": "This week",
                  "href": "#coffees"
                },
                {
                  "label": "Subscription",
                  "href": "#subscription"
                },
                {
                  "label": "Grind and roast days",
                  "href": "#grind"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                }
              ],
              "cta": {
                "label": "Order beans",
                "href": "https://example.com/order"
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
              "eyebrow": "Coffee roastery and shop in Southville, Bristol",
              "title": "Beans roasted in Bristol, posted the day we roast them",
              "description": "We roast small batches twice a week at the back of the shop on North Street. Buy a bag at the counter, order online, or have a fresh one come every two or four weeks.",
              "primary": {
                "label": "See this week's coffees",
                "href": "#coffees"
              },
              "secondary": {
                "label": "How the subscription works",
                "href": "#subscription"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-coffee1.avif",
                "alt": "Freshly roasted coffee beans in a roaster tray"
              },
              "note": "Counter open Tuesday to Sunday. Roasted Tuesday and Thursday.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="coffees" tone="muted">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "This week",
              "title": "Six coffees on the shelf",
              "description": "Prices are for a 250 g bag. We change the line-up when a coffee runs out, so what you see here is what is in the shop now.",
              "columns": "3",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-coffee2.avif",
                    "alt": "Coffee beans and ground coffee on a wooden board"
                  },
                  "caption": "Huila washed",
                  "price": "£11.50",
                  "note": "Huila, Colombia. Red apple, brown sugar and a clean, round finish. Good in a filter or a flat white."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-coffee1.avif",
                    "alt": "Freshly roasted coffee beans in a roaster tray"
                  },
                  "caption": "Sidamo natural",
                  "price": "£12.50",
                  "note": "Sidamo, Ethiopia. Blueberry, jasmine and a light, tea-like body. Best as a filter."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-coffee2.avif",
                    "alt": "Coffee beans and ground coffee on a wooden board"
                  },
                  "caption": "Cerrado",
                  "price": "£10.50",
                  "note": "Minas Gerais, Brazil. Hazelnut, milk chocolate and low acidity. Our everyday espresso."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-coffee1.avif",
                    "alt": "Freshly roasted coffee beans in a roaster tray"
                  },
                  "caption": "Antigua",
                  "price": "£11.00",
                  "note": "Antigua, Guatemala. Dark chocolate, orange peel and a long, sweet finish."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-coffee2.avif",
                    "alt": "Coffee beans and ground coffee on a wooden board"
                  },
                  "caption": "Nyeri",
                  "price": "£13.00",
                  "note": "Nyeri, Kenya. Blackcurrant, grapefruit and a juicy, bright cup. A small lot, so it may run out."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-coffee1.avif",
                    "alt": "Freshly roasted coffee beans in a roaster tray"
                  },
                  "caption": "Decaf",
                  "price": "£11.50",
                  "note": "Huila, Colombia. Decaffeinated with sugarcane in Colombia. Caramel, almond and a round, easy cup."
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="order" tone="muted">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "How to order",
              "title": "Three ways to get a bag",
              "description": "Online, at the counter or on repeat. Counter prices match the online prices.",
              "layout": "cards",
              "items": [
                {
                  "title": "At the counter",
                  "description": "Walk in and buy a bag from the shelf, or ask us to roast and grind something that is not on it. Card or cash.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Online",
                  "description": "Pick the coffee, the bag size and the grind. Postage is £3.50 in the UK, free over £25.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Subscription",
                  "description": "Choose a plan above. You get an email before each roast day and can skip, swap or stop with one click.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="subscription">
        <PricingPackages
          props={{
            ...PricingPackagesSpec.defaults,
            ...{
              "eyebrow": "Subscription",
              "title": "Fresh beans on repeat, from £10.50 a delivery",
              "description": "We choose the coffee, or you pick a favourite. Skip a delivery, change the grind or stop any time before the next roast day. UK postage is included.",
              "label": "",
              "packages": [
                {
                  "name": "One bag",
                  "summary": "A 250 g bag of our pick of the week, whole bean or ground.",
                  "duration": "every 4 weeks",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "£10.50",
                  "badge": "",
                  "cta": {
                    "label": "Start this one",
                    "href": "https://example.com/order"
                  }
                },
                {
                  "name": "One bag, more often",
                  "summary": "The same bag, every two weeks, for a house that drinks a lot.",
                  "duration": "every 2 weeks",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "£10.50",
                  "badge": "",
                  "cta": {
                    "label": "Start this one",
                    "href": "https://example.com/order"
                  }
                },
                {
                  "name": "Two bags",
                  "summary": "Two different 250 g bags, one for espresso and one for filter.",
                  "duration": "every 4 weeks",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "£20",
                  "badge": "",
                  "cta": {
                    "label": "Start this one",
                    "href": "https://example.com/order"
                  }
                },
                {
                  "name": "One kilo",
                  "summary": "A 1 kg bag of one coffee, for an office or a big family.",
                  "duration": "every 4 weeks",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "£38",
                  "badge": "",
                  "cta": {
                    "label": "Start this one",
                    "href": "https://example.com/order"
                  }
                }
              ],
              "askLabel": "Ask",
              "durationLabel": "Sent",
              "keep": {
                "label": "",
                "text": ""
              }
            },
          } as typeof PricingPackagesSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="grind">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Grind and roast days",
              "title": "Roasted on Tuesday and Thursday",
              "description": "Order by 9 am on a roast day and your bag is roasted that morning and posted that afternoon. Later orders go out on the next roast day.",
              "columns": "2",
              "items": [
                {
                  "icon": "clock",
                  "title": "Roast days",
                  "description": "Tuesday and Thursday. Beans need a few days to settle after roasting, so a bag tastes best from about three days after the roast date printed on it."
                },
                {
                  "icon": "settings",
                  "title": "Grind options",
                  "description": "Whole bean, espresso, moka pot, cone filter, flat-bottom filter or French press. Tell us the brewer if you are not sure."
                },
                {
                  "icon": "box",
                  "title": "Bag sizes",
                  "description": "250 g and 1 kg. Both come in a resealable paper bag with the roast date printed on it."
                },
                {
                  "icon": "leaf",
                  "title": "Paper bags",
                  "description": "The bags are paper with a liner. Bring an empty one back to the counter and we will reuse or recycle it."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="wholesale">
        <CtaSplit
          props={{
            ...CtaSplitSpec.defaults,
            ...{
              "title": "Coffee for your cafe or office",
              "description": "We supply a few cafes and workplaces in Bristol with 1 kg and 2 kg bags, delivered by us on roast days. Ask for a sample and we will bring it round.",
              "primary": {
                "label": "Ask about wholesale",
                "href": "https://example.com/wholesale"
              },
              "secondary": {
                "label": "See this week's coffees",
                "href": "#coffees"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-coffee2.avif",
                "alt": "Coffee beans and ground coffee on a wooden board"
              }
            },
          } as typeof CtaSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "The counter on North Street",
              "address": "Lantern Yard Coffee\nNorth Street\nSouthville, Bristol",
              "hoursTitle": "Counter hours",
              "hours": [
                {
                  "day": "Monday",
                  "time": "Closed"
                },
                {
                  "day": "Tuesday to Friday",
                  "time": "8 am to 4 pm"
                },
                {
                  "day": "Saturday",
                  "time": "9 am to 4 pm"
                },
                {
                  "day": "Sunday",
                  "time": "10 am to 2 pm"
                }
              ],
              "phone": "0117 496 0142",
              "email": "hello@lanternyard.example",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-3.svg",
                "alt": "Map of Southville with the roastery marked on North Street, a short walk from the main road",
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
              "brand": "Lantern Yard Coffee",
              "links": [
                {
                  "label": "This week",
                  "href": "#coffees"
                },
                {
                  "label": "Subscription",
                  "href": "#subscription"
                },
                {
                  "label": "Wholesale",
                  "href": "#wholesale"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Lantern Yard Coffee Ltd, Bristol."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
