// Wine shop template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages. The phone link calls from a phone.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of each bottle on the shelf, taken in daylight against a plain background.
//  - Shelves: the bottles are a gallery with a price and a note under each, so change them once a month; add the grower's name from the label you hold. Case discounts, delivery charges and the return rule on the events card are the owner's rules; edit them in one place each. Age policy lines must stay.
//  - Forms: set `action` on the enquiry form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively. The live demo never submits. Style: wine accent on warm paper, DM Sans, light and dark.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Editorial",
  "mode": "light",
  "colors": {
    "canvas": "#f8f3ee",
    "surface": "#fffdfa",
    "ink": "#261c20",
    "muted": "#5f5258",
    "line": "#e6dbd5",
    "accent": "#84485a",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#1a1417",
    "surface": "#241c20",
    "ink": "#f3eaed",
    "muted": "#bcaab1",
    "line": "#3a2e33",
    "accent": "#e8b4c4",
    "accentFg": "#1a1417"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 6,
  "size": 16
};

export default function WineShopTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Pell Street Wines",
              "links": [
                {
                  "label": "Shelves",
                  "href": "#shelves"
                },
                {
                  "label": "Tastings",
                  "href": "#tastings"
                },
                {
                  "label": "Cases",
                  "href": "#cases"
                },
                {
                  "label": "Delivery",
                  "href": "#delivery"
                }
              ],
              "cta": {
                "label": "Ask us",
                "href": "#contact"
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
              "eyebrow": "Independent wine shop in Nunhead, south-east London",
              "title": "Forty bottles on the shelf, from small growers, changed every month",
              "description": "We are a small shop and we buy from small growers. The list changes every month, so you can see what is on the shelf now, taste on Saturdays and have a case brought to your door.",
              "primary": {
                "label": "See this month's bottles",
                "href": "#shelves"
              },
              "secondary": {
                "label": "Saturday tastings",
                "href": "#tastings"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-wine1.avif",
                "alt": "Wine bottles on a tall rack"
              },
              "note": "Tue to Fri noon to 8 pm, Sat 11 am to 7 pm. ID if you look under 25.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="shelves" tone="muted">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "On the shelf in October",
              "title": "Six bottles from the shelf this month",
              "description": "A few from the forty. Prices include VAT. Come in and ask, or send a message and we will say if we can hold a bottle for you.",
              "columns": "3",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wine2.avif",
                    "alt": "Bottles lying on a wooden shelf"
                  },
                  "caption": "Chenin Blanc, Loire",
                  "price": "£17.50",
                  "note": "Dry, with quince and a stony finish. Good with goat's cheese."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wine1.avif",
                    "alt": "Wine bottles on a tall rack"
                  },
                  "caption": "Dolcetto, Piedmont",
                  "price": "£15.00",
                  "note": "Plum and almond skin, soft tannin. A weeknight red."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wine2.avif",
                    "alt": "Bottles lying on a wooden shelf"
                  },
                  "caption": "Crianza, Rioja",
                  "price": "£16.50",
                  "note": "Two years in oak, cherry and tobacco leaf, rounded and warm."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/scr-card.avif",
                    "alt": "A card with a badge, a title, a short description and a button",
                    "srcDark": "https://ui.klarhimmel.com/pictures/scr-card-dark.avif"
                  },
                  "caption": "Riesling Kabinett, Mosel",
                  "price": "£18.00",
                  "note": "Lightly sweet, lime and slate, 8.5% alcohol."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wine1.avif",
                    "alt": "Wine bottles on a tall rack"
                  },
                  "caption": "Tinto, Douro",
                  "price": "£14.50",
                  "note": "Dark berries, a little pepper. Made for roast meat."
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wine2.avif",
                    "alt": "Bottles lying on a wooden shelf"
                  },
                  "caption": "Bacchus, Sussex",
                  "price": "£21.00",
                  "note": "English white, elderflower and green apple, bright and dry."
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="tastings">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Saturday tastings",
              "title": "Every Saturday, 3 pm to 6 pm, in the shop",
              "description": "Six small pours, a plate of bread and cheese, and one of us to answer questions. No booking for one or two people; for three or more, send us a message first. You must be 18 or over.",
              "layout": "cards",
              "items": [
                {
                  "title": "Drop in from 3 pm",
                  "description": "Tasting is £12 for six pours. The £12 comes off any bottle you buy on the day.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Taste six, in your own time",
                  "description": "Two whites, one rosé or orange, three reds. We tell you the grower, the grape and what we would eat with it.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Take home what you liked",
                  "description": "Bottles are at shelf price, and cases get the discount below. Spit buckets are on the table.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="cases" tone="muted">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Cases",
              "title": "Buy more bottles, pay less per bottle",
              "description": "The discount is the same for every still wine on the shelf, mixed or not, so fill a case with what you like.",
              "groups": [
                {
                  "title": "Our case rule",
                  "note": "Any wines, any mix",
                  "items": [
                    {
                      "name": "Six bottles",
                      "description": "Mixed or all one wine.",
                      "price": "5% off",
                      "tags": []
                    },
                    {
                      "name": "Twelve bottles",
                      "description": "A full case, mixed or all one wine.",
                      "price": "10% off",
                      "tags": []
                    },
                    {
                      "name": "Sparkling and half bottles",
                      "description": "These count towards the number of bottles but are not discounted.",
                      "price": "Full price",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Discounts are taken off at the till or when we confirm your order. Tell us your budget and we will put a case together.",
              "link": {
                "label": "Ask for a case",
                "href": "#contact"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="delivery">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Delivery, gifts and events",
              "title": "Bottles brought to you, and help with the rest",
              "description": "We do this ourselves, so ask us anything before you order.",
              "columns": "2",
              "items": [
                {
                  "icon": "compass",
                  "title": "Local delivery",
                  "description": "Thursday and Saturday afternoons to Nunhead, Peckham, Brockley, Camberwell and East Dulwich. £5, or free when the order is over £60 after any discount."
                },
                {
                  "icon": "check",
                  "title": "Age check on delivery",
                  "description": "Someone aged 18 or over must be in to sign. We ask for ID if the person looks under 25, and we take the order back if we cannot give it to an adult."
                },
                {
                  "icon": "heart",
                  "title": "Gifts",
                  "description": "Tell us who it is for and what they drink. We wrap a bottle for £3 or make up a box of two or three from £30."
                },
                {
                  "icon": "users",
                  "title": "Parties and events",
                  "description": "Weddings, birthdays and office evenings. We suggest a list for your numbers and food. Ask about returning unopened bottles; the rule is on your order."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="questions" tone="muted">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Before you come",
              "title": "A few plain answers",
              "description": "",
              "items": [
                {
                  "question": "Do you check ID?",
                  "answer": "Yes. We ask for ID from anyone who looks under 25, and we do not sell alcohol to anyone under 18. This applies in the shop, at tastings and at your door."
                },
                {
                  "question": "Can I try before I buy a case?",
                  "answer": "Yes. Taste it at a Saturday tasting, or ask us on a weekday and we will open a bottle if we can."
                },
                {
                  "question": "Can you recommend something for a meal?",
                  "answer": "Tell us the dish and your budget, by message or at the counter. We will name two or three bottles."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="contact">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Ask us",
              "title": "Hold a bottle, plan a case or ask about an event",
              "description": "Write what you would like and the day. We reply by email, or by phone if you gave a number, within a day, Tuesday to Saturday.",
              "details": [
                {
                  "label": "Phone",
                  "value": "020 7946 0173"
                },
                {
                  "label": "Email",
                  "value": "hello@pellstreetwines.example"
                },
                {
                  "label": "Shop",
                  "value": "Evelina Road, Nunhead, south-east London"
                },
                {
                  "label": "Hours",
                  "value": "Tuesday to Friday noon to 8 pm, Saturday 11 am to 7 pm. Closed Sunday and Monday."
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone (we may ring to confirm)",
              "messageLabel": "What you would like, and the day",
              "submit": "Send to the shop",
              "consent": "We use your details to answer this message and nothing else. You must be 18 or over to order.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your message and will reply within a day, Tuesday to Saturday.",
                "error": "Something went wrong. Please try again, or call 020 7946 0173."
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
              "brand": "Pell Street Wines",
              "links": [
                {
                  "label": "Shelves",
                  "href": "#shelves"
                },
                {
                  "label": "Tastings",
                  "href": "#tastings"
                },
                {
                  "label": "Cases",
                  "href": "#cases"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Pell Street Wines Ltd, London. We do not sell alcohol to anyone under 18."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
