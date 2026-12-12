// Estate agent template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone number is a `tel:` link on a phone. Links to https://example.com are placeholders: point Book a valuation and the listing cards at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own daylight photos: the high street office, each home you are selling (front, from the street), and a portrait of each person.
//  - Listings: the four cards are examples. Change the title, price and bedrooms on a card, or swap the card for your current homes; keep the tag (For sale, To let, Under offer) true to the day. The fee is a single plan, so it changes in one place.
//  - Forms: set `action` on the valuation form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The live demo never submits.
//  - Style: warm stone and olive green with Geist throughout, tight corners, light and dark. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PricingSingle, { spec as PricingSingleSpec } from '../blocks/pricing-single';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import DirectoryCards, { spec as DirectoryCardsSpec } from '../blocks/directory-cards';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Sand",
  "mode": "light",
  "colors": {
    "canvas": "#f6f3ea",
    "surface": "#fffdf8",
    "ink": "#232618",
    "muted": "#5a5d48",
    "line": "#ddd8c4",
    "accent": "#5f6420",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#151710",
    "surface": "#1e2016",
    "ink": "#f3f1e4",
    "muted": "#b4b69e",
    "line": "#34372a",
    "accent": "#c9ce6b",
    "accentFg": "#1a1c05"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "JetBrains Mono"
  },
  "radius": 8,
  "size": 16
};

export default function EstateAgentTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Carron Property",
              "links": [
                {
                  "label": "Selling",
                  "href": "#fee"
                },
                {
                  "label": "How it works",
                  "href": "#how"
                },
                {
                  "label": "Listings",
                  "href": "#listings"
                },
                {
                  "label": "Team",
                  "href": "#team"
                }
              ],
              "cta": {
                "label": "Free valuation",
                "href": "#valuation"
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
              "eyebrow": "Sales and lettings in Stonehaven and the Mearns",
              "title": "Thinking of selling? Start with a free valuation",
              "description": "We are a small team on Allardice Street. Tell us about your home and one of us visits, gives you a price in writing and explains what selling would cost. No pressure and no fee for asking.",
              "primary": {
                "label": "Book a free valuation",
                "href": "#valuation"
              },
              "secondary": {
                "label": "See homes for sale",
                "href": "#listings"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-house1.avif",
                "alt": "A red wooden house with white windows and a white door"
              },
              "note": "A visit usually within three days.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="fee" tone="muted">
        <PricingSingle
          props={{
            ...PricingSingleSpec.defaults,
            ...{
              "eyebrow": "Our fee",
              "title": "One fee, agreed before you sign",
              "description": "You pay our fee when the sale completes. If your home does not sell, you owe us nothing.",
              "name": "Selling with Carron",
              "price": "1.2%",
              "period": "of the sale price, VAT included",
              "includesTitle": "What the fee covers",
              "features": [
                "Written valuation and a pricing talk",
                "Photos, floor plan and the energy certificate",
                "Home Report arranged with a surveyor",
                "Your home on the main property sites",
                "Viewings run by us, with feedback sent to you",
                "Offers negotiated for you"
              ],
              "cta": {
                "label": "Book a free valuation",
                "href": "#valuation"
              },
              "note": "The Home Report is paid to the surveyor before marketing. Letting instead? Call Isla on 0131 496 0142."
            },
          } as typeof PricingSingleSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="how">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "How selling works",
              "title": "From first call to handing over the keys",
              "description": "You hear from the same person at every step.",
              "layout": "cards",
              "items": [
                {
                  "title": "Valuation",
                  "description": "We visit, look round and give you a price range in writing. You decide whether to go ahead.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Prepare",
                  "description": "We photograph the home, measure up for the floor plan and agree the asking price with you.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Viewings and offers",
                  "description": "We show buyers round, pass on every offer and help you choose which to accept.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Solicitors and completion",
                  "description": "We keep the sale moving between solicitors and chase when it goes quiet. On completion you hand over the keys and our fee comes from the sale.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="listings" tone="muted">
        <DirectoryCards
          props={{
            ...DirectoryCardsSpec.defaults,
            ...{
              "eyebrow": "On the market",
              "title": "Some of our homes right now",
              "description": "Buying or renting? These are ours; the full list is on the listings page.",
              "viewAll": {
                "label": "All listings",
                "href": "https://example.com/listings"
              },
              "columns": "2",
              "items": [
                {
                  "title": "Seaview Cottage, Catterline",
                  "description": "Two storey stone cottage with a south garden and a view to the sea.",
                  "meta": "£285,000 · 3 beds",
                  "tag": "For sale",
                  "href": "https://example.com/listings/seaview-cottage",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-house2.avif",
                    "alt": "A red wooden house with white trim in autumn"
                  },
                  "actions": []
                },
                {
                  "title": "12 Arduthie Road, Stonehaven",
                  "description": "Bay-fronted terrace a short walk from the harbour, with a new kitchen.",
                  "meta": "£235,000 · 3 beds",
                  "tag": "For sale",
                  "href": "https://example.com/listings/12-arduthie-road",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-key1.avif",
                    "alt": "A bunch of keys on a wooden table"
                  },
                  "actions": []
                },
                {
                  "title": "4 Muirend Court, Newtonhill",
                  "description": "Modern flat on the ground floor with its own parking space.",
                  "meta": "£650 a month · 2 beds",
                  "tag": "To let",
                  "href": "https://example.com/listings/4-muirend-court",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-house1.avif",
                    "alt": "A red wooden house with white windows and a white door"
                  },
                  "actions": []
                },
                {
                  "title": "Braeside, Fetteresso",
                  "description": "Four bedroom family house on a quarter acre, with a double garage.",
                  "meta": "£465,000 · 4 beds",
                  "tag": "Under offer",
                  "href": "https://example.com/listings/braeside",
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-house2.avif",
                    "alt": "A red wooden house with white trim in autumn"
                  },
                  "actions": []
                }
              ]
            },
          } as typeof DirectoryCardsSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="team">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "The team",
              "title": "The people you will deal with",
              "description": "Fraser does most valuations, Isla runs lettings and Calum shows buyers round.",
              "members": [
                {
                  "name": "Fraser Gillies",
                  "role": "Director, sales",
                  "bio": "Opened Carron in 2011 after fourteen years selling homes in Aberdeen. Does most of the valuations.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-2.svg",
                    "alt": "Portrait of Fraser Gillies",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-2-dark.svg"
                  }
                },
                {
                  "name": "Isla Cruickshank",
                  "role": "Lettings manager",
                  "bio": "Looks after our landlords and tenants. Handles referencing, inventories and repairs.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-3.svg",
                    "alt": "Portrait of Isla Cruickshank",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-3-dark.svg"
                  }
                },
                {
                  "name": "Calum Reid",
                  "role": "Sales negotiator",
                  "bio": "Runs viewings and talks to buyers. Grew up in Newtonhill and still lives there.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-4.svg",
                    "alt": "Portrait of Calum Reid",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-4-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="valuation">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Free valuation",
              "title": "Tell us about your home and we will come and see it",
              "description": "Give us the address, how many bedrooms it has and when you hope to move. We ring you the same working day to fix a time.",
              "details": [
                {
                  "label": "Call",
                  "value": "0131 496 0142"
                },
                {
                  "label": "Email",
                  "value": "office@carronproperty.example"
                },
                {
                  "label": "Office",
                  "value": "14 Allardice Street, Stonehaven AB39"
                },
                {
                  "label": "Hours",
                  "value": "Monday to Friday 9:00 to 17:30, Saturday 9:30 to 13:00"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "messageLabel": "Your address and when you might sell",
              "submit": "Book my valuation",
              "consent": "We use your details to arrange the valuation and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We will ring you today to fix a time.",
                "error": "Something went wrong. Please try again, or call 0131 496 0142."
              },
              "phoneLabel": "Phone"
            },
          } as typeof ContactFormSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface>
        <FooterSimple
          props={{
            ...FooterSimpleSpec.defaults,
            ...{
              "brand": "Carron Property",
              "links": [
                {
                  "label": "Selling",
                  "href": "#fee"
                },
                {
                  "label": "Listings",
                  "href": "#listings"
                },
                {
                  "label": "Valuation",
                  "href": "#valuation"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Carron Property Ltd, Stonehaven. Registered in Scotland."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
