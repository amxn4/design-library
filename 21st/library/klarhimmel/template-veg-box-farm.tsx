// Vegetable box farm template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own sign-up and pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos, taken in the field or on the packing table in daylight, with the box open.
//  - Forms: the sign-up form posts to `/replace-with-your-endpoint` with method post; replace it with your own endpoint. It asks for a phone number because you ring if a pickup is missed.
//  - Style: pale grey-lilac and aubergine instead of green and cream, DM Sans, square-ish corners. The season calendar is a table, so a crop or a month changes in one place. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PricingPackages, { spec as PricingPackagesSpec } from '../blocks/pricing-packages';
import PricingComparison, { spec as PricingComparisonSpec } from '../blocks/pricing-comparison';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "light",
  "colors": {
    "canvas": "#f7f2f6",
    "surface": "#ffffff",
    "ink": "#1f1525",
    "muted": "#5a4d63",
    "line": "#e3d8e4",
    "accent": "#5b2a63",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#17121f",
    "surface": "#211a2c",
    "ink": "#f4eef7",
    "muted": "#b8aec4",
    "line": "#36294a",
    "accent": "#e3a6ea",
    "accentFg": "#1d0f22"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 6,
  "size": 16
};

export default function VegBoxFarmTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Tamarack Row Farm",
              "links": [
                {
                  "label": "Boxes",
                  "href": "#boxes"
                },
                {
                  "label": "Season",
                  "href": "#season"
                },
                {
                  "label": "Pickup",
                  "href": "#pickup"
                },
                {
                  "label": "Skip a week",
                  "href": "#pause"
                },
                {
                  "label": "Family",
                  "href": "#family"
                }
              ],
              "cta": {
                "label": "Sign up",
                "href": "#signup"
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
              "eyebrow": "Family farm near Guelph, Ontario",
              "title": "A box of what we picked this week, every week from June to October",
              "description": "We grow on 12 acres outside Guelph and pack the boxes the morning you collect them. Choose a size, pick a pickup spot or have it brought to your door, and skip any week you are away.",
              "primary": {
                "label": "See box sizes",
                "href": "#boxes"
              },
              "secondary": {
                "label": "Sign up",
                "href": "#signup"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-veg1.avif",
                "alt": "Beets and produce in wooden crates at a farm stand"
              },
              "note": "This week: lettuce, scallions, radishes, kale, peas and a bunch of dill.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="boxes" tone="muted">
        <PricingPackages
          props={{
            ...PricingPackagesSpec.defaults,
            ...{
              "eyebrow": "Boxes",
              "title": "Three sizes, a set price each week",
              "description": "Every box is packed fresh on the day. What goes in follows the field; the lists below are this week's.",
              "label": "",
              "packages": [
                {
                  "name": "Small",
                  "summary": "Lettuce, radishes, scallions, kale and a bunch of dill. Enough for one or two people.",
                  "duration": "1 to 2 people",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$24 a week",
                  "badge": "",
                  "cta": {
                    "label": "Choose Small",
                    "href": "#signup"
                  }
                },
                {
                  "name": "Medium",
                  "summary": "The small box plus peas and a second green. Fits a family of three or four.",
                  "duration": "3 to 4 people",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$36 a week",
                  "badge": "",
                  "cta": {
                    "label": "Choose Medium",
                    "href": "#signup"
                  }
                },
                {
                  "name": "Large",
                  "summary": "The medium box plus extra of whatever is heaviest in the field. For a big table.",
                  "duration": "5 or more people",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$52 a week",
                  "badge": "",
                  "cta": {
                    "label": "Choose Large",
                    "href": "#signup"
                  }
                }
              ],
              "askLabel": "Ask",
              "durationLabel": "Feeds",
              "keep": {
                "label": "Add eggs",
                "text": "A dozen eggs from our hens is $7 a week with any box. Prices are in Canadian dollars and include HST where it applies."
              }
            },
          } as typeof PricingPackagesSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="season">
        <PricingComparison
          props={{
            ...PricingComparisonSpec.defaults,
            ...{
              "eyebrow": "The season",
              "title": "What arrives, and when",
              "description": "The first box is the second week of June and the last is the third week of October. Weather moves a crop by a week or two either way.",
              "featureLabel": "Crop",
              "align": "start",
              "plans": [
                {
                  "name": "June",
                  "featured": false
                },
                {
                  "name": "July",
                  "featured": false
                },
                {
                  "name": "August",
                  "featured": true
                },
                {
                  "name": "Sept and Oct",
                  "featured": false
                }
              ],
              "rows": [
                {
                  "feature": "Lettuce and salad greens",
                  "values": [
                    "yes",
                    "yes",
                    "no",
                    "yes"
                  ]
                },
                {
                  "feature": "Radishes and scallions",
                  "values": [
                    "yes",
                    "yes",
                    "no",
                    "no"
                  ]
                },
                {
                  "feature": "Peas and garlic scapes",
                  "values": [
                    "yes",
                    "yes",
                    "no",
                    "no"
                  ]
                },
                {
                  "feature": "Beets and carrots",
                  "values": [
                    "no",
                    "yes",
                    "yes",
                    "yes"
                  ]
                },
                {
                  "feature": "Green beans and zucchini",
                  "values": [
                    "no",
                    "yes",
                    "yes",
                    "no"
                  ]
                },
                {
                  "feature": "Tomatoes and sweet corn",
                  "values": [
                    "no",
                    "no",
                    "yes",
                    "no"
                  ]
                },
                {
                  "feature": "Peppers and eggplant",
                  "values": [
                    "no",
                    "no",
                    "yes",
                    "yes"
                  ]
                },
                {
                  "feature": "Potatoes and onions",
                  "values": [
                    "no",
                    "yes",
                    "yes",
                    "yes"
                  ]
                },
                {
                  "feature": "Kale and chard",
                  "values": [
                    "yes",
                    "yes",
                    "yes",
                    "yes"
                  ]
                },
                {
                  "feature": "Winter squash and leeks",
                  "values": [
                    "no",
                    "no",
                    "no",
                    "yes"
                  ]
                },
                {
                  "feature": "Apples from a neighbour",
                  "values": [
                    "no",
                    "no",
                    "no",
                    "yes"
                  ]
                }
              ]
            },
          } as typeof PricingComparisonSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="pickup" tone="muted">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Pickup and delivery",
              "title": "Collect it on your way, or we bring it",
              "description": "Choose one place and one day when you sign up. Boxes wait in coolers with your name on them.",
              "groups": [
                {
                  "title": "Pickup points",
                  "note": "Pick up any time in the window",
                  "items": [
                    {
                      "name": "The farm stand",
                      "description": "Our own farm gate on the road south of Guelph. Easy parking, and you can see the field.",
                      "price": "Tue 3 to 7 pm",
                      "tags": []
                    },
                    {
                      "name": "Guelph, the Ward",
                      "description": "A shaded porch on Gordon Street, a short walk from downtown.",
                      "price": "Tue 4 to 6 pm",
                      "tags": []
                    },
                    {
                      "name": "Fergus market lot",
                      "description": "By the community hall, beside the library.",
                      "price": "Thu 3 to 6 pm",
                      "tags": []
                    },
                    {
                      "name": "Elora, the old school",
                      "description": "At the side door of the community centre.",
                      "price": "Thu 4 to 6:30 pm",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Home delivery",
                  "note": "Thursday, within 20 km of the farm",
                  "items": [
                    {
                      "name": "Delivered to your door",
                      "description": "Left in a cooler on your porch between 10 am and 4 pm. We text when it is there.",
                      "price": "$6 a box",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in Canadian dollars. Outside the delivery area? Ask us, we may already pass your street.",
              "link": {
                "label": "Sign up",
                "href": "#signup"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="pause">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Skip a week",
              "title": "Away for a week? Skip it",
              "description": "Plans change in summer. This is how it works.",
              "items": [
                {
                  "question": "How do I skip or pause a week?",
                  "answer": "Text or email us by Sunday at 8 pm. We skip that week and take nothing off your card. Skip as many weeks as you need."
                },
                {
                  "question": "Can I make up a skipped week later?",
                  "answer": "No. A skipped week is a week we do not pack for you, and it is not charged. If you would rather a friend collects your box that week, tell us before Sunday at 8 pm and we hand it to them at your pickup point."
                },
                {
                  "question": "Can I change my box size or pickup point?",
                  "answer": "Yes, once a week, by the same Sunday evening deadline. Tell us the new size or place."
                },
                {
                  "question": "What if I forget to collect?",
                  "answer": "We keep the box cold until the next morning and text you. After that it goes to the food bank in Guelph."
                },
                {
                  "question": "How do I pay?",
                  "answer": "By card, once a month, for the boxes in that month. Weeks you skip are not charged. You can stop at any time."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="family" tone="muted">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "The family",
              "title": "Who grows and packs your box",
              "description": "The farm has been in the family since 1987. We grow everything in the boxes ourselves, apart from the apples, which come from a neighbour.",
              "members": [
                {
                  "name": "Anneke Vandermeer",
                  "role": "Grows the vegetables",
                  "bio": "Runs the fields and plans each week's box. Chooses the seeds in January and tastes the tomatoes first.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                    "alt": "Portrait of Anneke",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
                  }
                },
                {
                  "name": "Pritam Sandhu",
                  "role": "Packs and delivers",
                  "bio": "Packs the boxes, drives the Thursday route and knows who likes extra dill.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                    "alt": "Portrait of Pritam",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
                  }
                },
                {
                  "name": "Joss Liddell",
                  "role": "Eggs and the farm stand",
                  "bio": "Looks after the hens, the stand and the emails. Writes back within a day.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                    "alt": "Portrait of Joss",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="signup">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Sign up",
              "title": "Reserve your box for the season",
              "description": "Tell us the size and the pickup point, or write delivery with your address. We reply within a day with your first week.",
              "details": [
                {
                  "label": "Call",
                  "value": "519-555-0142"
                },
                {
                  "label": "Email",
                  "value": "boxes@tamarackrow.example"
                },
                {
                  "label": "Farm",
                  "value": "Tamarack Row Farm, Wellington County, Ontario"
                },
                {
                  "label": "Season",
                  "value": "June to October"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone, for pickup problems",
              "messageLabel": "Box size and pickup or delivery",
              "submit": "Reserve my box",
              "consent": "We use your details to set up your box and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your details and will write back within a day.",
                "error": "Something went wrong. Please try again, or call 519-555-0142."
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
              "brand": "Tamarack Row Farm",
              "links": [
                {
                  "label": "Boxes",
                  "href": "#boxes"
                },
                {
                  "label": "Season",
                  "href": "#season"
                },
                {
                  "label": "Pickup",
                  "href": "#pickup"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Tamarack Row Farm, Wellington County, Ontario."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
