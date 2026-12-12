// Upholsterer template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: the hero takes a real photo of you at the bench; each before and after pair is one piece, shown from the same spot. Replace the empty `media.src` and keep the alt text honest.
//  - Forms: set `action` on the quote form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The live demo never submits.
//  - Style: warm linen and a burnt amber button (bright amber in dark mode), Geist throughout, light and dark. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FaqColumns, { spec as FaqColumnsSpec } from '../blocks/faq-columns';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Editorial",
  "mode": "light",
  "colors": {
    "canvas": "#f8f4ee",
    "surface": "#ffffff",
    "ink": "#2a211a",
    "muted": "#5e5249",
    "line": "#e4dccf",
    "accent": "#a86000",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#1c1712",
    "surface": "#261f18",
    "ink": "#f3ece2",
    "muted": "#bdae9d",
    "line": "#3d3328",
    "accent": "#ef9a2a",
    "accentFg": "#1f1200"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "JetBrains Mono"
  },
  "radius": 8,
  "size": 16
};

export default function UpholstererTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Ferrier Upholstery",
              "links": [
                {
                  "label": "Worth it?",
                  "href": "#worth"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Before and after",
                  "href": "#work"
                },
                {
                  "label": "Timing",
                  "href": "#timing"
                }
              ],
              "cta": {
                "label": "Get a quote",
                "href": "#quote"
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
              "eyebrow": "Upholstery workshop in Brunswick, Melbourne",
              "title": "Chairs and sofas rebuilt, not just re-covered",
              "description": "Two of us strip your piece to the frame, fix what is tired, and cover it again. Armchairs, sofas, dining chairs and headboards, with prices as ranges so you can decide before you ask.",
              "primary": {
                "label": "Describe your piece",
                "href": "#quote"
              },
              "secondary": {
                "label": "See prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-tailor1.avif",
                "alt": "Spools of thread beside scissors and a tape measure"
              },
              "note": "Free pickup and delivery on jobs over $300, across Melbourne's inner suburbs.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="worth" tone="muted">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Is it worth it?",
              "title": "What we can rebuild, and what is only a re-cover",
              "description": "Look at the frame first. A good frame is worth keeping, whatever the cover looks like now.",
              "columns": "2",
              "items": [
                {
                  "icon": "check",
                  "title": "Rebuild: the frame is sound",
                  "description": "Solid timber joints that do not rock or crack. We replace the foam, webbing and springs, and the seat is firm again."
                },
                {
                  "icon": "sparkles",
                  "title": "Re-cover: the seat is still firm",
                  "description": "If the foam holds its shape and you only want a new look, we keep the inside and fit a new cover. It costs less and takes less time."
                },
                {
                  "icon": "settings",
                  "title": "We repair frames too",
                  "description": "A loose leg or a split rail is glued and screwed back before any fabric goes on. Tell us what you can see."
                },
                {
                  "icon": "compass",
                  "title": "Sometimes the answer is no",
                  "description": "A frame made of thin board that has split, or a sofa too far gone, is not worth the money. We tell you so before you pay."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Prices",
              "title": "What it costs, by piece",
              "description": "Prices in Australian dollars, as ranges. The final figure depends on the shape, the buttons and pleats, and what we find under the old cover. You get a written price before we start.",
              "groups": [
                {
                  "title": "Re-cover",
                  "note": "New cover on the existing foam and springs",
                  "items": [
                    {
                      "name": "Dining chair seat",
                      "description": "Pad lifted, recovered and refitted.",
                      "price": "$60 to $95",
                      "tags": []
                    },
                    {
                      "name": "Armchair",
                      "description": "Stripped back and fitted with a new cover.",
                      "price": "$450 to $750",
                      "tags": []
                    },
                    {
                      "name": "Two-seat sofa",
                      "description": "Seat and back cushions included.",
                      "price": "$900 to $1,400",
                      "tags": []
                    },
                    {
                      "name": "Three-seat sofa",
                      "description": "Seat and back cushions included.",
                      "price": "$1,200 to $1,900",
                      "tags": []
                    },
                    {
                      "name": "Headboard",
                      "description": "Single to king, flat or buttoned.",
                      "price": "$220 to $420",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Rebuild",
                  "note": "New foam and webbing, frame checked and repaired",
                  "items": [
                    {
                      "name": "Dining chair seat",
                      "description": "New foam and webbing, then the cover.",
                      "price": "$95 to $150",
                      "tags": []
                    },
                    {
                      "name": "Armchair",
                      "description": "Down to the frame, rebuilt and covered.",
                      "price": "$750 to $1,200",
                      "tags": []
                    },
                    {
                      "name": "Two-seat sofa",
                      "description": "Down to the frame, rebuilt and covered.",
                      "price": "$1,400 to $2,200",
                      "tags": []
                    },
                    {
                      "name": "Three-seat sofa",
                      "description": "Down to the frame, rebuilt and covered.",
                      "price": "$1,900 to $2,900",
                      "tags": []
                    },
                    {
                      "name": "Headboard",
                      "description": "New foam and a new base cloth.",
                      "price": "$320 to $560",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Fabric, metres needed",
                  "note": "Fabric is extra and priced by the metre",
                  "items": [
                    {
                      "name": "Dining chair seat",
                      "description": "",
                      "price": "About 0.5 m",
                      "tags": []
                    },
                    {
                      "name": "Armchair",
                      "description": "",
                      "price": "6 to 8 m",
                      "tags": []
                    },
                    {
                      "name": "Two-seat sofa",
                      "description": "",
                      "price": "10 to 12 m",
                      "tags": []
                    },
                    {
                      "name": "Three-seat sofa",
                      "description": "",
                      "price": "13 to 16 m",
                      "tags": []
                    },
                    {
                      "name": "Headboard",
                      "description": "",
                      "price": "2 to 3 m",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Choose fabric from the sample books at the workshop, or bring your own and we tell you if it will wear. Patterned fabric needs more metres.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="work" tone="muted">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "Before and after",
              "title": "The same pieces, a few weeks apart",
              "description": "Each pair is one job from our workshop. Left is how it arrived, right is how it went home.",
              "columns": "2",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wood3.avif",
                    "alt": "A workbench with hand tools on the wall"
                  },
                  "caption": "Two-seat sofa, before"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-tailor2.avif",
                    "alt": "A sewing machine needle in close-up"
                  },
                  "caption": "Two-seat sofa, after"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-tailor1.avif",
                    "alt": "Spools of thread beside scissors and a tape measure"
                  },
                  "caption": "Armchair, before"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wood3.avif",
                    "alt": "A workbench with hand tools on the wall"
                  },
                  "caption": "Armchair, after"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-tailor2.avif",
                    "alt": "A sewing machine needle in close-up"
                  },
                  "caption": "Dining chairs, before"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-tailor1.avif",
                    "alt": "Spools of thread beside scissors and a tape measure"
                  },
                  "caption": "Dining chairs, after"
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="timing">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "How long it takes",
              "title": "From your quote to your piece back home",
              "description": "Most jobs take four to six weeks. A big sofa in a patterned fabric can take eight. We give you the date when we confirm.",
              "layout": "cards",
              "items": [
                {
                  "title": "Quote and fabric",
                  "description": "You describe the piece, we send a price range, and you choose a fabric from the sample books or bring your own.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Pickup",
                  "description": "We collect from your door in the inner suburbs, or you drop it at the workshop. Pickup is free on any job over $300, and $40 under that.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "In the workshop",
                  "description": "Strip, repair, new foam and webbing, then the cover. This is the four to six weeks, and we call you if we find anything new.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Delivery",
                  "description": "We bring it back and place it where it lives. Delivery is free on any job over $300, and $40 under that.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq" tone="muted">
        <FaqColumns
          props={{
            ...FaqColumnsSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "Before you get a quote",
              "description": "If yours is not here, put it in the quote form and we answer by email.",
              "align": "start",
              "items": [
                {
                  "question": "Can I bring my own fabric?",
                  "answer": "Yes. Bring it to the workshop and we check the weave and weight. Use the metres list above, and add a little for pattern matching."
                },
                {
                  "question": "Do you work with cafe and restaurant seating?",
                  "answer": "Yes, as a smaller part of our work. We re-cover banquettes and chairs in hard-wearing cloth and vinyl, in batches, outside trading hours."
                },
                {
                  "question": "What if you find a problem under the cover?",
                  "answer": "We stop and tell you what it is and what it adds. Nothing is added to your price without your yes."
                },
                {
                  "question": "Is the old foam reused?",
                  "answer": "On a re-cover, if it is still firm. On a rebuild, always new."
                },
                {
                  "question": "Do I pay in advance?",
                  "answer": "A deposit that covers the fabric when it is ordered, and the rest when your piece comes home."
                },
                {
                  "question": "Can I see the work before I decide?",
                  "answer": "Come to the workshop in opening hours. You can sit on pieces we have rebuilt and handle the sample books."
                }
              ]
            },
          } as typeof FaqColumnsSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="quote">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Quote",
              "title": "Tell us about your piece",
              "description": "Say what it is, its size or how many seats, what is wrong with it, and the suburb you live in. We reply by email with a price range, usually within two working days.",
              "details": [
                {
                  "label": "Phone",
                  "value": "03 5550 0142"
                },
                {
                  "label": "Workshop",
                  "value": "Alma Lane, Brunswick"
                },
                {
                  "label": "Hours",
                  "value": "Tuesday to Saturday, 8am to 4pm"
                },
                {
                  "label": "Pickup areas",
                  "value": "Brunswick, Northcote, Fitzroy, Coburg, Richmond"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "messageLabel": "The piece, what is wrong, your suburb",
              "submit": "Send for a quote",
              "consent": "We use your details to send this quote and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your details and will email a price range within two working days.",
                "error": "Something went wrong. Please try again, or phone 03 5550 0142."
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
              "brand": "Ferrier Upholstery",
              "links": [
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Timing",
                  "href": "#timing"
                },
                {
                  "label": "Get a quote",
                  "href": "#quote"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Ferrier Upholstery, Brunswick, Melbourne."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
