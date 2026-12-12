// Dry cleaner template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; the alt names the photo that belongs there. Use your own photo of the counter and the rail of finished garments in daylight.
//  - Forms: set `action` on the pickup form (it is `/replace-with-your-endpoint` now; method post). It asks for a phone number because the page promises a text before pickup. The live demo never submits.
//  - Style: crisp white with black type and black buttons (inverted in dark mode), Inter throughout, tight corners. Prices are one list, so a price changes in one place. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Mono",
  "mode": "light",
  "colors": {
    "canvas": "#ffffff",
    "surface": "#f6f6f6",
    "ink": "#111111",
    "muted": "#555555",
    "line": "#e2e2e2",
    "accent": "#111111",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0e0e0e",
    "surface": "#181818",
    "ink": "#f5f5f5",
    "muted": "#a8a8a8",
    "line": "#2a2a2a",
    "accent": "#f5f5f5",
    "accentFg": "#111111"
  },
  "fonts": {
    "display": "Inter",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 8,
  "size": 16
};

export default function DryCleanerTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Ferrante Cleaners",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Ready times",
                  "href": "#ready"
                },
                {
                  "label": "Pickup",
                  "href": "#delivery"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                }
              ],
              "cta": {
                "label": "Book a pickup",
                "href": "#pickup"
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
              "eyebrow": "Family dry cleaner and laundry, East Passyunk, Philadelphia",
              "title": "In by 9 am, ready by 5 pm the same day",
              "description": "We clean suits, dresses, coats, shirts and bedding in our own shop on the corner. Drop off, or have us collect from your door on Tuesdays and Fridays. Standard turnaround is two days.",
              "primary": {
                "label": "Book a pickup",
                "href": "#pickup"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-laundry2.avif",
                "alt": "A laundry room with washers and a basket of linen"
              },
              "note": "Shirts from $3.75. Pickup minimum $30.",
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
              "title": "What each item costs, cleaned and pressed",
              "description": "These are our shop prices. Heavy beading, leather and fur are quoted at the counter before we start, never after.",
              "groups": [
                {
                  "title": "Shirts and everyday",
                  "note": "Pressed, on a hanger or folded",
                  "items": [
                    {
                      "name": "Shirt, laundered",
                      "description": "Washed, starched if you ask, pressed.",
                      "price": "$3.75",
                      "tags": []
                    },
                    {
                      "name": "Blouse",
                      "description": "Hand-finished.",
                      "price": "$8.50",
                      "tags": []
                    },
                    {
                      "name": "Pants or skirt",
                      "description": "Dry cleaned and pressed.",
                      "price": "$9.00",
                      "tags": []
                    },
                    {
                      "name": "Sweater",
                      "description": "Cleaned flat, not hung.",
                      "price": "$9.50",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Suits, dresses and coats",
                  "note": "Dry cleaned and pressed",
                  "items": [
                    {
                      "name": "Suit, two-piece",
                      "description": "Jacket and pants or skirt.",
                      "price": "$24.00",
                      "tags": []
                    },
                    {
                      "name": "Dress",
                      "description": "Plain styles. Pleats, sequins and formal gowns cost more.",
                      "price": "from $16.00",
                      "tags": []
                    },
                    {
                      "name": "Winter coat",
                      "description": "Wool or down. Ready in three days.",
                      "price": "$22.00",
                      "tags": [
                        "3 days"
                      ]
                    },
                    {
                      "name": "Tie or scarf",
                      "description": "",
                      "price": "$6.00",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Home and by the pound",
                  "note": "",
                  "items": [
                    {
                      "name": "Comforter, queen",
                      "description": "Washed and dried until fully dry.",
                      "price": "$38.00",
                      "tags": []
                    },
                    {
                      "name": "Wash and fold",
                      "description": "Washed, dried, folded in a bag. 10 lb minimum.",
                      "price": "$1.85 per lb",
                      "tags": []
                    },
                    {
                      "name": "Curtains, per panel",
                      "description": "Lined panels are dry cleaned.",
                      "price": "from $18.00",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Alterations and repairs",
                  "note": "Ready in three to five days",
                  "items": [
                    {
                      "name": "Hem pants or skirt",
                      "description": "Matched to your shoes, pinned in the shop.",
                      "price": "$14.00",
                      "tags": []
                    },
                    {
                      "name": "Shorten jacket sleeves",
                      "description": "Working buttonholes kept.",
                      "price": "$28.00",
                      "tags": []
                    },
                    {
                      "name": "Take in a waist",
                      "description": "Pants or skirt.",
                      "price": "$24.00",
                      "tags": []
                    },
                    {
                      "name": "Replace a zipper",
                      "description": "Pants, skirts, dresses.",
                      "price": "$22.00",
                      "tags": []
                    },
                    {
                      "name": "Sew on a button",
                      "description": "",
                      "price": "$2.00",
                      "tags": []
                    },
                    {
                      "name": "Patch a seam or tear",
                      "description": "Quoted at the counter.",
                      "price": "from $8.00",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in US dollars, tax not included. Same-day service adds $5 a garment.",
              "link": {
                "label": "Book a pickup",
                "href": "#pickup"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="ready">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "When it is ready",
              "title": "Same day if you are in by 9 am",
              "description": "If we are running late, we text you before we close.",
              "layout": "cards",
              "items": [
                {
                  "title": "Same day",
                  "description": "Bring it in by 9 am Monday to Friday and pick it up after 5 pm, for $5 extra a garment.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Standard, two days",
                  "description": "Drop off any day we are open and it is ready two working days later by 11 am. We text when it is on the rail.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Alterations, three to five days",
                  "description": "Alterations take three to five days, and winter coats and bedding take three. We pin your alteration at the counter, so you are not guessing.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="delivery">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Pickup and delivery",
              "title": "We collect from your door on Tuesdays and Fridays",
              "description": "For East Passyunk, Bella Vista, Queen Village and Pennsport. Outside that, ask and we will tell you straight.",
              "columns": "2",
              "items": [
                {
                  "icon": "clock",
                  "title": "Two days a week",
                  "description": "We collect between 4 and 7 pm and bring it back on the next run, three or four days later."
                },
                {
                  "icon": "box",
                  "title": "Minimum order $30",
                  "description": "We do not collect orders under $30. From $30 up, pickup and delivery are free."
                },
                {
                  "icon": "mail",
                  "title": "A text before we knock",
                  "description": "We text you the evening before, with a one-hour window."
                },
                {
                  "icon": "check",
                  "title": "Hanging garments",
                  "description": "Leave the bag by your door or with your building front desk. Pay by card, or leave cash in an envelope."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq" tone="muted">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "Stains, damage and the small print",
              "description": "A person answers the phone here, usually the owner.",
              "items": [
                {
                  "question": "What should I tell you about a stain?",
                  "answer": "What it is and how long ago. Wine, coffee, oil and ink each need a different treatment, and a stain that has been ironed or dried in is harder to lift. Pin a note on the garment or write it on the pickup form."
                },
                {
                  "question": "Will the stain come out?",
                  "answer": "We treat every stain by hand before cleaning, and we tell you at pickup if one did not lift. We do not guarantee old or set stains, and we will not charge extra for trying."
                },
                {
                  "question": "What happens if you damage something?",
                  "answer": "Tell us when you collect it, or within 7 days. We look at it with you. If we caused it, we repair it at no charge, or pay for the garment based on its age and what you paid, up to ten times the cleaning price. We do not cover color that bleeds or care labels that were wrong."
                },
                {
                  "question": "Do you clean wedding dresses?",
                  "answer": "Yes. Bring it in for a quote. We clean and box it, and it takes about a week."
                },
                {
                  "question": "How do I pay?",
                  "answer": "By card or cash at the counter. On a pickup run, pay by card or leave cash in an envelope. You get a printed receipt either way."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="pickup">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Pickup request",
              "title": "Tell us when and where, and we will come by",
              "description": "Give your street address, the day you want (Tuesday or Friday) and roughly what is in the bag. We text to confirm the evening before.",
              "details": [
                {
                  "label": "Call",
                  "value": "(215) 555-0129"
                },
                {
                  "label": "Shop",
                  "value": "East Passyunk, Philadelphia, PA"
                },
                {
                  "label": "Hours",
                  "value": "Monday to Friday 7 am to 7 pm, Saturday 8 am to 4 pm, closed Sunday"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Cell number, so we can text",
              "messageLabel": "Address, day and what is in the bag",
              "submit": "Request a pickup",
              "consent": "We use your details to arrange this pickup and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your request and will text to confirm the evening before.",
                "error": "Something went wrong. Please try again, or call (215) 555-0129."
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
              "brand": "Ferrante Cleaners",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Pickup",
                  "href": "#delivery"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Ferrante Cleaners, Philadelphia. Family owned."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
