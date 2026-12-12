// Climbing gym template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. The phone link (`tel:`) calls from a phone. Links to https://example.com are placeholders: point the waiver at your own online waiver and the rest at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of the wall, the shoe counter, a first-timer on a problem and the kids' club, with permission from anyone shown.
//  - Forms: the booking form is for groups and the intro course. Set `action` (it is `/replace-with-your-endpoint` now); with `method: 'post'` it submits natively, with no JavaScript. The live demo never submits. It asks for no phone number, so reply by email.
//  - Style: warm chalk white and near-black with no colour accent, Geist throughout, square-ish corners, light and dark. Update the intro course and kids' club dates each term. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarUtility, { spec as NavbarUtilitySpec } from '../blocks/navbar-utility';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import PricingPackages, { spec as PricingPackagesSpec } from '../blocks/pricing-packages';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import ContactMap, { spec as ContactMapSpec } from '../blocks/contact-map';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Mono",
  "mode": "light",
  "colors": {
    "canvas": "#f3f1ec",
    "surface": "#fbfaf7",
    "ink": "#181613",
    "muted": "#5c5750",
    "line": "#dcd8cf",
    "accent": "#2e2a26",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#121110",
    "surface": "#1c1a18",
    "ink": "#f2efe8",
    "muted": "#aaa49a",
    "line": "#34312d",
    "accent": "#ece8de",
    "accentFg": "#14110f"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "JetBrains Mono"
  },
  "radius": 6,
  "size": 16
};

export default function ClimbingGymTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarUtility
          props={{
            ...NavbarUtilitySpec.defaults,
            ...{
              "brand": "Foothold Bouldering",
              "note": "Day pass $22, shoe rental $6. Open every day.",
              "utility": [
                {
                  "label": "403-555-0172",
                  "href": "tel:403-555-0172"
                },
                {
                  "label": "Sign the waiver",
                  "href": "https://example.com/waiver"
                }
              ],
              "links": [
                {
                  "label": "First visit",
                  "href": "#first"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Courses",
                  "href": "#courses"
                },
                {
                  "label": "Questions",
                  "href": "#faq"
                },
                {
                  "label": "Visit",
                  "href": "#visit"
                }
              ],
              "cta": {
                "label": "Book a group",
                "href": "#book"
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
              "eyebrow": "Bouldering gym in Calgary, Alberta",
              "title": "Day pass $22. Shoe rental $6. No experience needed.",
              "description": "Bouldering is climbing short walls over padded floors, with no ropes and no harness. Come in, rent shoes, and we show you the basics before you start.",
              "primary": {
                "label": "Your first visit",
                "href": "#first"
              },
              "secondary": {
                "label": "See all prices",
                "href": "#prices"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-climb1.avif",
                "alt": "An indoor climbing wall with handholds"
              },
              "note": "Prices in Canadian dollars.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="first">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "Your first visit",
              "title": "Sign online, walk through, climb",
              "description": "Allow about 45 minutes before you climb for the waiver, the walk-through and the shoe counter.",
              "layout": "cards",
              "items": [
                {
                  "title": "Sign the waiver online",
                  "description": "Everyone climbing signs one. Do it on your phone before you arrive, or at the desk on a tablet. Under 18s need a parent or guardian to sign.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Take the 15-minute walk-through",
                  "description": "A staff member shows you how to climb down, how to fall onto the mat and where not to stand. It runs on the hour and half hour.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "Wear what you can move in",
                  "description": "Wear stretchy pants or shorts and a t-shirt. Take off rings and watches. Rental shoes are $6, and chalk and a brush are free at the wall.",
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
              "title": "Pay per visit, or pay less per visit",
              "description": "Buy at the desk and use it the same day. Punch cards last twelve months from the day you buy them.",
              "groups": [
                {
                  "title": "Adults",
                  "note": "Age 18 and over",
                  "items": [
                    {
                      "name": "Day pass",
                      "description": "One visit, any time we are open.",
                      "price": "$22",
                      "tags": []
                    },
                    {
                      "name": "Shoe rental",
                      "description": "Per visit. Chalk is free.",
                      "price": "$6",
                      "tags": []
                    },
                    {
                      "name": "10-visit punch card",
                      "description": "Share it with a friend if you climb together.",
                      "price": "$190",
                      "tags": [
                        "12 months"
                      ]
                    },
                    {
                      "name": "Monthly",
                      "description": "Climb as often as you like for one calendar month.",
                      "price": "$89",
                      "tags": [
                        "Per month"
                      ]
                    }
                  ]
                },
                {
                  "title": "Youth",
                  "note": "Age 17 and under",
                  "items": [
                    {
                      "name": "Youth day pass",
                      "description": "One visit. A parent or guardian signs the waiver.",
                      "price": "$17",
                      "tags": []
                    },
                    {
                      "name": "Youth 10-visit punch card",
                      "description": "Ten visits for ages 17 and under, valid for twelve months.",
                      "price": "$150",
                      "tags": [
                        "12 months"
                      ]
                    },
                    {
                      "name": "Youth monthly",
                      "description": "Unlimited climbing for a calendar month, ages 17 and under.",
                      "price": "$69",
                      "tags": [
                        "Per month"
                      ]
                    }
                  ]
                }
              ],
              "note": "Prices in Canadian dollars. GST is included.",
              "link": {
                "label": "Book the intro course",
                "href": "#courses"
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="courses">
        <PricingPackages
          props={{
            ...PricingPackagesSpec.defaults,
            ...{
              "eyebrow": "Courses",
              "title": "Learn with a coach, in a small group",
              "description": "The intro course is two sessions of two hours for adults. Kids' club is for ages 7 to 12. Both are capped at eight climbers.",
              "label": "",
              "packages": [
                {
                  "name": "Intro course, November",
                  "summary": "Two sessions: footwork, falling safely and reading a problem. Your day pass and shoes are included.",
                  "duration": "Sat 7 and 14 Nov, 10:00 to 12:00",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$79",
                  "cta": {
                    "label": "Book this course",
                    "href": "#book"
                  },
                  "badge": "Next start"
                },
                {
                  "name": "Intro course, December",
                  "summary": "",
                  "duration": "Sat 5 and 12 Dec, 10:00 to 12:00",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$79",
                  "cta": {
                    "label": "Book this course",
                    "href": "#book"
                  }
                },
                {
                  "name": "Intro course, January",
                  "summary": "",
                  "duration": "Sat 9 and 16 Jan, 10:00 to 12:00",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$79",
                  "cta": {
                    "label": "Book this course",
                    "href": "#book"
                  }
                },
                {
                  "name": "Kids' club",
                  "summary": "Games and easy problems for ages 7 to 12. Shoes included. Parents do not need to stay.",
                  "duration": "Tue 10 Nov to 15 Dec, 16:00 to 17:30",
                  "priceState": "shown",
                  "pricePrefix": "",
                  "price": "$168",
                  "cta": {
                    "label": "Book a place",
                    "href": "#book"
                  }
                }
              ],
              "askLabel": "Ask",
              "durationLabel": "When",
              "keep": {
                "label": "Missed a date",
                "text": "Write to us through the form below. We can often add you to the next one."
              }
            },
          } as typeof PricingPackagesSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="faq" tone="muted">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Questions",
              "title": "What people ask before the first visit",
              "description": "Not here? Write to us through the form below.",
              "items": [
                {
                  "question": "Do I need to be fit or have done it before?",
                  "answer": "No. Most walls have easy problems for beginners, and you choose how hard to climb. Rest as long as you like between attempts."
                },
                {
                  "question": "How high are the walls, and what if I fall?",
                  "answer": "The walls are up to 4.5 metres, with padded mats under all of them. You climb without a rope. In the walk-through we show you how to climb down and how to land. Climbing carries a risk of injury, and the waiver says so."
                },
                {
                  "question": "Can my child climb?",
                  "answer": "Yes. Children aged 11 and under must have an adult with them on the climbing floor, except at kids' club. The adult watches the child and does not need to climb."
                },
                {
                  "question": "How long will I be there on my first visit?",
                  "answer": "Plan on about 45 minutes before you climb, for the waiver, the walk-through and the shoe counter. After that, climb as long as you like within opening hours."
                },
                {
                  "question": "Can I bring a group or a birthday party?",
                  "answer": "Yes, for groups of 6 to 20. Send the form below with a date and the ages. We reply by email with a time and a price."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="book">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Groups and courses",
              "title": "Book a group or a place on the intro course",
              "description": "Tell us which course and date, or the group size, ages and the day you would like. We reply by email, usually within one working day.",
              "details": [
                {
                  "label": "Phone",
                  "value": "403-555-0172"
                },
                {
                  "label": "Email",
                  "value": "hello@footholdbouldering.example"
                },
                {
                  "label": "Groups",
                  "value": "6 to 20 climbers"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "messageLabel": "Course and date, or group size and ages",
              "submit": "Send booking request",
              "consent": "We use your details to reply to this request and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your request and will email you within one working day.",
                "error": "Something went wrong. Please try again, or email hello@footholdbouldering.example."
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
              "title": "Find the gym",
              "address": "Foothold Bouldering\nUnit 4, 1180 9 Avenue SE\nCalgary, Alberta",
              "hoursTitle": "Opening hours",
              "hours": [
                {
                  "day": "Monday to Friday",
                  "time": "10:00 to 22:00"
                },
                {
                  "day": "Saturday",
                  "time": "09:00 to 20:00"
                },
                {
                  "day": "Sunday",
                  "time": "09:00 to 18:00"
                }
              ],
              "phone": "403-555-0172",
              "email": "hello@footholdbouldering.example",
              "directions": {
                "label": "Get directions",
                "href": "https://example.com/directions"
              },
              "map": {
                "src": "https://ui.klarhimmel.com/pictures/map-2.svg",
                "alt": "Map of Inglewood in Calgary with the gym marked on 9 Avenue SE, with the nearest bus stop and bike racks",
                "srcDark": "https://ui.klarhimmel.com/pictures/map-2-dark.svg"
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
              "brand": "Foothold Bouldering",
              "links": [
                {
                  "label": "First visit",
                  "href": "#first"
                },
                {
                  "label": "Prices",
                  "href": "#prices"
                },
                {
                  "label": "Courses",
                  "href": "#courses"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Foothold Bouldering Ltd, Calgary."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
