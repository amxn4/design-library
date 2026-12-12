// Tree surgeon template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone links start a call; change the number in the bar, the hero and the form details together. Links to https://example.com are placeholders for your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos: the crew at work in harness, the chipper in the street, a cleared garden, and a portrait of each person.
//  - Forms: the quote form posts to `/replace-with-your-endpoint` (method post) and asks for a phone number, because the firm rings back. Point it at your own form handler.
//  - Style: storm blue-grey with a dark teal-blue accent, DM Sans throughout, small corners. Prices are written as said on the phone, with `from`, and the currency is named once under the list. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarUtility, { spec as NavbarUtilitySpec } from '../blocks/navbar-utility';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FeaturesGrid, { spec as FeaturesGridSpec } from '../blocks/features-grid';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Harbor",
  "mode": "light",
  "colors": {
    "canvas": "#eff2f4",
    "surface": "#f9fbfc",
    "ink": "#121c24",
    "muted": "#4d5b66",
    "line": "#d3dbe1",
    "accent": "#2e5663",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#0d1317",
    "surface": "#151d23",
    "ink": "#e8eef2",
    "muted": "#98a6b1",
    "line": "#27343d",
    "accent": "#88c2d4",
    "accentFg": "#071218"
  },
  "fonts": {
    "display": "DM Sans",
    "sans": "DM Sans",
    "mono": "JetBrains Mono"
  },
  "radius": 6,
  "size": 16
};

export default function TreeSurgeonTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarUtility
          props={{
            ...NavbarUtilitySpec.defaults,
            ...{
              "brand": "Pennine Tree Care",
              "note": "Storm and fallen-tree call-outs, day or night",
              "utility": [
                {
                  "label": "0161 496 0142",
                  "href": "tel:+441614960142"
                }
              ],
              "links": [
                {
                  "label": "Jobs",
                  "href": "#jobs"
                },
                {
                  "label": "Job day",
                  "href": "#day"
                },
                {
                  "label": "Before we start",
                  "href": "#before"
                },
                {
                  "label": "Crew",
                  "href": "#crew"
                }
              ],
              "cta": {
                "label": "Free quote",
                "href": "#quote"
              }
            },
          } as typeof NavbarUtilitySpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="hero">
        <HeroSplit
          props={{
            ...HeroSplitSpec.defaults,
            ...{
              "eyebrow": "Tree surgeons in Bury and Greater Manchester",
              "title": "Careful tree work, and a crew that answers when a tree comes down",
              "description": "A free quote visit for planned work, with a fixed price in writing. If a tree is down on a house, a road or a fence, ring the number and talk to one of the three of us.",
              "primary": {
                "label": "Call 0161 496 0142",
                "href": "tel:+441614960142"
              },
              "secondary": {
                "label": "Book a free quote visit",
                "href": "#quote"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-tree1.avif",
                "alt": "An oak canopy seen from below"
              },
              "note": "",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="jobs" tone="muted">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Jobs and prices",
              "title": "What we do, and what it costs to start",
              "description": "The price for your tree is fixed after the free visit. These are the starting points, so you know the range before you ring.",
              "groups": [
                {
                  "title": "Trees",
                  "note": "Priced by size and how hard the access is",
                  "items": [
                    {
                      "name": "Crown reduction",
                      "description": "Shortens the tree evenly and keeps its shape.",
                      "price": "from £280",
                      "tags": []
                    },
                    {
                      "name": "Crown lift",
                      "description": "Removes the low branches over a path, a car or a window.",
                      "price": "from £200",
                      "tags": []
                    },
                    {
                      "name": "Felling",
                      "description": "Taken down in sections where there is no room to drop it whole.",
                      "price": "from £350",
                      "tags": []
                    },
                    {
                      "name": "Storm or fallen-tree call-out",
                      "description": "We make it safe first, then clear it or quote for the rest.",
                      "price": "from £180",
                      "tags": [
                        "Day or night"
                      ]
                    }
                  ]
                },
                {
                  "title": "Stumps and hedges",
                  "note": "",
                  "items": [
                    {
                      "name": "Stump grinding",
                      "description": "Ground below the lawn line, chippings left or taken.",
                      "price": "from £90",
                      "tags": []
                    },
                    {
                      "name": "Hedge cutting",
                      "description": "Cut to line and level, every cutting taken away.",
                      "price": "from £120",
                      "tags": []
                    },
                    {
                      "name": "Overgrown hedge reduction",
                      "description": "Brings a tall, thick hedge back to a size you can keep.",
                      "price": "from £220",
                      "tags": []
                    }
                  ]
                }
              ],
              "note": "Prices in pounds. Size, access and what is under the tree move the price.",
              "link": {
                "label": "Book a free quote visit",
                "href": "#quote"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="day">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "A job day",
              "title": "What happens when we turn up",
              "description": "Most jobs take one day. Larger trees can take two, and we tell you at the visit.",
              "layout": "cards",
              "items": [
                {
                  "title": "Cordon",
                  "description": "We tape off the work area and the drop zone, and ask you to keep people and pets inside.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Cut",
                  "description": "One climbs, one works the rope on the ground, and everything comes down in controlled pieces.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Chip",
                  "description": "Branches go through the chipper on the drive or beside the truck. Thick wood is cut to length.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Clean up",
                  "description": "We sweep and blow the area down and leave the garden as we found it.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="before">
        <FeaturesGrid
          props={{
            ...FeaturesGridSpec.defaults,
            ...{
              "eyebrow": "Before we start",
              "title": "Three things we sort out before the saw starts",
              "description": "",
              "columns": "3",
              "items": [
                {
                  "icon": "compass",
                  "title": "A free visit",
                  "description": "We come to the tree, look at the access and what is under it, and give you a price in writing."
                },
                {
                  "icon": "book",
                  "title": "The council",
                  "description": "Some trees have a tree preservation order, and some stand in a conservation area. We check with the council before any work and tell you what we find."
                },
                {
                  "icon": "shield",
                  "title": "Insurance",
                  "description": "We are insured for tree work. Ask for the certificate with your quote and read it before we begin."
                }
              ]
            },
          } as typeof FeaturesGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="crew" tone="muted">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "The crew",
              "title": "Three people who quote, climb and clear up",
              "description": "The person who visits for the quote is the person who plans the cut. You meet the crew before the job.",
              "members": [
                {
                  "name": "Dai Pritchard",
                  "role": "Climber and owner",
                  "bio": "Twenty years up trees. Does the quote visits and decides how each tree comes down.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-5.svg",
                    "alt": "Portrait of Dai Pritchard",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-5-dark.svg"
                  }
                },
                {
                  "name": "Imran Qureshi",
                  "role": "Climber",
                  "bio": "Takes the harder cuts over roofs and fences. Also runs the storm phone at night.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                    "alt": "Portrait of Imran Qureshi coiling a rope beside the chipper",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                  }
                },
                {
                  "name": "Sinead Rafferty",
                  "role": "Ground crew and driver",
                  "bio": "Runs the ropes and the chipper, drives the truck, and leaves your garden tidier than she found it.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-5.svg",
                    "alt": "Portrait of Sinead Rafferty",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-5-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="questions">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "Answers before you ring",
              "description": "Anything else, put it in the quote form or ring.",
              "items": [
                {
                  "question": "Do you take the logs away?",
                  "answer": "Your choice. We can stack them for firewood, cut to length, or take them all. Tell us at the visit and it goes on the quote."
                },
                {
                  "question": "A tree has come down in a storm. What do I do?",
                  "answer": "Keep people away from it, and from anything it is touching. If it is on a power line, stay well back and ring 105. Then ring us on 0161 496 0142 and say where it is and what it is on. We go to the most dangerous ones first."
                },
                {
                  "question": "Does the tree have to be on my land?",
                  "answer": "We work on trees you own or look after. If a tree is on a neighbour's side, ask them to ring us."
                },
                {
                  "question": "Do I need to be at home?",
                  "answer": "Not always. We need to agree access, parking space and where the chipper goes. After that, many jobs are done without you in."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="quote" tone="muted">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Free quote visit",
              "title": "Tell us about the tree, and we will ring you",
              "description": "Say where the tree is and what you want done. We ring back within one working day to book a time for the free visit. For anything that is down, ring instead.",
              "details": [
                {
                  "label": "Storm call-outs",
                  "value": "0161 496 0142, day or night"
                },
                {
                  "label": "Areas",
                  "value": "Bury, Bolton, Rochdale, Oldham, Manchester, Salford and Stockport"
                },
                {
                  "label": "Office hours",
                  "value": "Monday to Friday, 08:00 to 17:00"
                },
                {
                  "label": "Email",
                  "value": "hello@penninetreecare.example"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone number",
              "messageLabel": "The tree and where it is",
              "submit": "Ask for a free visit",
              "consent": "We use your details to arrange your quote visit and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your details and will ring you within one working day.",
                "error": "Something went wrong. Please try again, or ring 0161 496 0142."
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
              "brand": "Pennine Tree Care",
              "links": [
                {
                  "label": "Jobs",
                  "href": "#jobs"
                },
                {
                  "label": "Job day",
                  "href": "#day"
                },
                {
                  "label": "Crew",
                  "href": "#crew"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Pennine Tree Care Ltd, Bury, Greater Manchester."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
