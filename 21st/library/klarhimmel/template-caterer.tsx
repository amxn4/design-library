// Caterer template (Klarhimmel UI). Each section is a block, its copy is the block's props. Change the
// copy here; colours, fonts and radius come from the Style. Blocks validate their props and fall back field by field.
//
// Wire before shipping:
//  - Links: `#section` links jump within the page. Links to https://example.com are placeholders: point them at your own pages.
//  - Images: every `media.src` is empty; each alt names the photo that belongs there. Use your own photos of finished dishes and set tables, taken at real events with the hosts' permission.
//  - Forms: set `action` on the enquiry form (it is `/replace-with-your-endpoint` now), method post. It asks for a phone number, so ring back. The phone number 021 555 0142 is a placeholder: replace it with your own. Prices, menus and the deposit are examples: write your own.
//  - Style: warm linen and charcoal with a deep saffron brown accent (bright warm amber in dark mode), Geist throughout, softly rounded. Import theme.css after Tailwind.

import { Theme, type Style } from '../theme/style';
import { BlockSurface } from '../blocks/surface';
import NavbarSimple, { spec as NavbarSimpleSpec } from '../blocks/navbar-simple';
import HeroSplit, { spec as HeroSplitSpec } from '../blocks/hero-split';
import PriceList, { spec as PriceListSpec } from '../blocks/price-list';
import StepsNumbered, { spec as StepsNumberedSpec } from '../blocks/steps-numbered';
import FaqList, { spec as FaqListSpec } from '../blocks/faq-list';
import GalleryGrid, { spec as GalleryGridSpec } from '../blocks/gallery-grid';
import TeamGrid, { spec as TeamGridSpec } from '../blocks/team-grid';
import ContactForm, { spec as ContactFormSpec } from '../blocks/contact-form';
import FooterSimple, { spec as FooterSimpleSpec } from '../blocks/footer-simple';

const style: Style = {
  "preset": "Studio",
  "mode": "light",
  "colors": {
    "canvas": "#fbf7ef",
    "surface": "#fffdf8",
    "ink": "#1f1a14",
    "muted": "#5c5548",
    "line": "#e8dfcd",
    "accent": "#8a4f10",
    "accentFg": "#ffffff"
  },
  "altColors": {
    "canvas": "#171410",
    "surface": "#211c16",
    "ink": "#f4efe6",
    "muted": "#bdb3a5",
    "line": "#352d24",
    "accent": "#e3a85a",
    "accentFg": "#2a1703"
  },
  "fonts": {
    "display": "Geist",
    "sans": "Geist",
    "mono": "JetBrains Mono"
  },
  "radius": 10,
  "size": 16
};

export default function CatererTemplate() {
  return (
    <Theme theme="brand" style={style} mode="system">
      <BlockSurface id="top">
        <NavbarSimple
          props={{
            ...(({ secondary: _secondary, search: _search, themeToggle: _themeToggle, ...rest }) => rest)(NavbarSimpleSpec.defaults),
            ...{
              "brand": "Sunbird Catering",
              "links": [
                {
                  "label": "Events and menus",
                  "href": "#menus"
                },
                {
                  "label": "How it works",
                  "href": "#how"
                },
                {
                  "label": "Dietary needs",
                  "href": "#dietary"
                },
                {
                  "label": "The cooks",
                  "href": "#people"
                }
              ],
              "cta": {
                "label": "Get a quote",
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
              "eyebrow": "Caterers in Woodstock, Cape Town",
              "title": "Food for your wedding, office lunch or dinner at home, with a price per head on this page",
              "description": "We cook in our own kitchen and serve at your venue or office, and we cook in your kitchen for private dinners. Tell us the date and how many are coming, and we send a menu and a price within two working days.",
              "primary": {
                "label": "Ask about a date",
                "href": "#enquire"
              },
              "secondary": {
                "label": "See menus and prices",
                "href": "#menus"
              },
              "media": {
                "src": "https://ui.klarhimmel.com/pictures/photo-food2.avif",
                "alt": "Three pasta dishes on white plates"
              },
              "note": "Weddings, office lunches, private dinners and birthdays.",
              "command": ""
            },
          } as typeof HeroSplitSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="menus" tone="muted">
        <PriceList
          props={{
            ...PriceListSpec.defaults,
            ...{
              "eyebrow": "Events and menus",
              "title": "Pick the kind of event, then a menu",
              "description": "Prices are per person. Weddings and lunches start at 30 guests, functions at 20, and private dinners are for 8 to 16. Menus change with the season, and every one can be adjusted for what your guests eat.",
              "groups": [
                {
                  "title": "Weddings",
                  "note": "From R495 a head, staff and crockery included",
                  "items": [
                    {
                      "name": "Braai and Cape Malay",
                      "description": "Boerewors, lamb chops, chicken sosaties, bobotie, yellow rice, salads and rotis.",
                      "price": "R495",
                      "tags": [
                        "Buffet"
                      ]
                    },
                    {
                      "name": "Plated three courses",
                      "description": "A starter, a main and a dessert, chosen with you at a tasting.",
                      "price": "R620",
                      "tags": [
                        "Seated"
                      ]
                    },
                    {
                      "name": "Long table, to share",
                      "description": "Slow lamb shoulder, roast vegetables, bread and big salads on boards.",
                      "price": "R560",
                      "tags": [
                        "Sharing"
                      ]
                    }
                  ]
                },
                {
                  "title": "Office lunches",
                  "note": "From R135 a head, delivered and set up",
                  "items": [
                    {
                      "name": "Sandwich and salad platters",
                      "description": "Three fillings, two salads and fruit. For meetings of ten or more.",
                      "price": "R135",
                      "tags": [
                        "Delivered"
                      ]
                    },
                    {
                      "name": "Hot lunch buffet",
                      "description": "One curry or roast, rice or potatoes, two vegetables and a salad.",
                      "price": "R185",
                      "tags": [
                        "Buffet"
                      ]
                    },
                    {
                      "name": "Breakfast boxes",
                      "description": "Muffin, yoghurt with granola and fruit, boxed per person.",
                      "price": "R95",
                      "tags": [
                        "Boxed"
                      ]
                    }
                  ]
                },
                {
                  "title": "Private dinners",
                  "note": "From R340 a head, a cook and a server at your home",
                  "items": [
                    {
                      "name": "Three courses at your table",
                      "description": "We cook in your kitchen and clear up. Eight to sixteen guests.",
                      "price": "R425",
                      "tags": [
                        "At home"
                      ]
                    },
                    {
                      "name": "Five-course tasting",
                      "description": "Small courses, one after another, with a short note on each dish.",
                      "price": "R650",
                      "tags": [
                        "At home"
                      ]
                    },
                    {
                      "name": "Braai for ten",
                      "description": "Meat and fish over coals, sides, dessert, and a cook at the fire.",
                      "price": "R340",
                      "tags": [
                        "Outdoors"
                      ]
                    }
                  ]
                },
                {
                  "title": "Birthdays and functions",
                  "note": "From R245 a head, for 20 guests or more",
                  "items": [
                    {
                      "name": "Canapes and mains",
                      "description": "Six canapes on arrival, then a bowl dish or a braai.",
                      "price": "R245",
                      "tags": [
                        "Standing"
                      ]
                    },
                    {
                      "name": "Garden lunch",
                      "description": "Platters of cold meats, quiches, salads, bread and a cake table.",
                      "price": "R265",
                      "tags": [
                        "Daytime"
                      ]
                    },
                    {
                      "name": "Evening grazing tables",
                      "description": "Cheeses, charcuterie, dips, fruit and breads, laid out by us.",
                      "price": "R285",
                      "tags": [
                        "Evening"
                      ]
                    }
                  ]
                }
              ],
              "note": "All prices in South African rand (R) and include VAT. Staff, delivery inside Cape Town and clearing up are in the price. Drinks are separate.",
              "link": {
                "label": "",
                "href": ""
              }
            },
          } as typeof PriceListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="how">
        <StepsNumbered
          props={{
            ...StepsNumberedSpec.defaults,
            ...{
              "eyebrow": "How a booking goes",
              "title": "From your first call to the last plate",
              "description": "Four steps, and you hear from a person each time.",
              "layout": "cards",
              "items": [
                {
                  "title": "You call or send the form",
                  "description": "Give us the date, the number of guests and the kind of event. We tell you quickly if the date is free.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We send a menu and a price",
                  "description": "Within two working days, written down. For weddings and dinners we cook a tasting for you and your partner.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "You confirm with a deposit",
                  "description": "A third of the price holds the date. Final numbers and dietary needs are due ten days before.",
                  "meta": "",
                  "code": ""
                },
                {
                  "title": "We cook and serve",
                  "description": "The team arrives three hours before, sets up, serves, and clears everything away. You enjoy the day.",
                  "meta": "",
                  "code": ""
                }
              ]
            },
          } as typeof StepsNumberedSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="dietary">
        <FaqList
          props={{
            ...FaqListSpec.defaults,
            ...{
              "eyebrow": "Dietary needs",
              "title": "Tell us who is coming and what they eat",
              "description": "We ask for every guest's needs ten days before the event, and cook a proper dish for each, not a side plate.",
              "items": [
                {
                  "question": "Can you cook vegetarian, vegan, halal or gluten-free?",
                  "answer": "Yes, all four. We buy halal meat from a halal butcher and cook it in separate pans. Tell us the numbers and we plan a main for each group."
                },
                {
                  "question": "What about allergies?",
                  "answer": "Tell us the allergy and we plan around it: separate boards, pans and utensils, and the ingredients written out for you. We cook in a kitchen that also uses nuts, wheat, egg, milk and shellfish, so we cannot promise a dish is free of traces."
                },
                {
                  "question": "Can guests bring their own food?",
                  "answer": "Yes. We can heat it and plate it with everyone else's, if you tell the server at the start."
                },
                {
                  "question": "Do you cater for children?",
                  "answer": "Yes. Smaller portions of the same food, or plain pasta, chicken and chips for fussy eaters, at about half the price per head."
                }
              ]
            },
          } as typeof FaqListSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="food" tone="muted">
        <GalleryGrid
          props={{
            ...GalleryGridSpec.defaults,
            ...{
              "eyebrow": "The food and the tables",
              "title": "Some of what we have served this year",
              "description": "",
              "columns": "3",
              "items": [
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-food3.avif",
                    "alt": "A table seen from above, set with several dishes"
                  },
                  "caption": "Long table lunch, Stellenbosch"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-food1.avif",
                    "alt": "Caramelised figs on a white plate"
                  },
                  "caption": "Beetroot and goat's cheese"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-terr1.avif",
                    "alt": "A terrace with seats at sunset above the sea"
                  },
                  "caption": "Garden wedding, Constantia"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-food2.avif",
                    "alt": "Three pasta dishes on white plates"
                  },
                  "caption": "Office lunch in the city bowl"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-food3.avif",
                    "alt": "A table seen from above, set with several dishes"
                  },
                  "caption": "Braai at a house dinner"
                },
                {
                  "media": {
                    "src": "https://ui.klarhimmel.com/pictures/photo-food1.avif",
                    "alt": "Caramelised figs on a white plate"
                  },
                  "caption": "Evening grazing table"
                }
              ]
            },
          } as typeof GalleryGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="people">
        <TeamGrid
          props={{
            ...TeamGridSpec.defaults,
            ...{
              "eyebrow": "The people",
              "title": "Who cooks, and who answers the phone",
              "description": "A team of eleven, and the three of us below are at every event.",
              "members": [
                {
                  "name": "Thandiwe Mokoena",
                  "role": "Owner and head cook",
                  "bio": "Trained in Cape Town hotel kitchens and started Sunbird in 2016. Writes every menu.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-5.svg",
                    "alt": "Portrait of Thandiwe Mokoena",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-5-dark.svg"
                  }
                },
                {
                  "name": "Pieter Joubert",
                  "role": "Chef, weddings and dinners",
                  "bio": "Runs the fire. Does the tastings and the braais, and the lamb that takes six hours.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                    "alt": "Portrait of Pieter Joubert",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                  }
                },
                {
                  "name": "Nomsa Daniels",
                  "role": "Events manager",
                  "bio": "Answers the phone, plans the day with you and is on site to run the team.",
                  "photo": {
                    "src": "https://ui.klarhimmel.com/pictures/avatar-6.svg",
                    "alt": "Portrait of Nomsa Daniels",
                    "srcDark": "https://ui.klarhimmel.com/pictures/avatar-6-dark.svg"
                  }
                }
              ]
            },
          } as typeof TeamGridSpec.defaults}
        />
      </BlockSurface>
      <BlockSurface id="enquire">
        <ContactForm
          props={{
            ...ContactFormSpec.defaults,
            ...{
              "eyebrow": "Enquire",
              "title": "Tell us the date and how many are coming",
              "description": "Write the date, the number of guests and what kind of event it is. We ring you back on the number you give us, usually the same day.",
              "details": [
                {
                  "label": "Call",
                  "value": "021 555 0142"
                },
                {
                  "label": "Kitchen",
                  "value": "14 Rooibos Lane, Woodstock, Cape Town"
                },
                {
                  "label": "Hours",
                  "value": "Monday to Friday, 8:00 to 17:00"
                },
                {
                  "label": "We serve",
                  "value": "Cape Town, the Winelands and the West Coast"
                }
              ],
              "nameLabel": "Your name",
              "emailLabel": "Email",
              "phoneLabel": "Phone number",
              "messageLabel": "Date, number of guests and event",
              "submit": "Ask about my date",
              "consent": "We use your details to reply about this event and nothing else.",
              "action": "/replace-with-your-endpoint",
              "method": "post",
              "messages": {
                "sent": "Thank you. We have your details and will ring you, usually the same day.",
                "error": "Something went wrong. Please try again, or call 021 555 0142."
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
              "brand": "Sunbird Catering",
              "links": [
                {
                  "label": "Events and menus",
                  "href": "#menus"
                },
                {
                  "label": "How it works",
                  "href": "#how"
                },
                {
                  "label": "Enquire",
                  "href": "#enquire"
                },
                {
                  "label": "Instagram",
                  "href": "https://example.com/instagram"
                }
              ],
              "legal": "© 2026 Sunbird Catering (Pty) Ltd, Cape Town."
            },
          } as typeof FooterSimpleSpec.defaults}
        />
      </BlockSurface>
    </Theme>
  );
}
