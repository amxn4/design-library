// Butcher template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages. The phone link calls from a phone.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of the case, the farms and the cutting table, taken in daylight.
//  - Prices: the cuts are a price list, so a price changes in one place each week. Share prices are per pound of hanging weight, as the farm and the shop weigh it. Set the order-by date and pickup days each year in the holiday section.
//  - Forms: set `action` on the order form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively. The live demo never submits. Style: deep mustard-brown accent on warm paper, DM Sans, square corners, light and dark.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import PricingPackages, { spec as PricingPackagesSpec } from '../blocks/pricing-packages';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Editorial",
  "mode": "light",
  "colors": {
    "canvas": "#f7f2e6",
    "surface": "#fffcf4",
    "ink": "#2a2416",
    "muted": "#5e5642",
    "line": "#e3dac3",
    "accent": "#765f1c",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#1c1910",
    "surface": "#262216",
    "ink": "#f3eddc",
    "muted": "#b8ae96",
    "line": "#3b3524",
    "accent": "#dcc062",
    "accentFg": "#1c1910"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 6,
  "size": 16
};

export default function ButcherTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Kessler & Daughters",
              "links": [
                {
                  "label": "This week",
                  "href": "#cuts"
                },
                {
                  "label": "Farms",
                  "href": "#farms"
                },
                {
                  "label": "Holiday orders",
                  "href": "#holiday"
                },
                {
                  "label": "Shares",
                  "href": "#shares"
                }
              ],
              "cta": {
                "label": "Order ahead",
                "href": "#order"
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
              "eyebrow": "Whole-animal butcher in Northeast Minneapolis",
              "title": "Cut by hand from animals raised an easy drive away",
              "description": "We buy whole beef, pork and lamb from four farms in Minnesota and western Wisconsin, break them down in the back of the shop, and sell what is on the cutting table that week. Custom cutting and shares by arrangement.",
              "primary": {
                "label": "See this week's cuts",
                "href": "#cuts"
              },
              "secondary": {
                "label": "Order ahead",
                "href": "#order"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-meat1.avif",
                "alt": "A butcher's display counter with cuts of meat"
              },
              "note": "Cut to order on Tuesdays through Saturdays.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="cuts" tone="muted">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "This week",
              "title": "What is in the case, per pound",
              "description": "We cut from whole animals, so the case changes week to week. If you want something not listed, ask: it may be in the cooler.",
              "groups": [
                {
                  "title": "Beef",
                  "note": "Steaks dry aged 21 days",
                  "items": [
                    {
                      "name": "Ribeye steak",
                      "description": "Cut 1 inch thick.",
                      "price": "$24.00",
                      "tags": [
                        "Dry aged"
                      ]
                    },
                    {
                      "name": "New York strip",
                      "description": "Cut 1 inch thick, with a fat cap.",
                      "price": "$21.00",
                      "tags": [
                        "Dry aged"
                      ]
                    },
                    {
                      "name": "Chuck roast",
                      "description": "Slow braise, 2 to 3 pounds.",
                      "price": "$9.50",
                      "tags": []
                    },
                    {
                      "name": "Short ribs",
                      "description": "Bone in, cut across.",
                      "price": "$12.00",
                      "tags": []
                    },
                    {
                      "name": "Ground beef",
                      "description": "Ground fresh each morning.",
                      "price": "$8.00",
                      "tags": [
                        "Not aged"
                      ]
                    }
                  ]
                },
                {
                  "title": "Pork",
                  "note": "Fresh, never frozen",
                  "items": [
                    {
                      "name": "Pork chops",
                      "description": "Bone in, thick cut.",
                      "price": "$9.00",
                      "tags": []
                    },
                    {
                      "name": "Pork shoulder",
                      "description": "Bone in, for pulled pork.",
                      "price": "$6.50",
                      "tags": []
                    },
                    {
                      "name": "Bacon",
                      "description": "Cured in house, smoked over applewood.",
                      "price": "$13.00",
                      "tags": []
                    },
                    {
                      "name": "Breakfast sausage",
                      "description": "Sage, black pepper, maple.",
                      "price": "$9.00",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Lamb and poultry",
                  "note": "Lamb in the case on Thursdays",
                  "items": [
                    {
                      "name": "Lamb leg",
                      "description": "Bone in, about 5 pounds.",
                      "price": "$13.00",
                      "tags": []
                    },
                    {
                      "name": "Lamb chops",
                      "description": "Rib and loin, cut 1 inch.",
                      "price": "$22.00",
                      "tags": []
                    },
                    {
                      "name": "Whole chicken",
                      "description": "Pastured, about 4 pounds.",
                      "price": "$6.50",
                      "tags": []
                    },
                    {
                      "name": "Chicken thighs",
                      "description": "Bone in, skin on.",
                      "price": "$5.50",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in US dollars per pound, weighed at the counter. Call to hold something before you come in.",
              "link": {
                "label": "Order ahead",
                "href": "#order"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="farms">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Where it comes from",
              "title": "Four farms, all within a few hours' drive",
              "description": "We visit each farm, we know the families, and the animals are brought to a small processor we use. Ask us about any cut and we will tell you which farm it came from.",
              "columns": "2",
              "items": [
                {
                  "icon": "leaf",
                  "title": "Larkin Ridge Farm",
                  "description": "Beef cattle on grass, about 90 miles south. The Brandt family has run it for three generations."
                },
                {
                  "icon": "leaf",
                  "title": "Two Rivers Pasture",
                  "description": "Pigs raised outdoors in the river valley east of the city, near the Wisconsin line."
                },
                {
                  "icon": "leaf",
                  "title": "Sorensen Hill Farm",
                  "description": "A small flock of sheep for lamb and a few turkeys each fall, about two hours north."
                },
                {
                  "icon": "leaf",
                  "title": "Wren Hollow Poultry",
                  "description": "Pastured chickens, raised in batches of a few hundred, 60 miles west."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="holiday" tone="muted">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Thanksgiving",
              "title": "Order your turkey two weeks ahead",
              "description": "Sorensen Hill grows a limited number of turkeys for us each year, and when the list is full it is full.",
              "layout": "cards",
              "items": [
                {
                  "title": "Order two weeks ahead",
                  "description": "Tell us the size you want, from 10 to 24 pounds, using the order form below. Turkeys are $7.25 a pound.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Pay a deposit",
                  "description": "We confirm by email and take a $30 deposit, which comes off your bill at pickup.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Pick up the Tuesday or Wednesday before",
                  "description": "Tuesday or Wednesday before Thanksgiving, during shop hours. We also have stock, sausage for stuffing and bones for gravy on those days.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="shares">
        <PricingPackages
          props={{
            ...PricingPackagesSpec.defaults,
            ...{
              "eyebrow": "Shares and custom cutting",
              "title": "Buy a whole share and have it cut your way",
              "description": "You choose the cuts, the thickness and the package size at our cutting table. Prices are per pound of hanging weight, before cutting and trimming.",
              "label": "",
              "packages": [
                {
                  "name": "Quarter beef",
                  "summary": "About 100 pounds of cut meat, from about 160 pounds hanging weight, from Larkin Ridge Farm.",
                  "duration": "About 3 weeks",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$6.40 a pound",
                  "badge": "",
                  "cta": {
                    "label": "Ask about a quarter",
                    "href": "#order"
                  }
                },
                {
                  "name": "Half beef",
                  "summary": "About 200 pounds of cut meat, from about 320 pounds hanging weight. Fills a chest freezer.",
                  "duration": "About 3 weeks",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$6.20 a pound",
                  "badge": "",
                  "cta": {
                    "label": "Ask about a half",
                    "href": "#order"
                  }
                },
                {
                  "name": "Half hog",
                  "summary": "About 60 pounds of chops, roasts, bacon and sausage, from about 100 pounds hanging weight.",
                  "duration": "About 2 weeks",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$4.10 a pound",
                  "badge": "",
                  "cta": {
                    "label": "Ask about a half hog",
                    "href": "#order"
                  }
                }
              ],
              "askLabel": "Ask",
              "durationLabel": "Ready in",
              "keep": {
                "label": "",
                "text": ""
              }
            },
          } as typeof PricingPackagesSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="order" tone="muted">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Order ahead",
              "title": "Tell us what you would like and when",
              "description": "Holiday turkeys, a roast for Sunday, a share or something cut a special way. We reply by email or phone within a day, Tuesday through Saturday.",
              "details": [
                {
                  "label": "Phone",
                  "value": "612-555-0148"
                },
                {
                  "label": "Email",
                  "value": "orders@kesslermeats.example"
                },
                {
                  "label": "Shop",
                  "value": "Northeast Minneapolis, off Central Avenue"
                },
                {
                  "label": "Hours",
                  "value": "Tuesday to Friday 10 am to 6 pm, Saturday 9 am to 4 pm. Closed Sunday and Monday."
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone (we may ring to confirm)",
              "messageLabel": "What you want and the day",
              "submit": "Send my order",
              "consent": "We use your details to answer this order and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your order and will reply within a day, Tuesday through Saturday.",
                "error": "Something went wrong. Please try again, or call 612-555-0148."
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
              "brand": "Kessler & Daughters",
              "links": [
                {
                  "label": "This week",
                  "href": "#cuts"
                },
                {
                  "label": "Holiday orders",
                  "href": "#holiday"
                },
                {
                  "label": "Shares",
                  "href": "#shares"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Kessler & Daughters Meat Market, Minneapolis."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
