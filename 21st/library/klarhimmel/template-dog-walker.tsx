// Dog walker template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of the dogs you walk (with the owners' permission) and of the places you walk them.
//  - Forms: set `action` on the enquiry form (it is `/replace-with-your-endpoint` now). With `method: 'post'` it submits natively, with no JavaScript. The live demo never submits. The form asks for a phone number, so the reply by phone or text is a promise you can keep.
//  - Style: deep jade green with a soft mint canvas and a bright mint accent in dark mode, DM Sans throughout, rounded corners. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Forest",
  "mode": "light",
  "colors": {
    "canvas": "#f3f8f6",
    "surface": "#ffffff",
    "ink": "#10241f",
    "muted": "#4a5f59",
    "line": "#d3e3de",
    "accent": "#0a6b58",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0b1714",
    "surface": "#12231f",
    "ink": "#e9f5f1",
    "muted": "#9fb8b0",
    "line": "#223a34",
    "accent": "#4fd1b0",
    "accentFg": "#04201a"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 16,
  "size": 16
};

export default function DogWalkerTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Saltbush Dog Walks",
              "links": [
                {
                  "label": "Walks and prices",
                  "href": "#prices"
                },
                {
                  "label": "First week",
                  "href": "#first"
                },
                {
                  "label": "Weather and health",
                  "href": "#care"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                }
              ],
              "cta": {
                "label": "Book a meet",
                "href": "#enquire"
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
              "eyebrow": "Brunswick, Northcote, Thornbury, Fitzroy North and Coburg",
              "title": "Walks for dogs that need more than a lap of the block",
              "description": "I am Kit, one person with a ute, a small pack at a time and a free meet and greet before the first walk. Group walks from $32, solo walks from $35.",
              "primary": {
                "label": "Book a free meet and greet",
                "href": "#enquire"
              },
              "secondary": {
                "label": "See walks and prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-dog1.avif",
                "alt": "Two dogs sitting in front of yellow flowers"
              },
              "note": "Fully insured. Maximum four dogs on a group walk.",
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
              "eyebrow": "Walks and prices",
              "title": "Pick a walk, pay per walk",
              "description": "Walks run on weekdays. Prices are per dog. A second dog from the same home is $8 less on a solo walk.",
              "groups": [
                {
                  "title": "Walks",
                  "note": "Weekdays, between 9:00 and 15:00",
                  "items": [
                    {
                      "name": "Group walk",
                      "description": "Up to four dogs picked from home, off lead where the park allows it.",
                      "price": "$32",
                      "tags": [
                        "1 hour"
                      ]
                    },
                    {
                      "name": "Solo walk, short",
                      "description": "One dog, at their pace. Good for seniors and nervous dogs.",
                      "price": "$35",
                      "tags": [
                        "30 minutes"
                      ]
                    },
                    {
                      "name": "Solo walk, long",
                      "description": "One dog, one hour, with sniffing time built in.",
                      "price": "$50",
                      "tags": [
                        "1 hour"
                      ]
                    },
                    {
                      "name": "Puppy visit",
                      "description": "Toilet break, a play and fresh water for dogs under six months.",
                      "price": "$25",
                      "tags": [
                        "20 minutes"
                      ]
                    }
                  ]
                },
                {
                  "title": "Pet sitting",
                  "note": "In your home, any day by arrangement",
                  "items": [
                    {
                      "name": "Drop-in visit",
                      "description": "Feed, water, a cuddle and a garden break. Cats, rabbits and birds too.",
                      "price": "$30",
                      "tags": [
                        "30 minutes"
                      ]
                    },
                    {
                      "name": "Overnight stay",
                      "description": "I sleep at your place, walk morning and evening, and send photos.",
                      "price": "$120",
                      "tags": [
                        "Per night"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in Australian dollars. The meet and greet is free and takes about 30 minutes.",
              "link": {
                "label": "Book a meet and greet",
                "href": "#enquire"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="first">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Your first week",
              "title": "Meet first, then walk",
              "description": "No dog goes out with me before we have met at your place.",
              "layout": "cards",
              "items": [
                {
                  "title": "Free meet and greet",
                  "description": "I come to your home, meet your dog, see the lead and the gate, and ask about food, fears and favourite things.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "A trial walk",
                  "description": "The first walk is a normal walk with a good look at how your dog gets on. I tell you straight away if a group is not right for them.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "A message every walk",
                  "description": "You get a text and a photo when your dog is home, with a line on how it went.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="care">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Keys, weather and health",
              "title": "What happens when it is not a perfect day",
              "description": "Keys, heat, rain and a sick dog, written down before you book.",
              "columns": "2",
              "items": [
                {
                  "icon": "lock",
                  "title": "Keys and pickup",
                  "description": "Most dogs are picked up from a key safe or a spare key kept in a locked box at my home. I log every entry and never label a key with your address."
                },
                {
                  "icon": "clock",
                  "title": "Hot days",
                  "description": "Above 32 degrees the walk shortens to a shady loop. On extreme days I cancel and you are not charged."
                },
                {
                  "icon": "cloud",
                  "title": "Rain and storms",
                  "description": "Light rain is a walk with a towel at the door. In storms or when the path is flooded we skip it, no charge, and I tell you by 8:30."
                },
                {
                  "icon": "heart",
                  "title": "If your dog is unwell",
                  "description": "A limp, an upset stomach or a cough means I call you first. If it is urgent I take your dog to the vet you named and stay until you arrive."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="places">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "Where we walk",
              "title": "The parks and tracks on the route",
              "description": "",
              "columns": "3",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-dog2.avif",
                    "alt": "A black and white dog looking at the camera"
                  },
                  "caption": "Coburg Lake Reserve"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-patio1.avif",
                    "alt": "A stone path lined with ferns and flowers"
                  },
                  "caption": "Merri Creek trail"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-dog1.avif",
                    "alt": "Two dogs sitting in front of yellow flowers"
                  },
                  "caption": "Edinburgh Gardens"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-dog2.avif",
                    "alt": "A black and white dog looking at the camera"
                  },
                  "caption": "The ute, with water and shade"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-patio1.avif",
                    "alt": "A stone path lined with ferns and flowers"
                  },
                  "caption": "A wet nose, a good walk"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-dog1.avif",
                    "alt": "Two dogs sitting in front of yellow flowers"
                  },
                  "caption": "Back home, towel dried"
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq" tone="muted">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "A few more answers",
              "description": "Anything not here, ask when you book. I reply the same day.",
              "items": [
                {
                  "question": "Which suburbs do you cover?",
                  "answer": "Brunswick, Northcote, Thornbury, Fitzroy North and Coburg. If you are a few streets outside, ask. I may still be driving past."
                },
                {
                  "question": "Can my dog join a group walk?",
                  "answer": "After the meet and greet and one trial walk, if they get on with other dogs. Dogs that do not, or that are reactive, get a solo walk."
                },
                {
                  "question": "What if I need to cancel?",
                  "answer": "Tell me by 8:00 the morning of the walk and nothing is charged. After that I charge half."
                },
                {
                  "question": "What do I need to provide?",
                  "answer": "A lead, a harness or collar with a tag, and your vet's number. I bring water, bags and towels."
                },
                {
                  "question": "How do I pay?",
                  "answer": "By bank transfer on Friday for the week's walks. You get a receipt by email."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="enquire">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Book a meet and greet",
              "title": "Tell me about your dog",
              "description": "Write your suburb, your dog's name and age, and which walk you have in mind. I reply the same day by text or email.",
              "details": [
                {
                  "label": "Phone",
                  "value": "03 5550 0142"
                },
                {
                  "label": "Email",
                  "value": "kit@saltbushwalks.example"
                },
                {
                  "label": "Areas",
                  "value": "Brunswick, Northcote, Thornbury, Fitzroy North, Coburg"
                },
                {
                  "label": "Walks",
                  "value": "Monday to Friday, 9:00 to 15:00"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Mobile number",
              "messageLabel": "Suburb, your dog and the walk",
              "submit": "Ask for a meet and greet",
              "consent": "I use your details to reply to this enquiry and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thanks. I have your details and will reply today.",
                "error": "Something went wrong. Please try again, or ring 03 5550 0142."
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
              "brand": "Saltbush Dog Walks",
              "links": [
                {
                  "label": "Walks and prices",
                  "href": "#prices"
                },
                {
                  "label": "First week",
                  "href": "#first"
                },
                {
                  "label": "Book a meet",
                  "href": "#enquire"
                },
                {
                  "label": "Privacy",
                  "href": "https://example.com/privacy"
                }
              ],
              "legal": "© 2026 Saltbush Dog Walks, Melbourne. Fully insured."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
