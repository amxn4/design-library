// Tattoo studio template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point Instagram and Privacy at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of healed work in daylight, shot flat on, and a real portrait of each artist. The gallery reads row by row: one row per artist, in the same order as the team.
//  - Forms: set `action` on the consult form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The form asks for placement and size and promises an email reply only. The live demo never submits.
//  - Style: dark first (near-black with a bone-white accent, Geist, square corners, no colour of its own so the tattoos carry it); the light palette is the alternate mode. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Mono",
  "mode": "dark",
  "colors": {
    "canvas": "#0c0c0d",
    "surface": "#151517",
    "ink": "#f1efe9",
    "muted": "#a9a7a0",
    "line": "#2b2b2e",
    "accent": "#e7e2d3",
    "accentFg": "#0c0c0d"
  },
  "altColors": {
    "canvas": "#f3f1ec",
    "surface": "#ffffff",
    "ink": "#151517",
    "muted": "#5d5b55",
    "line": "#dedbd3",
    "accent": "#151517",
    "accentFg": "#f3f1ec"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "JetBrains Mono"
  },
  "radius": 0,
  "size": 16
};

export default function TattooStudioTemplate() {
  return (
    <Theme theme="brand" style={style} mode="dark">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Blackthorn Tattoo",
              "links": [
                {
                  "label": "Artists",
                  "href": "#artists"
                },
                {
                  "label": "Work",
                  "href": "#work"
                },
                {
                  "label": "Booking",
                  "href": "#booking"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                }
              ],
              "cta": {
                "label": "Book a consult",
                "href": "#consult"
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
              "eyebrow": "Custom tattoo studio, Glasgow city centre",
              "title": "Custom tattoos, drawn for you and nobody else",
              "description": "Three artists, three styles: fine line, blackwork and colour. Every piece starts with a free consult, and nothing is flash off the wall. Pick the artist whose work looks like what you want.",
              "primary": {
                "label": "Book a consult",
                "href": "#consult"
              },
              "secondary": {
                "label": "Meet the artists",
                "href": "#artists"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-tattoo1.avif",
                "alt": "Traditional flash designs of roses and hearts on a cloth"
              },
              "command": "",
              "note": "18+ with photo ID."
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="artists">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "The artists",
              "title": "Three artists, three hands",
              "description": "Look at the work, choose the style you like, and book with that artist. Each of us draws every piece from scratch.",
              "members": [
                {
                  "name": "Rory Baird",
                  "role": "Fine line and small pieces",
                  "bio": "Thin single-needle lines, botanicals, lettering and tiny symbols. Twelve years tattooing.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-3.svg",
                    "alt": "Portrait of Rory Baird",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-3-dark.svg"
                  }
                },
                {
                  "name": "Mhairi Keir",
                  "role": "Blackwork and dotwork",
                  "bio": "Solid black, patterns and big shapes that follow the body. Nine years tattooing.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                    "alt": "Portrait of Mhairi Keir",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                  }
                },
                {
                  "name": "Ewan Sorley",
                  "role": "Colour and traditional",
                  "bio": "Bold outlines, saturated colour and Scottish folk imagery. Seven years tattooing.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                    "alt": "Portrait of Ewan Sorley",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="work" tone="muted">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "The work",
              "title": "Healed work, one row for each artist",
              "description": "Top row Rory, middle row Mhairi, bottom row Ewan. Every photo is a piece we did, taken once it had healed.",
              "columns": "3",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-salon2.avif",
                    "alt": "A salon interior in black and white with chairs and mirrors"
                  },
                  "caption": "Rory: rosemary sprig"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-barber2.avif",
                    "alt": "Clippers, scissors and a comb on a slate mat"
                  },
                  "caption": "Rory: moon phases"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-tattoo1.avif",
                    "alt": "Traditional flash designs of roses and hearts on a cloth"
                  },
                  "caption": "Rory: handwritten word"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-salon2.avif",
                    "alt": "A salon interior in black and white with chairs and mirrors"
                  },
                  "caption": "Mhairi: arm band"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-barber2.avif",
                    "alt": "Clippers, scissors and a comb on a slate mat"
                  },
                  "caption": "Mhairi: dotwork mandala"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-tattoo1.avif",
                    "alt": "Traditional flash designs of roses and hearts on a cloth"
                  },
                  "caption": "Mhairi: thistle on the calf"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-salon2.avif",
                    "alt": "A salon interior in black and white with chairs and mirrors"
                  },
                  "caption": "Ewan: swallow"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-barber2.avif",
                    "alt": "Clippers, scissors and a comb on a slate mat"
                  },
                  "caption": "Ewan: fox"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-tattoo1.avif",
                    "alt": "Traditional flash designs of roses and hearts on a cloth"
                  },
                  "caption": "Ewan: rose"
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="booking">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "How booking works",
              "title": "From first message to your session",
              "description": "Four steps, and you can stop after any of them.",
              "layout": "cards",
              "items": [
                {
                  "title": "Send a consult request",
                  "description": "Tell us where on the body, how big, and your idea. Pick an artist, or ask us to suggest one.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Talk it through",
                  "description": "We reply by email within three working days and book a 20 minute consult in the shop. It is free.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Pay the deposit",
                  "description": "The deposit holds your date. It comes off the price on the day.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Get the design, then the session",
                  "description": "You see the drawing a week before and can ask for changes. Then you come in and we tattoo it.",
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
              "title": "What it costs, said plainly",
              "description": "We quote by time, not by the square inch. At your consult you get a number or a range, in writing, before you pay anything.",
              "groups": [
                {
                  "title": "Rates",
                  "note": "",
                  "items": [
                    {
                      "name": "Shop minimum",
                      "description": "Covers the smallest piece, a fresh needle set and the aftercare balm.",
                      "price": "£60",
                      "tags": []
                    },
                    {
                      "name": "Hourly rate",
                      "description": "The same for all three artists.",
                      "price": "£120",
                      "tags": []
                    },
                    {
                      "name": "Half day",
                      "description": "Up to 3 hours in the chair.",
                      "price": "£330",
                      "tags": []
                    },
                    {
                      "name": "Full day",
                      "description": "Up to 6 hours, with breaks.",
                      "price": "£600",
                      "tags": []
                    },
                    {
                      "name": "Deposit",
                      "description": "Taken when you book. It comes off the final price and is not extra.",
                      "price": "£50",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in pounds sterling. Cover-ups and very large pieces are priced at the consult.",
              "link": {
                "label": "Book a consult",
                "href": "#consult"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Before you come in",
              "title": "Age, deposit and aftercare",
              "description": "The things people ask most. Anything else, write it in the consult form.",
              "items": [
                {
                  "question": "How old do I need to be?",
                  "answer": "Our policy is 18 or over, with no exceptions. Bring photo ID (passport or driving licence) to your consult and your session. If you forget it, we reschedule."
                },
                {
                  "question": "What happens to my deposit?",
                  "answer": "It holds your date and comes off the price on the day. If you tell us at least 72 hours before, we move your date and keep the deposit for it. Later than that, or if you do not turn up, we keep it."
                },
                {
                  "question": "What should I do on the day?",
                  "answer": "Eat something, drink water and wear clothes that let us reach the spot. Do not drink alcohol beforehand. You can bring one friend."
                },
                {
                  "question": "How do I look after it afterwards?",
                  "answer": "We cover it and tell you how long to leave the cover on. Then wash it gently with mild unscented soap and water, pat it dry and put on a thin layer of the balm we give you. Keep it out of baths, pools and strong sun while it heals. Ask us if you are unsure about anything, and see a doctor about anything that worries you."
                },
                {
                  "question": "Can you touch it up later?",
                  "answer": "Yes. Come back after it has healed and we look at it together. A first touch-up within six months is free."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="consult">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Book a consult",
              "title": "Tell us where, how big and what",
              "description": "Write the part of the body, the size in centimetres if you know it, and your idea. Add which artist you want. We reply by email within three working days.",
              "details": [
                {
                  "label": "Email",
                  "value": "hello@blackthorn.example"
                },
                {
                  "label": "Phone",
                  "value": "0141 496 0172"
                },
                {
                  "label": "Studio",
                  "value": "41 Rowan Yard, Glasgow"
                },
                {
                  "label": "Hours",
                  "value": "Tuesday to Saturday, 11 am to 6 pm"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "messageLabel": "Placement, size and your idea",
              "submit": "Request a consult",
              "consent": "We use your details to reply about your tattoo and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your request and will email you within three working days.",
                "error": "Something went wrong. Please try again, or email hello@blackthorn.example."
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
              "brand": "Blackthorn Tattoo",
              "links": [
                {
                  "label": "Artists",
                  "href": "#artists"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Blackthorn Tattoo Ltd, Glasgow."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
