// Picture framer template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of finished frames against a plain wall in daylight, and one of the workbench.
//  - Forms: set `action` on the quote form (it is `/replace-with-your-endpoint` now), method post. The form asks for the size in the message; add a file field on your own endpoint if you want photos attached.
//  - Style: gallery white with near-black text and a deep navy accent, so the frames carry the colour; warm charcoal with soft blue in dark mode. Geist headlines, Inter text, square corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Editorial",
  "mode": "light",
  "colors": {
    "canvas": "#faf9f6",
    "surface": "#ffffff",
    "ink": "#161616",
    "muted": "#5a5651",
    "line": "#e4e0d8",
    "accent": "#233d63",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#121110",
    "surface": "#1b1a18",
    "ink": "#f4f1ea",
    "muted": "#aca79e",
    "line": "#34312c",
    "accent": "#a9bfe0",
    "accentFg": "#0f1c2e"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Inter",
    "mono": "JetBrains Mono"
  },
  "radius": 4,
  "size": 16
};

export default function PictureFramerTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Merri Creek Framing",
              "links": [
                {
                  "label": "How it works",
                  "href": "#how"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Frames and glass",
                  "href": "#choices"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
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
              "eyebrow": "Custom picture framing in Collingwood, Melbourne",
              "title": "Bring it in, or send a photo, and get a framing quote",
              "description": "We frame prints, canvases, certificates, medals and jerseys by hand in our workshop. Tell us the size and what the piece is, and we reply with a price and a few frame ideas.",
              "primary": {
                "label": "Get a quote",
                "href": "#quote"
              },
              "secondary": {
                "label": "See what framing costs",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-wood1.avif",
                "alt": "A hand plane and chisel with wood shavings"
              },
              "note": "Most frames are ready in 8 working days.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="how" tone="muted">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "How an order goes",
              "title": "From first look to pickup, in four steps",
              "description": "You never pay before you have seen the price and chosen the frame.",
              "layout": "cards",
              "items": [
                {
                  "title": "Bring it in or send a photo",
                  "description": "Come by the workshop, or email a photo with the size. We never cut or trim an original.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Choose frame, mount and glass",
                  "description": "We lay corner samples on your piece so you see the real colours. You get the full price before we start.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We build it",
                  "description": "You pay a 50% deposit only if we order special moulding for you. Most frames take about 8 working days.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Pick it up",
                  "description": "We email you when it is ready. Check it on the bench, pay and take it home, wrapped for the car.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="prices">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "What framing costs",
              "title": "Typical pieces, with the price they usually come to",
              "description": "Every piece is different, so these are starting prices for a standard frame, a mount and standard glass. We confirm the exact price before we begin.",
              "groups": [
                {
                  "title": "Prints, photos and certificates",
                  "note": "Timber frame, mount and standard glass",
                  "items": [
                    {
                      "name": "A4 certificate or photo",
                      "description": "Slim frame, white or cream mount.",
                      "price": "from $120",
                      "tags": []
                    },
                    {
                      "name": "A3 print",
                      "description": "Slim frame, white or cream mount.",
                      "price": "from $165",
                      "tags": []
                    },
                    {
                      "name": "A2 poster or large print",
                      "description": "Mount optional.",
                      "price": "from $230",
                      "tags": []
                    },
                    {
                      "name": "A1 and larger",
                      "description": "Priced on the size of the frame.",
                      "price": "from $330",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Canvas",
                  "note": "We stretch your own canvas",
                  "items": [
                    {
                      "name": "Stretch a canvas on a new bar",
                      "description": "For a painting off its frame. Frame not included.",
                      "price": "from $85",
                      "tags": []
                    },
                    {
                      "name": "Stretch and float frame",
                      "description": "A timber frame with a gap round the edge.",
                      "price": "from $180",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Objects and jerseys",
                  "note": "Deep box frame, acid-free backing",
                  "items": [
                    {
                      "name": "Shadow box for a small object",
                      "description": "A medal, a coin or a ticket stub, up to 30 cm.",
                      "price": "from $210",
                      "tags": []
                    },
                    {
                      "name": "Signed jersey",
                      "description": "Laid flat and stitched in place.",
                      "price": "from $340",
                      "tags": [
                        "UV glass"
                      ]
                    },
                    {
                      "name": "Larger objects",
                      "description": "Bring it in and we will measure.",
                      "price": "Quote",
                      "tags": []
                    }
                  ]
                },
                {
                  "title": "Glass upgrades",
                  "note": "Added to any frame",
                  "items": [
                    {
                      "name": "Anti-reflective glass",
                      "description": "Reduces glare in bright rooms.",
                      "price": "from +$45",
                      "tags": []
                    },
                    {
                      "name": "UV-protective glass",
                      "description": "Slows fading in sunlit rooms.",
                      "price": "from +$40",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in Australian dollars and include GST. We do not charge to look at a piece or to give a quote.",
              "link": {
                "label": "Get an exact price",
                "href": "#quote"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="choices">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Frames, mounts and glass",
              "title": "The choices, in plain words",
              "description": "We show you real samples. These are the choices most people make.",
              "columns": "3",
              "items": [
                {
                  "title": "Timber frames",
                  "description": "Oak, ash and stained Tasmanian blackwood, cut and joined in the workshop. Warm, and good with prints and canvas."
                },
                {
                  "title": "Metal frames",
                  "description": "Thin black, silver or brass aluminium. A cleaner, lighter look, suited to posters and photos."
                },
                {
                  "title": "Mounts",
                  "description": "The card border between the piece and the frame. It lets the piece breathe and keeps it off the glass. We use acid-free card."
                },
                {
                  "title": "Standard glass",
                  "description": "Clear glass that does the job on a wall without strong light. The lowest price."
                },
                {
                  "title": "Anti-reflective glass",
                  "description": "Cuts the glare so you see the piece, not the window. Good for a bright room or a dark piece."
                },
                {
                  "title": "UV-protective glass",
                  "description": "Filters the sunlight that fades ink and fabric. Worth it for a signed jersey or a photo on a sunny wall."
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
              "eyebrow": "Finished frames",
              "title": "Some of what we have framed lately",
              "description": "",
              "columns": "3",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wood3.avif",
                    "alt": "A workbench with hand tools on the wall"
                  },
                  "caption": "Oak frame, wide white mount"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-desk1.avif",
                    "alt": "An open notebook with a pen and pencils on a desk"
                  },
                  "caption": "Signed jersey, UV glass"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wood1.avif",
                    "alt": "A hand plane and chisel with wood shavings"
                  },
                  "caption": "Canvas in a float frame"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wood3.avif",
                    "alt": "A workbench with hand tools on the wall"
                  },
                  "caption": "Ballet shoes on linen"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-desk1.avif",
                    "alt": "An open notebook with a pen and pencils on a desk"
                  },
                  "caption": "Three botanicals, brass"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-wood1.avif",
                    "alt": "A hand plane and chisel with wood shavings"
                  },
                  "caption": "Mitre joined by hand"
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="quote">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Free quote",
              "title": "Tell us what you are framing",
              "description": "Write the height and width in centimetres, and what it is. We reply by email within one working day, and you can send a photo in reply.",
              "details": [
                {
                  "label": "Phone",
                  "value": "03 5550 0142"
                },
                {
                  "label": "Email",
                  "value": "hello@merricreekframing.example"
                },
                {
                  "label": "Workshop",
                  "value": "14 Rokeby Lane, Collingwood VIC 3066"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "messageLabel": "Size of the piece and what it is",
              "submit": "Get my quote",
              "consent": "We use your details to answer this quote and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your details and will reply by email within one working day.",
                "error": "Something went wrong. Please try again, or phone 03 5550 0142."
              }
            },
          } as typeof ContactFormSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="visit" tone="muted">
        <ContactMap
          props={{
            ...ContactMapSpec.defaults,
            ...{
              "eyebrow": "Visit",
              "title": "Bring the piece to the workshop",
              "address": "Merri Creek Framing\n14 Rokeby Lane\nCollingwood VIC 3066",
              "hoursTitle": "Workshop hours",
              "hours": [
                {
                  "day": "Monday",
                  "time": "Closed"
                },
                {
                  "day": "Tuesday to Friday",
                  "time": "9 am to 5:30 pm"
                },
                {
                  "day": "Saturday",
                  "time": "9 am to 1 pm"
                },
                {
                  "day": "Sunday",
                  "time": "Closed"
                }
              ],
              "phone": "03 5550 0142",
              "email": "hello@merricreekframing.example",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-1.svg",
                "alt": "Map of Collingwood with the workshop marked on Rokeby Lane, a short walk from Smith Street",
                "srcDark": "https://ui.klarhimmel.com/pictures/map-1-dark.svg"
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
              "brand": "Merri Creek Framing",
              "links": [
                {
                  "label": "How it works",
                  "href": "#how"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Get a quote",
                  "href": "#quote"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Merri Creek Framing Pty Ltd, Melbourne."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
