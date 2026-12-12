// Tailor and alterations template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link calls from a phone. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. The before and after pairs sit side by side, left and right, so shoot each pair of the same garment from the same spot and keep them in that order.
//  - Prices: the alterations are a price list with the days each takes in a tag, so a price or a day count changes in one place. Rush jobs have their own section; keep it in step with the list.
//  - Forms: set `action` on the fitting form (it is `/replace-with-your-endpoint` now), method post. It asks for a phone because the shop calls when the job is ready.
//  - Style: soft off-white and deep plum-berry ink with an orchid accent (pale orchid in dark mode), Space Grotesk headlines, Inter text. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import CtaSplit, { spec as CtaSplitSpec } from '../blocks/cta-split';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Editorial",
  "mode": "light",
  "colors": {
    "canvas": "#faf5f9",
    "surface": "#ffffff",
    "ink": "#221a24",
    "muted": "#5c4f5e",
    "line": "#eadbe6",
    "accent": "#9a1f80",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#171119",
    "surface": "#221a25",
    "ink": "#f7eef5",
    "muted": "#c3b3c0",
    "line": "#3b2c3d",
    "accent": "#e58ad0",
    "accentFg": "#2a0a22"
  },
  "fonts": {
    "display": "Space Grotesk",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 8,
  "size": 16
};

export default function TailorTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Dufferin Tailoring",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Fitting",
                  "href": "#fitting"
                },
                {
                  "label": "Before and after",
                  "href": "#work"
                },
                {
                  "label": "Rush",
                  "href": "#rush"
                }
              ],
              "cta": {
                "label": "Book a fitting",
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
              "eyebrow": "Alterations and tailoring on Dundas Street West, Toronto",
              "title": "Clothes that fit, with the price on the list",
              "description": "Hems from $18, taking in from $32, wedding and formal wear fitted properly. You hear the price before we cut or sew anything, and most jobs are ready in three to five days.",
              "primary": {
                "label": "Book a fitting",
                "href": "#book"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-tailor1.avif",
                "alt": "Spools of thread beside scissors and a tape measure"
              },
              "note": "Every job is done in our own back room, not sent out.",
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
              "title": "What common alterations cost, and how long they take",
              "description": "These are the prices for most garments. Heavy fabrics, linings and leather can cost more; we say so before we start, never after.",
              "groups": [
                {
                  "title": "Hems and lengths",
                  "note": "",
                  "items": [
                    {
                      "name": "Trousers or jeans hem",
                      "description": "Plain hem, or keeping the original jeans hem.",
                      "price": "$18",
                      "tags": [
                        "3 days"
                      ]
                    },
                    {
                      "name": "Skirt or dress hem",
                      "description": "Plain, unlined skirt. Lined skirts are $8 more.",
                      "price": "$28",
                      "tags": [
                        "3 days"
                      ]
                    },
                    {
                      "name": "Coat or jacket hem",
                      "description": "Lining released and set back by hand.",
                      "price": "$55",
                      "tags": [
                        "5 days"
                      ]
                    }
                  ]
                },
                {
                  "title": "Taking in and letting out",
                  "note": "",
                  "items": [
                    {
                      "name": "Waist, trousers or skirt",
                      "description": "In or out at the back seam.",
                      "price": "$32",
                      "tags": [
                        "4 days"
                      ]
                    },
                    {
                      "name": "Sides of a shirt or dress",
                      "description": "Both side seams.",
                      "price": "$38",
                      "tags": [
                        "4 days"
                      ]
                    },
                    {
                      "name": "Jacket, taken in at the back",
                      "description": "Centre back seam and lining.",
                      "price": "$65",
                      "tags": [
                        "5 days"
                      ]
                    }
                  ]
                },
                {
                  "title": "Sleeves, zips and repairs",
                  "note": "",
                  "items": [
                    {
                      "name": "Shorten shirt sleeves",
                      "description": "From the cuff.",
                      "price": "$25",
                      "tags": [
                        "3 days"
                      ]
                    },
                    {
                      "name": "Shorten jacket sleeves",
                      "description": "From the cuff, buttons moved. Working buttonholes add $20.",
                      "price": "$40",
                      "tags": [
                        "5 days"
                      ]
                    },
                    {
                      "name": "Replace a zip",
                      "description": "Trousers, skirt or dress. Long coat zips from $48.",
                      "price": "$30",
                      "tags": [
                        "4 days"
                      ]
                    }
                  ]
                },
                {
                  "title": "Wedding and formal wear",
                  "note": "Bring the shoes you will wear to the first fitting",
                  "items": [
                    {
                      "name": "Wedding dress hem",
                      "description": "Hem with a lace or layered skirt, priced after the first fitting.",
                      "price": "from $140",
                      "tags": [
                        "10 days"
                      ]
                    },
                    {
                      "name": "Bridesmaid or formal dress",
                      "description": "Hem and taking in at the sides.",
                      "price": "from $60",
                      "tags": [
                        "7 days"
                      ]
                    },
                    {
                      "name": "Suit fitted",
                      "description": "Jacket sleeves and body, trouser hem and waist.",
                      "price": "from $110",
                      "tags": [
                        "7 days"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in Canadian dollars, tax included. Alterations are paid when you pick up.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="fitting">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "A fitting",
              "title": "What happens when you come in",
              "description": "A fitting takes about 20 minutes. Come in the clothes and shoes you will wear them with.",
              "layout": "cards",
              "items": [
                {
                  "title": "Try it on",
                  "description": "Put on the garment and stand on the box. We look at it from all sides before we say a word.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We pin and agree",
                  "description": "We pin the new length or fit. You tell us if it is right, and we change the pins until it is.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "You get the price and the day",
                  "description": "The price from the list, the day it will be ready and a ticket with both written down.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We call, you collect",
                  "description": "When it is done we call you. Try it on once more at the shop; a small adjustment is free.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="work">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "Before and after",
              "title": "The same clothes, before and after we worked on them",
              "description": "Before on the left, after on the right. All of them are jobs from the shop. Each pair is shot the same way.",
              "columns": "2",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-tailor2.avif",
                    "alt": "A sewing machine needle in close-up"
                  },
                  "caption": "Before: sleeves too long"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-tailor1.avif",
                    "alt": "Spools of thread beside scissors and a tape measure"
                  },
                  "caption": "After: sleeves shortened"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-tailor2.avif",
                    "alt": "A sewing machine needle in close-up"
                  },
                  "caption": "Before: loose and long"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-tailor1.avif",
                    "alt": "Spools of thread beside scissors and a tape measure"
                  },
                  "caption": "After: fitted and hemmed"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-tailor2.avif",
                    "alt": "A sewing machine needle in close-up"
                  },
                  "caption": "Before: frayed and long"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-tailor1.avif",
                    "alt": "Spools of thread beside scissors and a tape measure"
                  },
                  "caption": "After: original hem kept"
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="rush" tone="muted">
        <CtaSplit
          props={{
            ...CtaSplitSpec.defaults,
            ...{
              "title": "Need it sooner? Rush jobs cost $25 more",
              "description": "Pay $25 extra per garment and we finish it in 48 hours. For a wedding dress or a suit, rush is $60 and takes five working days. We take rush jobs when there is room that week, and we tell you at the fitting.",
              "primary": {
                "label": "Book a rush fitting",
                "href": "#book"
              },
              "secondary": {
                "label": "See normal prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-tailor2.avif",
                "alt": "A sewing machine needle in close-up"
              }
            },
          } as typeof CtaSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="tailors">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "The tailors",
              "title": "Three people, one back room",
              "description": "Everything is pinned, sewn and pressed in the same back room.",
              "members": [
                {
                  "name": "Anjali Deshmukh",
                  "role": "Owner and head tailor",
                  "bio": "Trained in Mumbai and has run the shop since 2011. Fits the wedding dresses and suits.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                    "alt": "Portrait of Anjali Deshmukh",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
                  }
                },
                {
                  "name": "Tomasz Wrona",
                  "role": "Tailor",
                  "bio": "Hems, sleeves and jackets. Twenty years of tailoring, the last six with us.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                    "alt": "Portrait of Tomasz Wrona",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                  }
                },
                {
                  "name": "Luis Ferreira",
                  "role": "Fittings and front desk",
                  "bio": "Takes your fitting, writes the ticket and calls you when your clothes are ready.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-1.svg",
                    "alt": "Portrait of Luis Ferreira",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-1-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Book a fitting",
              "title": "Tell us what needs doing and when you can come",
              "description": "Write what you are bringing and the day you need it by. We call you the same day to agree a time. Walk-ins are fine Tuesday to Friday.",
              "details": [
                {
                  "label": "Call",
                  "value": "416-555-0143"
                },
                {
                  "label": "Shop",
                  "value": "1418 Dundas Street West, Toronto, ON M6J"
                },
                {
                  "label": "Hours",
                  "value": "Tuesday to Friday, 10:00 to 18:00; Saturday, 10:00 to 16:00"
                },
                {
                  "label": "Closed",
                  "value": "Sunday and Monday"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone (we call when it is ready)",
              "messageLabel": "What are you bringing, and by when?",
              "submit": "Book my fitting",
              "consent": "We use your details to book your fitting and to call you when the job is ready.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your request and will call you today to agree a time.",
                "error": "Something went wrong. Please try again, or call 416-555-0143."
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
              "brand": "Dufferin Tailoring",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Rush jobs",
                  "href": "#rush"
                },
                {
                  "label": "Book a fitting",
                  "href": "#book"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Dufferin Tailoring Inc., Toronto."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
